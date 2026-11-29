import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useData, useLiveSeconds } from '../lib/hooks'
import { clock, greeting, hm, isoDate, litres, longDate, mealLabel, money, n, pct, time } from '../lib/format'
import type { Dashboard } from '../lib/types'
import { Rings } from '../components/Rings'
import { Bar, Big, Button, Card, CardTitle, CountUp, Page, Skeleton, useAction } from '../components/ui'
import { useSheets } from '../components/sheets'
import { IconDumbbell, IconPause, IconPlay, IconSettings, IconSync } from '../components/Icons'

export default function Today() {
  const today = isoDate()
  const { data: d, error } = useData(() => api.dashboard(today), [today])
  const sheets = useSheets()

  return (
    <Page subtitle={longDate(today)} title={d ? `${greeting()}, ${d.name.split(' ')[0]}` : 'Today'}
      action={
        <Link to="/settings" aria-label="Settings" className="grid h-11 w-11 place-items-center rounded-full border border-[#2A2F37] bg-surface text-muted">
          <IconSettings size={20} />
        </Link>
      }>
      {error && <Card className="text-sm text-danger">{error}</Card>}
      {!d ? (
        <><Skeleton h={196} /><Skeleton h={92} /><Skeleton h={200} /><Skeleton h={170} /></>
      ) : (
        <>
          <RingsCard d={d} />
          <StepsCard d={d} />
          <StudyCard d={d} onStart={() => sheets.open({ kind: 'study' })} />
          <EnergyCard d={d} />
          <div className="grid grid-cols-2 gap-3">
            <WaterCard d={d} />
            <MoneyCard d={d} onAdd={() => sheets.open({ kind: 'txn', type: 'EXPENSE' })} />
          </div>
          <MealsCard d={d} onAdd={() => sheets.open({ kind: 'food' })} />
          <WorkoutsCard d={d} onAdd={() => sheets.open({ kind: 'workout' })} />
        </>
      )}
    </Page>
  )
}

function RingsCard({ d }: { d: Dashboard }) {
  const studyRunning = !!d.activeSession && !d.activeSession.paused
  const study = useLiveSeconds(d.studySeconds, studyRunning)
  const rows = [
    { label: 'Steps', color: '#34D399', track: '#173B2E', value: pct(d.steps, d.stepGoal), main: n(d.steps), goal: `/ ${n(d.stepGoal / 1000)}k` },
    { label: 'Active burn', color: '#FB923C', track: '#3F2A17', value: pct(d.activeKcal + d.manualWorkoutKcal, d.activeKcalGoal), main: n(d.activeKcal + d.manualWorkoutKcal), goal: `/ ${n(d.activeKcalGoal)} kcal` },
    { label: 'Water', color: '#60A5FA', track: '#1A2C45', value: pct(d.waterMl, d.waterGoalMl), main: litres(d.waterMl), goal: `/ ${litres(d.waterGoalMl)}` },
    { label: 'Study', color: '#A78BFA', track: '#2C2347', value: pct(study, d.studyGoalMin * 60), main: hm(study), goal: `/ ${hm(d.studyGoalMin * 60)}` },
  ]
  return (
    <Card className="flex items-center gap-4">
      <Rings rings={rows} />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col">
            <span className="text-xs font-semibold" style={{ color: r.color }}>{r.label}</span>
            <span className="font-display text-[17px] font-semibold tabular">
              {r.main} <span className="font-sans text-xs font-medium text-muted">{r.goal}</span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}

function StepsCard({ d }: { d: Dashboard }) {
  const toGoal = Math.max(0, d.stepGoal - d.steps)
  const toStretch = Math.max(0, d.stepStretchGoal - d.steps)
  return (
    <Card className="flex flex-col gap-2.5 !py-3.5">
      <CardTitle right={
        <span className="inline-flex items-center gap-1">
          <IconSync size={12} />{d.lastSyncedAt ? `Apple Health · ${time(d.lastSyncedAt)}` : 'Not synced yet'}
        </span>
      }>Steps</CardTitle>
      <Bar value={pct(d.steps, d.stepStretchGoal)} color="#34D399" track="#1F242B" marker={d.stepGoal / d.stepStretchGoal} />
      <div className="flex justify-between text-xs text-muted">
        {toGoal > 0
          ? <span><span className="font-semibold text-steps">{n(toGoal)}</span> to {n(d.stepGoal / 1000)}k goal</span>
          : <span className="font-semibold text-steps">Goal reached</span>}
        {toStretch > 0 ? <span>{n(toStretch)} to {n(d.stepStretchGoal / 1000)}k stretch</span> : <span className="font-semibold text-steps">Stretch reached</span>}
      </div>
    </Card>
  )
}

export function StudyCard({ d, onStart }: { d: Pick<Dashboard, 'activeSession'>; onStart: () => void }) {
  const s = d.activeSession
  const seconds = useLiveSeconds(s?.elapsedSeconds, !!s && !s.paused)
  const { busy, run } = useAction()

  if (!s) {
    return (
      <Card className="flex items-center justify-between gap-3 border border-[#2E2650] !bg-[#1B1730]">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">No session running</span>
          <span className="text-xs text-[#A1A1B5]">Name it, tap start, and it times itself</span>
        </div>
        <Button accent="#A78BFA" className="shrink-0" onClick={onStart}>Start</Button>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col gap-3.5 border border-[#2E2650] !bg-[#1B1730]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C4B5FD] uppercase">
          {!s.paused && <span className="h-2 w-2 animate-pulse rounded-full bg-study" />}
          {s.paused ? 'Paused' : 'Session running'}
        </span>
        <span className="text-xs text-[#A1A1B5]">Started {time(s.startTime)}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-base font-semibold">{s.name}</span>
        <span className="font-display text-[44px] leading-tight font-semibold tracking-tight tabular">{clock(seconds)}</span>
      </div>
      <div className="flex gap-2.5">
        <Button accent="#A78BFA" className="flex flex-1 items-center justify-center gap-2" disabled={busy}
          onClick={() => run(() => (s.paused ? api.resumeStudy(s.id) : api.pauseStudy(s.id)))}>
          {s.paused ? <IconPlay size={18} /> : <IconPause size={18} />}{s.paused ? 'Resume' : 'Pause'}
        </Button>
        <Button variant="ghost" className="flex-1 !border-[#3A3160]" disabled={busy}
          onClick={() => run(() => api.stopStudy(s.id), `${s.name}: ${hm(seconds)} saved`)}>Finish</Button>
      </div>
    </Card>
  )
}

function EnergyCard({ d }: { d: Dashboard }) {
  const deficit = d.balanceKcal < 0
  return (
    <Card className="flex flex-col gap-3.5">
      <CardTitle right={<span className={deficit ? 'font-semibold text-steps' : 'font-semibold text-kcal'}>{deficit ? 'Deficit' : 'Surplus'}</span>}>
        Calorie balance
      </CardTitle>
      <Big unit="kcal">{d.balanceKcal > 0 ? '+' : d.balanceKcal < 0 ? '−' : ''}<CountUp value={Math.abs(d.balanceKcal)} format={(v) => n(v)} /></Big>
      <div className="grid grid-cols-3 gap-2">
        {[
          { l: 'Eaten', v: d.eatenKcal, c: '#F3F4F6' },
          { l: d.restingFromHealth ? 'Resting' : 'Resting (BMR)', v: d.restingKcal, c: '#F3F4F6' },
          { l: 'Active', v: d.activeKcal + d.manualWorkoutKcal, c: '#FB923C' },
        ].map((x) => (
          <div key={x.l} className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 p-2.5">
            <span className="text-[11px] text-muted">{x.l}</span>
            <span className="text-base font-semibold tabular" style={{ color: x.c }}>{n(x.v)}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}

function WaterCard({ d }: { d: Dashboard }) {
  const { busy, run } = useAction()
  return (
    <Card className="flex flex-col gap-3 !p-4">
      <CardTitle>Water</CardTitle>
      <Big className="!text-[26px]" unit={`/ ${litres(d.waterGoalMl)}`}>{litres(d.waterMl)}</Big>
      <Bar value={pct(d.waterMl, d.waterGoalMl)} color="#60A5FA" track="#1A2C45" />
      <button disabled={busy} onClick={() => run(() => api.addWater(250), '+250 ml')}
        className="h-11 rounded-xl bg-water-dim text-sm font-semibold text-[#93C5FD] active:scale-[0.98]">+ 250 ml</button>
    </Card>
  )
}

function MoneyCard({ d, onAdd }: { d: Dashboard; onAdd: () => void }) {
  const expenses = d.todayTransactions.filter((t) => t.type === 'EXPENSE').slice(0, 2)
  return (
    <Card className="flex flex-col gap-3 !p-4">
      <CardTitle>Spent today</CardTitle>
      <Big className="!text-[26px]">{money(d.spentToday)}</Big>
      <div className="flex min-h-8 flex-col gap-1 text-xs text-muted">
        {expenses.length ? expenses.map((t) => <span key={t.id} className="truncate">{t.note || t.category} · {money(t.amount)}</span>) : <span>Nothing yet</span>}
      </div>
      <button onClick={onAdd} className="mt-auto h-11 rounded-xl bg-money-dim text-sm font-semibold text-money active:scale-[0.98]">+ Expense</button>
    </Card>
  )
}

function MealsCard({ d, onAdd }: { d: Dashboard; onAdd: () => void }) {
  const logged = d.meals.filter((m) => m.items.length)
  return (
    <Card className="flex flex-col gap-1">
      <CardTitle right={`P ${Math.round(d.nutrients.protein)}g · C ${Math.round(d.nutrients.carbs)}g · F ${Math.round(d.nutrients.fat)}g`}>
        <Link to="/food" className="text-ink no-underline">Meals</Link>
      </CardTitle>
      {logged.length === 0 && <p className="m-0 py-3 text-sm text-muted">No meals logged yet today.</p>}
      {logged.map((m) => (
        <div key={m.meal} className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-0">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-medium">{mealLabel(m.meal)}</span>
            <span className="truncate text-xs text-muted">{m.items.map((i) => `${i.foodName} ${Math.round(i.grams)} g`).join(' · ')}</span>
          </div>
          <span className="text-sm font-semibold tabular">{n(m.totals.kcal)}</span>
        </div>
      ))}
      <Button variant="soft" className="mt-2" onClick={onAdd}>+ Log food</Button>
    </Card>
  )
}

function WorkoutsCard({ d, onAdd }: { d: Dashboard; onAdd: () => void }) {
  return (
    <Card className="flex flex-col gap-2">
      <CardTitle right={<button className="text-xs font-semibold text-kcal" onClick={onAdd}>+ Add</button>}>Workouts</CardTitle>
      {d.workouts.length === 0 && <p className="m-0 py-1 text-sm text-muted">None today.</p>}
      {d.workouts.map((w) => (
        <div key={w.id} className="flex items-center gap-3.5 py-1.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-kcal-dim text-kcal"><IconDumbbell /></span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">{w.type}</span>
            <span className="text-xs text-muted">{w.durationMin} min · {w.source === 'HEALTHKIT' ? 'Apple Fitness' : 'manual'}</span>
          </div>
          <span className="text-sm font-semibold text-kcal">{n(w.kcal)} kcal</span>
        </div>
      ))}
    </Card>
  )
}
