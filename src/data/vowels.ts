export type VowelGroup = 'short' | 'long' | 'extra' | 'standalone'
export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'

export type Vowel = {
  /** Names the audio file. */
  slug: string
  group: VowelGroup
  /** The vowel with `-` where its consonant goes. */
  pattern: string
  sound: string
  /** Left out where Burmese has no such vowel (ึ, เออ): any spelling would teach the wrong sound. */
  soundMy?: string
}

const v = (slug: string, group: VowelGroup, pattern: string, sound: string, soundMy?: string): Vowel => ({
  slug, group, pattern, sound, soundMy,
})

// prettier-ignore
export const vowels: Vowel[] = [
  v('a', 'short', '-ะ', 'a', 'အ'),
  v('i', 'short', '-ิ', 'i', 'အိ'),
  v('eu', 'short', '-ึ', 'eu'),
  v('u', 'short', '-ุ', 'u', 'ဥ'),
  v('e', 'short', 'เ-ะ', 'e', 'အေ့'),
  v('ae', 'short', 'แ-ะ', 'ae', 'အဲ့'),
  v('o', 'short', 'โ-ะ', 'o', 'အို့'),
  v('aw', 'short', 'เ-าะ', 'aw', 'အော့'),
  v('oe', 'short', 'เ-อะ', 'oe'),
  v('ia', 'short', 'เ-ียะ', 'ia', 'အီရ'),
  v('eua', 'short', 'เ-ือะ', 'eua'),
  v('ua', 'short', '-ัวะ', 'ua', 'အူဝ'),
  v('aa', 'long', '-า', 'aa', 'အား'),
  v('ii', 'long', '-ี', 'ii', 'အီး'),
  v('euu', 'long', '-ือ', 'euu'),
  v('uu', 'long', '-ู', 'uu', 'ဦး'),
  v('ee', 'long', 'เ-', 'ee', 'အေး'),
  v('aae', 'long', 'แ-', 'aae', 'အဲ'),
  v('oo', 'long', 'โ-', 'oo', 'အိုး'),
  v('aaw', 'long', '-อ', 'aaw', 'အော'),
  v('ooe', 'long', 'เ-อ', 'ooe'),
  v('iia', 'long', 'เ-ีย', 'iia', 'အီးရား'),
  v('euua', 'long', 'เ-ือ', 'euua'),
  v('uua', 'long', '-ัว', 'uua', 'အူးဝါး'),
  v('am', 'extra', '-ำ', 'am', 'အမ်း'),
  v('ai-mai-muan', 'extra', 'ใ-', 'ai', 'အိုင်း'),
  v('ai-mai-malai', 'extra', 'ไ-', 'ai', 'အိုင်း'),
  v('ao', 'extra', 'เ-า', 'ao', 'အောင်း'),
  v('reu', 'standalone', 'ฤ', 'reu'),
  v('reuu', 'standalone', 'ฤๅ', 'reuu'),
  v('leu', 'standalone', 'ฦ', 'leu'),
  v('leuu', 'standalone', 'ฦๅ', 'leuu'),
]

/** The tone of a bare syllable, by consonant class. A short open vowel makes a dead syllable; the rest are live. */
export const groupTones: Record<Exclude<VowelGroup, 'standalone'>, [middle: Tone, high: Tone, low: Tone]> = {
  short: ['low', 'low', 'high'],
  long: ['mid', 'rising', 'mid'],
  extra: ['mid', 'rising', 'mid'],
}

/** Puts a consonant into a vowel pattern: withConsonant('เ-ีย', 'ก') is 'เกีย'. */
export const withConsonant = (pattern: string, consonant: string) => pattern.replace('-', consonant)
