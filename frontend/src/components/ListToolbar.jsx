import { ChevronDown, Search, X } from 'lucide-react'
import { useId } from 'react'
import { SORTS } from '../utils/listQuery.js'

// Search box with a clear button and a sort menu, for a submission list.
export default function ListToolbar({ listQuery, placeholder, sortKeys }) {
  const { search, setSearch, sort, setSort, clearSearch, inputRef } = listQuery
  const searchId = useId()
  const sortId = useId()

  return (
    <div className="list-toolbar">
      <div className="search-box">
        <label htmlFor={searchId} className="sr-only">
          Search submissions
        </label>
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          id={searchId}
          type="search"
          value={search}
          placeholder={placeholder}
          autoComplete="off"
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && search) {
              event.preventDefault()
              clearSearch()
            }
          }}
        />
        {search && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={clearSearch}>
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {/* Reads as "Sort: Newest"; the label is the visible prefix inside the box. */}
      <label className="sort-control" htmlFor={sortId}>
        <span className="sort-label">Sort:</span>
        <select id={sortId} value={sort} onChange={(event) => setSort(event.target.value)}>
          {sortKeys.map((key) => (
            <option key={key} value={key}>
              {SORTS[key].label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="sort-chevron" aria-hidden="true" />
      </label>
    </div>
  )
}
