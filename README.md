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

`npm run deploy` builds the site and pushes it to the `gh-pages` branch, which GitHub Pages serves at <https://htoo-eain-lwin.github.io/mythai/>. Pushing to `main` does not update that site.

`npm run build` alone builds the site for the root of an address, as Cloudflare Pages needs it: build command `npm run build`, output folder `dist`. A Pages project connected to this repository publishes every push to `main` by itself. Cloudflare's free plan takes 20,000 files per site and 25 MB per file.

`npm run build` writes the site to `dist/`. It copies `index.html` to one file per page, because GitHub Pages only serves files that exist; a new page needs adding to that list in `package.json`.

## Find your way

- `src/data/` holds what is taught, and where each sound file is. `src/data/text.ts` holds every other text on the pages, in both languages.
- `src/components/` has one `...Page.tsx` file per tab, and the parts they are made of.
- `src/lib/` holds the rest: sound, search, the quiz, colours, and how a drawn letter is judged.

`npm run lint` has to pass without warnings.

## Lessons

Each recording of a class is one file in `src/data/lessons/`, named `<date>_<number>.json`. The page does not show the dates: `src/data/topics.ts` gives every word a place in a topic, such as Food or Time, and in one of its parts.

After adding a lesson, put its new words in `src/data/topics.ts`, spelled as in the lesson file. Until then they show under "New words" at the top of the page. Keep a part to about ten words, because it is learned in one go. A word belongs in one part only.

Words with `"sure": false` stay off the site. They can have a place in a topic already, and appear there once they are confirmed.

All words together are one download of about 45 KB, fetched after the first page has loaded. The sounds of a topic are fetched when it is opened.

Each part ends in a quiz (`src/components/Quiz.tsx`). Its wrong answers come from the same topic, and words that share a meaning are never offered together (`src/lib/quiz.ts`).

Nothing about a learner is saved, only the chosen language. Progress would be lost with the browser's data, so it waits for a database.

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
- `public/audio/syllables/<sound><vowel>-<tone>.mp3`, such as `daa-mid.mp3`, says one syllable for the Tones page. Letters that sound the same share it, and the ten syllables at the top of the page use the same clips.

The letter table on the Tones page spells the 27 everyday letters, one for each sound of a group, with the 12 long vowels and am, ai and ao, in every tone they can take: 1,520 syllables. The rare letters, such as ฒ and ฃ, are only on the Consonants page. The page fetches ahead only those of the chosen letter.

The site has two synthetic voices. The lessons use Iapetus, a voice of Google's Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`). All other sounds are Niwat, Microsoft's male Thai voice, through the unofficial `edge-tts` client. Check the terms of both before any commercial use. Niwat was chosen because he says every syllable, also those that are not real words. No Thai speaker has checked the sounds.

- **Letter table:** each sound and vowel is one recording, the take that a speech recogniser understood best. Its mid, low, falling and rising tones were put on it by changing the pitch, because the voice alone lets a mid tone fall almost like a low one. Their shapes come from recordings of a female voice. High tones are his own, untouched, except 30 that he hardly raises: those follow the pitch of his ค้า.
- **น้ำ, เก้า, ได้, ไม้, ใต้, เช้า and เท้า** are said with a longer vowel than their spelling shows. เก้า, ได้ and ใต้ were made from a long syllable (ดาย for ได้); the others are his own.
- **Vowels:** the long ones, am, ai and ao are clips of the letter table. The short ones are recordings of their own.
- **Consonants:** the letter's name comes from the letter table, followed by a recording of its word.
- **Lessons:** recordings of the whole word or sentence. About 56 words went into one request, with `<long pause>` between them and the style "speaking slowly and clearly". The recording was then cut at its pauses, and each piece matched to its word by the recogniser. Eight words that Gemini did not say clearly are still Niwat: พูดเบาๆ, ยำ, กับ, ผ้าถุง, โบ, ไหว้พระ, อา and บ้า.

The recogniser is weak on lone syllables, above all those that start with ป, ม, ง, ฝ or ฟ. To replace a clip, save a recording under the same file name.

The tone lines are the simple textbook shapes, not measurements (`src/components/ToneCurve.tsx`). They are drawn in time with the voice, so a new recording needs its start and length in `src/data/tones.ts`.
