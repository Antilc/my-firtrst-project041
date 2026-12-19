import { createBackup, expensesToCSV, parseBackup, serializeBackup } from './backup.ts'
import { emptyBudgets, type Expense } from './expenseLogic.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

function throws(fn: () => unknown, message: string): void {
  let failed = false
  try {
    fn()
  } catch {
    failed = true
  }
  assert(failed, message)
}

export function runBackupTests(): void {
  const expenses: Expense[] = [
    { id: 'a1', title: 'ناهار, مهمانی', amount: 120000, category: 'خوراک', date: '2026-12-10' },
    { id: 'b2', title: 'کتاب', amount: 45000, category: 'کتاب', date: '2026-12-11' },
  ]
  const budgets = emptyBudgets(['خوراک', 'کتاب'])
  budgets.total = 500000
  budgets.categories.کتاب = 100000
  const categories = ['کتاب', 'خوراک', 'حمل و نقل', 'خانه', 'سلامت', 'تفریح', 'سایر']

  const backup = createBackup(expenses, budgets, categories, { کتاب: '#123456' }, [])
  const restored = parseBackup(serializeBackup(backup))
  assert(restored.expenses.length === 2, 'backup should keep expenses')
  assert(restored.budgets.total === 500000 && restored.budgets.categories.کتاب === 100000, 'backup should keep budgets')
  assert(restored.categories.includes('کتاب') && restored.colors.کتاب === '#123456', 'backup should keep custom categories and colors')

  const csv = expensesToCSV(expenses)
  assert(csv.startsWith('\uFEFF'), 'csv should start with BOM for Persian text in Excel')
  assert(csv.includes('"ناهار, مهمانی"'), 'csv should quote commas')
  assert(csv.includes('۲۹ آذر') === false && csv.includes('۱۴۰۵/۰۹/۱۹'), 'csv should use jalali date')

  throws(() => parseBackup('{bad json'), 'invalid json should be rejected')
  throws(() => parseBackup('[]'), 'non-object backup should be rejected')
  throws(() => parseBackup('{}'), 'missing expenses should be rejected')

  const mixed = parseBackup(JSON.stringify({
    expenses: [
      { id: 'ok', title: 'خوب', amount: 10, category: 'خوراک', date: '2026-12-10' },
      { id: 'bad', title: 'بد', amount: 'x', category: 'خوراک', date: '2026-12-10' },
    ],
  }))
  assert(mixed.expenses.length === 1 && mixed.expenses[0].id === 'ok', 'invalid expenses should be filtered on import')
  assert(mixed.categories.length === 6, 'missing categories should fall back to defaults')
}
