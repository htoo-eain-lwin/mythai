type Tab<Id extends string> = { id: Id; label: string; count: number }

type Props<Id extends string> = { label: string; tabs: Tab<Id>[]; selected: Id; onSelect: (id: Id) => void }

export const Tabs = <Id extends string>({ label, tabs, selected, onSelect }: Props<Id>) => (
  <div className="sticky top-16 z-10 -mx-4 bg-white/95 px-4 py-3 backdrop-blur">
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto rounded-xl bg-neutral-100 p-1">
      {tabs.map(({ id, label, count }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === selected}
          onClick={() => onSelect(id)}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-neutral-900 aria-pressed:bg-white aria-pressed:text-neutral-900 aria-pressed:shadow-sm"
        >
          {label}
          <span className="text-xs text-neutral-500 tabular-nums">{count}</span>
        </button>
      ))}
    </div>
  </div>
)
