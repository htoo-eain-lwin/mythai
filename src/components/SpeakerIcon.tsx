export const SpeakerIcon = ({ active }: { active: boolean }) => (
  <span
    aria-hidden="true"
    className={`grid size-10 shrink-0 place-items-center rounded-full border transition-colors ${
      active
        ? 'border-neutral-900 bg-neutral-900 text-white'
        : 'border-neutral-200 bg-white text-neutral-700 group-hover:border-neutral-900'
    }`}
  >
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
      <path d="M15 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" />
    </svg>
  </span>
)
