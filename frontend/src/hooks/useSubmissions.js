import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/submissionApi.js'

// Loads every submission (for the stats) and the ones matching `status` (for
// the list), both from the API. `reload()` refetches; the list is never edited
// locally, so what is shown is always what the backend holds.
export function useSubmissions(fetchList, status) {
  const [nonce, setNonce] = useState(0)
  const requestKey = `${status}|${nonce}`
  const [result, setResult] = useState({ key: null, status: null, all: [], list: [], error: '' })

  useEffect(() => {
    let ignore = false
    Promise.all([fetchList(), status ? fetchList(status) : null])
      .then(([all, filtered]) => {
        if (!ignore) setResult({ key: requestKey, status, all, list: filtered ?? all, error: '' })
      })
      .catch((error) => {
        if (!ignore) {
          setResult((r) => ({
            ...r,
            key: requestKey,
            error: getErrorMessage(error, 'Could not load submissions'),
          }))
        }
      })
    return () => {
      ignore = true
    }
  }, [fetchList, status, requestKey])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const loading = result.key !== requestKey

  return {
    all: result.all,
    list: result.list,
    error: loading ? '' : result.error,
    loading,
    // Data for this tab is on screen and only being refreshed.
    hasData: result.status === status && result.key !== null && !result.error,
    reload,
  }
}
