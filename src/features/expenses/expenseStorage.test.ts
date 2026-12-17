import { loadExpenses, saveExpenses } from './expenseStorage.ts'
import { CATEGORIES, type Expense } from './expenseLogic.ts'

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
    { id: '1', title: 'lunch', amount: 100, category: CATEGORIES[0] },
    { id: '2', title: 'taxi', amount: 250, category: CATEGORIES[1] },
  ]
  saveExpenses(items)
  assert(JSON.stringify(loadExpenses()) === JSON.stringify(items), 'saved items should be restored')

  storage.setItem('expense-lab:expenses', '{bad json')
  assert(loadExpenses().length === 0, 'invalid JSON should be ignored')
}
