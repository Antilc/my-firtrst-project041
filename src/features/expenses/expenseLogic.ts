export const DEFAULT_CATEGORIES = ['خوراک', 'حمل و نقل', 'خانه', 'سلامت', 'تفریح', 'سایر'] as const

/** پیش‌فرضها همیشه موجودند؛ کاربر می تواند دسته‌های دیگری هم اضافه کند. */
export const CATEGORIES: string[] = [...DEFAULT_CATEGORIES]

/** نام دسته می تواند سفارشی باشد، بنابراین نوع آن رشته است. */
export type Category = string

export function normalizeCategories(value: unknown): string[] {
  const result: string[] = []
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item !== 'string') continue
      const name = item.trim().slice(0, 24)
      if (name && !result.includes(name)) result.push(name)
    }
  }
  for (const category of DEFAULT_CATEGORIES) {
    if (!result.includes(category)) result.push(category)
  }
  return result
}

export function isDefaultCategory(name: string): boolean {
  return (DEFAULT_CATEGORIES as readonly string[]).includes(name)
}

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

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]

const jalaliFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
}

function toPersianDigits(value: string): string {
  return value.replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)])
}

function isoOf(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function jalaliParts(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number)
  const parts = jalaliFormatter.formatToParts(new Date(y, m - 1, d))
  const pick = (type: string): number => {
    const part = parts.find((p) => p.type === type)
    return Number(normalizeDigits(part?.value ?? ''))
  }
  return { year: pick('year'), month: pick('month'), day: pick('day') }
}

function nowruzISO(jalaliYear: number): string | null {
  const gregorianYear = jalaliYear + 621
  for (let day = 18; day <= 23; day++) {
    const iso = `${gregorianYear}-03-${String(day).padStart(2, '0')}`
    const parts = jalaliParts(iso)
    if (parts.year === jalaliYear && parts.month === 1 && parts.day === 1) return iso
  }
  return null
}

function isJalaliLeap(jalaliYear: number): boolean {
  const start = nowruzISO(jalaliYear)
  if (!start) return false
  const [y, m, d] = start.split('-').map(Number)
  const parts = jalaliParts(isoOf(new Date(y, m - 1, d + 365)))
  return parts.year === jalaliYear && parts.month === 12 && parts.day === 30
}

export function jalaliMonthLength(year: number, month: number): number {
  if (month < 1 || month > 12) return 0
  if (month <= 6) return 31
  if (month <= 11) return 30
  return isJalaliLeap(year) ? 30 : 29
}

/** تبدیل تاریخ شمسی به ISO (میلادی) بدون وابستگی به ورودی رشتهیی کاربر. */
export function jalaliToISO(year: number, month: number, day: number): string | null {
  if (year < 1300 || year > 1500 || month < 1 || month > 12 || day < 1) return null
  const start = nowruzISO(year)
  if (!start) return null
  const clampedDay = Math.min(day, jalaliMonthLength(year, month))
  const [y, m, d] = start.split('-').map(Number)
  const dayOfYear = (month <= 6 ? (month - 1) * 31 : month <= 11 ? 186 + (month - 7) * 30 : 336) + clampedDay - 1
  return isoOf(new Date(y, m - 1, d + dayOfYear))
}

export function jalaliDateParts(iso: string): { year: number; month: number; day: number } {
  return jalaliParts(iso)
}

export function todayISO(): string {
  const now = new Date()
  return isoOf(now)
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export function formatJalaliDate(iso: string): string {
  if (!isISODate(iso)) return ''
  const { year, month, day } = jalaliParts(iso)
  return [
    toPersianDigits(String(year)),
    toPersianDigits(String(month).padStart(2, '0')),
    toPersianDigits(String(day).padStart(2, '0')),
  ].join('/')
}

export function formatPersianDate(iso: string): string {
  if (!isISODate(iso)) return iso
  const { year, month, day } = jalaliParts(iso)
  return `${toPersianDigits(String(day))} ${JALALI_MONTHS[month - 1]} ${toPersianDigits(String(year))}`
}

export function todayJalali(): string {
  return formatJalaliDate(todayISO())
}

export function parseJalaliDate(value: string): string | null {
  const cleaned = normalizeDigits(value.trim())
  const match = cleaned.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const iso = jalaliToISO(year, month, day)
  if (!iso || jalaliDateParts(iso).day !== day) return null
  return iso
}

export function validateExpenseDraft(
  draft: ExpenseDraft,
  categories: readonly string[] = CATEGORIES,
): ValidationResult {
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

  const category = categories.find((c) => c === draft.category)
  if (!category) {
    return { ok: false, error: 'دسته‌بندی را انتخاب کنید.' }
  }

  const date = parseJalaliDate(draft.date)
  if (!date) {
    return { ok: false, error: 'تاریخ شمسی معتبر وارد کنید (مثلاً ۱۴۰۵/۰۹/۲۹).' }
  }

  return { ok: true, value: { title, amount: amountNumber, category, date } }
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

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function currentMonthKey(): string {
  return monthKey(todayISO())
}

export function expensesInMonth(expenses: Expense[], month: string): Expense[] {
  return expenses.filter((expense) => monthKey(expense.date) === month)
}

export function formatJalaliMonth(month: string): string {
  const parts = jalaliParts(`${month}-01`)
  return `${JALALI_MONTHS[parts.month - 1]} ${toPersianDigits(String(parts.year))}`
}

export function formatJalaliYearMonth(year: number, month: number): string {
  return `${JALALI_MONTHS[month - 1]} ${toPersianDigits(String(year))}`
}

export function sumByCategory(
  expenses: Expense[],
  categories: readonly string[] = CATEGORIES,
): Array<{ category: Category; amount: number; percent: number }> {
  const total = calculateTotal(expenses)
  return categories.map((category) => {
    const amount = expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0)
    return { category, amount, percent: total === 0 ? 0 : (amount / total) * 100 }
  }).filter((item) => item.amount > 0)
}

export function monthlyTotals(expenses: Expense[], count = 6): Array<{ month: string; amount: number }> {
  const [year, month] = currentMonthKey().split('-').map(Number)
  const months: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(year, month - 1 - i, 1)
    months.push(isoOf(date).slice(0, 7))
  }
  return months.map((key) => ({ month: key, amount: calculateTotal(expensesInMonth(expenses, key)) }))
}

export type ExpenseFilter = {
  query: string
  category: Category | ''
  month: string
}

export function filterExpenses(expenses: Expense[], filter: ExpenseFilter): Expense[] {
  const query = normalizeDigits(filter.query.trim())
  return expenses.filter((expense) => {
    if (filter.category && expense.category !== filter.category) return false
    if (filter.month && monthKey(expense.date) !== filter.month) return false
    if (!query) return true
    return (
      normalizeDigits(expense.title).includes(query) ||
      normalizeDigits(formatJalaliDate(expense.date)).includes(query) ||
      normalizeDigits(expense.category).includes(query)
    )
  })
}

export function todayJalaliDay(): number {
  return jalaliParts(todayISO()).day
}

export function availableMonths(expenses: Expense[]): string[] {
  return [...new Set(expenses.map((expense) => monthKey(expense.date)))].sort((a, b) =>
    b.localeCompare(a),
  )
}

export type SortMode = 'newest' | 'oldest' | 'amount'

export function sortExpensesBy(expenses: Expense[], mode: SortMode): Expense[] {
  if (mode === 'amount') {
    return [...expenses].sort((a, b) => b.amount - a.amount || b.date.localeCompare(a.date))
  }
  if (mode === 'oldest') {
    return [...expenses].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  }
  return sortExpenses(expenses)
}

export type Budgets = {
  total: number
  categories: Record<string, number>
}

export function emptyBudgets(categories: readonly string[] = CATEGORIES): Budgets {
  return {
    total: 0,
    categories: Object.fromEntries(categories.map((c) => [c, 0])),
  }
}

function nonnegativeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

export function normalizeBudgets(value: unknown, categories: readonly string[] = CATEGORIES): Budgets {
  const result = emptyBudgets(categories)
  if (!value || typeof value !== 'object') return result
  const raw = value as { total?: unknown; categories?: unknown }
  result.total = nonnegativeNumber(raw.total)
  if (raw.categories && typeof raw.categories === 'object') {
    const stored = raw.categories as Record<string, unknown>
    for (const category of categories) {
      result.categories[category] = nonnegativeNumber(stored[category])
    }
  }
  return result
}

export function budgetUsage(spent: number, limit: number) {
  const percent = limit > 0 ? (spent / limit) * 100 : 0
  return {
    percent,
    remaining: limit - spent,
    over: limit > 0 && spent > limit,
    near: limit > 0 && spent >= limit * 0.8 && spent <= limit,
  }
}

export type BudgetAlert = {
  level: 'near' | 'over'
  message: string
}

/** تنها هنگامی که ثبت هزینه‌ای تازه باعث عبور از آستانه شود هشدار می‌دهد. */
export function checkBudgetAlert(before: number, after: number, limit: number): BudgetAlert | null {
  if (limit <= 0) return null
  const threshold = limit * 0.8
  const money = (value: number) => Math.abs(Math.round(value)).toLocaleString('fa-IR')
  if (before <= limit && after > limit) {
    return { level: 'over', message: `از حد بودجه ${money(limit)} تومان عبور کردید (${money(after - limit)} تومان تجاوز).` }
  }
  if (before < threshold && after >= threshold && after <= limit) {
    return { level: 'near', message: `به ${money(limit - after)} تومان از بودجه ماهانه باقی مانده است.` }
  }
  return null
}
