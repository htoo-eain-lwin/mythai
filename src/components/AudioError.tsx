import { useLanguage } from '../lib/language'

export const AudioError = ({ show }: { show: boolean }) => {
  const { t } = useLanguage()
  return (
    <div role="alert" className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex justify-center">
      {show && <p className="rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white">{t('audioFailed')}</p>}
    </div>
  )
}
