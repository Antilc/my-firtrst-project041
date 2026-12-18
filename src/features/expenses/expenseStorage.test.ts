import { loadExpenses, saveExpenses } from './expenseStorage.ts'
import { CATEGORIES, isISODate, type Expense } from './expenseLogic.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

class MemoryStorage implements Storage {
  private data = new Map<string, string>()

  get length(): number {
    return this.data.size
  }

  clear(): void {
    this.data.clear()
  }

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.data.delete(key)
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value))
  }
}

export function runExpenseStorageTests(): void {
  const storage = new MemoryStorage()
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
  })

  assert(loadExpenses().length === 0, 'empty storage should return empty list')

  const items: Expense[] = [
    { id: '1', title: 'lunch', amount: 100, category: CATEGORIES[0], date: '2026-04-10' },
    { id: '2', title: 'taxi', amount: 250, category: CATEGORIES[1], date: '2026-04-09' },
  ]
  saveExpenses(items)
  assert(JSON.stringify(loadExpenses()) === JSON.stringify(items), 'saved items should be restored')

  storage.setItem('expense-lab:expenses', '{bad json')
  assert(loadExpenses().length === 0, 'invalid JSON should be ignored')

  storage.setItem(
    'expense-lab:expenses',
    JSON.stringify([
      { id: 'old', title: 'قدیمی', amount: 500, category: 'خوراک' },
      { id: 'bad', title: 'بد', amount: 'x', category: 'خوراک', date: '2026-04-01' },
    ]),
  )
  const migrated = loadExpenses()
  assert(migrated.length === 1, 'invalid items should be filtered')
  assert(migrated[0].id === 'old' && migrated[0].date && isISODate(migrated[0].date), 'missing date should be normalized to ISO date')
}
