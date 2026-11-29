import { useState } from 'react'
import { api, setToken } from '../lib/api'
import { Button, inputCls } from '../components/ui'
import { Rings } from '../components/Rings'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [token, setT] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.checkToken(token.trim())
      setToken(token.trim())
      onLogin()
    } catch {
      setError('That token is not right. It is the APP_TOKEN you set on the server.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-6">
      <div className="flex flex-col items-center gap-5">
        <Rings size={120} stroke={10} rings={[
          { label: 'a', value: 0.78, color: '#34D399', track: '#173B2E' },
          { label: 'b', value: 0.62, color: '#FB923C', track: '#3F2A17' },
          { label: 'c', value: 0.5, color: '#60A5FA', track: '#1A2C45' },
          { label: 'd', value: 0.7, color: '#A78BFA', track: '#2C2347' },
        ]} />
        <div className="text-center">
          <h1 className="m-0 font-display text-3xl font-bold tracking-tight">Daily Tracker</h1>
          <p className="mt-1.5 mb-0 text-sm text-muted">Money, food, steps, workouts, water and study.</p>
        </div>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted">App token</span>
          <input className={inputCls} type="password" autoComplete="current-password" value={token} onChange={(e) => setT(e.target.value)} autoFocus />
        </label>
        {error && <p className="m-0 text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={!token.trim() || busy}>{busy ? 'Checking…' : 'Unlock'}</Button>
      </form>
    </main>
  )
}
