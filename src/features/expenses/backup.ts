import type { CategoryColors } from '../../categoryColors.ts'
import {
  formatJalaliDate,
  normalizeBudgets,
  normalizeCategories,
  type Budgets,
  type Expense,
} from './expenseLogic.ts'
import { normalizeExpense } from './expenseStorage.ts'
import { normalizeRecurring, type RecurringRule } from './recurring.ts'

export const BACKUP_VERSION = 1

export type BackupData = {
  version: number
  exportedAt: string
  expenses: Expense[]
  budgets: Budgets
  categories: string[]
  colors: CategoryColors
  recurring: RecurringRule[]
}

export function createBackup(
  expenses: Expense[],
  budgets: Budgets,
  categories: string[],
  colors: CategoryColors,
  recurring: RecurringRule[],
): BackupData {
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    expenses,
    budgets,
    categories,
    colors,
    recurring,
  }
}

export function serializeBackup(data: BackupData): string {
  return JSON.stringify(data, null, 2)
}

function cleanColors(value: unknown): CategoryColors {
  const result: CategoryColors = {}
  if (!value || typeof value !== 'object') return result
  for (const [name, color] of Object.entries(value)) {
    if (typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color)) result[name] = color
  }
  return result
}

export function parseBackup(text: string): BackupData {
  let raw: unknown
  try {
    raw = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('فایل پشتیبان معتبر نیست (JSON نادرست).')
  }
  if (!raw || typeof raw !== 'object') {
    throw new Error('ساختار فایل پشتیبان نادرست است.')
  }
  const data = raw as Record<string, unknown>
  if (!Array.isArray(data.expenses)) {
    throw new Error('فایل پشتیبان فاقد لیست هزینه‌ها است.')
  }
  const categories = normalizeCategories(data.categories)
  const expenses = data.expenses.map(normalizeExpense).filter((item): item is Expense => item !== null)
  return {
    version: typeof data.version === 'number' ? data.version : BACKUP_VERSION,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
    expenses,
    budgets: normalizeBudgets(data.budgets, categories),
    categories,
    colors: cleanColors(data.colors),
    recurring: normalizeRecurring(data.recurring),
  }
}

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** خروجی CSV با BOM تا اکسل متن فارسی را درست نشان دهد. */
export function expensesToCSV(expenses: Expense[]): string {
  const rows = [
    ['عنوان', 'دسته بندی', 'تاریخ شمسی', 'مبلغ (تومان)', 'شناسه'],
    ...expenses.map((expense) => [
      expense.title,
      expense.category,
      formatJalaliDate(expense.date),
      String(expense.amount),
      expense.id,
    ]),
  ]
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}
