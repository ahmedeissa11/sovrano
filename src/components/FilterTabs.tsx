interface FilterOption {
  id: string
  label: string
  count?: number
}

interface FilterTabsProps {
  options: FilterOption[]
  activeId: string
  onChange: (id: string) => void
  ariaLabel: string
}

/** Text-chip filter control with a filled active state. */
export default function FilterTabs({ options, activeId, onChange, ariaLabel }: FilterTabsProps) {
  return (
    <div className="ftabs" role="tablist" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.id === activeId
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`ftab ${active ? 'ftab--active' : ''}`.trim()}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
            {typeof opt.count === 'number' ? <span className="ftab__count">{opt.count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
