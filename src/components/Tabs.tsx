type Tab<Id extends string> = { id: Id; label: string; count: number }

type Props<Id extends string> = { label: string; tabs: Tab<Id>[]; selected: Id; onSelect: (id: Id) => void }

export const Tabs = <Id extends string>({ label, tabs, selected, onSelect }: Props<Id>) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-x-3 sm:gap-x-6 border-b border-ink">
    {tabs.map(({ id, label, count }) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === selected}
        onClick={() => onSelect(id)}
        className="-mb-px border-b-3 border-transparent py-2.5 text-sm text-quiet transition-colors hover:text-ink aria-pressed:border-accent aria-pressed:font-semibold aria-pressed:text-ink"
      >
        {label} <span className="font-normal text-quiet tabular-nums">{count}</span>
      </button>
    ))}
  </div>
)
