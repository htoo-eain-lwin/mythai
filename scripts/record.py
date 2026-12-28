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
Several words go into one request. The answer is cut at its pauses, and a piece is saved for the word it is heard as.
A word that is refused in every take is written to refused.json, and --missing leaves it out from then on: --refused lists them.
Needs ffmpeg, and a Gemini API key in GEMINI_API_KEY or ~/.gemini-key. The recogniser is a download of 1.2 GB, once.
Only the words are sent to Google. A word costs far less than one baht."""
import argparse, base64, hashlib, json, math, os, re, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
LESSONS = SITE / "src/data/lessons"
# The words that were refused in every take, each with the way it was said and heard then.
REFUSED = SITE / "scripts/refused.json"
RECOGNISER, REVISION = "airesearch/wav2vec2-large-xlsr-53-th", "3155938c549b23eee16b1d4b55dcb161b7fe4bcf"
MODEL, VOICE, STYLE = "gemini-3.8-flash-tts", "Iapetus", "speaking slowly and clearly"
# The most words in one request: in the first take, the second and the last. Google counts requests, not words.
# A word that is still missing after a take is asked for again in a smaller group, and at last alone.
GROUPS = (10, 3, 1)
# The most letters in one request, so that sentences go in smaller groups. A letter takes about 0.15 seconds to say.
LETTERS = 150
# What stands between the words of one request.
BREAK = " <long pause> "
# Seconds from one request to the next. Google's first tier allows 10 requests a minute, and 100 a day.
EVERY = 7
# Sound below this is silence, in dB.
QUIET = -50
# The shortest silence, in seconds, that can part two words of one request. Most silences inside a word of the site
# are shorter, but they reach 0.5, and 0.65 where the word has a space or a slash.
PAUSE = 0.25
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

def tried(word):
    """How a word is said and heard. A refused word is asked for again when this changes."""
    return {"said": said(word), "heard": HEARD.get(word, word)}

def shared(words, most):
    """The words of each request: at most so many, and no more letters than fit."""
    groups = []
    for word in words:
        if not groups or len(groups[-1]) == most or sum(len(letters(said(each))) for each in [*groups[-1], word]) > LETTERS:
            groups.append([])
        groups[-1].append(word)
    return groups

def entries(node):
    """Everything in a lesson file that is a Thai word with a reading: words, times and tips."""
    if isinstance(node, dict) and "thai" in node:
        return [node]
    children = node.values() if isinstance(node, dict) else node if isinstance(node, list) else []
    return [entry for child in children for entry in entries(child)]

class Stopped(Exception):
    """Google does not answer any more."""

turn, last, stopped, asked = threading.Lock(), [-math.inf], [], []

def wait_turn():
    """Lets one request through at a time, so that they stay under Google's limit per minute."""
    with turn:
        time.sleep(max(0, last[0] + EVERY - time.monotonic()))
        last[0] = time.monotonic()

def record(words, key, path):
    """Asks for one recording of the words, with a long pause between them."""
    content = {"type": "text", "text": BREAK.join(said(word) for word in words), "annotations": [{"type": "speech_metadata", "style": STYLE}]}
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
        asked.append(words)
        try:
            # Ten words with their pauses take longer to say than one.
            reply = json.load(urllib.request.urlopen(request, timeout=300))
            break
        except urllib.error.HTTPError as error:
            why = error.read().decode()[:300].replace(key, "***")
            # Waiting helps against the limit per minute, not against the one per day.
            if error.code == 429 and wait and "per day" not in why:
                time.sleep(wait)
                continue
            stopped.append(f"STOPPED: Google answered {error.code}. {why}")
            raise Stopped(stopped[0])
        except OSError as error:
            stopped.append(f"STOPPED: Google did not answer. {error}")
            raise Stopped(stopped[0])
    sounds = [part for step in reply["steps"] if step["type"] == "model_output" for part in step["content"] if part["type"] == "audio"]
    if sounds:
        path.write_bytes(base64.b64decode(sounds[-1]["data"]))
    return bool(sounds)

def clean(take, path, start=0, end=None):
    """Cuts the silence around the word, and gives every word the same loudness and format. False if nothing is left.
    With an end, the word is the piece of the take from the start to the end, in seconds."""
    piece = f"atrim={start:.3f}:{end:.3f},asetpts=PTS-STARTPTS," if end else ""
    cut = f"{piece}silenceremove=start_periods=1:start_threshold={QUIET}dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold={QUIET}dB:start_silence=0.2,areverse"
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", take, "-af", f"{cut},volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    if "max_volume:" not in log:
        return False
    gain = -1.5 - float(log.split("max_volume:")[1].split()[0])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", take, "-ac", "1", "-ar", "24000", "-af", f"{cut},volume={gain:.2f}dB", "-c:a", "libmp3lame", "-b:a", "48k", path], check=True)
    return True

def pieces(take, count):
    """Where a take of so many words is cut: the start and end of each piece, in seconds.
    A pause between two words is at least half as long as the usual one of the take. A shorter one is inside a word."""
    import numpy
    rate, step = 16000, 160
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    sound = numpy.frombuffer(raw, numpy.float32)
    loud = numpy.sqrt((sound[: len(sound) // step * step].reshape(-1, step) ** 2).mean(1)) >= 10 ** (QUIET / 20)
    turns = (numpy.flatnonzero(numpy.diff(loud, prepend=True, append=True)) * step / rate).tolist()
    # The silence before the first word and after the last is no pause.
    pauses = [(start, end) for start, end in zip(turns[::2], turns[1::2]) if end - start >= PAUSE and 0 < start and end < len(loud) * step / rate]
    longest = sorted((end - start for start, end in pauses), reverse=True)[: count - 1]
    cuts = [(start + end) / 2 for start, end in pauses if end - start >= longest[(len(longest) - 1) // 2] / 2]
    return list(zip([0, *cuts], [*cuts, len(sound) / rate]))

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

    def listen(path, words):
        """What is heard, and how well each of the words fits compared with it: 0 is the same."""
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", "adelay=100,apad=pad_dur=0.1", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        with torch.no_grad():
            chances = model(**prepare(numpy.frombuffer(raw, numpy.float32), sampling_rate=16000, return_tensors="pt")).logits[0].log_softmax(-1)
        ids = chances.argmax(-1).tolist()
        heard = letters("".join(names[i] for i, before in zip(ids, [None, *ids]) if i not in (before, blank)))

        def fit(text):
            target = torch.tensor([[numbers[letter] for letter in text if letter in numbers]])
            return -torch.nn.functional.ctc_loss(chances[:, None], target, torch.tensor([len(chances)]), torch.tensor([target.shape[1]]), blank=blank, reduction="sum").item()

        if not heard:
            return heard, dict.fromkeys(words, -math.inf)
        same = fit(heard)
        # The way it is written, the way it is said or the way the recogniser writes it: all are right.
        return heard, {word: max(fit(text) - same for text in spellings(word)) / len(letters(word)) for word in words}

    return listen

def paired(words, singles, doubles):
    """The piece of each word of a request, or None where the voice left the word out. A piece is a clip, what is heard
    in it, and how well each word fits it.

    The pieces come in the order of the words, but the voice may leave a word out, and a piece may be no word.
    Of all ways to go through both in order, the one with the most words heard right is taken. Among those it is the
    one that leaves out least, and then the one whose words fit best. So a piece is checked against the word it was
    said for, and not against every word of the request that sounds like it."""
    # After so many pieces and words: how good the best way is, and its last step.
    best = {(0, 0): ((0, 0, 0), None)}
    for used in range(len(singles) + 1):
        for done in range(len(words) + 1):
            word = words[done - 1] if done else None
            # This piece is this word, heard right or not.
            steps = [((used - 1, done - 1), singles[used - 1])] if used and done else []
            # A word with a pause of its own may be cut in two: two pieces are this word, if they are heard as it together.
            steps += [((used - 2, done - 1), doubles[used - 2])] if used > 1 and done and doubles and doubles[used - 2][2][word] >= CLOSE else []
            # The voice left this word out, or this piece is no word.
            steps += [((used, done - 1), None)] * bool(done) + [((used - 1, done), None)] * bool(used)
            for before, piece in steps:
                right, left_out, fit = best[before][0]
                is_right = piece and piece[2][word] >= CLOSE
                way = (right, left_out - 1, fit) if not piece else (right + 1, left_out, fit + piece[2][word]) if is_right else (right, left_out, fit)
                if (used, done) not in best or way > best[used, done][0]:
                    best[used, done] = way, (before, piece)
    pieces_of, place = [None] * len(words), (len(singles), len(words))
    while best[place][1]:
        before, piece = best[place][1]
        if before[1] < place[1]:
            pieces_of[before[1]] = piece
        place = before
    return pieces_of

def sort_out(take, words, listen):
    """Cuts the take of a request into its words.
    Gives for each word what it was heard as, and before that its clip if a piece was heard as the word."""

    def hear(start, end):
        clip = take.with_name(f"{take.stem}-{start:.2f}-{end or 0:.2f}.mp3")
        return (clip, *listen(clip, words)) if clean(take, clip, start, end) else (clip, "", dict.fromkeys(words, -math.inf))

    spans = pieces(take, len(words)) if len(words) > 1 else [(0, None)]
    singles = [hear(*span) for span in spans]
    # Only when there are more pieces than words can two of them be one word, such as หรือ / หรือว่า cut at its own pause.
    doubles = [hear(start, end) for (start, _), (_, end) in zip(spans, spans[1:])] if len(spans) > len(words) else []
    found = {}
    for word, piece in zip(words, paired(words, singles, doubles)):
        clip, heard, fits = piece or (None, "", {word: -math.inf})
        found[word] = clip if fits[word] >= CLOSE else None, heard or "nothing"
    return found

def record_all(path_of, key, folder, kept, refused):
    """Saves a sound for each word under the folder. Adds the word to those that are kept, or to those refused in every take."""
    todo, works = list(path_of), True
    (folder / "audio/lessons").mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as scratch, ThreadPoolExecutor(3) as pool:
        loading = pool.submit(load_recogniser)
        for number, most in enumerate(GROUPS):
            groups = shared(todo, most if works else 1)
            takes = [Path(scratch, f"{number}-{place}.wav") for place in range(len(groups))]
            jobs = [pool.submit(record, group, key, take) for group, take in zip(groups, takes)]
            listen, missed, unanswered = loading.result(), [], set()
            for group, take, job in zip(groups, takes, jobs):
                try:
                    found = sort_out(take, group, listen) if job.result() else dict.fromkeys(group, (None, "nothing"))
                except Stopped:
                    # The takes that Google did answer are still listened to.
                    unanswered.update(group)
                    missed += group
                    continue
                for word in group:
                    clip, heard = found[word]
                    if clip:
                        (folder / path_of[word]).write_bytes(clip.read_bytes())
                        kept.add(word)
                        print(f"ok    {word}  {path_of[word]}" + ("" if heard in spellings(word) else f"  (heard as {heard})"), flush=True)
                    else:
                        missed.append(word)
                        print(f"take {number + 1} of {word} was heard as {heard}", flush=True)
            together = [group for group in groups if len(group) > 1 and not unanswered.issuperset(group)]
            # If no word came out of several groups, the voice or the cutting does not work in groups: the rest goes alone.
            works = works and (len(together) < 2 or any(word in kept for group in together for word in group))
            todo = missed
            if number == len(GROUPS) - 1:
                refused.update(word for word in todo if word not in unanswered)
            if stopped:
                sys.exit(stopped[0])
            if not todo:
                break

if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("words", nargs="*")
    options.add_argument("--missing", action="store_true", help="record every lesson word that has no sound")
    options.add_argument("--list", action="store_true", help="only say what would be recorded")
    options.add_argument("--refused", action="store_true", help="only say which words --missing leaves out, because they were refused in every take")
    options.add_argument("--again", action="store_true", help="replace sounds that are there already")
    options.add_argument("--to", type=Path, default=SITE / "public", help="folder to save in, for a try")
    options = options.parse_args()
    if options.missing + options.refused + bool(options.words) != 1:
        sys.exit("Give either words, --missing or --refused.")

    texts = {file: file.read_text() for file in sorted(LESSONS.glob("*.json"))}
    lessons = {file: json.loads(text) for file, text in texts.items()}
    # A word that still has to be checked is not on the site, so it needs no sound.
    shown = [entry for lesson in lessons.values() for entry in entries(lesson) if entry.get("sure", True)]
    known = {entry["thai"]: entry["audio"] for entry in shown if entry.get("audio")}
    silent = list(dict.fromkeys(entry["thai"] for entry in shown if not entry.get("audio")))
    memory = json.loads(REFUSED.read_text()) if REFUSED.exists() else {}
    # A word that was refused in every take is not asked for again until it is said or heard in another way, or named by hand.
    left_out = [word for word in silent if memory.get(word) == tried(word)]
    if options.refused:
        if left_out:
            print("\n".join(left_out))
        sys.exit()
    words = [word for word in silent if word not in left_out] if options.missing else options.words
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

    if options.missing and left_out:
        print(f"left out, because they were refused in every take: {', '.join(left_out)}", flush=True)
    kept, refused, stop = set(), set(), None
    try:
        record_all(path_of, key, options.to, kept, refused)
    except BaseException as error:
        # Google stopped answering, or something else went wrong. The words that are saved by then still get their path below.
        stop = error
    print(f"{len(asked)} request{'s' * (len(asked) != 1)} to Google for {len(path_of)} word{'s' * (len(path_of) != 1)}", flush=True)
    missed = [word for word in path_of if word not in kept]
    if options.missing:
        for file, lesson in lessons.items():
            for entry in entries(lesson):
                if entry.get("sure", True) and not entry.get("audio") and entry["thai"] in path_of.keys() - missed:
                    entry["audio"] = path_of[entry["thai"]]
            text = json.dumps(lesson, ensure_ascii=False, indent=2) + "\n" * texts[file].endswith("\n")
            if text != texts[file]:
                file.write_text(text)
        # Only words that still have no sound stay in the file.
        memory = {word: memory[word] for word in left_out} | {word: tried(word) for word in path_of if word in refused}
        REFUSED.write_text(json.dumps(memory, ensure_ascii=False, indent=2) + "\n")
    if stop:
        raise stop
    if missed:
        sys.exit(f"NOT SAVED: {', '.join(missed)}. No take was heard as the word." + f" They are in {REFUSED.name} now, and are not asked for again." * options.missing)
