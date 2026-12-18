export const CATEGORIES = ['خوراک', 'حمل و نقل', 'خانه', 'سلامت', 'تفریح', 'سایر'] as const

export type Category = (typeof CATEGORIES)[number]

export type Expense = {
  id: string
  title: string
  amount: number
  category: Category
  date: string
}

export type ExpenseDraft = {
  title: string
  amount: string
  category: string
  date: string
}

export type ValidExpense = {
  title: string
  amount: number
  category: Category
  date: string
}

export type ValidationResult =
  | { ok: true; value: ValidExpense }
  | { ok: false; error: string }

export function todayISO(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export function formatPersianDate(iso: string): string {
  if (!isISODate(iso)) return iso
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function validateExpenseDraft(draft: ExpenseDraft): ValidationResult {
  const title = draft.title.trim()
  if (!title) {
    return { ok: false, error: 'عنوان هزینه را وارد کنید.' }
  }

  const amountNumber = Number(draft.amount)
  if (
    !draft.amount.trim() ||
    !Number.isFinite(amountNumber) ||
    !Number.isInteger(amountNumber) ||
    amountNumber <= 0
  ) {
    return { ok: false, error: 'مبلغ باید یک عدد صحیح و مثبت (تومان) باشد.' }
  }

  const category = CATEGORIES.find((c) => c === draft.category)
  if (!category) {
    return { ok: false, error: 'دسته بندی را انتخاب کنید.' }
  }

  if (!isISODate(draft.date)) {
    return { ok: false, error: 'تاریخ هزینه را مشخص کنید.' }
  }

  return { ok: true, value: { title, amount: amountNumber, category, date: draft.date } }
}

export function createExpense(draft: ValidExpense): Expense {
  return {
    id: String(Date.now()) + '-' + Math.random().toString(16).slice(2),
    title: draft.title,
    amount: draft.amount,
    category: draft.category,
    date: draft.date,
  }
}

export function updateExpense(expense: Expense, draft: ValidExpense): Expense {
  return { ...expense, ...draft }
}

export function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
}

export function calculateTotal(expenses: Expense[]): number {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0)
}
