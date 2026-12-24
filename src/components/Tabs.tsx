type Tab<Id extends string> = { id: Id; label: string; count?: number; color?: string }

type Props<Id extends string> = { label: string; tabs: Tab<Id>[]; selected: Id; onSelect: (id: Id) => void }

/** `color` is the class of the selected tab, such as 'bg-middle text-white'. */
export const Tabs = <Id extends string>({ label, tabs, selected, onSelect }: Props<Id>) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {tabs.map(({ id, label: name, count, color = 'bg-purple text-white' }) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === selected}
        onClick={() => onSelect(id)}
        className={`tile px-3 pt-2 pb-3 text-sm font-extrabold sm:px-5 ${id === selected ? color : 'bg-rule text-ink'}`}
      >
        {name} {count !== undefined && <span className="font-medium tabular-nums opacity-80">{count}</span>}
      </button>
    ))}
  </div>
)
