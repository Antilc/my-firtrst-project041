import {
  CATEGORIES,
  emptyBudgets,
  isISODate,
  normalizeBudgets,
  todayISO,
  type Budgets,
  type Category,
  type Expense,
} from './expenseLogic.ts'

const STORAGE_KEY = 'expense-lab:expenses'
const BUDGET_KEY = 'expense-lab:budgets'
const THEME_KEY = 'expense-lab:theme'

export type Theme = 'light' | 'dark'

function normalizeExpense(value: unknown): Expense | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<Expense>
  if (
    typeof raw.id !== 'string' ||
    typeof raw.title !== 'string' ||
    typeof raw.amount !== 'number' ||
    !Number.isFinite(raw.amount)
  ) {
    return null
  }
  const category = CATEGORIES.find((c) => c === raw.category)
  if (!category) return null

  return {
    id: raw.id,
    title: raw.title,
    amount: raw.amount,
    category: category as Category,
    date: typeof raw.date === 'string' && isISODate(raw.date) ? raw.date : todayISO(),
  }
}

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeExpense).filter((item): item is Expense => item !== null)
  } catch {
    return []
  }
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
}

export function loadBudgets(): Budgets {
  try {
    const raw = localStorage.getItem(BUDGET_KEY)
    return raw ? normalizeBudgets(JSON.parse(raw)) : emptyBudgets()
  } catch {
    return emptyBudgets()
  }
}

export function saveBudgets(budgets: Budgets): void {
  localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets))
}

export function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme)
}
