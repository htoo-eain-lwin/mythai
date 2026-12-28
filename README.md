# My Thai

Learn the 44 Thai consonants and 32 vowels with sound and English or Burmese meanings, plus the five tones. Watch how each consonant is written, trace it with a finger, then write it from memory.

Built with React, Vite and Tailwind CSS.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

## Publish it

Every push to `main` publishes the site at <https://htoo-eain-lwin.github.io/mythai/>. The job in `.github/workflows/publish.yml` does it on GitHub's computers: it records the lesson words that have no sound yet, saves the sounds to `main`, then runs `npm run deploy`, which builds the site and pushes it to the `gh-pages` branch. It needs a Gemini API key as the repository secret `GEMINI_API_KEY`. Its result is under Actions on GitHub: a red run after "Build and publish" means that the site is up, but a word has no sound. The last step names the words that were refused.

`npm run deploy` also works from a computer that may push to this repository.

`npm run build` alone builds the site for the root of an address, as Cloudflare Pages needs it: build command `npm run build`, output folder `dist`. A Pages project connected to this repository publishes every push to `main` by itself. Cloudflare's free plan takes 20,000 files per site and 25 MB per file.

`npm run build` writes the site to `dist/`. It copies `index.html` to one file per page, because GitHub Pages only serves files that exist; a new page needs adding to that list in `package.json`.

## Count visits

Cloudflare Web Analytics counts the visits to `htoothai.pages.dev`: pages, countries, devices and loading speed, without cookies. It is turned on in the Cloudflare Pages project, which adds the script when it publishes, so there is nothing for it in the code. The numbers are in the Cloudflare dashboard under Web Analytics. Visits to the GitHub Pages address are not counted.

## Find your way

- `src/data/` holds what is taught, and where each sound file is. `src/data/text.ts` holds every other text on the pages, in both languages.
- `src/components/` has one `...Page.tsx` file per tab, and the parts they are made of.
- `src/lib/` holds the rest: sound, search, the quiz, colours, and how a drawn letter is judged.

`npm run lint` has to pass without warnings.

The logo and the tab icon are the author's name in Thai, ทู, with the letter shapes of the font Mitr (SIL Open Font License).

`src/fonts` holds smaller cuts of two fonts, made with `pyftsubset <file> --unicodes=<codes> --layout-features='*' --no-hinting --flavor=woff2` from the files of `@fontsource/noto-sans-myanmar` (`U+1000-104F,U+200C-200D,U+25CC`) and of `@fontsource/montserrat` (latin-ext, the codes in `fonts.css`). A new accent or a letter of another language that uses the Burmese script has to be added there.

## Lessons

Each recording of a class is one file in `src/data/lessons/`, named `<date>_<number>.json`. The page does not show the dates: `src/data/topics.ts` gives every word a place in a topic, such as Food or Fruits, and in one of its parts.

After adding a lesson, put its new words in `src/data/topics.ts`, spelled as in the lesson file. Until then they show under "New words" at the top of the page. Keep a part to about ten words, because it is learned in one go. A word belongs in one part only.

The shelf "By class day" is the exception: it has one topic per class day, named by its date, with the words of that day's whiteboard in the order they were written. It may repeat a word that has its own topic. Words from a whiteboard go in a file named `<date>_board.json`, and those from handouts in `<date>_handouts.json`. A number in a sentence is written out, as in โลละห้าสิบบาท: the recorder cannot check digits.

The two files `2026-12-26_fruit.json` and `2026-12-26_time.json` are word lists, not classes: the fruits, and the counting words, days and months. A word can have an `image`, such as `images/fruit/durian.webp`, which shows on its card. The fruit pictures were made with Google's Gemini (`gemini-nano-banana-3`), 16 on a sheet, and cut to 240 px.

Words with `"sure": false` stay off the site. They can have a place in a topic already, and appear there once they are confirmed.

All words together are one download of about 45 KB, fetched after the first page has loaded. The sounds of a topic are fetched when it is opened.

Each part ends in a quiz (`src/components/Quiz.tsx`). Its wrong answers come from the same topic, and words that share a meaning are never offered together (`src/lib/quiz.ts`).

Nothing about a learner is saved, only the chosen language. Progress would be lost with the browser's data, so it waits for a database.

## Writing

`src/data/strokes.json` holds the pen path of every consonant: where it starts, which way it goes and whether it takes a second line. `uv run scripts/build-strokes.py` makes it from the looped font and the `ORDER` list in that script. To correct a letter, change its line in `ORDER` and run it again; add a file name, such as `sheet.png`, to also draw all the letters with arrows.

The order follows the usual rule: start at the loop and keep the pen down. Start points, loop directions and second lines were compared with [Thai Stroke Engine](https://github.com/KamaruSama/thai-stroke-engine), an open project on Thai school handwriting, and with ThaiPod101's "Thai Alphabet Made Easy" lessons. No Thai teacher has checked them. One letter differs: Thai Stroke Engine turns the loop of ฅ clockwise, while here it turns like that of ค. Its ณ was not usable, so ณ follows ก and น.

The heads of ข ฃ ช ซ ฆ ฑ are drawn as they are written by hand, curling out of the loop like a question mark. The font simplifies them (`HEADS` in the script).

`judge` in `src/lib/writing.ts` compares a drawing with the letter. It catches lines drawn backwards, loops that turn the wrong way and other letters. It also follows the drawing point by point, so a skipped or reversed loop or a missing beak, as in ก, is refused and shown in yellow. Very small notches, such as those in the heads of ฃ ซ ฆ ฑ, can still be left out unnoticed.

## Add a word

1. Put the word in a file of `src/data/lessons/`, with `"sure": true` and without `audio`. A reading has a space between syllables and a mark for each tone, such as `má mûuang`.
2. Give it a place in `src/data/topics.ts`.
3. `npm run lint` and `npm run build`, then push to `main`. The word gets its sound on GitHub and is live a few minutes later.

To replace a sound that is wrong, remove the word's `audio` line and push.

`scripts/record.py` does the recording. Google allows the key 10 voice requests a minute and 100 a day on its first tier, however many words a request holds. So the recorder asks for up to ten words in one request, with `<long pause>` between them, and fewer when they are sentences (`GROUPS` and `LETTERS` in the script). It cuts the answer at its pauses, listens to every piece and saves only those heard as their word. It goes through the pieces in the order of the words, so a piece is checked against the word it was said for. A word whose piece is missing or refused is asked for again with two others, and a third time alone. If no word comes out of several groups, the rest is asked for one word at a time. 50 new words take about 5 requests when every piece is right, and the log ends with the number that were sent.

A word that is refused all three times stays without a sound. The recorder writes it to `scripts/refused.json` and leaves it out from then on, so that it does not use up requests at every push. Every run stays red and names it until it has a sound. To get one, spell the word the way it is said in `SAID` in the script. If the log shows that it was heard as a spelling that sounds the same, such as รถ for รส, add that spelling to `HEARD` instead. The next push then asks for it again, and so does one after its lines are taken out of `scripts/refused.json`.

When the day's requests run out the recorder stops, keeps the words it has saved, and the next push after about 15:00 in Thailand goes on with the rest. A run cannot be started again from a cloud session, only by a push to `main` or by hand under Actions.

On a computer with the key, `uv run scripts/record.py <word> ...` records right away, and `--to <folder>` saves somewhere else for a try. Words named like this are asked for even when they are in `scripts/refused.json`.

## Space

GitHub Pages allows 1 GB per site. `npm run deploy` prints how much is used, warns from 500 MB and refuses from 950 MB. A class adds about 0.5 MB, nearly all of it sound. When space runs out, move `public/audio/lessons` to other storage: lesson files hold each sound's path, and `soundUrl` and `load` in `src/lib/sounds.ts` are the only places that turn a path into an address.

## Audio

- `public/audio/consonants/<slug>.mp3` says the letter's Thai name and its word, such as "กอ ไก่".
- `public/audio/vowels/<middle|high|low>/<slug>.mp3` says one syllable of the vowel table, such as กะ, ขะ or คะ. The four standalone vowels sit directly in `public/audio/vowels`.
- `public/audio/syllables/<sound><vowel>-<tone>.mp3`, such as `daa-mid.mp3`, says one syllable for the Tones page. Letters that sound the same share it, and the ten syllables at the top of the page use the same clips.

The letter table on the Tones page spells the 27 everyday letters, one for each sound of a group, with the 12 long vowels and am, ai and ao, in every tone they can take: 1,520 syllables. The rare letters, such as ฒ and ฃ, are only on the Consonants page. The page fetches ahead only those of the chosen letter.

The site has one synthetic voice: Iapetus, from Google's Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`). A few clips that Gemini did not say well are still Niwat, Microsoft's male Thai voice, through the unofficial `edge-tts` client: the lesson words ยำ, กับ, ผ้าถุง, อา, บ้า, โถ, ตื๊อ, ถ้ำ and เถ้า, the syllables อู๋, เห้ and โห้, and the vowel คัวะ. Check the terms of both before any commercial use. The lesson words ข่า, ฉ่ำ and ถ่อ are copies of the same syllables of the Tones page. Of these seven, the recogniser heard only โถ and ข่า as they are written; the others were chosen by their pitch and first letter. No Thai speaker has checked the sounds.

The clips are mono MP3 at 48 kbps (a few are 64), 24 kHz. Convert a new one with `ffmpeg -i in.mp3 -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k out.mp3`. They were 96 kbps up to commit `c7dd915`, which still has those files.

About 60 words went into one request, with `<long pause>` between them and the style "speaking slowly and clearly". The recording was then cut at its pauses, and each piece matched to its word by a speech recogniser. `scripts/record.py` records the lesson words the same way, ten at a time.

- **Syllables:** spoken as the tone drill of Thai schools, กา ก่า ก้า ก๊า ก๋า, with the common spelling of each sound. On its own, a syllable that is not a real word often came out in the wrong tone. Letters such as น are drilled with ห in front for the low and rising tones, which the site does not use. The pitch of every clip was checked against its tone, and its first letter against the 20 others.
- **Vowels:** the long ones, am, ai and ao are the same recordings as in the letter table of the Tones page.

The recogniser is weak on lone syllables, above all those that start with ป, ม, ง, ฝ or ฟ. To replace a clip, save a recording under the same file name.

The tone lines are the simple textbook shapes, not measurements (`src/components/ToneCurve.tsx`). They are drawn in time with the voice, so a new recording needs its start and length in `src/data/tones.ts`.
