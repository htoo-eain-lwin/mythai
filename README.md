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

`npm run deploy` builds the site and pushes it to the `gh-pages` branch, which GitHub Pages serves at <https://htoo-eain-lwin.github.io/mythai/>. Pushing to `main` does not update the site.

`npm run build` writes the site to `dist/` for that address. It copies `index.html` to one file per page, because GitHub Pages only serves files that exist; a new page needs adding to that list in `package.json`.

## Find your way

- `src/data/` holds what is taught, and where each sound file is. `src/data/text.ts` holds every other text on the pages, in both languages.
- `src/components/` has one `...Page.tsx` file per tab, and the parts they are made of.
- `src/lib/` holds the rest: sound, saved progress, colours, and how a drawn letter is judged.

`npm run lint` has to pass without warnings.

## Lessons

Each recording of a class is one file in `src/data/lessons/`, named `<date>_<number>.json`. Files with the same date show as one lesson. The name must start with the lesson's date, because the site lists lessons by file name and downloads a file only when its lesson is opened. That keeps the first visit small however many lessons there are.

Words with `"sure": false` stay off the site. Learned words are saved in the browser together with their lesson, so a review downloads only the lessons it needs.

## Writing

`src/data/strokes.json` holds the pen path of every consonant: where it starts, which way it goes and whether it takes a second line. `uv run scripts/build-strokes.py` makes it from the looped font and the `ORDER` list in that script. To correct a letter, change its line in `ORDER` and run it again; add a file name, such as `sheet.png`, to also draw all the letters with arrows.

The order follows the usual rule: start at the loop and keep the pen down. Start points, loop directions and second lines were compared with [Thai Stroke Engine](https://github.com/KamaruSama/thai-stroke-engine), an open project on Thai school handwriting, and with ThaiPod101's "Thai Alphabet Made Easy" lessons. No Thai teacher has checked them. One letter differs: Thai Stroke Engine turns the loop of ฅ clockwise, while here it turns like that of ค. Its ณ was not usable, so ณ follows ก and น.

The heads of ข ฃ ช ซ ฆ ฑ are drawn as they are written by hand, curling out of the loop like a question mark. The font simplifies them (`HEADS` in the script).

`judge` in `src/lib/writing.ts` compares a drawing with the letter. It catches lines drawn backwards, loops that turn the wrong way and other letters. It also follows the drawing point by point, so a skipped or reversed loop or a missing beak, as in ก, is refused and shown in yellow. Very small notches, such as those in the heads of ฃ ซ ฆ ฑ, can still be left out unnoticed.

## Space

GitHub Pages allows 1 GB per site. `npm run deploy` prints how much is used, warns from 500 MB and refuses from 950 MB. A class adds about 1 MB, nearly all of it sound. When space runs out, move `public/audio/lessons` to other storage: lesson files hold each sound's path, and `soundUrl` and `load` in `src/lib/sounds.ts` are the only places that turn a path into an address.

## Audio

- `public/audio/consonants/<slug>.mp3` says the letter's Thai name and its word, such as "กอ ไก่".
- `public/audio/vowels/<middle|high|low>/<slug>.mp3` says one syllable of the vowel table, such as กะ, ขะ or คะ. The four standalone vowels sit directly in `public/audio/vowels`.
- `public/audio/tones/<slug>.mp3` says one syllable for the Tones page. `<sound><vowel>-<tone>.mp3`, such as `daa-mid.mp3` or `bpuu-low.mp3`, serves every letter with that sound, so ด and ฎ share one. The five ก clips are cut from one take of "กา, ก่า, ก้า, ก๊า, ก๋า", because the voice says ก๊า alone with the wrong tone.

The letter table on the Tones page spells every letter with 28 vowels in every tone it can take, 3,672 syllables. 1,792 of them have a sound, and the rest show no speaker, because the voice service refuses many syllables that are not words. All five tones of า are recorded. ก, ข and ค, and letters that sound like them, also use the clips of the Vowels page. Another 39 clips are copies of lesson words that are a single plain syllable, such as ปู่; their pitch was measured again before they were copied. The other 767 are new: 167 are said by the voice as they stand, and 600 are a take of the same sound and vowel that was given the pitch of a checked clip. Each had to win, in the speech recogniser, against every other first sound and every other vowel, and to have the right length and pitch shape; those that did not were left out. No Thai speaker has checked them. น้ำ, เก้า, ได้ and ไม้ are said with a longer vowel than their spelling shows, so their clips are the real words: two come from the lessons, and the voice read ได้ and ไม้ as ด้าย and ม้าย, which sound the same (ม้าย was also given the pitch of ม้า). To add a sound, save it under the name above; `npm run build` lists it in `src/data/recorded.json`. The page fetches ahead only the sounds of the chosen letter.

The tone lines are the simple textbook shapes, not measurements (`src/components/ToneCurve.tsx`). They are drawn in time with the voice, so a new recording needs its start and length in `src/data/tones.ts`.

The clips are synthetic: Microsoft's Thai neural voice (Premwadee), through the unofficial `edge-tts` client. Check Microsoft's terms before any commercial use.

Some clips were edited, because the voice got them wrong or would not say them:

- Ten consonants (ก ฎ ฏ ผ ษ ฑ ณ ย ว ฮ) join a separately recorded name and word. The voice reads ผอ as an abbreviation, for example, so its name is พอ with a rising tone.
- About a third of the vowel syllables had their tone or length corrected, or were made from a syllable with the same sounds and another tone (ขู from คู).
- 24 of the tone syllables, among them every high tone except those of ก, ค, ช, ล and ว, took the right pitch from another clip, because the voice says ม้า or ป๊า alone without the final rise.

They were checked with a Thai speech recogniser and pitch measurements, not by a native speaker. The เ-อะ and เ-อ rows and ขู are the least certain: the recogniser confuses them with nearby vowels. It also takes งา and ง้า for น at times. To replace a clip, save a recording under the same file name.
