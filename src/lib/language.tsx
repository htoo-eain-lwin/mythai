import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Language = 'en' | 'my'

const text = {
  en: {
    consonants: 'Consonants',
    vowels: 'Vowels',
    all: 'All',
    middle: 'Middle',
    high: 'High',
    low: 'Low',
    middleClass: 'Middle Class',
    highClass: 'High Class',
    lowClass: 'Low Class',
    short: 'Short',
    long: 'Long',
    extra: 'Extra',
    standalone: 'Standalone',
    shortVowels: 'Short vowels',
    longVowels: 'Long vowels',
    extraVowels: 'Extra vowels',
    standaloneVowels: 'Standalone vowels',
    vowel: 'Vowel',
    tone: 'Tone',
    midTone: 'Mid',
    lowTone: 'Low',
    fallingTone: 'Falling',
    highTone: 'High',
    risingTone: 'Rising',
    play: 'Play',
    previousLetter: 'Previous letter',
    nextLetter: 'Next letter',
    language: 'Language',
    vowelHint: 'eu, euu: say “oo” with your lips spread, as in a smile. oe, ooe: like the vowel in “her”, without the r.',
    audioFailed: 'The sound could not be played. Check your connection and try again.',
    tones: 'Tones',
    fiveTones: 'One syllable, five tones',
    fiveTonesIntro: 'In Thai, the tune is part of the word: change it and you say a different word. Tap a syllable, hum its tune, then say it.',
    midOrLow: 'Mid or low? Both slope down a little. Low keeps sinking to the bottom of your voice.',
    highOrRising: 'High or rising? Both end by going up. Rising dips much lower first.',
    toneRules: 'Read the tone from the spelling',
    toneRulesIntro: 'Two things decide the tone: the class of the first letter, and what is written after it. Choose one of each to see and hear the result.',
    chooseClass: '1. First letter',
    classNames: 'Middle, high and low are only names of letter groups here, not tones.',
    seeLetters: 'See the letters in this group',
    chooseSpelling: '2. The rest of the syllable',
    withMark: 'With a tone mark: live or dead no longer matters.',
    withoutMark: 'No tone mark: is the syllable live or dead?',
    live: 'Live',
    dead: 'Dead',
    deadShort: 'Dead, short',
    deadLong: 'Dead, long',
    liveMeaning: 'you can keep humming it. It ends in a long vowel, or in m, n, ng, y or w.',
    deadMeaning: 'it stops at once. It ends in a short vowel, or in a k, p or t sound.',
    ek: 'mai ek',
    tho: 'mai tho',
    tri: 'mai tri',
    chattawa: 'mai chattawa',
    middleOnly: 'Middle only',
    notUsed: 'Not used',
    practiceSound: 'a practice sound, not a word',
    shortcuts: 'Easy to remember',
    shortcutTop: '◌๊ is always high and ◌๋ is always rising. Only middle class letters take them.',
    shortcutSame: 'Middle and high class work the same way with ◌่ (low) and ◌้ (falling).',
    shortcutLow: 'Low class is one tone further on: ◌่ is falling and ◌้ is high.',
    shortcutDead: 'Dead with no mark is low. Only low class differs: short is high, long is falling.',
    shortcutHo: 'A silent ห before a low class letter makes it follow the high class rules, as in หนู (mouse), which is rising.',
    allRules: 'All the rules in one table',
    drill: 'Listen and guess',
    drillIntro: 'Ten sounds. Listen, then choose the tune you heard.',
    question: 'Question',
    rightAnswers: 'Correct:',
    listen: 'Listen',
    whichTone: 'Which tone did you hear?',
    correct: 'Correct',
    youChose: 'You chose',
    compare: 'Tap any tone to compare.',
    nextQuestion: 'Next',
    startAgain: 'Start again',
    finalScore: 'You got',
  },
  my: {
    consonants: 'ဗျည်း',
    vowels: 'သရ',
    all: 'အားလုံး',
    middle: 'အလယ်သံ',
    high: 'အမြင့်သံ',
    low: 'အနိမ့်သံ',
    middleClass: 'အလယ်သံဗျည်းအုပ်စု',
    highClass: 'အမြင့်သံဗျည်းအုပ်စု',
    lowClass: 'အနိမ့်သံဗျည်းအုပ်စု',
    short: 'တို',
    long: 'ရှည်',
    extra: 'ထပ်ဆောင်း',
    standalone: 'သီးသန့်',
    shortVowels: 'သရတိုများ',
    longVowels: 'သရရှည်များ',
    extraVowels: 'ထပ်ဆောင်းသရများ',
    standaloneVowels: 'သီးသန့်သရများ',
    vowel: 'သရ',
    tone: 'အသံ',
    midTone: 'အလယ်',
    lowTone: 'အနိမ့်',
    fallingTone: 'အကျ',
    highTone: 'အမြင့်',
    risingTone: 'အတက်',
    play: 'ဖွင့်ရန်',
    previousLetter: 'ရှေ့ဗျည်း',
    nextLetter: 'နောက်ဗျည်း',
    language: 'ဘာသာစကား',
    vowelHint: 'eu, euu (ึ, ือ) = နှုတ်ခမ်းကို ပြုံးသလို ဖြန့်ပြီး “အူ” ဟု အသံထွက်ပါ။ oe, ooe (เออ) = နှုတ်ခမ်းကို မဝိုင်းဘဲ “အို” ဟု အသံထွက်ပါ။ မြန်မာစာတွင် ဤသရများ မရှိပါ။',
    audioFailed: 'အသံဖွင့်၍မရပါ။ အင်တာနက်ကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။',
    tones: 'အသံ',
    fiveTones: 'ဝဏ္ဏတစ်ခု၊ အသံ ငါးမျိုး',
    fiveTonesIntro: 'ထိုင်းဘာသာတွင် အသံအတက်အကျသည် စကားလုံး၏ အစိတ်အပိုင်း ဖြစ်သည်။ အသံပြောင်းလျှင် စကားလုံး ပြောင်းသွားသည်။ ဝဏ္ဏကို နှိပ်ပြီး နားထောင်ပါ၊ အသံအတက်အကျကို ညည်းကြည့်ပါ၊ ပြီးမှ လိုက်ဆိုပါ။',
    midOrLow: 'အလယ် လား၊ အနိမ့် လား။ နှစ်ခုလုံး အနည်းငယ် ကျသည်။ အနိမ့်က သင့်အသံ၏ အောက်ဆုံးအထိ ဆက်ကျသွားသည်။',
    highOrRising: 'အမြင့် လား၊ အတက် လား။ နှစ်ခုလုံး အဆုံးတွင် တက်သည်။ အတက်က အရင်ဆုံး ပိုနိမ့်အောင် ကျပြီးမှ တက်သည်။',
    toneRules: 'စာလုံးပေါင်းမှ အသံကို ဖတ်ရန်',
    toneRulesIntro: 'အသံကို အချက်နှစ်ချက်က ဆုံးဖြတ်သည်။ ပထမဗျည်း၏ အုပ်စုနှင့် ၎င်းနောက်တွင် ရေးထားသည့်အရာ ဖြစ်သည်။ တစ်ခုစီ ရွေးပြီး ရလဒ်ကို ကြည့်ပါ၊ နားထောင်ပါ။',
    chooseClass: '၁။ ပထမဗျည်း',
    classNames: 'ဤနေရာတွင် အလယ်သံ၊ အမြင့်သံ၊ အနိမ့်သံ ဆိုသည်မှာ ဗျည်းအုပ်စု၏ အမည်သာ ဖြစ်ပြီး အသံမျိုး မဟုတ်ပါ။',
    seeLetters: 'ဤအုပ်စု၏ ဗျည်းများ ကြည့်ရန်',
    chooseSpelling: '၂။ ဝဏ္ဏ၏ ကျန်အပိုင်း',
    withMark: 'အသံအမှတ် ပါလျှင် အမှတ်က ဆုံးဖြတ်သည်။ အရှင်၊ အသေ စဉ်းစားရန် မလိုပါ။',
    withoutMark: 'အသံအမှတ် မပါလျှင် အရှင်ဝဏ္ဏ လား၊ အသေဝဏ္ဏ လား ကြည့်ပါ။',
    live: 'အရှင်',
    dead: 'အသေ',
    deadShort: 'အသေ၊ တို',
    deadLong: 'အသေ၊ ရှည်',
    liveMeaning: 'အသံကို ဆက်ဆွဲ၍ ရသည်။ သရရှည် သို့မဟုတ် m, n, ng, y, w သံဖြင့် ဆုံးသည်။',
    deadMeaning: 'အသံ ချက်ချင်း ရပ်သွားသည်။ သရတို သို့မဟုတ် က်၊ ပ်၊ တ် (k, p, t) သံဖြင့် ဆုံးသည်။',
    ek: 'mai ek',
    tho: 'mai tho',
    tri: 'mai tri',
    chattawa: 'mai chattawa',
    middleOnly: 'အလယ်သံသာ',
    notUsed: 'မသုံးပါ',
    practiceSound: 'လေ့ကျင့်ရန် အသံသာ၊ စကားလုံး မဟုတ်ပါ',
    shortcuts: 'မှတ်ရလွယ်သော နည်းများ',
    shortcutTop: '◌๊ သည် အမြဲ အမြင့်၊ ◌๋ သည် အမြဲ အတက် ဖြစ်သည်။ အလယ်သံဗျည်းများတွင်သာ သုံးသည်။',
    shortcutSame: 'အလယ်သံနှင့် အမြင့်သံဗျည်းများသည် ◌่ (အနိမ့်) နှင့် ◌้ (အကျ) တွင် အတူတူ ဖြစ်သည်။',
    shortcutLow: 'အနိမ့်သံဗျည်းများသည် အသံတစ်ခု ကျော်သွားသည်။ ◌่ သည် အကျ၊ ◌้ သည် အမြင့် ဖြစ်သည်။',
    shortcutDead: 'အသံအမှတ် မပါသော အသေဝဏ္ဏသည် အနိမ့် ဖြစ်သည်။ အနိမ့်သံဗျည်းသာ ကွဲပြားသည်။ တိုလျှင် အမြင့်၊ ရှည်လျှင် အကျ ဖြစ်သည်။',
    shortcutHo: 'အနိမ့်သံဗျည်း၏ ရှေ့တွင် အသံမထွက်သော ห ပါလျှင် အမြင့်သံဗျည်း စည်းမျဉ်းအတိုင်း ထွက်သည်။ ဥပမာ หนู (ကြွက်) သည် အတက် ဖြစ်သည်။',
    allRules: 'စည်းမျဉ်းအားလုံး ဇယားတစ်ခုတည်းတွင်',
    drill: 'နားထောင်ပြီး ခန့်မှန်းပါ',
    drillIntro: 'အသံ ဆယ်ခု ရှိသည်။ နားထောင်ပြီး ကြားရသော အသံမျိုးကို ရွေးပါ။',
    question: 'မေးခွန်း',
    rightAnswers: 'မှန်:',
    listen: 'နားထောင်ရန်',
    whichTone: 'ဘယ်အသံကို ကြားရသလဲ။',
    correct: 'မှန်သည်',
    youChose: 'သင်ရွေးသည်မှာ',
    compare: 'နှိုင်းယှဉ်ရန် အသံတစ်ခုခုကို နှိပ်ပါ။',
    nextQuestion: 'ရှေ့သို့',
    startAgain: 'ပြန်စရန်',
    finalScore: 'ရမှတ်',
  },
} satisfies Record<Language, Record<string, string>>

export type TextKey = keyof (typeof text)['en']

const storageKey = 'mythai-language'

const readSaved = (): Language => {
  try {
    return localStorage.getItem(storageKey) === 'my' ? 'my' : 'en'
  } catch {
    return 'en'
  }
}

type LanguageContext = { language: Language; setLanguage: (language: Language) => void; t: (key: TextKey) => string }

const Context = createContext<LanguageContext | null>(null)

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(readSaved)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(storageKey, language)
    } catch {
      // Private browsing can block storage; the choice then lasts until the page closes.
    }
  }, [language])

  return <Context value={{ language, setLanguage, t: (key) => text[language][key] }}>{children}</Context>
}

export const useLanguage = () => {
  const context = useContext(Context)
  if (!context) throw new Error('useLanguage needs a LanguageProvider')
  return context
}
