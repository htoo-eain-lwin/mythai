// Writes public/images/*.svg: Fluent Emoji (MIT) where one exists, a small hand-drawn picture where none does.
// Run: node scripts/build-images.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const { icons } = JSON.parse(readFileSync('node_modules/@iconify-json/fluent-emoji-flat/icons.json', 'utf8'))

const emoji = {
  kai: 'chicken', chan: 'fork-and-knife-with-plate', dek: 'child', tao: 'turtle', baimai: 'leaf-fluttering-in-wind',
  pla: 'fish', khai: 'egg', khuat: 'bottle-with-popping-cork', thung: 'shopping-bags', phueng: 'honeybee',
  suea: 'tiger', khwai: 'water-buffalo', khon: 'person-standing', rakhang: 'bell', ngu: 'snake', chang: 'elephant',
  so: 'chains', choe: 'deciduous-tree', ying: 'woman', montho: 'princess', phuthao: 'old-man',
  thahan: 'military-helmet', thong: 'triangular-flag', nu: 'mouse', fan: 'tooth', ma: 'horse', yak: 'ogre',
  ruea: 'sailboat', ling: 'monkey', waen: 'ring', chula: 'kite', nokhuk: 'owl', ruesi: 'person-in-lotus-position',
}

const drawn = {
  ang: '<path d="M4 13h24l-3 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#5BA4E6"/><path d="m5 17 .7 3h20.6l.7-3z" fill="#3D86CC"/><ellipse cx="16" cy="13" rx="13" ry="4" fill="#7DBBF2"/><ellipse cx="16" cy="13" rx="10.5" ry="2.7" fill="#D5EEFF"/>',
  chada: '<path d="M16 1l1.6 8h-3.200z" fill="#FFD34D"/><path d="M13.600 9h4.800l1.200 5h-7.200z" fill="#F9B529"/><path d="M12 14h8l2 6H10z" fill="#FFD34D"/><path d="M9.500 20h13l1.500 7H8z" fill="#F9B529"/><path d="M8 22c-3 0-4.500-2-4.500-5 2 1 4 2 5.500 2zM24 22c3 0 4.500-2 4.500-5-2 1-4 2-5.500 2z" fill="#E58E1A"/><rect x="7" y="27" width="18" height="3" rx="1.500" fill="#E58E1A"/><circle cx="16" cy="23.500" r="1.800" fill="#E5384F"/><circle cx="11.700" cy="24" r="1" fill="#2F7FD0"/><circle cx="20.300" cy="24" r="1" fill="#2F7FD0"/><circle cx="16" cy="17" r="1.200" fill="#E5384F"/>',
  ching: '<path d="M9 13C9 4 23 4 23 13" stroke="#E5384F" stroke-width="1.500" stroke-linecap="round"/><path d="M2 21c0-4 3-8 7-8s6 4 6 8z" fill="#F9B529"/><rect x="1" y="20" width="14.500" height="2.500" rx="1.250" fill="#D98A1C"/><path d="M17 21c0-4 2-8 6-8s7 4 7 8z" fill="#FFC94A"/><rect x="16.500" y="20" width="14.500" height="2.500" rx="1.250" fill="#D98A1C"/><circle cx="9" cy="13" r="1.400" fill="#B96F10"/><circle cx="23" cy="13" r="1.400" fill="#B96F10"/><path d="M13 26l-1 3M16 26v3M19 26l1 3" stroke="#B4ACBC" stroke-width="1.300" stroke-linecap="round"/>',
  fa: '<path d="M4 21C4 13 9 9 16 9s12 4 12 12z" fill="#B9C2CC"/><path d="M7.500 18c.8-3 3-5 6-5.800" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/><rect x="2" y="20.500" width="28" height="3.500" rx="1.750" fill="#7E8A97"/><path d="M14.800 6.500h2.400v3h-2.400z" fill="#5A6470"/><rect x="12" y="4" width="8" height="3.200" rx="1.600" fill="#3D454E"/>',
  hip: '<path d="M3 13c0-4 2-7 6-7h14c4 0 6 3 6 7z" fill="#A9683C"/><rect x="3" y="14" width="26" height="13" rx="1.500" fill="#8C5230"/><path d="M3 12.500h26V15H3zM7 6.400h3V27H7zM22 6.400h3V27h-3z" fill="#F9B529"/><rect x="13" y="12" width="6" height="7" rx="1" fill="#FFD34D"/><circle cx="16" cy="14.800" r="1.100" fill="#5B341C"/><path d="M15.500 15h1v2.500h-1z" fill="#5B341C"/>',
  nen: '<path d="M4 31c0-7 5-10 12-10s12 3 12 10z" fill="#F58220"/><path d="M9 22.200 23 31h-7L6.500 24z" fill="#D9660F"/><rect x="13" y="17" width="6" height="6" rx="2.500" fill="#EBA878"/><circle cx="7.500" cy="12.500" r="2" fill="#EBA878"/><circle cx="24.500" cy="12.500" r="2" fill="#EBA878"/><circle cx="16" cy="11.500" r="8.500" fill="#F7BC8D"/><circle cx="13" cy="12" r="1.100" fill="#402A32"/><circle cx="19" cy="12" r="1.100" fill="#402A32"/><path d="M13 15.300c1.800 1.600 4.200 1.600 6 0" stroke="#402A32" stroke-width="1.100" stroke-linecap="round"/>',
  patak: '<path d="M5 28 22 9" stroke="#9B5F3C" stroke-width="2.600" stroke-linecap="round"/><path d="m9 22.500 2 1.800M13 18l2 1.800" stroke="#6E3F24" stroke-width="1.200"/><path d="M29 2c.3 4.500-1.500 7.700-5.300 9.400l-3-2.700C22 5 24.700 2.800 29 2z" fill="#A7B0BA"/><path d="M29 2 22 10" stroke="#79848F" stroke-width=".9"/><path d="M22.500 11c2 1.800 1.800 4.600-.8 5.500" stroke="#79848F" stroke-width="1.700" stroke-linecap="round"/>',
  phan: '<path d="M3 8h26c-1 6-6 9-13 9S4 14 3 8z" fill="#F9B529"/><ellipse cx="16" cy="8" rx="13" ry="3" fill="#FFE08A"/><ellipse cx="16" cy="8" rx="10" ry="1.900" fill="#E9A21F"/><path d="M14 16.500h4l1 5h-6z" fill="#E58E1A"/><path d="M12.500 21h7c3 1 4.500 3 5 6h-17c.5-3 2-5 5-6z" fill="#F9B529"/><rect x="6.500" y="26.500" width="19" height="2.500" rx="1.250" fill="#D98A1C"/>',
  sala: '<path d="M16 2l1 4h-2z" fill="#F9B529"/><path d="M16 5l7 7H9z" fill="#D9364A"/><path d="M8 11h16l6 6H2z" fill="#B92538"/><rect x="2" y="16.500" width="28" height="2" rx="1" fill="#F9B529"/><path d="M5 18.500h2.500V27H5zM12 18.500h2V27h-2zM18 18.500h2V27h-2zM24.500 18.500H27V27h-2.500z" fill="#A9683C"/><path d="M3 26h26v2H3z" fill="#D9A066"/><rect x="1.500" y="28" width="29" height="2" rx=".8" fill="#A9683C"/>',
  samphao: '<path d="M10 4v18M20 6v16" stroke="#6E3F24" stroke-width="1.400"/><path d="M10 4c4 1 6 3 6.500 6s0 7-.5 10H6c-1-5 0-11 4-16z" fill="#E5533D"/><path d="M6.200 9h10M5.500 13h11.200M5.500 17h11" stroke="#B5331F"/><path d="M20 7c3 1 5 3 5.300 6s0 5-.3 7h-6.500z" fill="#F0705A"/><path d="M19.500 12h5.600M19 16h6.400" stroke="#B5331F"/><path d="M2 20c3 2 6 2 9 2h11c3 0 5-1 8-4-.5 6-3 10-6 10H9c-4 0-6-3-7-8z" fill="#8C5230"/><path d="M3 23.500c8 1.500 17 1.500 25.500-.5" stroke="#5B341C" stroke-width="1.100"/><path d="M1 29c2.500-1.500 5-1.500 7.500 0s5 1.500 7.500 0 5-1.500 7.500 0 5 1.500 7.500 0v2H1z" fill="#5BB6F0"/>',
  than: '<path d="M9 5h14v5H9z" fill="#D8DDE3"/><rect x="7" y="3" width="18" height="3" rx="1" fill="#C9D0D8"/><path d="M11 10h10v10H11z" fill="#B9C2CC"/><path d="M13.500 11v8M16 11v8M18.500 11v8" stroke="#939EAA"/><rect x="7" y="20" width="18" height="4" rx="1" fill="#C9D0D8"/><rect x="3" y="24" width="26" height="5" rx="1" fill="#A7B0BA"/>',
}

mkdirSync('public/images', { recursive: true })
const write = (name, body) =>
  writeFileSync(`public/images/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">${body}</svg>\n`)

for (const [name, icon] of Object.entries(emoji)) {
  if (!icons[icon]) throw new Error(`No emoji called ${icon}`)
  write(name, icons[icon].body)
}
for (const [name, body] of Object.entries(drawn)) write(name, body)
console.log(`${Object.keys(emoji).length + Object.keys(drawn).length} pictures written`)
