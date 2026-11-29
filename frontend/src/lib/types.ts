// These mirror the Java records in backend/.../dto/Dto.java.

export type TxnType = 'INCOME' | 'EXPENSE'
export type MealType = 'BREAKFAST' | 'LUNCH' | 'SNACK' | 'DINNER'
export type Sex = 'MALE' | 'FEMALE'
export type WorkoutSource = 'HEALTHKIT' | 'MANUAL'

export interface Profile {
  name: string
  weightKg: number
  heightCm: number
  age: number
  sex: Sex
  stepGoal: number
  stepStretchGoal: number
  waterGoalMl: number
  calorieGoal: number
  activeKcalGoal: number
  studyGoalMin: number
  monthlyBudget: number
  bmr?: number
}

export interface Txn {
  id: number
  type: TxnType
  amount: number
  category: string
  note?: string
  date: string
}

export interface MonthSummary {
  month: string
  income: number
  expense: number
  net: number
  budget: number
  byCategory: { category: string; total: number }[]
  transactions: Txn[]
}

export interface Food {
  id: number
  name: string
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
  servingName?: string
  servingGrams?: number
}

export interface Nutrients {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodLog {
  id: number
  foodId: number
  foodName: string
  grams: number
  meal: MealType
  date: string
  nutrients: Nutrients
}

export interface MealGroup {
  meal: MealType
  items: FoodLog[]
  totals: Nutrients
}

export interface FoodDay {
  date: string
  meals: MealGroup[]
  totals: Nutrients
  calorieGoal: number
}

export interface Workout {
  id: number
  type: string
  durationMin: number
  kcal: number
  source: WorkoutSource
  startedAt?: string
  date: string
}

export interface WorkoutType {
  name: string
  met: number
}

export interface StudySession {
  id: number
  name: string
  startTime: string
  endTime?: string
  elapsedSeconds: number
  active: boolean
  paused: boolean
  notes?: string
  date: string
}

export interface StudyDay {
  date: string
  totalSeconds: number
  goalMin: number
  active?: StudySession
  sessions: StudySession[]
}

export interface WaterDay {
  date: string
  totalMl: number
  goalMl: number
  logs: { id: number; ml: number; loggedAt: string }[]
}

export interface Dashboard {
  date: string
  name: string
  steps: number
  stepGoal: number
  stepStretchGoal: number
  lastSyncedAt?: string
  restingKcal: number
  restingFromHealth: boolean
  activeKcal: number
  activeKcalGoal: number
  manualWorkoutKcal: number
  burnedKcal: number
  eatenKcal: number
  balanceKcal: number
  calorieGoal: number
  nutrients: Nutrients
  waterMl: number
  waterGoalMl: number
  studySeconds: number
  studyGoalMin: number
  activeSession?: StudySession
  spentToday: number
  spentMonth: number
  monthlyBudget: number
  todayTransactions: Txn[]
  meals: MealGroup[]
  workouts: Workout[]
}

export interface DayStats {
  date: string
  steps: number
  eatenKcal: number
  burnedKcal: number
  waterMl: number
  studyMin: number
  spent: number
  workoutMin: number
}

export interface WeeklyStats {
  from: string
  to: string
  days: DayStats[]
  avgSteps: number
  avgEaten: number
  avgBurned: number
  totalStudyMin: number
  totalSpent: number
  streaks: { steps: number; water: number; study: number }
  stepGoal: number
  waterGoalMl: number
  studyGoalMin: number
}
