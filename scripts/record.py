# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy", "torch", "transformers<5"]
# ///
"""Records Thai words in the site's voice and keeps only takes that a speech recogniser hears as that word.

Usage: uv run scripts/record.py [--again] [--to folder] <word> ...
Prints the "audio" path of each word for its lesson file. A word that already has a sound is left alone, unless --again.
Needs ffmpeg, a Gemini API key in ~/.gemini-key, and the recogniser in ~/thai-lessons/models/thai-check.
Only the words are sent to Google. A word costs far less than one baht."""
import argparse, base64, hashlib, json, math, re, subprocess, sys, tempfile, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HOME, SITE = Path.home(), Path(__file__).resolve().parent.parent
RECOGNISER = HOME / "thai-lessons/models/thai-check"
MODEL, VOICE, STYLE = "gemini-3.8-flash-tts", "Iapetus", "speaking slowly and clearly"
TAKES = 3
# How much less likely than what was heard the word may be, per letter. ทำ is heard as ธรรม, which sounds the same.
# On 110 words of the site it accepted 107, refused all with a wrong first letter, and all but one with a wrong tone mark.
CLOSE = -0.2
# Spelled the way they are said, because the voice reads the usual spelling in the wrong tone.
SAID = {"เขา": "เค้า", "ไหม": "มั้ย", "ฉัน": "ชั้น"}

def said(word):
    word = re.sub(r"\s*/\s*", ", ", word)
    return SAID.get(word) or word.replace("ไหม", SAID["ไหม"]).replace("ฉัน", SAID["ฉัน"])

def letters(text):
    text = re.sub(r"([\u0e00-\u0e45\u0e47-\u0e7f]+)ๆ", r"\1\1", text)
    return re.sub(r"[^\u0e00-\u0e7f]", "", text)

def recorded(node):
    """The words that have a sound, with its path, wherever they are in a lesson file."""
    children = node.values() if isinstance(node, dict) else node if isinstance(node, list) else []
    own = {node["thai"]: node["audio"]} if isinstance(node, dict) and node.get("audio") and "thai" in node else {}
    return {word: path for child in children for word, path in recorded(child).items()} | own

def record(word, key, path):
    content = {"type": "text", "text": said(word), "annotations": [{"type": "speech_metadata", "style": STYLE}]}
    body = {
        "model": MODEL,
        "input": [{"type": "user_input", "content": [content]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE}]},
    }
    request = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", json.dumps(body).encode(), {"x-goog-api-key": key, "Content-Type": "application/json"})
    try:
        reply = json.load(urllib.request.urlopen(request, timeout=60))
    except urllib.error.HTTPError as error:
        sys.exit(f"STOPPED: Google answered {error.code}. {error.read().decode()[:300].replace(key, '***')}")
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
    warnings.filterwarnings("ignore")
    from transformers import Wav2Vec2FeatureExtractor, Wav2Vec2ForCTC
    from transformers.utils import logging
    logging.set_verbosity_error()
    numbers = json.loads((RECOGNISER / "vocab.json").read_text())
    names = {number: letter for letter, number in numbers.items()}
    prepare, model = Wav2Vec2FeatureExtractor.from_pretrained(RECOGNISER), Wav2Vec2ForCTC.from_pretrained(RECOGNISER).eval()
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

        # The way it is written or the way it is said: both are right.
        return heard, max(fit(text) - fit(heard) for text in {letters(word), letters(said(word))}) / len(letters(word)) if heard else -math.inf

    return listen

if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("words", nargs="+")
    options.add_argument("--again", action="store_true", help="replace sounds that are there already")
    options.add_argument("--to", type=Path, default=SITE / "public", help="folder to save in, for a try")
    options = options.parse_args()

    key = (HOME / ".gemini-key").read_text().strip()
    known = {word: path for file in (SITE / "src/data/lessons").glob("*.json") for word, path in recorded(json.loads(file.read_text())).items()}
    path_of = {word: known.get(word) or f"audio/lessons/{hashlib.sha1(word.encode()).hexdigest()[:12]}.mp3" for word in dict.fromkeys(options.words)}
    todo = [word for word in path_of if options.again or not (options.to / path_of[word]).exists()]
    for word in path_of:
        if word not in todo:
            print(f"have  {word}  {path_of[word]}")
    if not todo:
        sys.exit()
    (options.to / "audio/lessons").mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as folder, ThreadPoolExecutor(3) as pool:
        loading, listen = pool.submit(load_recogniser), None
        for number in range(TAKES):
            takes = [Path(folder, f"{number}-{place}.wav") for place in range(len(todo))]
            made = list(pool.map(lambda job: record(job[0], key, job[1]), zip(todo, takes)))
            listen, missed = listen or loading.result(), []
            for word, take, is_made in zip(todo, takes, made):
                if not is_made:
                    missed.append(word)
                    continue
                clip = take.with_suffix(".mp3")
                clean(take, clip)
                heard, fit = listen(clip, word)
                if fit >= CLOSE:
                    (options.to / path_of[word]).write_bytes(clip.read_bytes())
                    print(f"ok    {word}  {path_of[word]}" + ("" if heard in (letters(word), letters(said(word))) else f"  (heard as {heard})"), flush=True)
                else:
                    missed.append(word)
                    print(f"take {number + 1} of {word} was heard as {heard}", flush=True)
            todo = missed
            if not todo:
                break
    if todo:
        sys.exit(f"NOT SAVED: {', '.join(todo)}. No take was heard as the word.")
