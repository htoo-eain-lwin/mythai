# My Thai

Learn the 44 Thai consonants and 32 vowels with pictures, sound, and English or Burmese meanings, plus the five tones.

Built with React, Vite and Tailwind CSS.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`. It is a single-page app, so the host must serve `index.html` for unknown paths.

## Audio

- `public/audio/consonants/<slug>.mp3` says the letter's Thai name and its word, such as "กอ ไก่".
- `public/audio/vowels/<middle|high|low>/<slug>.mp3` says one syllable of the vowel table, such as กะ, ขะ or คะ. The four standalone vowels sit directly in `public/audio/vowels`.
- `public/audio/tones/<slug>.mp3` says one syllable for the Tones page. The five ก clips are cut from one take of "กา, ก่า, ก้า, ก๊า, ก๋า", because the voice says ก๊า alone with the wrong tone.

The Tones page draws the pitch measured in each clip (`src/data/tones.ts`), so a new recording needs new numbers there.

The clips are synthetic: Microsoft's Thai neural voice (Premwadee), through the unofficial `edge-tts` client. Check Microsoft's terms before any commercial use.

Some clips were edited, because the voice got them wrong or would not say them:

- Ten consonants (ก ฎ ฏ ผ ษ ฑ ณ ย ว ฮ) join a separately recorded name and word. The voice reads ผอ as an abbreviation, for example, so its name is พอ with a rising tone.
- About a third of the vowel syllables had their tone or length corrected, or were made from a syllable with the same sounds and another tone (ขู from คู).

They were checked with a Thai speech recogniser and pitch measurements, not by a native speaker. The เ-อะ and เ-อ rows and ขู are the least certain: the recogniser confuses them with nearby vowels. To replace a clip, save a recording under the same file name.

## Pictures

`npm run images` rebuilds `public/images`. Most are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT); the rest are drawn in `scripts/build-images.mjs`.
