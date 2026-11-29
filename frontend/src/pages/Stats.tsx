import { useState } from 'react'
import { Bar as RBar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../lib/api'
import { useData } from '../lib/hooks'
import { addDays, isoDate, money, n, parseIso, weekday } from '../lib/format'
import { Card, CardTitle, Page, Skeleton } from '../components/ui'
import { IconChevronLeft, IconChevronRight } from '../components/Icons'

const axis = { stroke: '#6B7280', fontSize: 11, tickLine: false, axisLine: false } as const
const tooltip = {
  contentStyle: { background: '#1F242B', border: '1px solid #2A2F37', borderRadius: 12, fontSize: 12 },
  labelStyle: { color: '#9CA3AF' },
  cursor: { fill: 'rgba(255,255,255,0.04)' },
}

export default function Stats() {
  const [end, setEnd] = useState(isoDate())
  const { data: w } = useData(() => api.weekly(end), [end])
  const days = w?.days.map((d) => ({ ...d, day: weekday(d.date), spent: Number(d.spent), studyH: Math.round((d.studyMin / 60) * 10) / 10 })) ?? []
  const range = w ? `${parseIso(w.from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${parseIso(w.to).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : ''

  return (
    <Page title="This week">
      <div className="flex items-center justify-between rounded-2xl bg-surface px-1.5 py-1">
        <button aria-label="Previous week" className="grid h-11 w-11 place-items-center rounded-xl text-muted" onClick={() => setEnd(addDays(end, -7))}><IconChevronLeft /></button>
        <span className="text-sm font-semibold">{range}</span>
        <button aria-label="Next week" disabled={end >= isoDate()} className="grid h-11 w-11 place-items-center rounded-xl text-muted disabled:opacity-25"
          onClick={() => setEnd(addDays(end, 7) > isoDate() ? isoDate() : addDays(end, 7))}><IconChevronRight /></button>
      </div>

      {!w ? <><Skeleton h={120} /><Skeleton h={240} /></> : (
        <>
          <div className="grid grid-cols-3 gap-3">
            {[
              { l: 'Steps streak', v: w.streaks.steps, c: '#34D399' },
              { l: 'Water streak', v: w.streaks.water, c: '#60A5FA' },
              { l: 'Study streak', v: w.streaks.study, c: '#A78BFA' },
            ].map((s) => (
              <Card key={s.l} className="flex flex-col gap-1 !p-3.5">
                <span className="font-display text-[26px] font-semibold" style={{ color: s.c }}>{s.v}<span className="ml-1 font-sans text-xs text-muted">{s.v === 1 ? 'day' : 'days'}</span></span>
                <span className="text-[11px] text-muted">{s.l}</span>
              </Card>
            ))}
          </div>

          <Card className="flex flex-col gap-3">
            <CardTitle right={`avg ${n(w.avgSteps)}`}>Steps</CardTitle>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={days} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#22272F" />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} allowDecimals={false} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v))} />
                <Tooltip {...tooltip} formatter={(v: number) => [n(v), 'Steps']} />
                <ReferenceLine y={w.stepGoal} stroke="#F3F4F6" strokeDasharray="4 4" />
                <RBar dataKey="steps" fill="#34D399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="flex flex-col gap-3">
            <CardTitle right={`avg ${n(w.avgEaten)} in · ${n(w.avgBurned)} out`}>Calories</CardTitle>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={days} margin={{ top: 8, right: 0, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#22272F" />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tooltip} formatter={(v: number, name: string) => [`${n(v)} kcal`, name]} />
                <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                <RBar dataKey="eatenKcal" name="Eaten" fill="#FB923C" radius={[6, 6, 0, 0]} />
                <RBar dataKey="burnedKcal" name="Burned" fill="#60A5FA" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="flex flex-col gap-3">
            <CardTitle right={`${Math.round((w.totalStudyMin / 60) * 10) / 10} h total`}>Study</CardTitle>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={days} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#22272F" />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => `${v}h`} />
                <Tooltip {...tooltip} formatter={(v: number) => [`${v} h`, 'Study']} />
                <ReferenceLine y={w.studyGoalMin / 60} stroke="#F3F4F6" strokeDasharray="4 4" />
                <RBar dataKey="studyH" fill="#A78BFA" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="flex flex-col gap-3">
            <CardTitle right={`${money(w.totalSpent)} total`}>Spending</CardTitle>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={days} margin={{ top: 8, right: 0, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#22272F" />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => `₹${v}`} />
                <Tooltip {...tooltip} formatter={(v: number) => [money(v), 'Spent']} />
                <RBar dataKey="spent" fill="#FBBF24" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="flex flex-col gap-1">
            <CardTitle>Water</CardTitle>
            {w.days.map((d) => (
              <div key={d.date} className="flex items-center gap-3 py-1">
                <span className="w-9 text-xs text-muted">{weekday(d.date)}</span>
                <div className="h-2 flex-1 rounded-full bg-water-dim">
                  <div className="h-2 rounded-full bg-water" style={{ width: `${Math.min(100, (d.waterMl / w.waterGoalMl) * 100)}%` }} />
                </div>
                <span className="w-12 text-right text-xs font-semibold tabular">{Math.round(d.waterMl / 100) / 10} L</span>
              </div>
            ))}
          </Card>
        </>
      )}
    </Page>
  )
}
