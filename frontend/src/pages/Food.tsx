import { useState } from 'react'
import { api } from '../lib/api'
import { useData } from '../lib/hooks'
import { isoDate, n, pct } from '../lib/format'
import { MEALS } from '../lib/format'
import type { Food } from '../lib/types'
import { Bar, Big, Button, Card, CardTitle, DateNav, Empty, Page, Sheet, Skeleton, inputCls, useAction } from '../components/ui'
import { NewFoodForm, useSheets } from '../components/sheets'
import { IconEdit, IconSearch, IconTrash } from '../components/Icons'

export default function FoodPage() {
  const [date, setDate] = useState(isoDate())
  const { data: d } = useData(() => api.foodDay(date), [date])
  const sheets = useSheets()
  const { run } = useAction()
  const [library, setLibrary] = useState(false)

  return (
    <Page title="Food" action={<Button variant="soft" className="!h-10 !px-3.5 text-sm" onClick={() => setLibrary(true)}>My foods</Button>}>
      <DateNav date={date} onChange={setDate} />
      {!d ? <Skeleton h={160} /> : (
        <>
          <Card className="flex flex-col gap-3">
            <CardTitle right={`Goal ${n(d.calorieGoal)} kcal`}>Eaten</CardTitle>
            <Big unit="kcal">{n(d.totals.kcal)}</Big>
            <Bar value={pct(d.totals.kcal, d.calorieGoal)} color="#FB923C" track="#3F2A17" />
            <div className="grid grid-cols-3 gap-2">
              {[{ l: 'Protein', v: d.totals.protein }, { l: 'Carbs', v: d.totals.carbs }, { l: 'Fat', v: d.totals.fat }].map((x) => (
                <div key={x.l} className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 p-2.5">
                  <span className="text-[11px] text-muted">{x.l}</span>
                  <span className="text-base font-semibold tabular">{Math.round(x.v)} g</span>
                </div>
              ))}
            </div>
          </Card>

          {d.meals.map((m) => (
            <Card key={m.meal} className="flex flex-col gap-1">
              <CardTitle right={m.items.length ? `${n(m.totals.kcal)} kcal` : undefined}>{MEALS.find((x) => x.key === m.meal)?.label}</CardTitle>
              {m.items.map((i) => (
                <div key={i.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">{i.foodName}</span>
                    <span className="text-xs text-muted">{Math.round(i.grams)} g · P {i.nutrients.protein} · C {i.nutrients.carbs} · F {i.nutrients.fat}</span>
                  </div>
                  <span className="text-sm font-semibold tabular">{n(i.nutrients.kcal)}</span>
                  <button aria-label={`Delete ${i.foodName}`} className="grid h-10 w-10 place-items-center rounded-xl text-muted active:bg-surface-2"
                    onClick={() => run(() => api.deleteFoodLog(i.id), 'Removed')}><IconTrash size={18} /></button>
                </div>
              ))}
              <button className="mt-1 h-11 rounded-xl text-left text-sm font-semibold text-kcal"
                onClick={() => sheets.open({ kind: 'food', meal: m.meal, date })}>+ Add to {MEALS.find((x) => x.key === m.meal)?.label.toLowerCase()}</button>
            </Card>
          ))}
        </>
      )}
      <Sheet open={library} onClose={() => setLibrary(false)} title="My foods">
        {library && <FoodLibrary />}
      </Sheet>
    </Page>
  )
}

function FoodLibrary() {
  const [q, setQ] = useState('')
  const { data: foods } = useData(() => api.foods(q), [q])
  const [editing, setEditing] = useState<Food | 'new' | null>(null)
  const { run } = useAction()

  if (editing) {
    return <NewFoodForm food={editing === 'new' ? undefined : editing} initialName={editing === 'new' ? q : ''}
      onCreated={() => setEditing(null)} onCancel={() => setEditing(null)} />
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"><IconSearch size={18} /></span>
        <input aria-label="Search foods" className={`${inputCls} pl-11`} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Button accent="#FB923C" onClick={() => setEditing('new')}>+ New food</Button>
      {foods?.length === 0 && <Empty>No foods match.</Empty>}
      <ul className="m-0 flex list-none flex-col p-0">
        {foods?.map((f) => (
          <li key={f.id} className="flex items-center gap-2 border-b border-line py-2.5">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[15px] font-medium">{f.name}</span>
              <span className="text-xs text-muted">
                {n(f.kcalPer100g)} kcal · P {f.proteinPer100g} · C {f.carbsPer100g} · F {f.fatPer100g} /100 g
                {f.servingName ? ` · 1 ${f.servingName} = ${f.servingGrams} g` : ''}
              </span>
            </div>
            <button aria-label={`Edit ${f.name}`} className="grid h-10 w-10 place-items-center rounded-xl text-muted active:bg-surface-2" onClick={() => setEditing(f)}><IconEdit size={18} /></button>
            <button aria-label={`Delete ${f.name}`} className="grid h-10 w-10 place-items-center rounded-xl text-muted active:bg-surface-2"
              onClick={() => run(() => api.deleteFood(f.id), 'Deleted')}><IconTrash size={18} /></button>
          </li>
        ))}
      </ul>
    </div>
  )
}
