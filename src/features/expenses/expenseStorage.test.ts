import {
  loadBudgets, loadCategories, loadCategoryColors, loadExpenses, loadSyncConfig, loadTheme,
  saveBudgets, saveCategories, saveCategoryColors, saveExpenses, saveSyncConfig, saveTheme,
} from './expenseStorage.ts'
import { CATEGORIES, emptyBudgets, isISODate, type Expense } from './expenseLogic.ts'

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

  assert(loadBudgets().total === 0, 'empty budgets should default to zero')
  const budgets = emptyBudgets()
  budgets.total = 3000000
  budgets.categories.خوراک = 800000
  saveBudgets(budgets)
  const restored = loadBudgets()
  assert(restored.total === 3000000 && restored.categories.خوراک === 800000, 'budgets should be restored')
  storage.setItem('expense-lab:budgets', '{bad json')
  assert(loadBudgets().total === 0, 'invalid budget JSON should be ignored')

  const categories = loadCategories()
  assert(categories.length === 6, 'default categories should be loaded')
  saveCategories(['کتاب', 'ورزش'])
  const restoredCategories = loadCategories()
  assert(restoredCategories.includes('کتاب') && restoredCategories.length === 8, 'custom categories should be restored with defaults')

  const customBudgets = emptyBudgets(restoredCategories)
  customBudgets.categories.کتاب = 150000
  saveBudgets(customBudgets)
  const restoredCustomBudgets = loadBudgets(restoredCategories)
  assert(restoredCustomBudgets.categories.کتاب === 150000, 'custom category budgets should be restored')

  assert(Object.keys(loadCategoryColors()).length === 0, 'no color overrides by default')
  saveCategoryColors({ کتاب: '#123456', bad: 'not-a-color' })
  const colors = loadCategoryColors()
  assert(colors.کتاب === '#123456' && !colors.bad, 'only valid color overrides should be restored')

  assert(loadSyncConfig().url === '', 'sync config should be empty by default')
  saveSyncConfig({ url: 'https://demo.supabase.co', anonKey: 'key', email: 'a@b.com' })
  const restoredSync = loadSyncConfig()
  assert(restoredSync.url === 'https://demo.supabase.co' && restoredSync.email === 'a@b.com', 'sync config should be restored')

  assert(loadTheme() === 'light', 'theme should default to light')
  saveTheme('dark')
  assert(loadTheme() === 'dark', 'dark theme should be restored')
}
