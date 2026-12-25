// Lists the clips in public/audio/tones for the site, which cannot look in the folder itself. `npm run build` runs it.
import { readdirSync, writeFileSync } from 'node:fs'

const slugs = readdirSync('public/audio/tones')
  .filter((name) => name.endsWith('.mp3'))
  .map((name) => name.slice(0, -4))
  .sort()
writeFileSync('src/data/recorded.json', `${JSON.stringify(slugs, null, 0).replaceAll(',', ',\n')}\n`)
