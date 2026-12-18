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
  if (year < 1300 || year > 1500 || month < 1 || month > 12 || day < 1) return null

  const monthLength = month <= 6 ? 31 : month <= 11 ? 30 : isJalaliLeap(year) ? 30 : 29
  if (day > monthLength) return null

  const start = nowruzISO(year)
  if (!start) return null
  const [y, m, d] = start.split('-').map(Number)
  const dayOfYear = (month <= 6 ? (month - 1) * 31 : month <= 11 ? 186 + (month - 7) * 30 : 336) + day - 1
  return isoOf(new Date(y, m - 1, d + dayOfYear))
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
