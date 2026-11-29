import type { MealType } from './types'

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
const num = new Intl.NumberFormat('en-IN')

export const money = (v: number) => inr.format(Number(v) || 0)
export const n = (v: number) => num.format(Math.round(Number(v) || 0))

/** "YYYY-MM-DD" in the phone's local time (not UTC, which would be wrong before 5:30 AM IST). */
export function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return isoDate(new Date(y, m - 1, d + days))
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function prettyDate(iso: string): string {
  const today = isoDate()
  if (iso === today) return 'Today'
  if (iso === addDays(today, -1)) return 'Yesterday'
  return parseIso(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
}

export const longDate = (iso: string) =>
  parseIso(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export const weekday = (iso: string) => parseIso(iso).toLocaleDateString('en-IN', { weekday: 'short' })

export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return [h, m, sec].map((x) => String(x).padStart(2, '0')).join(':')
}

export function hm(seconds: number): string {
  const total = Math.floor(seconds / 60)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m}m`
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export const time = (instant: string) =>
  new Date(instant).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

export const litres = (ml: number) => `${Math.round(ml / 100) / 10} L`

export const MEALS: { key: MealType; label: string }[] = [
  { key: 'BREAKFAST', label: 'Breakfast' },
  { key: 'LUNCH', label: 'Lunch' },
  { key: 'SNACK', label: 'Snack' },
  { key: 'DINNER', label: 'Dinner' },
]

export const mealLabel = (m: MealType) => MEALS.find((x) => x.key === m)?.label ?? m

/** Guess the meal from the time of day, for a sensible default. */
export function mealNow(): MealType {
  const h = new Date().getHours()
  if (h < 11) return 'BREAKFAST'
  if (h < 16) return 'LUNCH'
  if (h < 19) return 'SNACK'
  return 'DINNER'
}

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export const pct = (v: number, goal: number) => (goal > 0 ? Math.min(1, Math.max(0, v / goal)) : 0)
