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
    middleClass: 'Middle class',
    highClass: 'High class',
    lowClass: 'Low class',
    short: 'Short',
    long: 'Long',
    extra: 'am, ai, ao',
    standalone: 'reu, leu',
    shortVowels: 'Short vowels',
    longVowels: 'Long vowels',
    extraVowels: 'Vowels am, ai, ao',
    standaloneVowels: 'Vowels reu, leu',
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
    vowelHint: 'eu and euu: say “oo”, but with your lips spread as if you were smiling. oe and ooe: like the vowel in “her”, without the r.',
    audioFailed: 'The sound did not play. Check your internet connection and try again.',
    tones: 'Tones',
    lessons: 'Lessons',
    toneColors: 'Tone colours',
    notChecked: 'Not checked yet',
    fiveTones: 'One syllable, five tones',
    fiveTonesIntro: 'In Thai, a different tone makes a different word. Tap a syllable, listen to how the voice goes up or down, then say it yourself.',
    midOrLow: 'Mid or low? Both drift down a little, but low sinks deeper.',
    highOrRising: 'High or rising? Both go up at the end, but rising dips much lower first.',
    letterTones: 'Tones, letter by letter',
    letterTonesIntro: 'Choose a letter class, then tap along a row and repeat each one. The line above each column shows how the voice moves.',
    toneRules: 'How the spelling tells you the tone',
    toneRulesIntro: 'The tone depends on two things: the class of the first letter, and the rest of the syllable. Choose one of each to see and hear the tone.',
    chooseClass: '1. First letter',
    classNames: 'Here, middle, high and low are classes (groups) of letters, not tones.',
    seeLetters: 'See the letters in this class',
    chooseSpelling: '2. Rest of the syllable',
    withMark: 'With a tone mark: look only at the mark and the letter class.',
    withoutMark: 'Without a tone mark: check whether the syllable is live or dead.',
    live: 'Live',
    dead: 'Dead',
    deadShort: 'Dead, short',
    deadLong: 'Dead, long',
    liveMeaning: 'you can hold the sound. It ends in a long vowel, or in m, n, ng, y or w.',
    deadMeaning: 'the sound is cut off. It ends in a short vowel, or in a k, p or t sound. “Short” and “long” describe the vowel.',
    ek: 'mai ek',
    tho: 'mai tho',
    tri: 'mai tri',
    chattawa: 'mai chattawa',
    middleOnly: 'Not used',
    notUsed: 'Not used',
    practiceSound: 'for practice only',
    shortcuts: 'Tips for remembering',
    shortcutTop: '◌๊ is always high and ◌๋ is always rising. They are used only with middle class letters.',
    shortcutSame: 'With middle and high class letters, the marks work the same way: ◌่ is low and ◌้ is falling.',
    shortcutLow: 'Low class letters are different: ◌่ is falling (not low) and ◌้ is high (not falling).',
    shortcutDead: 'A dead syllable with no mark is low. After a low class letter it is different: a short vowel makes it high, a long vowel makes it falling.',
    shortcutHo: 'A silent ห in front of a low class letter makes it follow the high class rules. That is why หนู (mouse) is rising.',
    allRules: 'All the rules in one table',
    drill: 'Listen and guess',
    drillIntro: 'Ten sounds. Listen to each one and choose the tone you hear.',
    question: 'Question',
    rightAnswers: 'Correct:',
    listen: 'Listen',
    whichTone: 'Which tone did you hear?',
    correct: 'Correct',
    youChose: 'You chose',
    compare: 'Tap the tones to compare them.',
    nextQuestion: 'Next',
    startAgain: 'Start again',
    finalScore: 'Your score:',
  },
  my: {
    consonants: 'ဗျည်း',
    vowels: 'သရ',
    all: 'အားလုံး',
    middle: 'အလယ်သံ',
    high: 'အမြင့်သံ',
    low: 'အနိမ့်သံ',
    middleClass: 'အလယ်သံဗျည်း',
    highClass: 'အမြင့်သံဗျည်း',
    lowClass: 'အနိမ့်သံဗျည်း',
    short: 'တို',
    long: 'ရှည်',
    extra: 'am, ai, ao',
    standalone: 'reu, leu',
    shortVowels: 'သရတို',
    longVowels: 'သရရှည်',
    extraVowels: 'am, ai, ao သရများ',
    standaloneVowels: 'reu, leu သရများ',
    vowel: 'သရ',
    tone: 'အသံ',
    midTone: 'အလယ်',
    lowTone: 'အနိမ့်',
    fallingTone: 'အကျ',
    highTone: 'အမြင့်',
    risingTone: 'အတက်',
    play: 'နားထောင်ပါ',
    previousLetter: 'အရင်ဗျည်း',
    nextLetter: 'နောက်ဗျည်း',
    language: 'ဘာသာစကား',
    vowelHint: 'eu, euu (อึ, อือ) ကို “အူ” လို ထွက်ပါ၊ ဒါပေမဲ့ နှုတ်ခမ်းကို မစူဘဲ ပြုံးသလို ဖြန့်ထားပါ။ oe, ooe (เออะ, เออ) ကို “အို” လို ထွက်ပါ၊ ဒါပေမဲ့ နှုတ်ခမ်းကို ဝိုင်းမထားပါနဲ့။ ဒီအသံတွေ မြန်မာစာမှာ မရှိလို့ အင်္ဂလိပ်စာလုံးနဲ့ ပြထားပါတယ်။',
    audioFailed: 'အသံ ဖွင့်လို့ မရပါဘူး။ အင်တာနက်လိုင်းကို စစ်ပြီး ထပ်နှိပ်ကြည့်ပါ။',
    tones: 'အသံ',
    lessons: 'သင်ခန်းစာ',
    toneColors: 'အသံအလိုက် အရောင်',
    notChecked: 'မစစ်ရသေးပါ',
    fiveTones: 'စာလုံးတစ်လုံး၊ အသံ ငါးမျိုး',
    fiveTonesIntro: 'ထိုင်းစကားမှာ အသံ အတက်အကျ ပြောင်းရင် အဓိပ္ပာယ်လည်း ပြောင်းသွားပါတယ်။ စာလုံးကို နှိပ်ပြီး အသံ ဘယ်လို တက်သလဲ၊ ဘယ်လို ကျသလဲ နားထောင်ပါ။ ပြီးရင် လိုက်ဆိုကြည့်ပါ။',
    midOrLow: '“အလယ်” နဲ့ “အနိမ့်” ဘာကွာလဲ။ နှစ်မျိုးလုံး နည်းနည်း ကျသွားပေမဲ့ “အနိမ့်” က ပိုနိမ့်တဲ့အထိ ဆင်းသွားပါတယ်။',
    highOrRising: '“အမြင့်” နဲ့ “အတက်” ဘာကွာလဲ။ နှစ်မျိုးလုံး အဆုံးမှာ တက်ပေမဲ့ “အတက်” က အရင် အများကြီး နိမ့်သွားပြီးမှ ပြန်တက်ပါတယ်။',
    letterTones: 'ဗျည်းအလိုက် အသံများ',
    letterTonesIntro: 'ဗျည်းအုပ်စု တစ်ခု ရွေးပါ။ ပြီးရင် ဗျည်းတစ်လုံးရဲ့ အတန်းကို ဘယ်ကနေ ညာကို တစ်ခုချင်း နှိပ်ပြီး လိုက်ဆိုပါ။ အပေါ်ဆုံးက မျဉ်းတွေက အသံ အတက်အကျကို ပြတာပါ။',
    toneRules: 'စာလုံးကြည့်ပြီး အသံသိနည်း',
    toneRulesIntro: 'အချက်နှစ်ချက် ကြည့်ရင် ဘယ်အသံလဲ သိနိုင်ပါတယ်။ ရှေ့ဆုံးဗျည်းရဲ့ အုပ်စုနဲ့ စာလုံးရဲ့ ကျန်တဲ့အပိုင်းပါ။ တစ်ခုစီ ရွေးပြီး ဘယ်အသံ ထွက်လဲ နားထောင်ကြည့်ပါ။',
    chooseClass: '၁။ ရှေ့ဆုံးဗျည်း',
    classNames: 'ဒီမှာ အလယ်သံ၊ အမြင့်သံ၊ အနိမ့်သံ ဆိုတာ ဗျည်းအုပ်စုတွေရဲ့ နာမည်ပါ။ အသံငါးမျိုးထဲက “အလယ်”၊ “အမြင့်”၊ “အနိမ့်” ကို ပြောတာ မဟုတ်ပါဘူး။',
    seeLetters: 'ဒီအုပ်စုထဲက ဗျည်းတွေ ကြည့်ပါ',
    chooseSpelling: '၂။ ကျန်တဲ့အပိုင်း',
    withMark: 'အသံအမှတ် ပါရင် အမှတ်နဲ့ ဗျည်းအုပ်စုကိုပဲ ကြည့်ပါ။',
    withoutMark: 'အသံအမှတ် မပါရင် စာလုံးက အရှင်လား၊ အသေလား ကြည့်ပါ။',
    live: 'အရှင်',
    dead: 'အသေ',
    deadShort: 'အသေ၊ တို',
    deadLong: 'အသေ၊ ရှည်',
    liveMeaning: 'အသံကို ဆွဲထားလို့ ရပါတယ်။ သရရှည် ဒါမှမဟုတ် m, n, ng, y, w သံနဲ့ ဆုံးပါတယ်။',
    deadMeaning: 'အသံက ချက်ချင်း ပြတ်သွားပါတယ်။ သရတို ဒါမှမဟုတ် က်၊ ပ်၊ တ် (k, p, t) သံနဲ့ ဆုံးပါတယ်။ “တို” နဲ့ “ရှည်” က သရ အတိုအရှည်ကို ပြောတာပါ။',
    ek: 'မိုင်း အေ့',
    tho: 'မိုင်း ထိုး',
    tri: 'မိုင်း တရီး',
    chattawa: 'မိုင်း ကျတ်တ\u2060ဝါး',
    middleOnly: 'မသုံးဘူး',
    notUsed: 'မသုံးဘူး',
    practiceSound: 'လေ့ကျင့်ဖို့ သက်သက်ပါ',
    shortcuts: 'အလွယ်မှတ်နည်း',
    shortcutTop: '◌๊ ပါရင် အမြဲ “အမြင့်”၊ ◌๋ ပါရင် အမြဲ “အတက်” ပါ။ ဒီအမှတ်နှစ်ခုကို အလယ်သံဗျည်းတွေမှာပဲ သုံးပါတယ်။',
    shortcutSame: 'အလယ်သံဗျည်းနဲ့ အမြင့်သံဗျည်းမှာ အမှတ်တူရင် အသံလည်း တူပါတယ်။ ◌่ ပါရင် “အနိမ့်”၊ ◌้ ပါရင် “အကျ” ပါ။',
    shortcutLow: 'အနိမ့်သံဗျည်းမှာတော့ မတူပါဘူး။ ◌่ ပါရင် “အနိမ့်” မဟုတ်ဘဲ “အကျ”၊ ◌้ ပါရင် “အကျ” မဟုတ်ဘဲ “အမြင့်” ပါ။',
    shortcutDead: 'အသံအမှတ် မပါတဲ့ စာလုံးအသေက “အနိမ့်” ပါ။ အနိမ့်သံဗျည်းနဲ့ စရင်တော့ မတူပါဘူး။ သရတိုဆို “အမြင့်”၊ သရရှည်ဆို “အကျ” ပါ။',
    shortcutHo: 'အနိမ့်သံဗျည်းရဲ့ ရှေ့မှာ အသံမထွက်တဲ့ ห ပါရင် အမြင့်သံဗျည်းရဲ့ စည်းမျဉ်းအတိုင်း ထွက်ရပါတယ်။ ဒါကြောင့် หนู (ကြွက်) က “အတက်” ဖြစ်တာပါ။',
    allRules: 'စည်းမျဉ်းအားလုံးပါတဲ့ ဇယား',
    drill: 'နားထောင်ပြီး ခန့်မှန်းကြည့်ပါ',
    drillIntro: 'စာလုံး ဆယ်လုံးကို တစ်လုံးချင်း နားထောင်ပြီး အသံငါးမျိုးထဲက ဘယ်အသံလဲ ရွေးပါ။',
    question: 'မေးခွန်း',
    rightAnswers: 'အမှန်:',
    listen: 'နားထောင်ပါ',
    whichTone: 'ဘယ်အသံ ကြားရလဲ။',
    correct: 'မှန်ပါတယ်',
    youChose: 'သင်ရွေးတာက',
    compare: 'အသံတွေကို တစ်ခုချင်း နှိပ်ပြီး နှိုင်းယှဉ်ကြည့်ပါ။',
    nextQuestion: 'နောက်တစ်ခု',
    startAgain: 'ပြန်စပါ',
    finalScore: 'ရမှတ်:',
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
