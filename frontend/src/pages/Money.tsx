import { useState } from 'react'
import { api } from '../lib/api'
import { useData } from '../lib/hooks'
import { money, pct, prettyDate } from '../lib/format'
import type { Txn } from '../lib/types'
import { Bar, Big, Button, Card, CardTitle, Empty, Page, Skeleton, useAction } from '../components/ui'
import { useSheets } from '../components/sheets'
import { IconArrowDown, IconArrowUp, IconChevronLeft, IconChevronRight, IconTrash } from '../components/Icons'

function shiftMonth(ym: string, by: number) {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m - 1 + by, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const thisMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export default function Money() {
  const [month, setMonth] = useState(thisMonth())
  const { data: s } = useData(() => api.month(month), [month])
  const sheets = useSheets()
  const { run } = useAction()

  const label = new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const byDate = new Map<string, Txn[]>()
  s?.transactions.forEach((t) => byDate.set(t.date, [...(byDate.get(t.date) ?? []), t]))
  const maxCat = Math.max(1, ...(s?.byCategory.map((c) => Number(c.total)) ?? [1]))

  return (
    <Page title="Money" action={<Button accent="#FBBF24" className="!h-10 !px-3.5 text-sm" onClick={() => sheets.open({ kind: 'txn', type: 'EXPENSE' })}>+ Add</Button>}>
      <div className="flex items-center justify-between rounded-2xl bg-surface px-1.5 py-1">
        <button aria-label="Previous month" className="grid h-11 w-11 place-items-center rounded-xl text-muted" onClick={() => setMonth(shiftMonth(month, -1))}><IconChevronLeft /></button>
        <span className="text-sm font-semibold">{label}</span>
        <button aria-label="Next month" disabled={month === thisMonth()} className="grid h-11 w-11 place-items-center rounded-xl text-muted disabled:opacity-25"
          onClick={() => setMonth(shiftMonth(month, 1))}><IconChevronRight /></button>
      </div>

      {!s ? <Skeleton h={220} /> : (
        <>
          <Card className="flex flex-col gap-3.5">
            <CardTitle right={s.budget > 0 ? `Budget ${money(s.budget)}` : undefined}>Spent</CardTitle>
            <Big>{money(s.expense)}</Big>
            {s.budget > 0 && (
              <>
                <Bar value={pct(Number(s.expense), s.budget)} color={Number(s.expense) > s.budget ? '#F87171' : '#FBBF24'} track="#3A2E12" />
                <span className="text-xs text-muted">
                  {Number(s.expense) > s.budget ? `${money(Number(s.expense) - s.budget)} over budget` : `${money(s.budget - Number(s.expense))} left this month`}
                </span>
              </>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 p-3">
                <span className="text-[11px] text-muted">Income</span>
                <span className="text-base font-semibold text-steps">{money(s.income)}</span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 p-3">
                <span className="text-[11px] text-muted">Net</span>
                <span className="text-base font-semibold" style={{ color: Number(s.net) < 0 ? '#F87171' : '#34D399' }}>{money(s.net)}</span>
              </div>
            </div>
          </Card>

          {s.byCategory.length > 0 && (
            <Card className="flex flex-col gap-3">
              <CardTitle>By category</CardTitle>
              {s.byCategory.map((c) => (
                <div key={c.category} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm"><span>{c.category}</span><span className="font-semibold tabular">{money(c.total)}</span></div>
                  <Bar value={Number(c.total) / maxCat} color="#FBBF24" track="#1F242B" />
                </div>
              ))}
            </Card>
          )}

          <Card className="flex flex-col gap-1">
            <CardTitle>Transactions</CardTitle>
            {s.transactions.length === 0 && <Empty>No transactions this month.</Empty>}
            {[...byDate.entries()].map(([date, list]) => (
              <div key={date} className="flex flex-col">
                <span className="pt-3 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{prettyDate(date)}</span>
                {list.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                    <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => sheets.open({ kind: 'txn', txn: t })}>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
                        style={t.type === 'EXPENSE' ? { background: '#3A2E12', color: '#FBBF24' } : { background: '#173B2E', color: '#34D399' }}>
                        {t.type === 'EXPENSE' ? <IconArrowUp size={18} /> : <IconArrowDown size={18} />}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{t.note || t.category}</span>
                        <span className="text-xs text-muted">{t.category}</span>
                      </span>
                    </button>
                    <span className="text-sm font-semibold tabular" style={{ color: t.type === 'INCOME' ? '#34D399' : '#F3F4F6' }}>
                      {t.type === 'INCOME' ? '+' : '−'}{money(t.amount)}
                    </span>
                    <button aria-label="Delete transaction" className="grid h-10 w-10 place-items-center rounded-xl text-muted"
                      onClick={() => run(() => api.deleteTxn(t.id), 'Deleted')}><IconTrash size={18} /></button>
                  </div>
                ))}
              </div>
            ))}
          </Card>
        </>
      )}
    </Page>
  )
}
