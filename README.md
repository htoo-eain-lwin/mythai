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
- `public/audio/tones/<slug>.mp3` says the ten syllables at the top of the Tones page. The five ก clips are cut from one take of "กา, ก่า, ก้า, ก๊า, ก๋า", because the voice says ก๊า alone with the wrong tone.

The letter table on the Tones page spells the 27 everyday letters, one for each sound of a group, with the 12 long vowels and am, ai and ao, in every tone they can take: 1,520 syllables. The rare letters, such as ฒ and ฃ, are only on the Consonants page. Its clips are `public/audio/syllables/<sound><vowel>-<tone>.mp3`, such as `daa-mid.mp3`; letters that sound the same share them. The page fetches ahead only those of the chosen letter.

The table has a voice of its own, Microsoft's male Thai voice (Niwat), because Premwadee will not say many syllables that are not real words. Each sound and vowel is one recording, the take that a speech recogniser understood best. The five tones were then put on it by changing its pitch, because the voice alone lets a mid tone fall almost like a low one. No Thai speaker has checked them. The recogniser is weak on lone syllables, above all those that start with ป, ม, ง, ฝ or ฟ.

น้ำ, เก้า, ได้, ไม้, ใต้, เช้า and เท้า are said with a longer vowel than their spelling shows, so theirs were made from a long syllable (ด้าย for ได้).

The tone lines are the simple textbook shapes, not measurements (`src/components/ToneCurve.tsx`). They are drawn in time with the voice, so a new recording needs its start and length in `src/data/tones.ts`.

The clips are synthetic: Microsoft's Thai neural voices (Premwadee, and Niwat in the letter table), through the unofficial `edge-tts` client. Check Microsoft's terms before any commercial use.

Some clips were edited, because the voice got them wrong or would not say them:

- Ten consonants (ก ฎ ฏ ผ ษ ฑ ณ ย ว ฮ) join a separately recorded name and word. The voice reads ผอ as an abbreviation, for example, so its name is พอ with a rising tone.
- About a third of the vowel syllables had their tone or length corrected, or were made from a syllable with the same sounds and another tone (ขู from คู).

They were checked with a Thai speech recogniser and pitch measurements, not by a native speaker. The เ-อะ and เ-อ rows and ขู are the least certain: the recogniser confuses them with nearby vowels. To replace a clip, save a recording under the same file name.
