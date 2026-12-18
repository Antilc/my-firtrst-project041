import { CATEGORIES, isISODate, todayISO, type Category, type Expense } from './expenseLogic.ts'

const STORAGE_KEY = 'expense-lab:expenses'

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
