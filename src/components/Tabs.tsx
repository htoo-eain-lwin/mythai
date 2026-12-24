import { Link, type To } from 'react-router-dom'

/** A tab with an address is a link. */
type Tab<Id extends string> = { id: Id; label: string; to?: To }

type Props<Id extends string> = { label: string; tabs: Tab<Id>[]; selected: Id; onSelect?: (id: Id) => void }

/** The one way to choose between views of the same thing. */
export const Tabs = <Id extends string>({ label, tabs, selected, onSelect }: Props<Id>) => (
  <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-2 sm:max-w-lg">
    {tabs.map(({ id, label: name, to }) => {
      const isSelected = id === selected
      const look = `tile flex min-h-11 items-center justify-center px-1 pt-1.5 pb-2.5 text-center text-xs font-extrabold xs:text-sm ${isSelected ? 'bg-ink text-white' : 'bg-rule text-ink'}`
      return to ? (
        <Link key={id} to={to} replace aria-current={isSelected ? 'page' : undefined} className={look}>
          {name}
        </Link>
      ) : (
        <button key={id} id={`tab-${id}`} type="button" aria-pressed={isSelected} onClick={() => onSelect?.(id)} className={look}>
          {name}
        </button>
      )
    })}
  </div>
)
