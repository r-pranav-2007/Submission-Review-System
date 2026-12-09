import { useMemo, useRef, useState } from 'react'
import { searchAndSort } from '../utils/listQuery.js'
import { useDebouncedValue } from './useDebouncedValue.js'

// Client-side search and sort over the list the API returned for the current
// status tab. Typing is debounced; clearing applies at once.
export function useListQuery(list, fields, defaultSort = 'newest') {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState(defaultSort)
  const debounced = useDebouncedValue(search, 250)
  const query = search.trim() === '' ? '' : debounced.trim()
  const inputRef = useRef(null)

  const results = useMemo(() => searchAndSort(list, query, fields, sort), [list, query, fields, sort])

  const clearSearch = () => {
    setSearch('')
    inputRef.current?.focus()
  }

  return { search, setSearch, sort, setSort, query, results, clearSearch, inputRef }
}
