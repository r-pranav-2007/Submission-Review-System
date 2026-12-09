const TABS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

// `value` is a status, or '' for all submissions.
export default function FilterTabs({ value, onChange }) {
  return (
    <div className="filter-tabs" role="group" aria-label="Filter by status">
      {TABS.map((tab) => (
        <button
          key={tab.label}
          type="button"
          className="filter-tab"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
