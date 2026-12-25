import type { Both } from './text'

export type ConsonantClass = 'middle' | 'high' | 'low'

export type Consonant = {
  letter: string
  /** Names the audio file, and the letter in links to the Write page. */
  slug: string
  class: ConsonantClass
  word: string
  /** What the audio says: the letter's Thai name, then its word. */
  spoken: string
  meaning: Both
  /** Burmese has no letter for the vowels ึ ือ เออ or for the sound f, so `my` keeps Latin letters there. */
  pronunciation: Both
}

const c = (
  letter: string,
  slug: string,
  cls: ConsonantClass,
  word: string,
  spoken: string,
  en: [meaning: string, pronunciation: string],
  my: [meaning: string, pronunciation: string],
): Consonant => ({
  letter,
  slug,
  class: cls,
  word,
  spoken,
  meaning: { en: en[0], my: my[0] },
  pronunciation: { en: en[1], my: my[1] },
})

// prettier-ignore
export const consonants: Consonant[] = [
  c('ก', 'kai', 'middle', 'ไก่', 'กอ ไก่', ['chicken', 'gor gai'], ['ကြက်', 'ကော ကိုင်']),
  c('จ', 'chan', 'middle', 'จาน', 'จอ จาน', ['plate', 'jor jaan'], ['ပန်းကန်ပြား', 'ကျော ကျန်း']),
  c('ด', 'dek', 'middle', 'เด็ก', 'ดอ เด็ก', ['child', 'dor dek'], ['ကလေး', 'ဒေါ ဒိတ်']),
  c('ต', 'tao', 'middle', 'เต่า', 'ตอ เต่า', ['turtle', 'dtor dtao'], ['လိပ်', 'တော တောင်']),
  c('บ', 'baimai', 'middle', 'ใบไม้', 'บอ ใบไม้', ['leaf', 'bor bai-mai'], ['သစ်ရွက်', 'ဘော ဘိုင်းမိုင်း']),
  c('ป', 'pla', 'middle', 'ปลา', 'ปอ ปลา', ['fish', 'bpor bplaa'], ['ငါး', 'ပေါ ပလား']),
  c('อ', 'ang', 'middle', 'อ่าง', 'ออ อ่าง', ['basin', 'or aang'], ['ဇလုံ', 'အော အန်']),
  c('ฎ', 'chada', 'middle', 'ชฎา', 'ดอ ชฎา', ['Thai dancer’s crown', 'dor cha-daa'], ['ထိုင်းသရဖူ', 'ဒေါ ချဒါး']),
  c('ฏ', 'patak', 'middle', 'ปฏัก', 'ตอ ปฏัก', ['ox-driving stick', 'dtor bpa-dtak'], ['နွားနှင်တံ', 'တော ပတတ်']),
  c('ข', 'khai', 'high', 'ไข่', 'ขอ ไข่', ['egg', 'khor khai'], ['ကြက်ဥ', 'ခေါ် ခိုင်']),
  c('ฃ', 'khuat', 'high', 'ขวด', 'ขอ ขวด', ['bottle', 'khor khuat'], ['ပုလင်း', 'ခေါ် ခူအတ်']),
  c('ฉ', 'ching', 'high', 'ฉิ่ง', 'ฉอ ฉิ่ง', ['small cymbals', 'chor ching'], ['လင်းကွင်းငယ်', 'ချော် ချင်']),
  c('ถ', 'thung', 'high', 'ถุง', 'ถอ ถุง', ['bag', 'thor thung'], ['အိတ်', 'ထော် ထွန်']),
  c('ฐ', 'than', 'high', 'ฐาน', 'ถอ ฐาน', ['base, stand', 'thor thaan'], ['အောက်ခံခုံ', 'ထော် ထန်']),
  c('ผ', 'phueng', 'high', 'ผึ้ง', 'ผอ ผึ้ง', ['bee', 'phor phueng'], ['ပျား', 'ဖော် phueng']),
  c('ฝ', 'fa', 'high', 'ฝา', 'ฝอ ฝา', ['lid', 'for faa'], ['အဖုံး', 'for faa']),
  c('ส', 'suea', 'high', 'เสือ', 'สอ เสือ', ['tiger', 'sor suea'], ['ကျား', 'ဆော် suea']),
  c('ศ', 'sala', 'high', 'ศาลา', 'สอ ศาลา', ['pavilion', 'sor saa-laa'], ['ဇရပ်', 'ဆော် ဆာလား']),
  c('ษ', 'ruesi', 'high', 'ฤๅษี', 'สอ ฤๅษี', ['hermit', 'sor rue-sii'], ['ရသေ့', 'ဆော် rue-ဆီ']),
  c('ห', 'hip', 'high', 'หีบ', 'หอ หีบ', ['chest (box)', 'hor hiip'], ['သေတ္တာ', 'ဟော် ဟစ်']),
  c('ค', 'khwai', 'low', 'ควาย', 'คอ ควาย', ['buffalo', 'khor khwaai'], ['ကျွဲ', 'ခေါ ခွိုင်း']),
  c('ฅ', 'khon', 'low', 'คน', 'คอ คน', ['person', 'khor khon'], ['လူ', 'ခေါ ခုန်း']),
  c('ฆ', 'rakhang', 'low', 'ระฆัง', 'คอ ระฆัง', ['bell', 'khor ra-khang'], ['ခေါင်းလောင်း', 'ခေါ ရခန်း']),
  c('ง', 'ngu', 'low', 'งู', 'งอ งู', ['snake', 'ngor nguu'], ['မြွေ', 'ငေါ ငူး']),
  c('ช', 'chang', 'low', 'ช้าง', 'ชอ ช้าง', ['elephant', 'chor chaang'], ['ဆင်', 'ချော ချန်း']),
  c('ซ', 'so', 'low', 'โซ่', 'ซอ โซ่', ['chain', 'sor soo'], ['ချိန်းကြိုး', 'ဆော ဆို့']),
  c('ฌ', 'choe', 'low', 'เฌอ', 'ชอ เฌอ', ['tree (old word)', 'chor choe'], ['သစ်ပင် (ရှေးစကား)', 'ချော choe']),
  c('ญ', 'ying', 'low', 'หญิง', 'ยอ หญิง', ['woman', 'yor ying'], ['အမျိုးသမီး', 'ယော ယင်']),
  c('ฑ', 'montho', 'low', 'มณโฑ', 'ทอ มณโฑ', ['Montho, a queen', 'thor mon-thoo'], ['ဒဿဂီရိရဲ့ မိဖုရား', 'ထော မုန်းထိုး']),
  c('ฒ', 'phuthao', 'low', 'ผู้เฒ่า', 'ทอ ผู้เฒ่า', ['old man', 'thor phuu-thao'], ['အဘိုးအို', 'ထော ဖူ့ထောင့်']),
  c('ณ', 'nen', 'low', 'เณร', 'นอ เณร', ['novice monk', 'nor neen'], ['ကိုရင်', 'နော နိန်း']),
  c('ท', 'thahan', 'low', 'ทหาร', 'ทอ ทหาร', ['soldier', 'thor tha-haan'], ['စစ်သား', 'ထော ထဟန်']),
  c('ธ', 'thong', 'low', 'ธง', 'ทอ ธง', ['flag', 'thor thong'], ['အလံ', 'ထော ထုံး']),
  c('น', 'nu', 'low', 'หนู', 'นอ หนู', ['mouse', 'nor nuu'], ['ကြွက်', 'နော နူ']),
  c('พ', 'phan', 'low', 'พาน', 'พอ พาน', ['tray with a stand', 'phor phaan'], ['ကလပ် (ဗန်း)', 'ဖော ဖန်း']),
  c('ฟ', 'fan', 'low', 'ฟัน', 'ฟอ ฟัน', ['tooth', 'for fan'], ['သွား', 'for fan']),
  c('ภ', 'samphao', 'low', 'สำเภา', 'พอ สำเภา', ['sailing ship (junk)', 'phor sam-phao'], ['ရွက်သင်္ဘော', 'ဖော ဆန်ဖောင်း']),
  c('ม', 'ma', 'low', 'ม้า', 'มอ ม้า', ['horse', 'mor maa'], ['မြင်း', 'မော မား']),
  c('ย', 'yak', 'low', 'ยักษ์', 'ยอ ยักษ์', ['giant', 'yor yak'], ['ဘီလူး', 'ယော ယတ်']),
  c('ร', 'ruea', 'low', 'เรือ', 'รอ เรือ', ['boat', 'ror ruea'], ['လှေ', 'ရော ruea']),
  c('ล', 'ling', 'low', 'ลิง', 'ลอ ลิง', ['monkey', 'lor ling'], ['မျောက်', 'လော လင်း']),
  c('ว', 'waen', 'low', 'แหวน', 'วอ แหวน', ['ring', 'wor waen'], ['လက်စွပ်', 'ဝေါ ဝယ်(န်)']),
  c('ฬ', 'chula', 'low', 'จุฬา', 'ลอ จุฬา', ['kite', 'lor ju-laa'], ['လေတံခွန်', 'လော ကျုလား']),
  c('ฮ', 'nokhuk', 'low', 'นกฮูก', 'ฮอ นกฮูก', ['owl', 'hor nok-huuk'], ['ဇီးကွက်', 'ဟော နို(က်)ဟု(က်)']),
]

export const classes: ConsonantClass[] = ['middle', 'high', 'low']
/** The letter that stands for its group in examples. */
export const sampleLetter: Record<ConsonantClass, string> = { middle: 'ก', high: 'ข', low: 'ค' }
export const inClass = (id: ConsonantClass) => consonants.filter((consonant) => consonant.class === id)
/** The order on the pages, which is also the order of the previous and next buttons. */
export const ordered = classes.flatMap(inClass)
export const letterAudio = ({ slug }: Consonant) => `audio/consonants/${slug}.mp3`

/** How to say the letter alone, without its word: กอ is gor or ကော. */
export const letterName = (letter: string): Both => {
  const { en, my } = consonants.find((consonant) => consonant.letter === letter)!.pronunciation
  return { en: en.split(' ')[0], my: my.split(' ')[0] }
}
