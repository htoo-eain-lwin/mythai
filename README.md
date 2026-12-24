# My Thai

Learn the 44 Thai consonants and 32 vowels with sound and English or Burmese meanings, plus the five tones.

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

## Audio

- `public/audio/consonants/<slug>.mp3` says the letter's Thai name and its word, such as "กอ ไก่".
- `public/audio/vowels/<middle|high|low>/<slug>.mp3` says one syllable of the vowel table, such as กะ, ขะ or คะ. The four standalone vowels sit directly in `public/audio/vowels`.
- `public/audio/tones/<slug>.mp3` says one syllable for the Tones page. `<sound>aa-<tone>.mp3` serves every letter with that sound, so ด and ฎ share `daa-mid.mp3`. The five ก clips are cut from one take of "กา, ก่า, ก้า, ก๊า, ก๋า", because the voice says ก๊า alone with the wrong tone.

The tone lines are the simple textbook shapes, not measurements (`src/components/ToneCurve.tsx`). They are drawn in time with the voice, so a new recording needs its start and length in `src/data/tones.ts`.

The clips are synthetic: Microsoft's Thai neural voice (Premwadee), through the unofficial `edge-tts` client. Check Microsoft's terms before any commercial use.

Some clips were edited, because the voice got them wrong or would not say them:

- Ten consonants (ก ฎ ฏ ผ ษ ฑ ณ ย ว ฮ) join a separately recorded name and word. The voice reads ผอ as an abbreviation, for example, so its name is พอ with a rising tone.
- About a third of the vowel syllables had their tone or length corrected, or were made from a syllable with the same sounds and another tone (ขู from คู).
- 24 of the tone syllables, among them every high tone except those of ก, ค, ช, ล and ว, took the right pitch from another clip, because the voice says ม้า or ป๊า alone without the final rise.

They were checked with a Thai speech recogniser and pitch measurements, not by a native speaker. The เ-อะ and เ-อ rows and ขู are the least certain: the recogniser confuses them with nearby vowels. It also takes งา and ง้า for น at times. To replace a clip, save a recording under the same file name.
