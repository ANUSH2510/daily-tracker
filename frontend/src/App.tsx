import { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { getToken } from './lib/api'
import { SheetsProvider, useSheets } from './components/sheets'
import { ToastProvider } from './components/ui'
import { NetBanner } from './components/NetBanner'
import { IconBook, IconFood, IconMoney, IconPlus, IconStats, IconToday } from './components/Icons'
import Today from './pages/Today'
import FoodPage from './pages/Food'
import Money from './pages/Money'
import Study from './pages/Study'
import Settings from './pages/Settings'
import Login from './pages/Login'

// Charts are the heaviest code; load them only when the Stats tab opens.
const Stats = lazy(() => import('./pages/Stats'))

export default function App() {
  const [authed, setAuthed] = useState(() => !!getToken())

  useEffect(() => {
    const out = () => setAuthed(false)
    window.addEventListener('tracker:unauthorized', out)
    return () => window.removeEventListener('tracker:unauthorized', out)
  }, [])

  return (
    <ToastProvider>
      <NetBanner />
      {!authed ? <Login onLogin={() => setAuthed(true)} /> : (
        <BrowserRouter>
          <SheetsProvider>
            <Routes>
              <Route path="/" element={<Today />} />
              <Route path="/food" element={<FoodPage />} />
              <Route path="/money" element={<Money />} />
              <Route path="/study" element={<Study />} />
              <Route path="/stats" element={<Suspense fallback={null}><Stats /></Suspense>} />
              <Route path="/settings" element={<Settings onLogout={() => setAuthed(false)} />} />
              <Route path="*" element={<Today />} />
            </Routes>
            <TabBar />
          </SheetsProvider>
        </BrowserRouter>
      )}
    </ToastProvider>
  )
}

function TabBar() {
  const sheets = useSheets()
  const { pathname } = useLocation()
  // Braces matter: an effect may only return a cleanup function. New Chrome/Edge versions make
  // scrollTo() return a Promise, and returning that made React crash on every tab change.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const tab = (to: string, label: string, icon: React.ReactNode) => (
    <NavLink to={to} end={to === '/'} aria-label={label}
      className={({ isActive }) => `flex h-12 w-14 flex-col items-center justify-center gap-1 text-[11px] no-underline ${isActive ? 'font-semibold text-ink' : 'font-medium text-muted'}`}>
      {icon}{label}
    </NavLink>
  )

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-surface-2 bg-[#111418]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 pt-2">
        {tab('/', 'Today', <IconToday />)}
        {tab('/food', 'Food', <IconFood />)}
        <button aria-label="Quick add" onClick={() => sheets.open({ kind: 'quick' })}
          className="-mt-7 grid h-14 w-14 place-items-center rounded-full border-4 border-bg bg-ink text-bg shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition active:scale-95">
          <IconPlus size={24} strokeWidth={2.5} />
        </button>
        {tab('/study', 'Study', <IconBook />)}
        {tab('/money', 'Money', <IconMoney />)}
        {tab('/stats', 'Stats', <IconStats />)}
      </div>
    </nav>
  )
}
