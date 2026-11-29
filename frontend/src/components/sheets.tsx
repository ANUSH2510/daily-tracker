import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../lib/api'
import type { Food, MealType, Txn, TxnType, WorkoutType } from '../lib/types'
import { MEALS, isoDate, mealNow, n } from '../lib/format'
import { Button, Chip, Field, Segmented, Sheet, inputCls, useAction } from './ui'
import { IconBook, IconDrop, IconDumbbell, IconFood, IconMoney, IconSearch } from './Icons'

/*
 * All "add" forms live here as bottom sheets, opened from anywhere with:
 *   const sheets = useSheets(); sheets.open({ kind: 'food', meal: 'LUNCH' })
 */

type Open =
  | { kind: 'quick' }
  | { kind: 'txn'; txn?: Txn; type?: TxnType }
  | { kind: 'food'; meal?: MealType; date?: string }
  | { kind: 'workout'; date?: string }
  | { kind: 'study' }
  | { kind: 'water'; date?: string }

const Ctx = createContext<{ open: (o: Open) => void }>({ open: () => {} })
export const useSheets = () => useContext(Ctx)

export function SheetsProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Open | null>(null)
  // A new key each time remounts the form, so it starts fresh.
  const [key, setKey] = useState(0)
  const open = (o: Open) => { setCurrent(o); setKey((k) => k + 1) }
  const close = () => setCurrent(null)
  const value = useMemo(() => ({ open }), [])

  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet open={current?.kind === 'quick'} onClose={close} title="Quick add">
        <QuickAdd onPick={open} />
      </Sheet>
      <Sheet open={current?.kind === 'txn'} onClose={close} title={current?.kind === 'txn' && current.txn ? 'Edit transaction' : 'New transaction'}>
        {current?.kind === 'txn' && <TxnForm key={key} txn={current.txn} type={current.type} onDone={close} />}
      </Sheet>
      <Sheet open={current?.kind === 'food'} onClose={close} title="Log food">
        {current?.kind === 'food' && <FoodForm key={key} meal={current.meal} date={current.date} onDone={close} />}
      </Sheet>
      <Sheet open={current?.kind === 'workout'} onClose={close} title="Log workout">
        {current?.kind === 'workout' && <WorkoutForm key={key} date={current.date} onDone={close} />}
      </Sheet>
      <Sheet open={current?.kind === 'study'} onClose={close} title="Start study session">
        {current?.kind === 'study' && <StudyForm key={key} onDone={close} />}
      </Sheet>
      <Sheet open={current?.kind === 'water'} onClose={close} title="Add water">
        {current?.kind === 'water' && <WaterForm key={key} date={current.date} onDone={close} />}
      </Sheet>
    </Ctx.Provider>
  )
}

// ---------- quick add menu ----------

function QuickAdd({ onPick }: { onPick: (o: Open) => void }) {
  const items: { label: string; sub: string; icon: ReactNode; color: string; dim: string; o: Open }[] = [
    { label: 'Expense', sub: 'Money out', icon: <IconMoney />, color: '#FBBF24', dim: '#3A2E12', o: { kind: 'txn', type: 'EXPENSE' } },
    { label: 'Food', sub: 'In grams', icon: <IconFood />, color: '#FB923C', dim: '#3F2A17', o: { kind: 'food' } },
    { label: 'Water', sub: 'Glass or bottle', icon: <IconDrop />, color: '#60A5FA', dim: '#1A2C45', o: { kind: 'water' } },
    { label: 'Workout', sub: 'Manual entry', icon: <IconDumbbell />, color: '#FB923C', dim: '#3F2A17', o: { kind: 'workout' } },
    { label: 'Study', sub: 'Start a timer', icon: <IconBook />, color: '#A78BFA', dim: '#2C2347', o: { kind: 'study' } },
    { label: 'Income', sub: 'Money in', icon: <IconMoney />, color: '#34D399', dim: '#173B2E', o: { kind: 'txn', type: 'INCOME' } },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 pb-2">
      {items.map((it) => (
        <button key={it.label} onClick={() => onPick(it.o)}
          className="flex flex-col items-start gap-3 rounded-3xl bg-surface p-4 text-left transition active:scale-[0.98]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: it.dim, color: it.color }}>{it.icon}</span>
          <span className="flex flex-col">
            <span className="text-[15px] font-semibold">{it.label}</span>
            <span className="text-xs text-muted">{it.sub}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

// ---------- money ----------

function TxnForm({ txn, type: initialType, onDone }: { txn?: Txn; type?: TxnType; onDone: () => void }) {
  const [type, setType] = useState<TxnType>(txn?.type ?? initialType ?? 'EXPENSE')
  const [amount, setAmount] = useState(txn ? String(txn.amount) : '')
  const [category, setCategory] = useState(txn?.category ?? '')
  const [custom, setCustom] = useState('')
  const [note, setNote] = useState(txn?.note ?? '')
  const [date, setDate] = useState(txn?.date ?? isoDate())
  const [cats, setCats] = useState<string[]>([])
  const { busy, run } = useAction()

  useEffect(() => { api.categories().then(setCats).catch(() => {}) }, [])

  const incomeCats = ['Salary', 'Freelance', 'Pocket money']
  const shown = type === 'INCOME' ? incomeCats : cats.filter((c) => !incomeCats.includes(c))
  const finalCategory = (custom.trim() || category).trim()
  const value = Number(amount)
  const valid = value > 0 && finalCategory.length > 0
  const accent = type === 'EXPENSE' ? '#FBBF24' : '#34D399'

  const save = () => run(async () => {
    const body = { type, amount: Math.round(value * 100) / 100, category: finalCategory, note: note || undefined, date }
    if (txn) await api.updateTxn(txn.id, body)
    else await api.addTxn(body)
    onDone()
  }, txn ? 'Updated' : 'Saved')

  return (
    <div className="flex flex-col gap-4">
      <Segmented value={type} onChange={setType} accent={accent}
        options={[{ value: 'EXPENSE', label: 'Expense' }, { value: 'INCOME', label: 'Income' }]} />
      <div className="flex items-baseline justify-center gap-1 py-2">
        <span className="font-display text-3xl font-semibold text-muted">₹</span>
        <input aria-label="Amount" inputMode="decimal" type="number" min="0" step="0.01" placeholder="0" autoFocus
          value={amount} onChange={(e) => setAmount(e.target.value)}
          className="w-48 bg-transparent text-center font-display text-5xl font-semibold tracking-tight outline-none placeholder:text-[#3A3F47]" />
      </div>
      <Field label="Category">
        <div className="flex flex-wrap gap-2">
          {shown.map((c) => (
            <Chip key={c} active={!custom && category === c} accent={accent} onClick={() => { setCategory(c); setCustom('') }}>{c}</Chip>
          ))}
        </div>
      </Field>
      <input className={inputCls} placeholder="Or type a new category" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={40} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Note"><input className={inputCls} placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></Field>
        <Field label="Date"><input type="date" className={inputCls} value={date} max={isoDate()} onChange={(e) => setDate(e.target.value)} /></Field>
      </div>
      <Button accent={accent} disabled={!valid || busy} onClick={save}>{txn ? 'Save changes' : `Add ${type === 'EXPENSE' ? 'expense' : 'income'}`}</Button>
    </div>
  )
}

// ---------- food ----------

function FoodForm({ meal: initialMeal, date, onDone }: { meal?: MealType; date?: string; onDone: () => void }) {
  const [q, setQ] = useState('')
  const [foods, setFoods] = useState<Food[]>([])
  const [picked, setPicked] = useState<Food | null>(null)
  const [mode, setMode] = useState<'grams' | 'serving'>('grams')
  const [qty, setQty] = useState('')
  const [meal, setMeal] = useState<MealType>(initialMeal ?? mealNow())
  const [creating, setCreating] = useState(false)
  const { busy, run } = useAction()

  useEffect(() => {
    const t = setTimeout(() => { api.foods(q).then(setFoods).catch(() => {}) }, 150)
    return () => clearTimeout(t)
  }, [q])

  const pick = (f: Food) => {
    setPicked(f)
    if (f.servingName && f.servingGrams) { setMode('serving'); setQty('1') } else { setMode('grams'); setQty('100') }
  }

  const grams = picked ? (mode === 'serving' && picked.servingGrams ? Number(qty) * picked.servingGrams : Number(qty)) : 0
  const k = grams / 100
  const preview = picked && grams > 0 ? {
    kcal: picked.kcalPer100g * k, protein: picked.proteinPer100g * k, carbs: picked.carbsPer100g * k, fat: picked.fatPer100g * k,
  } : null

  const save = () => run(async () => {
    await api.logFood({ foodId: picked!.id, grams: Math.round(grams * 10) / 10, meal, date })
    onDone()
  }, `${picked!.name} logged`)

  if (creating) return <NewFoodForm initialName={q} onCreated={(f) => { setCreating(false); pick(f) }} onCancel={() => setCreating(false)} />

  if (!picked) {
    return (
      <div className="flex flex-col gap-3">
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"><IconSearch size={18} /></span>
          <input autoFocus aria-label="Search foods" className={`${inputCls} pl-11`} placeholder="Search idli, rice, chicken…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <ul className="m-0 flex list-none flex-col p-0">
          {foods.map((f) => (
            <li key={f.id}>
              <button onClick={() => pick(f)} className="flex w-full items-center justify-between gap-3 border-b border-line py-3 text-left">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-medium">{f.name}</span>
                  <span className="text-xs text-muted">P {f.proteinPer100g} · C {f.carbsPer100g} · F {f.fatPer100g} per 100 g</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-kcal">{n(f.kcalPer100g)} <span className="text-xs font-normal text-muted">kcal</span></span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant="ghost" onClick={() => setCreating(true)}>+ Add a new food{q ? ` “${q}”` : ''}</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="font-display text-xl font-semibold">{picked.name}</span>
        <button className="text-sm font-medium text-study" onClick={() => setPicked(null)}>Change</button>
      </div>
      {picked.servingName && picked.servingGrams && (
        <Segmented value={mode} accent="#FB923C" onChange={(m) => { setMode(m); setQty(m === 'grams' ? String(Math.round(grams) || 100) : '1') }}
          options={[{ value: 'grams', label: 'Grams' }, { value: 'serving', label: `${picked.servingName} (${picked.servingGrams} g)` }]} />
      )}
      <Field label={mode === 'grams' ? 'Amount (g)' : `Number of ${picked.servingName}`}>
        <input className={inputCls} type="number" inputMode="decimal" min="0" step={mode === 'grams' ? '1' : '0.5'} value={qty}
          onChange={(e) => setQty(e.target.value)} autoFocus />
      </Field>
      <div className="flex gap-2">
        {(mode === 'grams' ? [50, 100, 150, 200, 250] : [0.5, 1, 2, 3, 4]).map((v) => (
          <Chip key={v} active={Number(qty) === v} accent="#FB923C" onClick={() => setQty(String(v))}>{v}{mode === 'grams' ? 'g' : '×'}</Chip>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2 rounded-3xl bg-surface p-3 text-center">
        {[
          { l: 'kcal', v: preview?.kcal, c: '#FB923C' },
          { l: 'protein', v: preview?.protein, c: '#F3F4F6' },
          { l: 'carbs', v: preview?.carbs, c: '#F3F4F6' },
          { l: 'fat', v: preview?.fat, c: '#F3F4F6' },
        ].map((x, i) => (
          <div key={x.l} className="flex flex-col gap-0.5">
            <span className="font-display text-xl font-semibold tabular" style={{ color: x.c }}>
              {x.v == null ? '–' : i === 0 ? Math.round(x.v) : (Math.round(x.v * 10) / 10)}{i > 0 && x.v != null ? 'g' : ''}
            </span>
            <span className="text-[11px] text-muted">{x.l}</span>
          </div>
        ))}
      </div>
      <Field label="Meal">
        <div className="flex flex-wrap gap-2">
          {MEALS.map((m) => <Chip key={m.key} active={meal === m.key} accent="#FB923C" onClick={() => setMeal(m.key)}>{m.label}</Chip>)}
        </div>
      </Field>
      <Button accent="#FB923C" disabled={!preview || busy} onClick={save}>
        Log {grams > 0 ? `${Math.round(grams)} g` : ''}
      </Button>
    </div>
  )
}

export function NewFoodForm({ initialName = '', food, onCreated, onCancel }: {
  initialName?: string; food?: Food; onCreated: (f: Food) => void; onCancel: () => void
}) {
  const [f, setF] = useState({
    name: food?.name ?? initialName, kcalPer100g: food ? String(food.kcalPer100g) : '', proteinPer100g: food ? String(food.proteinPer100g) : '',
    carbsPer100g: food ? String(food.carbsPer100g) : '', fatPer100g: food ? String(food.fatPer100g) : '',
    servingName: food?.servingName ?? '', servingGrams: food?.servingGrams ? String(food.servingGrams) : '',
  })
  const { busy, run } = useAction()
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const valid = f.name.trim() && f.kcalPer100g !== ''

  const save = () => run(async () => {
    const body = {
      name: f.name.trim(), kcalPer100g: Number(f.kcalPer100g), proteinPer100g: Number(f.proteinPer100g || 0),
      carbsPer100g: Number(f.carbsPer100g || 0), fatPer100g: Number(f.fatPer100g || 0),
      servingName: f.servingName.trim() || undefined, servingGrams: f.servingGrams ? Number(f.servingGrams) : undefined,
    }
    onCreated(food ? await api.updateFood(food.id, body) : await api.addFood(body))
  }, food ? 'Food updated' : 'Food added')

  return (
    <div className="flex flex-col gap-3.5">
      <p className="m-0 text-sm text-muted">Values per 100 g. Check the pack label, or search “&lt;food&gt; nutrition per 100g”.</p>
      <Field label="Name"><input className={inputCls} value={f.name} onChange={set('name')} maxLength={60} autoFocus /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Calories (kcal)"><input className={inputCls} type="number" inputMode="decimal" value={f.kcalPer100g} onChange={set('kcalPer100g')} /></Field>
        <Field label="Protein (g)"><input className={inputCls} type="number" inputMode="decimal" value={f.proteinPer100g} onChange={set('proteinPer100g')} /></Field>
        <Field label="Carbs (g)"><input className={inputCls} type="number" inputMode="decimal" value={f.carbsPer100g} onChange={set('carbsPer100g')} /></Field>
        <Field label="Fat (g)"><input className={inputCls} type="number" inputMode="decimal" value={f.fatPer100g} onChange={set('fatPer100g')} /></Field>
        <Field label="Serving name" hint="e.g. piece, cup"><input className={inputCls} value={f.servingName} onChange={set('servingName')} maxLength={20} /></Field>
        <Field label="Serving weight (g)"><input className={inputCls} type="number" inputMode="decimal" value={f.servingGrams} onChange={set('servingGrams')} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button accent="#FB923C" disabled={!valid || busy} onClick={save}>{food ? 'Save' : 'Add food'}</Button>
      </div>
    </div>
  )
}

// ---------- workout ----------

function WorkoutForm({ date, onDone }: { date?: string; onDone: () => void }) {
  const [types, setTypes] = useState<WorkoutType[]>([])
  const [type, setType] = useState('Strength training')
  const [duration, setDuration] = useState('45')
  const [kcal, setKcal] = useState('')
  const [weight, setWeight] = useState(65)
  const { busy, run } = useAction()

  useEffect(() => {
    api.workoutTypes().then(setTypes).catch(() => {})
    api.profile().then((p) => setWeight(p.weightKg)).catch(() => {})
  }, [])

  const met = types.find((t) => t.name === type)?.met ?? 4
  const mins = Number(duration) || 0
  const estimate = Math.round(met * weight * (mins / 60))

  const save = () => run(async () => {
    await api.addWorkout({ type, durationMin: mins, kcal: kcal ? Number(kcal) : undefined, date })
    onDone()
  }, 'Workout logged')

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-sm text-muted">Workouts recorded in Apple Fitness sync on their own. Add the ones it didn't track.</p>
      <Field label="Type">
        <div className="flex flex-wrap gap-2">
          {types.map((t) => <Chip key={t.name} active={type === t.name} accent="#FB923C" onClick={() => setType(t.name)}>{t.name}</Chip>)}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Duration (min)"><input className={inputCls} type="number" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} /></Field>
        <Field label="Calories (optional)"><input className={inputCls} type="number" inputMode="numeric" placeholder={String(estimate)} value={kcal} onChange={(e) => setKcal(e.target.value)} /></Field>
      </div>
      <div className="rounded-2xl bg-surface p-3.5 text-sm text-muted">
        Estimate: <span className="font-semibold text-kcal">{estimate} kcal</span> = MET {met} × {weight} kg × {Math.round((mins / 60) * 100) / 100} h
      </div>
      <Button accent="#FB923C" disabled={mins <= 0 || busy} onClick={save}>Log workout</Button>
    </div>
  )
}

// ---------- study ----------

function StudyForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [recent, setRecent] = useState<string[]>([])
  const { busy, run } = useAction()
  useEffect(() => { api.studyNames().then(setRecent).catch(() => {}) }, [])
  const suggestions = recent.length ? recent : ['Mock Interview', 'DSA practice', 'System design', 'College']

  const start = (n: string) => run(async () => { await api.startStudy(n.trim()); onDone() }, `${n.trim()} started`)

  return (
    <div className="flex flex-col gap-4">
      <Field label="Session name">
        <input className={inputCls} autoFocus placeholder="e.g. Mock Interview" value={name} maxLength={60}
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && name.trim() && start(name)} />
      </Field>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => <Chip key={s} accent="#A78BFA" onClick={() => start(s)}>{s}</Chip>)}
      </div>
      <Button accent="#A78BFA" disabled={!name.trim() || busy} onClick={() => start(name)}>Start timer</Button>
    </div>
  )
}

// ---------- water ----------

function WaterForm({ date, onDone }: { date?: string; onDone: () => void }) {
  const [ml, setMl] = useState('250')
  const { busy, run } = useAction()
  const add = (v: number) => run(async () => { await api.addWater(v, date); onDone() }, `+${v} ml`)
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {[150, 250, 500, 750, 1000, 1500].map((v) => (
          <button key={v} disabled={busy} onClick={() => add(v)}
            className="flex h-20 flex-col items-center justify-center rounded-2xl bg-water-dim text-water active:scale-[0.98]">
            <span className="font-display text-xl font-semibold">{v >= 1000 ? `${v / 1000} L` : v}</span>
            <span className="text-xs text-[#93C5FD]">{v >= 1000 ? 'bottle' : 'ml'}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-3">
        <input aria-label="Custom amount in ml" className={inputCls} type="number" inputMode="numeric" value={ml} onChange={(e) => setMl(e.target.value)} />
        <Button accent="#60A5FA" className="shrink-0" disabled={!(Number(ml) > 0) || busy} onClick={() => add(Number(ml))}>Add ml</Button>
      </div>
    </div>
  )
}
