type Props = { className?: string }

export const SpeakerIcon = ({ className = 'size-4' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6.500 9H3v6h3.500l4.500 4z" fill="currentColor" />
    <path d="M15 9a4.200 4.200 0 0 1 0 6M17.800 6.200a8.200 8.200 0 0 1 0 11.600" strokeLinecap="round" />
  </svg>
)

export const PencilIcon = ({ className = 'size-4' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20l1-5L16 4l4 4L9 19z" />
    <path d="M13.500 6.500l4 4" />
  </svg>
)

/** Goes on to something, or back when it is turned round. */
export const ArrowIcon = ({ className = 'size-5' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)

/** Points right; turn it for the other directions. */
export const ChevronIcon = ({ className = 'size-5' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const CrossIcon = ({ className = 'size-5' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
)

export const CheckIcon = ({ className = 'size-5' }: Props) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
    <path d="M4 13l5 5L20 6" />
  </svg>
)
