import {
  emptyBudgets,
  isISODate,
  normalizeBudgets,
  normalizeCategories,
  todayISO,
  type Budgets,
  type Category,
  type Expense,
} from './expenseLogic.ts'
import { normalizeRecurring, type RecurringRule } from './recurring.ts'
import { normalizeSyncConfig, type SyncConfig } from './sync.ts'

const STORAGE_KEY = 'expense-lab:expenses'
const BUDGET_KEY = 'expense-lab:budgets'
const THEME_KEY = 'expense-lab:theme'
const CATEGORY_KEY = 'expense-lab:categories'
const CATEGORY_COLOR_KEY = 'expense-lab:category-colors'
const RECURRING_KEY = 'expense-lab:recurring'
const SYNC_KEY = 'expense-lab:sync'

export type Theme = 'light' | 'dark'

export function normalizeExpense(value: unknown): Expense | null {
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
  const category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 24) : ''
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

export function loadBudgets(categories?: readonly string[]): Budgets {
  try {
    const raw = localStorage.getItem(BUDGET_KEY)
    return raw ? normalizeBudgets(JSON.parse(raw), categories) : emptyBudgets(categories)
  } catch {
    return emptyBudgets(categories)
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

export function loadCategories(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORY_KEY)
    return raw ? normalizeCategories(JSON.parse(raw)) : normalizeCategories(null)
  } catch {
    return normalizeCategories(null)
  }
}

export function saveCategories(categories: string[]): void {
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories))
}

export function loadCategoryColors(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CATEGORY_COLOR_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const result: Record<string, string> = {}
    for (const [name, value] of Object.entries(parsed)) {
      if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) result[name] = value
    }
    return result
  } catch {
    return {}
  }
}

export function saveCategoryColors(colors: Record<string, string>): void {
  localStorage.setItem(CATEGORY_COLOR_KEY, JSON.stringify(colors))
}

export function loadRecurring(): RecurringRule[] {
  try {
    const raw = localStorage.getItem(RECURRING_KEY)
    return raw ? normalizeRecurring(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export function saveRecurring(rules: RecurringRule[]): void {
  localStorage.setItem(RECURRING_KEY, JSON.stringify(rules))
}

/** رمز عبور هرگز ذخیره نمی‌شود؛ فقط تنظیمات عمومی پروژه نگه داشته می‌شود. */
export function loadSyncConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_KEY)
    return raw ? normalizeSyncConfig(JSON.parse(raw)) : normalizeSyncConfig(null)
  } catch {
    return normalizeSyncConfig(null)
  }
}

export function saveSyncConfig(config: SyncConfig): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(config))
}
