import { AnimatePresence, motion, useMotionValue, animate, useDragControls } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { IconChevronLeft, IconChevronRight, IconClose } from './Icons'
import { addDays, isoDate, prettyDate } from '../lib/format'

// ---------- layout ----------

export function Page({ title, subtitle, action, children }: {
  title: string; subtitle?: string; action?: ReactNode; children: ReactNode
}) {
  return (
    <main className="safe-top mx-auto flex w-full max-w-md flex-col gap-3.5 px-4 pb-32">
      <header className="flex items-center justify-between px-1 pt-1 pb-0.5">
        <div className="flex flex-col gap-0.5">
          {subtitle && <span className="text-[13px] font-medium text-muted">{subtitle}</span>}
          <h1 className="m-0 font-display text-[30px] font-bold tracking-tight">{title}</h1>
        </div>
        {action}
      </header>
      {children}
    </main>
  )
}

export function Card({ className = '', children, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={`rounded-3xl bg-surface p-[18px] ${className}`} {...rest}>
      {children}
    </section>
  )
}

export function CardTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="m-0 text-sm font-semibold">{children}</h2>
      {right && <span className="text-xs text-muted">{right}</span>}
    </div>
  )
}

export function Big({ children, unit, className = '' }: { children: ReactNode; unit?: string; className?: string }) {
  return (
    <span className={`font-display text-[28px] font-semibold tracking-tight tabular ${className}`}>
      {children}
      {unit && <span className="ml-1 font-sans text-sm font-medium text-muted">{unit}</span>}
    </span>
  )
}

export function Bar({ value, color, track, marker }: { value: number; color: string; track: string; marker?: number }) {
  return (
    <div className="relative h-2.5 rounded-full" style={{ background: track }}>
      <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ background: color }}
        initial={{ width: 0 }} animate={{ width: `${Math.min(100, value * 100)}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      {marker != null && marker < 1 && (
        <div className="absolute -top-[3px] h-4 w-0.5 rounded bg-ink" style={{ left: `${marker * 100}%` }} />
      )}
    </div>
  )
}

/** Number that counts up when it changes. */
export function CountUp({ value, format = (v: number) => String(Math.round(v)) }: { value: number; format?: (v: number) => string }) {
  const mv = useMotionValue(0)
  const [text, setText] = useState(format(0))
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: 'easeOut', onUpdate: (v) => setText(format(v)) })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <>{text}</>
}

// ---------- controls ----------

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'soft' | 'danger'; accent?: string }

export function Button({ variant = 'primary', accent = '#F3F4F6', className = '', style, ...rest }: BtnProps) {
  const base = 'h-12 rounded-2xl px-4 text-[15px] font-semibold transition active:scale-[0.98] disabled:opacity-40'
  const v =
    variant === 'primary' ? { background: accent, color: '#0B0D10' }
      : variant === 'soft' ? { background: '#1F242B', color: '#F3F4F6' }
        : variant === 'danger' ? { background: '#3B1616', color: '#FCA5A5' }
          : { background: 'transparent', color: '#F3F4F6', border: '1px solid #2A2F37' }
  return <button className={`${base} ${className}`} style={{ ...v, ...style }} {...rest} />
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'h-12 w-full rounded-2xl border border-line bg-surface-2 px-4 text-base text-ink outline-none placeholder:text-muted/70 focus:border-study'

export function Segmented<T extends string>({ value, options, onChange, accent = '#F3F4F6' }: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; accent?: string
}) {
  return (
    <div className="flex gap-1 rounded-2xl bg-surface-2 p-1" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className="h-10 flex-1 rounded-xl text-sm font-semibold transition"
          style={value === o.value ? { background: accent, color: '#0B0D10' } : { color: '#9CA3AF' }}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ active, children, onClick, accent = '#F3F4F6' }: {
  active?: boolean; children: ReactNode; onClick?: () => void; accent?: string
}) {
  return (
    <button type="button" onClick={onClick}
      className="h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition"
      style={active ? { background: accent, color: '#0B0D10', borderColor: accent } : { borderColor: '#2A2F37', color: '#D1D5DB' }}>
      {children}
    </button>
  )
}

export function DateNav({ date, onChange }: { date: string; onChange: (d: string) => void }) {
  const isToday = date === isoDate()
  return (
    <div className="flex items-center justify-between rounded-2xl bg-surface px-1.5 py-1">
      <button aria-label="Previous day" className="grid h-11 w-11 place-items-center rounded-xl text-muted active:bg-surface-2"
        onClick={() => onChange(addDays(date, -1))}><IconChevronLeft /></button>
      <span className="text-sm font-semibold">{prettyDate(date)}</span>
      <button aria-label="Next day" disabled={isToday}
        className="grid h-11 w-11 place-items-center rounded-xl text-muted active:bg-surface-2 disabled:opacity-25"
        onClick={() => onChange(addDays(date, 1))}><IconChevronRight /></button>
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 py-6 text-center text-sm text-muted">{children}</p>
}

export function Skeleton({ h = 120 }: { h?: number }) {
  return <div className="animate-pulse rounded-3xl bg-surface" style={{ height: h }} />
}

// ---------- bottom sheet ----------

export function Sheet({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode
}) {
  // Only the handle/title area starts a drag-to-close, so the content can scroll normally.
  const controls = useDragControls()
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            className="safe-bottom relative flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-[28px] border-t border-line bg-[#111418]"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag="y" dragControls={controls} dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose() }}>
            <div className="touch-none" onPointerDown={(e) => controls.start(e)}>
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#2A2F37]" />
            <div className="flex items-center justify-between px-5 pt-3 pb-2">
              <h2 className="m-0 font-display text-xl font-semibold">{title}</h2>
              <button aria-label="Close" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-muted">
                <IconClose size={18} />
              </button>
            </div>
            </div>
            <div className="overflow-y-auto px-5 pt-2 pb-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

// ---------- toast ----------

type ToastMsg = { id: number; text: string; tone: 'ok' | 'error' }
const ToastCtx = createContext<(text: string, tone?: 'ok' | 'error') => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMsg[]>([])
  const push = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, text, tone }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 2600)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 px-4 safe-top" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}
              className="rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl"
              style={t.tone === 'ok'
                ? { background: '#15181D', borderColor: '#2A2F37', color: '#F3F4F6' }
                : { background: '#2A1212', borderColor: '#5B1D1D', color: '#FCA5A5' }}>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)

/** Runs an async action, shows its error as a toast, and returns whether it succeeded. */
export function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const run = useCallback(async (fn: () => Promise<unknown>, okText?: string) => {
    setBusy(true)
    try {
      await fn()
      if (okText) toast(okText)
      return true
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Something went wrong', 'error')
      return false
    } finally {
      setBusy(false)
    }
  }, [toast])
  return { busy, run }
}
