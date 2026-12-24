// Says how much of GitHub Pages' 1 GB the built site uses. Usage: node scripts/check-size.mjs [folder]
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const MB = 1024 * 1024
const limit = 1000
const warnAt = 500
const stopAt = 950

const folder = process.argv[2] ?? 'dist'
const files = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
const size = files.reduce((total, { parentPath, name }) => total + statSync(join(parentPath, name)).size, 0) / MB

console.log(`Site size: ${size.toFixed(1)} MB in ${files.length} files, ${((size / limit) * 100).toFixed(1)}% of what GitHub Pages allows`)
if (size >= stopAt) {
  console.error(`STOPPED: over ${stopAt} MB, and GitHub Pages allows ${limit} MB. Move the sounds to other storage before publishing more; see README.`)
  process.exit(1)
}
// On standard output, where the nightly publish script reads it.
if (size >= warnAt) console.log(`WARNING: over ${warnAt} MB. Tell the site's owner it is time to plan moving the sounds to other storage; see README.`)
