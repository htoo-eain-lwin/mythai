# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["huggingface-hub", "numpy", "torch", "transformers<5"]
#
# [tool.uv.sources]
# torch = { index = "pytorch-cpu", marker = "sys_platform == 'linux'" }
#
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
"""Records Thai words in the site's voice and keeps only takes that a speech recogniser hears as that word.

Usage: uv run scripts/record.py --missing             every lesson word without a sound; adds its path to the lesson file
       uv run scripts/record.py [--again] <word> ...  these words; prints the path of each for its lesson file
A word that already has a sound is left alone, unless --again.
Needs ffmpeg, and a Gemini API key in GEMINI_API_KEY or ~/.gemini-key. The recogniser is a download of 1.2 GB, once.
Only the words are sent to Google. A word costs far less than one baht."""
import argparse, base64, hashlib, json, math, os, re, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
LESSONS = SITE / "src/data/lessons"
RECOGNISER, REVISION = "airesearch/wav2vec2-large-xlsr-53-th", "3155938c549b23eee16b1d4b55dcb161b7fe4bcf"
MODEL, VOICE, STYLE = "gemini-3.8-flash-tts", "Iapetus", "speaking slowly and clearly"
TAKES = 3
# Seconds from one request to the next. Google's first tier allows 10 requests a minute, and 100 a day.
EVERY = 7
# More than this in one go is more likely a mistake than a lesson.
MOST_WORDS = 200
# How much less likely than what was heard the word may be, per letter. ทำ is heard as ธรรม, which sounds the same.
# On 110 words of the site it accepted 107, refused all with a wrong first letter, and all but one with a wrong tone mark.
CLOSE = -0.2
# Spelled the way they are said, because the voice reads the usual spelling in the wrong tone.
# ใต้ is written as it is heard: ไต้ sounds the same, and the recogniser prefers it.
SAID = {"เขา": "เค้า", "ไหม": "มั้ย", "ฉัน": "ชั้น", "ใต้": "ไต้"}
# Spelled the way the recogniser writes them. Both spellings sound the same, so a take that is heard like this is right.
HEARD = {
    "รส": "รถ",
    "ฝาด": "ฝาท",
    "ข้า": "ค่า",
    "ขี้": "คี่",
    "หวานยี่สิบห้าเปอร์เซ็นต์": "หวานยี่สิบห้าเปอร์เซนต์",
    "ฉันเอาน้ำอะโวคาโดปั่นหนึ่งแก้วค่ะ": "ฉันเอาน้ำอโวคาโดปั่นหนึ่งแก้วค่ะ",
}

def said(word):
    word = re.sub(r"\s*/\s*", ", ", word)
    return SAID.get(word) or word.replace("ไหม", SAID["ไหม"]).replace("ฉัน", SAID["ฉัน"])

def letters(text):
    text = re.sub(r"([\u0e00-\u0e45\u0e47-\u0e7f]+)ๆ", r"\1\1", text)
    return re.sub(r"[^\u0e00-\u0e7f]", "", text)

def spellings(word):
    """Every spelling that a right take of the word may be heard as."""
    return {letters(word), letters(said(word)), letters(HEARD.get(word, word))}

def entries(node):
    """Everything in a lesson file that is a Thai word with a reading: words, times and tips."""
    if isinstance(node, dict) and "thai" in node:
        return [node]
    children = node.values() if isinstance(node, dict) else node if isinstance(node, list) else []
    return [entry for child in children for entry in entries(child)]

class Stopped(Exception):
    """Google does not answer any more."""

turn, last, stopped = threading.Lock(), [-math.inf], []

def wait_turn():
    """Lets one request through at a time, so that they stay under Google's limit per minute."""
    with turn:
        time.sleep(max(0, last[0] + EVERY - time.monotonic()))
        last[0] = time.monotonic()

def record(word, key, path):
    content = {"type": "text", "text": said(word), "annotations": [{"type": "speech_metadata", "style": STYLE}]}
    body = {
        "model": MODEL,
        "input": [{"type": "user_input", "content": [content]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE}]},
    }
    request = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", json.dumps(body).encode(), {"x-goog-api-key": key, "Content-Type": "application/json"})
    for wait in (30, 65, None):
        if not stopped:
            wait_turn()
        if stopped:
            raise Stopped(stopped[0])
        try:
            reply = json.load(urllib.request.urlopen(request, timeout=60))
            break
        except urllib.error.HTTPError as error:
            why = error.read().decode()[:300].replace(key, "***")
            # Waiting helps against the limit per minute, not against the one per day.
            if error.code == 429 and wait and "per day" not in why:
                time.sleep(wait)
                continue
            stopped.append(f"STOPPED: Google answered {error.code}. {why}")
            raise Stopped(stopped[0])
    sounds = [part for step in reply["steps"] if step["type"] == "model_output" for part in step["content"] if part["type"] == "audio"]
    if sounds:
        path.write_bytes(base64.b64decode(sounds[-1]["data"]))
    return bool(sounds)

def clean(take, path):
    """Cuts the silence around the word, and gives every word the same loudness and format."""
    cut = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.2,areverse"
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", take, "-af", f"{cut},volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    gain = -1.5 - float(log.split("max_volume:")[1].split()[0])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", take, "-ac", "1", "-ar", "24000", "-af", f"{cut},volume={gain:.2f}dB", "-c:a", "libmp3lame", "-b:a", "48k", path], check=True)

def load_recogniser():
    import numpy, torch, warnings
    from huggingface_hub import snapshot_download
    warnings.filterwarnings("ignore")
    from transformers import Wav2Vec2FeatureExtractor, Wav2Vec2ForCTC
    from transformers.utils import logging
    logging.set_verbosity_error()
    files = Path(snapshot_download(RECOGNISER, revision=REVISION, allow_patterns=["config.json", "preprocessor_config.json", "pytorch_model.bin", "vocab.json"]))
    numbers = json.loads((files / "vocab.json").read_text())
    names = {number: letter for letter, number in numbers.items()}
    prepare, model = Wav2Vec2FeatureExtractor.from_pretrained(files), Wav2Vec2ForCTC.from_pretrained(files).eval()
    blank = model.config.pad_token_id

    def listen(path, word):
        """What is heard, and how well the word fits compared with it: 0 is the same."""
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", "adelay=100,apad=pad_dur=0.1", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        with torch.no_grad():
            chances = model(**prepare(numpy.frombuffer(raw, numpy.float32), sampling_rate=16000, return_tensors="pt")).logits[0].log_softmax(-1)
        ids = chances.argmax(-1).tolist()
        heard = letters("".join(names[i] for i, before in zip(ids, [None, *ids]) if i not in (before, blank)))

        def fit(text):
            target = torch.tensor([[numbers[letter] for letter in text if letter in numbers]])
            return -torch.nn.functional.ctc_loss(chances[:, None], target, torch.tensor([len(chances)]), torch.tensor([target.shape[1]]), blank=blank, reduction="sum").item()

        # The way it is written, the way it is said or the way the recogniser writes it: all are right.
        return heard, max(fit(text) - fit(heard) for text in spellings(word)) / len(letters(word)) if heard else -math.inf

    return listen

def record_all(path_of, key, folder, kept):
    """Saves a sound for each word under the folder, and adds the word to those that are kept."""
    todo = list(path_of)
    (folder / "audio/lessons").mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as scratch, ThreadPoolExecutor(3) as pool:
        loading = pool.submit(load_recogniser)
        for number in range(TAKES):
            takes = [Path(scratch, f"{number}-{place}.wav") for place in range(len(todo))]
            jobs = [pool.submit(record, word, key, take) for word, take in zip(todo, takes)]
            listen, missed = loading.result(), []
            for word, take, job in zip(todo, takes, jobs):
                try:
                    is_made = job.result()
                except Stopped:
                    # The takes that Google did answer are still listened to.
                    is_made = False
                if not is_made:
                    missed.append(word)
                    continue
                clip = take.with_suffix(".mp3")
                clean(take, clip)
                heard, fit = listen(clip, word)
                if fit >= CLOSE:
                    (folder / path_of[word]).write_bytes(clip.read_bytes())
                    kept.add(word)
                    print(f"ok    {word}  {path_of[word]}" + ("" if heard in spellings(word) else f"  (heard as {heard})"), flush=True)
                else:
                    missed.append(word)
                    print(f"take {number + 1} of {word} was heard as {heard}", flush=True)
            todo = missed
            if stopped:
                sys.exit(stopped[0])
            if not todo:
                break

if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("words", nargs="*")
    options.add_argument("--missing", action="store_true", help="record every lesson word that has no sound")
    options.add_argument("--list", action="store_true", help="only say what would be recorded")
    options.add_argument("--again", action="store_true", help="replace sounds that are there already")
    options.add_argument("--to", type=Path, default=SITE / "public", help="folder to save in, for a try")
    options = options.parse_args()
    if options.missing == bool(options.words):
        sys.exit("Give either words or --missing.")

    texts = {file: file.read_text() for file in sorted(LESSONS.glob("*.json"))}
    lessons = {file: json.loads(text) for file, text in texts.items()}
    # A word that still has to be checked is not on the site, so it needs no sound.
    shown = [entry for lesson in lessons.values() for entry in entries(lesson) if entry.get("sure", True)]
    known = {entry["thai"]: entry["audio"] for entry in shown if entry.get("audio")}
    words = [entry["thai"] for entry in shown if not entry.get("audio")] if options.missing else options.words
    path_of = {word: known.get(word) or f"audio/lessons/{hashlib.sha1(word.encode()).hexdigest()[:12]}.mp3" for word in dict.fromkeys(words)}
    if options.words and not options.again:
        for word in [word for word in path_of if (options.to / path_of[word]).exists()]:
            print(f"have  {word}  {path_of.pop(word)}")
    if options.list:
        print("\n".join(path_of))
    if options.list or not path_of:
        sys.exit()
    if len(path_of) > MOST_WORDS:
        sys.exit(f"STOPPED: {len(path_of)} words at once. The most is {MOST_WORDS}.")
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        try:
            key = (Path.home() / ".gemini-key").read_text().strip()
        except FileNotFoundError:
            sys.exit("STOPPED: no Gemini API key in GEMINI_API_KEY or ~/.gemini-key.")

    kept, stop = set(), None
    try:
        record_all(path_of, key, options.to, kept)
    except SystemExit as error:
        # Google stopped answering. The words that are saved by then still get their path below.
        stop = error
    missed = [word for word in path_of if word not in kept]
    if options.missing:
        for file, lesson in lessons.items():
            for entry in entries(lesson):
                if entry.get("sure", True) and not entry.get("audio") and entry["thai"] in path_of.keys() - missed:
                    entry["audio"] = path_of[entry["thai"]]
            text = json.dumps(lesson, ensure_ascii=False, indent=2) + "\n" * texts[file].endswith("\n")
            if text != texts[file]:
                file.write_text(text)
    if stop:
        raise stop
    if missed:
        sys.exit(f"NOT SAVED: {', '.join(missed)}. No take was heard as the word.")
