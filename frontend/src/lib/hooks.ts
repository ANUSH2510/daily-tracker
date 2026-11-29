import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Tiny data hook: loads on mount and when deps change, and reloads whenever any screen
 * changes data (the "tracker:changed" event from api.ts) or the app comes back to the foreground.
 */
export function useData<R>(load: () => Promise<R>, deps: unknown[] = []) {
  const [data, setData] = useState<R | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const loadRef = useRef(load)
  loadRef.current = load

  const reload = useCallback(async () => {
    try {
      const d = await loadRef.current()
      setData(d)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    const onChange = () => reload()
    const onVisible = () => document.visibilityState === 'visible' && reload()
    window.addEventListener('tracker:changed', onChange)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('tracker:changed', onChange)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [reload])

  return { data, error, loading, reload }
}

/**
 * A live study timer without trusting the client clock for the total: the server sends
 * elapsedSeconds at fetch time, and we add how long it has been since the fetch.
 */
export function useLiveSeconds(baseSeconds: number | undefined, running: boolean) {
  const [fetchedAt, setFetchedAt] = useState(() => Date.now())
  const [, force] = useState(0)

  useEffect(() => {setFetchedAt(Date.now())}, [baseSeconds])

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => force((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [running])

  if (baseSeconds == null) return 0
  return running ? baseSeconds + Math.floor((Date.now() - fetchedAt) / 1000) : baseSeconds
}
