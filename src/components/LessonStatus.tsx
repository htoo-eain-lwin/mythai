import { useLanguage } from '../lib/language'

export type Status = { failed: boolean; isGone: boolean; retry: () => void }

/** Stands in for a lesson that has not arrived. */
export const LessonStatus = ({ failed, isGone, retry }: Status) => {
  const { t } = useLanguage()
  if (!failed) {
    return (
      <p role="status" className="animate-late py-8 text-quiet">
        {t('loading')}
      </p>
    )
  }
  return (
    // A missing file first makes the page reload, so its message waits a moment.
    <div role="alert" className={`flex flex-col items-start gap-3 py-8 ${isGone ? 'animate-late' : ''}`}>
      <p>{t(isGone ? 'lessonGone' : 'lessonFailed')}</p>
      <button type="button" onClick={isGone ? () => window.location.reload() : retry} className="tile bg-yellow px-5 pt-2.5 pb-3.5 font-extrabold">
        {t('tryAgain')}
      </button>
    </div>
  )
}
