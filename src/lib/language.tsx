import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Language = 'en' | 'my'

const text = {
  en: {
    consonants: 'Consonants',
    vowels: 'Vowels',
    middle: 'Group 1',
    high: 'Group 2',
    low: 'Group 3',
    middleBook: 'Books call these “middle class” letters.',
    highBook: 'Books call these “high class” letters. That is only a name: it does not mean a high tone.',
    lowBook: 'Books call these “low class” letters. That is only a name: it does not mean a low tone.',
    middleRule: 'Group 1 makes all five tones by itself. No mark is mid. Then the marks follow the same order: ◌่ low, ◌้ falling, ◌๊ high, ◌๋ rising.',
    highRule: 'With no mark, group 2 rises: ขา. With ◌่ it is low, and with ◌้ it falls. Group 2 has no mid and no high tone, so those show –.',
    lowRule: 'With no mark, group 3 is mid: คา. With ◌่ it falls, and with ◌้ it is high. Group 3 has no low and no rising tone, so those show –.',
    short: 'Short',
    long: 'Long',
    extraVowels: 'Vowels am, ai, ao',
    standaloneVowels: 'Vowels reu, leu',
    standaloneHint: 'These are written alone, with no letter in front, so they have no group.',
    middleVowels: 'Shown with ก. In group 1, short vowels are low and long vowels are mid.',
    highVowels: 'Shown with ข. In group 2, short vowels are low and long vowels rise.',
    lowVowels: 'Shown with ค. In group 3, short vowels are high and long vowels are mid.',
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
    lessonDate: 'Lesson date',
    earlierLesson: 'Earlier lesson',
    laterLesson: 'Later lesson',
    thaiClock: 'The Thai clock',
    vocabulary: 'Words',
    loading: 'Loading…',
    lessonFailed: 'This lesson did not load. Check your internet connection and try again.',
    lessonGone: 'This lesson is being updated. Try again in a minute.',
    tryAgain: 'Try again',
    reviewToday: 'Review today',
    reviewHint: 'Words you have learned that are due again.',
    next: 'Next',
    practise: 'Practise',
    back: 'Back',
    wellDone: 'Finished',
    comesBack: 'These words come back tomorrow, then less and less often as you keep remembering them.',
    nextTopic: 'Next topic',
    oneMoreTime: 'One more time',
    fiveTones: 'One syllable, five tones',
    fiveTonesIntro: 'The letter stays the same and only the tone mark changes. The line shows how the voice moves. Tap a syllable, listen, then say it yourself.',
    fiveWords: 'Change the tone, change the word',
    fiveWordsIntro: 'All five words below sound like “khaa”. Only the tone is different, and so is the meaning. Some are written with ข and some with ค, but both letters make the same “kh” sound.',
    midOrLow: 'Mid or low? Mid stays nearly level. Low sinks down.',
    highOrRising: 'High or rising? Both go up at the end, but rising dips much lower first.',
    letterTones: 'Tones, letter by letter',
    noTone: 'Does not have this tone',
    letterTonesIntro: 'The tones are always in the same order. Tap along a row and repeat each one. A – means the letter does not have that tone. Letters that sound the same share a row. Everything is written with า (aa).',
    toneRules: 'How the spelling tells you the tone',
    toneRulesIntro: 'The tone depends on two things: the group of the first letter, and the rest of the syllable. Choose one of each to see and hear the tone.',
    chooseClass: '1. First letter',
    seeLetters: 'See the letters in this group',
    chooseSpelling: '2. Rest of the syllable',
    withMark: 'With a tone mark: look only at the mark and the letter group.',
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
    shortcutTop: '◌๊ is always high and ◌๋ is always rising. Only group 1 uses them.',
    shortcutSame: 'In groups 1 and 2, the marks work the same way: ◌่ is low and ◌้ is falling.',
    shortcutLow: 'Group 3 is different: ◌่ is falling (not low) and ◌้ is high (not falling).',
    shortcutDead: 'A dead syllable with no mark is low. After a group 3 letter it is different: a short vowel makes it high, a long vowel makes it falling.',
    shortcutHo: 'A silent ห in front of a group 3 letter makes it follow group 2 rules. That is why หนู (mouse) is rising.',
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
    middle: 'အုပ်စု ၁',
    high: 'အုပ်စု ၂',
    low: 'အုပ်စု ၃',
    middleBook: 'စာအုပ်တွေမှာ “အလယ်သံဗျည်း” လို့ ခေါ်ပါတယ်။',
    highBook: 'စာအုပ်တွေမှာ “အမြင့်သံဗျည်း” လို့ ခေါ်ပါတယ်။ နာမည်ပဲ ဖြစ်ပြီး အသံ “အမြင့်” ကို ပြောတာ မဟုတ်ပါဘူး။',
    lowBook: 'စာအုပ်တွေမှာ “အနိမ့်သံဗျည်း” လို့ ခေါ်ပါတယ်။ နာမည်ပဲ ဖြစ်ပြီး အသံ “အနိမ့်” ကို ပြောတာ မဟုတ်ပါဘူး။',
    middleRule: 'အုပ်စု ၁ က အသံငါးမျိုးလုံး ထွက်နိုင်ပါတယ်။ အမှတ်မပါရင် “အလယ်” ပါ။ အမှတ်တွေကလည်း အစဉ်လိုက်ပါပဲ။ ◌่ က “အနိမ့်”၊ ◌้ က “အကျ”၊ ◌๊ က “အမြင့်”၊ ◌๋ က “အတက်” ပါ။',
    highRule: 'အုပ်စု ၂ က အမှတ်မပါရင် “အတက်” ပါ (ขา)။ ◌่ ပါရင် “အနိမ့်”၊ ◌้ ပါရင် “အကျ” ပါ။ အုပ်စု ၂ မှာ “အလယ်” နဲ့ “အမြင့်” မရှိလို့ – ပြထားပါတယ်။',
    lowRule: 'အုပ်စု ၃ က အမှတ်မပါရင် “အလယ်” ပါ (คา)။ ◌่ ပါရင် “အကျ”၊ ◌้ ပါရင် “အမြင့်” ပါ။ အုပ်စု ၃ မှာ “အနိမ့်” နဲ့ “အတက်” မရှိလို့ – ပြထားပါတယ်။',
    short: 'တို',
    long: 'ရှည်',
    extraVowels: 'am, ai, ao သရများ',
    standaloneVowels: 'reu, leu သရများ',
    standaloneHint: 'ဒီသရတွေကို ရှေ့မှာ ဗျည်းမပါဘဲ ရေးပါတယ်။ ဒါကြောင့် အုပ်စု မရှိပါဘူး။',
    middleVowels: 'ก နဲ့ ပြထားပါတယ်။ အုပ်စု ၁ မှာ သရတိုက “အနိမ့်”၊ သရရှည်က “အလယ်” ပါ။',
    highVowels: 'ข နဲ့ ပြထားပါတယ်။ အုပ်စု ၂ မှာ သရတိုက “အနိမ့်”၊ သရရှည်က “အတက်” ပါ။',
    lowVowels: 'ค နဲ့ ပြထားပါတယ်။ အုပ်စု ၃ မှာ သရတိုက “အမြင့်”၊ သရရှည်က “အလယ်” ပါ။',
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
    lessonDate: 'သင်ခန်းစာ ရက်စွဲ',
    earlierLesson: 'အရင်ရက်',
    laterLesson: 'နောက်ရက်',
    thaiClock: 'နာရီပြောနည်း',
    vocabulary: 'စကားလုံး',
    loading: 'ခဏစောင့်ပါ…',
    lessonFailed: 'ဒီသင်ခန်းစာ မပွင့်သေးပါဘူး။ အင်တာနက်ကို စစ်ပြီး ထပ်စမ်းကြည့်ပါ။',
    lessonGone: 'ဒီသင်ခန်းစာကို အသစ်ပြင်နေပါတယ်။ ခဏနေမှ ထပ်စမ်းကြည့်ပါ။',
    tryAgain: 'ထပ်စမ်းမယ်',
    reviewToday: 'ဒီနေ့ ပြန်ကြည့်ရန်',
    reviewHint: 'သင်ပြီးသား စကားလုံးတွေထဲက ပြန်ကြည့်ရမယ့် စကားလုံးတွေပါ။',
    next: 'နောက်တစ်လုံး',
    practise: 'လေ့ကျင့်မယ်',
    back: 'နောက်သို့',
    wellDone: 'ပြီးပါပြီ',
    comesBack: 'ဒီစကားလုံးတွေ မနက်ဖြန် ပြန်ပေါ်လာပါမယ်။ မှတ်မိနေသမျှ နောက်ပိုင်းမှာ တဖြည်းဖြည်း ကျဲသွားပါမယ်။',
    nextTopic: 'နောက်ခေါင်းစဉ်',
    oneMoreTime: 'တစ်ခါ ပြန်လုပ်မယ်',
    fiveTones: 'စာလုံးတစ်လုံး၊ အသံ ငါးမျိုး',
    fiveTonesIntro: 'ဗျည်းက အတူတူပါပဲ။ အပေါ်က အသံအမှတ်အသားပဲ ပြောင်းသွားပါတယ်။ မျဉ်းက အသံ ဘယ်လို တက်သလဲ၊ ဘယ်လို ကျသလဲ ပြထားတာပါ။ စာလုံးကို နှိပ်ပြီး နားထောင်ပါ။ ပြီးရင် လိုက်ဆိုကြည့်ပါ။',
    fiveWords: 'အသံပြောင်းရင် အဓိပ္ပာယ်လည်း ပြောင်းတယ်',
    fiveWordsIntro: 'အောက်က စကားလုံး ငါးလုံးစလုံးက “khaa” လို့ ထွက်ပါတယ်။ အသံ အတက်အကျပဲ ကွာပြီး အဓိပ္ပာယ်တွေ မတူကြပါဘူး။ တချို့ကို ข နဲ့ ရေးပြီး တချို့ကို ค နဲ့ ရေးပေမဲ့ နှစ်လုံးစလုံး “kh” လို့ပဲ အသံထွက်ပါတယ်။',
    midOrLow: '“အလယ်” နဲ့ “အနိမ့်” ဘာကွာလဲ။ “အလယ်” က အသံ ညီညီလေး ရှိနေပြီး “အနိမ့်” က အောက်ကို ဆင်းသွားပါတယ်။',
    highOrRising: '“အမြင့်” နဲ့ “အတက်” ဘာကွာလဲ။ နှစ်မျိုးလုံး အဆုံးမှာ တက်ပေမဲ့ “အတက်” က အရင် အများကြီး နိမ့်သွားပြီးမှ ပြန်တက်ပါတယ်။',
    letterTones: 'ဗျည်းအလိုက် အသံများ',
    noTone: 'ဒီအသံ မရှိပါ',
    letterTonesIntro: 'အသံတွေကို အစဉ်တူ စီထားပါတယ်။ ဘယ်ကနေ ညာကို တစ်ခုချင်း နှိပ်ပြီး လိုက်ဆိုပါ။ – ပြထားရင် အဲဒီဗျည်းမှာ အဲဒီအသံ မရှိပါဘူး။ အသံတူတဲ့ ဗျည်းတွေကို တစ်တန်းတည်း စုထားပါတယ်။ အားလုံးကို า (အာ) နဲ့ ရေးထားပါတယ်။',
    toneRules: 'စာလုံးကြည့်ပြီး အသံသိနည်း',
    toneRulesIntro: 'အချက်နှစ်ချက် ကြည့်ရင် ဘယ်အသံလဲ သိနိုင်ပါတယ်။ ရှေ့ဆုံးဗျည်းရဲ့ အုပ်စုနဲ့ စာလုံးရဲ့ ကျန်တဲ့အပိုင်းပါ။ တစ်ခုစီ ရွေးပြီး ဘယ်အသံ ထွက်လဲ နားထောင်ကြည့်ပါ။',
    chooseClass: '၁။ ရှေ့ဆုံးဗျည်း',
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
    shortcutTop: '◌๊ ပါရင် အမြဲ “အမြင့်”၊ ◌๋ ပါရင် အမြဲ “အတက်” ပါ။ ဒီအမှတ်နှစ်ခုကို အုပ်စု ၁ မှာပဲ သုံးပါတယ်။',
    shortcutSame: 'အုပ်စု ၁ နဲ့ အုပ်စု ၂ မှာ အမှတ်တူရင် အသံလည်း တူပါတယ်။ ◌่ ပါရင် “အနိမ့်”၊ ◌้ ပါရင် “အကျ” ပါ။',
    shortcutLow: 'အုပ်စု ၃ မှာတော့ မတူပါဘူး။ ◌่ ပါရင် “အနိမ့်” မဟုတ်ဘဲ “အကျ”၊ ◌้ ပါရင် “အကျ” မဟုတ်ဘဲ “အမြင့်” ပါ။',
    shortcutDead: 'အသံအမှတ် မပါတဲ့ စာလုံးအသေက “အနိမ့်” ပါ။ အုပ်စု ၃ ဗျည်းနဲ့ စရင်တော့ မတူပါဘူး။ သရတိုဆို “အမြင့်”၊ သရရှည်ဆို “အကျ” ပါ။',
    shortcutHo: 'အုပ်စု ၃ ဗျည်းရဲ့ ရှေ့မှာ အသံမထွက်တဲ့ ห ပါရင် အုပ်စု ၂ ရဲ့ စည်းမျဉ်းအတိုင်း ထွက်ရပါတယ်။ ဒါကြောင့် หนู (ကြွက်) က “အတက်” ဖြစ်တာပါ။',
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

// Not the older 'mythai-language', which was saved as English on a first visit without anyone choosing it.
const storageKey = 'mythai-chosen-language'

const readSaved = (): Language => {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'my'
  } catch {
    return 'my'
  }
}

type LanguageContext = { language: Language; setLanguage: (language: Language) => void; t: (key: TextKey) => string }

const Context = createContext<LanguageContext | null>(null)

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setShown] = useState<Language>(readSaved)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = (chosen: Language) => {
    setShown(chosen)
    try {
      localStorage.setItem(storageKey, chosen)
    } catch {
      // Private browsing can block storage; the choice then lasts until the page closes.
    }
  }

  return <Context value={{ language, setLanguage, t: (key) => text[language][key] }}>{children}</Context>
}

export const useLanguage = () => {
  const context = useContext(Context)
  if (!context) throw new Error('useLanguage needs a LanguageProvider')
  return context
}
