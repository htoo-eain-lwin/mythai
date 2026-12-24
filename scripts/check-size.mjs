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
if (size >= warnAt) console.warn(`WARNING: over ${warnAt} MB. Plan to move the sounds to other storage; see README.`)
