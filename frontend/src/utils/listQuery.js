const time = (value) => new Date(value).getTime() || 0
const byNewest = (a, b) => time(b.createdAt) - time(a.createdAt)

// Every sort the dashboards offer; each dashboard picks the ones it shows.
export const SORTS = {
  newest: { label: 'Newest', compare: byNewest },
  oldest: { label: 'Oldest', compare: (a, b) => -byNewest(a, b) },
  title: {
    label: 'Title A–Z',
    compare: (a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
  },
  updated: {
    label: 'Recently updated',
    compare: (a, b) => time(b.updatedAt) - time(a.updatedAt),
  },
  resubmitted: {
    label: 'Most resubmitted',
    compare: (a, b) => b.resubmissionCount - a.resubmissionCount || byNewest(a, b),
  },
}

// Keeps the submissions where any of `fields` (functions returning text)
// contains `query`, ignoring case, then sorts them. Never changes `list`.
export function searchAndSort(list, query, fields, sortKey) {
  const needle = query.trim().toLowerCase()
  const matches = needle
    ? list.filter((item) => fields.some((field) => (field(item) ?? '').toLowerCase().includes(needle)))
    : list
  const sort = SORTS[sortKey] ?? SORTS.newest
  return [...matches].sort(sort.compare)
}
