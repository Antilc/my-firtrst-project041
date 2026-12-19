import {
  CATEGORIES,
  createExpense,
  jalaliDateParts,
  jalaliMonthLength,
  jalaliToISO,
  normalizeDigits,
  todayISO,
  type Expense,
} from './expenseLogic.ts'

export type RecurringRule = {
  id: string
  title: string
  amount: number
  category: string
  day: number
  startISO: string
}

export type RecurringDraft = {
  title: string
  amount: string
  category: string
  day: string
}

export type RecurringResult =
  | { ok: true; value: Omit<RecurringRule, 'id' | 'startISO'> }
  | { ok: false; error: string }

export function validateRecurringDraft(
  draft: RecurringDraft,
  categories: readonly string[] = CATEGORIES,
): RecurringResult {
  const title = draft.title.trim()
  if (!title) return { ok: false, error: 'عنوان هزینه تکرار‌شونده را وارد کنید.' }

  const amount = Number(normalizeDigits(draft.amount))
  if (!draft.amount.trim() || !Number.isInteger(amount) || amount <= 0) {
    return { ok: false, error: 'مبلغ باید یک عدد صحیح و مثبت (تومان) باشد.' }
  }

  const category = categories.find((item) => item === draft.category)
  if (!category) return { ok: false, error: 'دسته\u200Cبندی را انتخاب کنید.' }

  const day = Number(normalizeDigits(draft.day))
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return { ok: false, error: 'روز ماه باید بین ۱ تا ۳۱ باشد.' }
  }

  return { ok: true, value: { title, amount, category, day } }
}

export function createRecurring(value: Omit<RecurringRule, 'id' | 'startISO'>): RecurringRule {
  return {
    ...value,
    id: String(Date.now()) + '-' + Math.random().toString(16).slice(2),
    startISO: todayISO(),
  }
}

/** سررسید قانون در ماه شمسی مشخص؛ روز ۳۱ در ماههای ۳۰روزه به آخرین روز ماه منتقل می‌شود. */
export function occurrenceISO(rule: RecurringRule, jalaliYear: number, jalaliMonth: number): string | null {
  const iso = jalaliToISO(jalaliYear, jalaliMonth, rule.day)
  if (!iso) return null
  const parts = jalaliDateParts(iso)
  if (parts.day !== Math.min(rule.day, jalaliMonthLength(jalaliYear, jalaliMonth))) return null
  return iso < rule.startISO ? null : iso
}

/** سررسید بعدی بعد از تاریخ مشخص (برای نمایش در لیست). */
export function nextOccurrenceISO(rule: RecurringRule, fromISO: string = todayISO()): string | null {
  const parts = jalaliDateParts(fromISO)
  for (let step = 0; step < 3; step++) {
    let year = parts.year
    let month = parts.month + step
    if (month > 12) {
      month -= 12
      year += 1
    }
    const iso = occurrenceISO(rule, year, month)
    if (iso && iso >= fromISO) return iso
  }
  return null
}

/** هزینه‌های ماه جاری را بر اساس قوانین تکرار‌شونده اضافه میکند (بدون تکرار در دفعات بعدی). */
export function materializeRecurring(rules: RecurringRule[], expenses: Expense[], fromISO: string = todayISO()): Expense[] {
  const { year, month } = jalaliDateParts(fromISO)
  const existing = new Set(expenses.map((expense) => expense.id))
  const added: Expense[] = []
  for (const rule of rules) {
    const iso = occurrenceISO(rule, year, month)
    if (!iso || iso > fromISO) continue
    const id = `${rule.id}:${iso}`
    if (existing.has(id)) continue
    added.push({
      ...createExpense({ title: rule.title, amount: rule.amount, category: rule.category, date: iso }),
      id,
    })
  }
  return added
}

export function normalizeRecurring(value: unknown): RecurringRule[] {
  if (!Array.isArray(value)) return []
  const result: RecurringRule[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Partial<RecurringRule>
    if (
      typeof raw.id !== 'string' ||
      typeof raw.title !== 'string' ||
      typeof raw.category !== 'string' ||
      typeof raw.amount !== 'number' ||
      !Number.isFinite(raw.amount) ||
      !Number.isInteger(raw.day) ||
      (raw.day as number) < 1 ||
      (raw.day as number) > 31 ||
      typeof raw.startISO !== 'string'
    ) {
      continue
    }
    result.push({
      id: raw.id,
      title: raw.title,
      amount: raw.amount,
      category: raw.category,
      day: raw.day as number,
      startISO: raw.startISO,
    })
  }
  return result
}
