import { useState } from 'react'
import { tones, type ToneClip } from '../data/tones'
import type { Tone } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { SpeakerIcon } from './SpeakerIcon'
import { ToneCurve } from './ToneCurve'

type Version = 'practice' | 'word'
type Question = { tone: Tone; version: Version }

const versions: Version[] = ['practice', 'word']

/** Every tone twice, on both syllables, in a new order each time. */
const newQuestions = () => {
  const questions: Question[] = tones.flatMap(({ tone }) => versions.map((version) => ({ tone, version })))
  for (let last = questions.length - 1; last > 0; last--) {
    const other = Math.floor(Math.random() * (last + 1))
    ;[questions[last], questions[other]] = [questions[other], questions[last]]
  }
  return questions
}

const clipFor = ({ tone, version }: Question) => tones.find((item) => item.tone === tone)![version]

type Props = { play: (clip: ToneClip) => void; isPlaying: (clip: ToneClip) => boolean }

export const ToneDrill = ({ play, isPlaying }: Props) => {
  const { t } = useLanguage()
  const [questions, setQuestions] = useState(newQuestions)
  const [answers, setAnswers] = useState<Tone[]>([])
  const [position, setPosition] = useState(0)
  const [heard, setHeard] = useState(false)

  const question = questions[position]
  const clip = clipFor(question)
  const answer = answers.at(position)
  const finished = answers.length === questions.length
  const right = questions.filter(({ tone }, index) => answers[index] === tone).length

  const listen = () => {
    setHeard(true)
    play(clip)
  }

  const next = () => {
    if (!finished) {
      setPosition(position + 1)
      play(clipFor(questions[position + 1]))
      return
    }
    const fresh = newQuestions()
    setQuestions(fresh)
    setAnswers([])
    setPosition(0)
    play(clipFor(fresh[0]))
  }

  // Once answered, the choices play this syllable in each tone, so a wrong guess can be compared with the right one.
  const choose = (tone: Tone) => {
    if (answer) {
      play(clipFor({ ...question, tone }))
      return
    }
    setAnswers([...answers, tone])
    play(clip)
  }

  return (
    <section aria-labelledby="tone-drill" className="border-t border-neutral-200 pt-8 pb-6">
      <h2 id="tone-drill" className="text-xl font-semibold">
        {t('drill')}
      </h2>
      <p className="mt-2 mb-5 max-w-2xl text-neutral-600">{t('drillIntro')}</p>
      <div className="rounded-2xl border border-neutral-200 px-2 py-5 sm:px-6">
        <p className="mb-4 text-center text-sm text-neutral-600 tabular-nums">
          {t('question')} {position + 1} / {questions.length} · {t('rightAnswers')} {right}
        </p>
        {/* One button for the whole drill, so the keyboard never loses its place. */}
        <button
          type="button"
          onClick={answer ? next : listen}
          className="group mx-auto flex min-h-14 cursor-pointer items-center gap-3 rounded-full border border-neutral-200 py-1.5 pr-6 pl-2 font-semibold transition-colors hover:border-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {answer ? (
            <span className="pl-4">{t(finished ? 'startAgain' : 'nextQuestion')}</span>
          ) : (
            <>
              <SpeakerIcon active={isPlaying(clip)} />
              {t('listen')}
            </>
          )}
        </button>
        <div role="status" className="flex min-h-24 flex-col items-center justify-center py-3 text-center">
          {answer && (
            <>
              <p className="font-semibold">
                {answer === question.tone ? `✓ ${t('correct')}` : `✗ ${t('youChose')} ${t(`${answer}Tone`)}`}
                {' · '}
                <span lang="th" className="font-thai text-2xl font-normal">
                  {clip.thai}
                </span>{' '}
                = {t(`${question.tone}Tone`)}
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                {finished ? `${t('finalScore')} ${right} / ${questions.length}. ` : ''}
                {t('compare')}
              </p>
            </>
          )}
        </div>
        <div role="group" aria-label={t('whichTone')} className="grid grid-cols-5 gap-1 sm:gap-3">
          {tones.map(({ tone }) => {
            const option = clipFor({ ...question, tone })
            const active = !!answer && isPlaying(option)
            const mark = answer && (tone === question.tone ? 'border-neutral-900 border-2' : tone === answer ? 'border-neutral-900 border-2 border-dashed' : '')
            return (
              <button
                key={tone}
                type="button"
                disabled={!heard}
                onClick={() => choose(tone)}
                className={`flex cursor-pointer flex-col items-center rounded-xl border px-1 py-3 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 ${mark || 'border-neutral-200'}`}
              >
                <ToneCurve key={String(active)} clip={option} active={active} className="mb-2 w-full max-w-24" />
                <span className="text-sm font-medium">{t(`${tone}Tone`)}</span>
                {answer && (
                  <span lang="th" className="font-thai text-xl leading-relaxed">
                    {option.thai}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
