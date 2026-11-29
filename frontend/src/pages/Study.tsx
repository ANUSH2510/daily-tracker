import { useState } from 'react'
import { api } from '../lib/api'
import { useData, useLiveSeconds } from '../lib/hooks'
import { hm, isoDate, pct, time } from '../lib/format'
import { Bar, Big, Card, CardTitle, DateNav, Empty, Page, Skeleton, useAction } from '../components/ui'
import { useSheets } from '../components/sheets'
import { StudyCard } from './Today'
import { IconTrash } from '../components/Icons'

export default function Study() {
  const [date, setDate] = useState(isoDate())
  const { data: d } = useData(() => api.studyDay(date), [date])
  const sheets = useSheets()
  const { run } = useAction()
  const running = !!d?.active && !d.active.paused && d.active.date === date
  const total = useLiveSeconds(d?.totalSeconds, running)

  return (
    <Page title="Study">
      <StudyCard d={{ activeSession: d?.active }} onStart={() => sheets.open({ kind: 'study' })} />
      <DateNav date={date} onChange={setDate} />
      {!d ? <Skeleton h={180} /> : (
        <>
          <Card className="flex flex-col gap-3">
            <CardTitle right={`Goal ${hm(d.goalMin * 60)}`}>Focused time</CardTitle>
            <Big>{hm(total)}</Big>
            <Bar value={pct(total, d.goalMin * 60)} color="#A78BFA" track="#2C2347" />
          </Card>
          <Card className="flex flex-col gap-1">
            <CardTitle>Sessions</CardTitle>
            {d.sessions.length === 0 && <Empty>No sessions on this day.</Empty>}
            {d.sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{s.name}</span>
                  <span className="text-xs text-muted">
                    {time(s.startTime)}{s.endTime ? ` – ${time(s.endTime)}` : s.paused ? ' · paused' : ' · running'}
                    {s.notes ? ` · ${s.notes}` : ''}
                  </span>
                </div>
                <span className="text-sm font-semibold text-study tabular">{hm(s.elapsedSeconds)}</span>
                {!s.active && (
                  <button aria-label={`Delete ${s.name}`} className="grid h-10 w-10 place-items-center rounded-xl text-muted"
                    onClick={() => run(() => api.deleteStudy(s.id), 'Deleted')}><IconTrash size={18} /></button>
                )}
              </div>
            ))}
          </Card>
        </>
      )}
    </Page>
  )
}
