import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getToken, setToken } from '../lib/api'
import type { Profile } from '../lib/types'
import { Button, Card, CardTitle, Field, Page, Segmented, Skeleton, inputCls, useAction } from '../components/ui'
import { IconChevronLeft } from '../components/Icons'

export default function Settings({ onLogout }: { onLogout: () => void }) {
  const [p, setP] = useState<Profile | null>(null)
  const { busy, run } = useAction()
  const nav = useNavigate()

  useEffect(() => { api.profile().then(setP).catch(() => {}) }, [])

  const num = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>) => setP({ ...p!, [k]: e.target.value === '' ? '' : Number(e.target.value) } as Profile)
  const syncUrl = `${window.location.origin}/api/sync/health`

  return (
    <Page title="Settings" action={
      <button aria-label="Back" onClick={() => nav(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-[#2A2F37] bg-surface text-muted"><IconChevronLeft /></button>
    }>
      {!p ? <Skeleton h={400} /> : (
        <>
          <Card className="flex flex-col gap-3.5">
            <CardTitle right={p.bmr ? `BMR ${p.bmr} kcal/day` : undefined}>Body</CardTitle>
            <Field label="Name"><input className={inputCls} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Weight (kg)"><input className={inputCls} type="number" inputMode="decimal" value={p.weightKg} onChange={num('weightKg')} /></Field>
              <Field label="Height (cm)"><input className={inputCls} type="number" inputMode="decimal" value={p.heightCm} onChange={num('heightCm')} /></Field>
              <Field label="Age"><input className={inputCls} type="number" inputMode="numeric" value={p.age} onChange={num('age')} /></Field>
            </div>
            <Segmented value={p.sex} onChange={(sex) => setP({ ...p, sex })}
              options={[{ value: 'MALE', label: 'Male' }, { value: 'FEMALE', label: 'Female' }]} />
          </Card>

          <Card className="flex flex-col gap-3.5">
            <CardTitle>Daily goals</CardTitle>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Steps goal"><input className={inputCls} type="number" inputMode="numeric" value={p.stepGoal} onChange={num('stepGoal')} /></Field>
              <Field label="Steps stretch"><input className={inputCls} type="number" inputMode="numeric" value={p.stepStretchGoal} onChange={num('stepStretchGoal')} /></Field>
              <Field label="Water (ml)"><input className={inputCls} type="number" inputMode="numeric" value={p.waterGoalMl} onChange={num('waterGoalMl')} /></Field>
              <Field label="Calories eaten"><input className={inputCls} type="number" inputMode="numeric" value={p.calorieGoal} onChange={num('calorieGoal')} /></Field>
              <Field label="Active burn (kcal)"><input className={inputCls} type="number" inputMode="numeric" value={p.activeKcalGoal} onChange={num('activeKcalGoal')} /></Field>
              <Field label="Study (min)"><input className={inputCls} type="number" inputMode="numeric" value={p.studyGoalMin} onChange={num('studyGoalMin')} /></Field>
              <Field label="Monthly budget (₹)"><input className={inputCls} type="number" inputMode="numeric" value={p.monthlyBudget} onChange={num('monthlyBudget')} /></Field>
            </div>
            <Button disabled={busy} onClick={() => run(async () => setP(await api.saveProfile(p)), 'Saved')}>Save</Button>
          </Card>

          <Card className="flex flex-col gap-2.5 text-sm">
            <CardTitle>Apple Health sync</CardTitle>
            <p className="m-0 text-muted">Your iPhone Shortcut sends steps and calories here. See the README for the step-by-step Shortcut setup.</p>
            <Field label="URL"><input className={inputCls} readOnly value={syncUrl} onFocus={(e) => e.target.select()} /></Field>
            <Field label="Header X-API-Key"><input className={inputCls} readOnly value={getToken() ?? ''} onFocus={(e) => e.target.select()} /></Field>
          </Card>

          <Button variant="danger" onClick={() => { setToken(null); onLogout() }}>Sign out on this device</Button>
        </>
      )}
    </Page>
  )
}
