import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { notifyChanged, type NetState } from '../lib/api'

/**
 * A strip at the top of the screen while the server is slow or unreachable.
 * Retry fires "tracker:changed", which makes every screen reload its data.
 */
export function NetBanner() {
  const [state, setState] = useState<NetState>('ok')

  useEffect(() => {
    const on = (e: Event) => setState((e as CustomEvent<NetState>).detail)
    window.addEventListener('tracker:net', on)
    return () => window.removeEventListener('tracker:net', on)
  }, [])

  const retry = () => {
    setState('slow')
    notifyChanged()
  }

  return (
    <AnimatePresence>
      {state !== 'ok' && (
        <motion.div
          initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }}
          className="safe-top fixed inset-x-0 top-0 z-[55] flex justify-center px-3 pb-2" role="status" aria-live="polite">
          <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl"
            style={state === 'slow'
              ? { background: '#1B1730', borderColor: '#2E2650', color: '#E9E5FF' }
              : { background: '#2A1212', borderColor: '#5B1D1D', color: '#FCA5A5' }}>
            {state === 'slow' && <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#A78BFA] border-t-transparent" />}
            <span className="flex-1">
              {state === 'slow'
                ? 'Waking up the server… free hosting sleeps when idle. This can take up to a minute.'
                : "Couldn't reach the server."}
            </span>
            {state === 'error' && (
              <button onClick={retry} className="h-9 shrink-0 rounded-xl bg-[#FCA5A5] px-3.5 text-sm font-semibold text-[#2A1212]">Retry</button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
