import { useLanguage } from '../lib/language'

export const AudioError = ({ show }: { show: boolean }) => {
  const { t } = useLanguage()
  return (
    <div role="alert" className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--tabs)+8rem)] z-20 flex justify-center sm:bottom-4">
      {show && <p className="rounded-md bg-ink px-4 py-3 text-sm text-white ring-2 ring-white">{t('audioFailed')}</p>}
    </div>
  )
}
