import { motion } from 'framer-motion'

export interface Ring {
  value: number // 0..1 (clamped)
  color: string
  track: string
  label: string
}

/** Concentric activity rings, like Apple Fitness. Outer ring first. */
export function Rings({ rings, size = 160, stroke = 11, gap = 3 }: { rings: Ring[]; size?: number; stroke?: number; gap?: number }) {
  const c = size / 2
  const label = rings.map((r) => `${r.label} ${Math.round(r.value * 100)}%`).join(', ')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Progress: ${label}`}>
      <g transform={`rotate(-90 ${c} ${c})`} fill="none" strokeWidth={stroke} strokeLinecap="round">
        {rings.map((r, i) => {
          const radius = c - stroke / 2 - i * (stroke + gap)
          const circ = 2 * Math.PI * radius
          const v = Math.max(0, Math.min(1, r.value))
          return (
            <g key={r.label}>
              <circle cx={c} cy={c} r={radius} stroke={r.track} />
              <motion.circle cx={c} cy={c} r={radius} stroke={r.color}
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: v === 0 ? circ : circ * (1 - Math.max(v, 0.005)) }}
                transition={{ type: 'spring', stiffness: 60, damping: 18, delay: i * 0.08 }} />
            </g>
          )
        })}
      </g>
    </svg>
  )
}
