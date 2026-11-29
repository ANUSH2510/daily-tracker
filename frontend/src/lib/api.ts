import type * as T from './types'

const TOKEN_KEY = 'tracker.token'

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* private mode: token lives only for this session */
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/**
 * Every mutation fires a "tracker:changed" event. Screens listen for it and reload,
 * so adding water on one screen updates the rings on another without a state library.
 */
export function notifyChanged() {
  window.dispatchEvent(new Event('tracker:changed'))
}

async function request<R>(method: string, path: string, body?: unknown, token = getToken()): Promise<R> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401) {
    window.dispatchEvent(new Event('tracker:unauthorized'))
    throw new ApiError(401, 'Please sign in again')
  }
  if (!res.ok) {
    let msg = `Something went wrong (${res.status})`
    try {
      const j = await res.json()
      if (j?.error) msg = j.error
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, msg)
  }
  if (method !== 'GET') notifyChanged()
  if (res.status === 204) return undefined as R
  return res.json() as Promise<R>
}

const get = <R>(p: string) => request<R>('GET', p)
const post = <R>(p: string, b?: unknown) => request<R>('POST', p, b ?? {})
const put = <R>(p: string, b: unknown) => request<R>('PUT', p, b)
const del = (p: string) => request<void>('DELETE', p)

const q = (date?: string) => (date ? `?date=${date}` : '')

export const api = {
  checkToken: (token: string) => request<{ ok: boolean }>('GET', '/auth/check', undefined, token),

  profile: () => get<T.Profile>('/profile'),
  saveProfile: (p: T.Profile) => put<T.Profile>('/profile', p),

  dashboard: (date?: string) => get<T.Dashboard>(`/dashboard${q(date)}`),
  weekly: (end?: string) => get<T.WeeklyStats>(`/stats/weekly${end ? `?end=${end}` : ''}`),

  month: (month?: string) => get<T.MonthSummary>(`/transactions/month${month ? `?month=${month}` : ''}`),
  categories: () => get<string[]>('/transactions/categories'),
  addTxn: (t: Omit<T.Txn, 'id'>) => post<T.Txn>('/transactions', t),
  updateTxn: (id: number, t: Omit<T.Txn, 'id'>) => put<T.Txn>(`/transactions/${id}`, t),
  deleteTxn: (id: number) => del(`/transactions/${id}`),

  foods: (search?: string) => get<T.Food[]>(`/foods${search ? `?q=${encodeURIComponent(search)}` : ''}`),
  addFood: (f: Omit<T.Food, 'id'>) => post<T.Food>('/foods', f),
  updateFood: (id: number, f: Omit<T.Food, 'id'>) => put<T.Food>(`/foods/${id}`, f),
  deleteFood: (id: number) => del(`/foods/${id}`),
  foodDay: (date?: string) => get<T.FoodDay>(`/food-logs${q(date)}`),
  logFood: (b: { foodId: number; grams: number; meal: T.MealType; date?: string }) => post<T.FoodLog>('/food-logs', b),
  deleteFoodLog: (id: number) => del(`/food-logs/${id}`),

  waterDay: (date?: string) => get<T.WaterDay>(`/water${q(date)}`),
  addWater: (ml: number, date?: string) => post<T.WaterDay>('/water', { ml, date }),
  deleteWater: (id: number) => del(`/water/${id}`),

  workouts: (date?: string) => get<T.Workout[]>(`/workouts${q(date)}`),
  workoutTypes: () => get<T.WorkoutType[]>('/workouts/types'),
  addWorkout: (b: { type: string; durationMin: number; kcal?: number; date?: string }) => post<T.Workout>('/workouts', b),
  deleteWorkout: (id: number) => del(`/workouts/${id}`),

  studyDay: (date?: string) => get<T.StudyDay>(`/study${q(date)}`),
  studyNames: () => get<string[]>('/study/names'),
  startStudy: (name: string) => post<T.StudySession>('/study/start', { name }),
  pauseStudy: (id: number) => post<T.StudySession>(`/study/${id}/pause`),
  resumeStudy: (id: number) => post<T.StudySession>(`/study/${id}/resume`),
  stopStudy: (id: number, notes?: string) => post<T.StudySession>(`/study/${id}/stop`, { notes }),
  deleteStudy: (id: number) => del(`/study/${id}`),
}
