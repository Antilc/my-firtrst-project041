import { useEffect, useState } from 'react'
import { BudgetAlert } from './components/BudgetAlert'
import { CalendarView } from './views/CalendarView'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseModal } from './components/ExpenseModal'
import { Header } from './components/Header'
import { ReactiveBackground } from './components/ReactiveBackground'
import { RecurringView } from './views/RecurringView'
import { Sidebar, type View } from './components/Sidebar'
import { createBackup, expensesToCSV, serializeBackup, type BackupData } from './features/expenses/backup'
import { UndoToast } from './components/UndoToast'
import {
  calculateTotal,
  checkBudgetAlert,
  createExpense,
  currentMonthKey,
  emptyBudgets,
  expensesInMonth,
  formatJalaliDate,
  isDefaultCategory,
  normalizeCategories,
  todayISO,
  todayJalali,
  updateExpense,
  validateExpenseDraft,
  type Category,
  type Expense,
  type ExpenseFilter,
  type BudgetAlert as AlertMessage,
  type SortMode,
} from './features/expenses/expenseLogic'
import { createRecurring, materializeRecurring, type RecurringRule } from './features/expenses/recurring'
import {
  loadBudgets,
  loadCategories,
  loadCategoryColors,
  loadExpenses,
  loadRecurring,
  loadSyncConfig,
  loadTheme,
  saveBudgets,
  saveCategories,
  saveCategoryColors,
  saveExpenses,
  saveRecurring,
  saveSyncConfig,
  saveTheme,
  type Theme,
} from './features/expenses/expenseStorage'
import type { SyncConfig } from './features/expenses/sync'
import { downloadTextFile } from './utils/files'
import { BudgetsView } from './views/BudgetsView'
import { DashboardView } from './views/DashboardView'
import { ExpensesView } from './views/ExpensesView'
import { ReportsView } from './views/ReportsView'
import { SettingsView } from './views/SettingsView'

const VIEW_TITLES: Record<View, string> = {
  dashboard: 'داشبورد',
  expenses: 'هزینه‌ها',
  recurring: 'تکرار‌شونده',
  budgets: 'بودجه‌ها',
  reports: 'گزارش‌ها',
  calendar: 'تقویم شمسی',
  settings: 'تنظیمات',
}

const EMPTY_FILTER: ExpenseFilter = { query: '', category: '', month: '' }

function App() {
  const [categories, setCategories] = useState<string[]>(loadCategories)
  const [categoryColors, setCategoryColors] = useState<Record<string, string>>(loadCategoryColors)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(categories[0])
  const [date, setDate] = useState(todayJalali)
  const [error, setError] = useState('')
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const stored = loadExpenses()
    return [...stored, ...materializeRecurring(loadRecurring(), stored)]
  })
  const [budgets, setBudgets] = useState(() => loadBudgets(categories))
  const [recurring, setRecurring] = useState<RecurringRule[]>(loadRecurring)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [view, setView] = useState<View>('dashboard')
  const [filter, setFilter] = useState<ExpenseFilter>(EMPTY_FILTER)
  const [sort, setSort] = useState<SortMode>('newest')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null)
  const [budgetAlert, setBudgetAlert] = useState<AlertMessage | null>(null)
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(loadSyncConfig)

  useEffect(() => saveExpenses(expenses), [expenses])
  useEffect(() => saveBudgets(budgets), [budgets])
  useEffect(() => saveCategories(categories), [categories])
  useEffect(() => saveCategoryColors(categoryColors), [categoryColors])
  useEffect(() => saveRecurring(recurring), [recurring])
  useEffect(() => saveSyncConfig(syncConfig), [syncConfig])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!lastDeleted) return
    const timer = window.setTimeout(() => setLastDeleted(null), 6000)
    return () => window.clearTimeout(timer)
  }, [lastDeleted])

  function resetForm() {
    setTitle('')
    setAmount('')
    setCategory(categories[0])
    setDate(todayJalali())
    setEditingId(null)
    setError('')
  }

  function openAdd() {
    resetForm()
    setModalOpen(true)
  }

  function closeModal() {
    resetForm()
    setModalOpen(false)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const result = validateExpenseDraft({ title, amount, category, date }, categories)
    if (!result.ok) {
      setError(result.error)
      return
    }
    if (editingId) {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === editingId ? updateExpense(expense, result.value) : expense,
        ),
      )
    } else {
      const before = calculateTotal(expensesInMonth(expenses, currentMonthKey()))
      const alert = checkBudgetAlert(before, before + result.value.amount, budgets.total)
      setBudgetAlert(alert)
      setExpenses((prev) => [...prev, createExpense(result.value)])
    }
    closeModal()
  }

  function handleEdit(expense: Expense) {
    setTitle(expense.title)
    setAmount(String(expense.amount))
    setCategory(expense.category)
    setDate(formatJalaliDate(expense.date))
    setEditingId(expense.id)
    setError('')
    setModalOpen(true)
  }

  function handleDelete(id: string) {
    const found = expenses.find((expense) => expense.id === id)
    if (!found) return
    setLastDeleted(found)
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  function handleUndo() {
    if (!lastDeleted) return
    setExpenses((prev) => [...prev, lastDeleted])
    setLastDeleted(null)
  }

  function handleSearch(query: string) {
    setFilter((prev) => ({ ...prev, query }))
    if (query.trim()) setView('expenses')
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  function addCategory(name: string, color: string) {
    const clean = name.trim().slice(0, 24)
    if (!clean || categories.includes(clean)) return false
    setCategories((prev) => [...prev, clean])
    setCategoryColors((prev) => ({ ...prev, [clean]: color }))
    setBudgets((prev) => ({ ...prev, categories: { ...prev.categories, [clean]: 0 } }))
    return true
  }

  function changeCategoryColor(name: string, color: string) {
    setCategoryColors((prev) => ({ ...prev, [name]: color }))
  }

  function addRecurring(value: Omit<RecurringRule, 'id' | 'startISO'>) {
    setRecurring((prev) => [...prev, createRecurring(value)])
  }

  function removeRecurring(id: string) {
    setRecurring((prev) => prev.filter((rule) => rule.id !== id))
  }

  function removeCategory(name: string) {
    if (isDefaultCategory(name) || expenses.some((expense) => expense.category === name)) return false
    setCategories((prev) => prev.filter((item) => item !== name))
    setCategoryColors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
    setBudgets((prev) => {
      const next = { ...prev.categories }
      delete next[name]
      return { ...prev, categories: next }
    })
    if (category === name) setCategory(categories[0])
    if (filter.category === name) setFilter((prev) => ({ ...prev, category: '' }))
    return true
  }

  function handleExport(kind: 'json' | 'csv') {
    const day = todayISO()
    if (kind === 'json') {
      const backup = createBackup(expenses, budgets, categories, categoryColors, recurring)
      downloadTextFile(`هزینه\u200Cیار-پشتیبان-${day}.json`, serializeBackup(backup), 'application/json;charset=utf-8')
    } else {
      downloadTextFile(`هزینه\u200Cیار-هزینه‌ها-${day}.csv`, expensesToCSV(expenses), 'text/csv;charset=utf-8')
    }
  }

  function handleImportBackup(data: BackupData) {
    setExpenses(data.expenses)
    setBudgets(data.budgets)
    setCategories(data.categories)
    setCategoryColors(data.colors)
    setRecurring(data.recurring)
    setBudgetAlert(null)
    setFilter(EMPTY_FILTER)
    setLastDeleted(null)
  }

  function resetData() {
    if (!window.confirm('همه هزینه‌ها و بودجه‌ها پاک شوند؟ این عمل قابل بازگشت نیست.')) return
    setExpenses([])
    setBudgets(emptyBudgets())
    setRecurring([])
    setBudgetAlert(null)
    setCategories(normalizeCategories(null))
    setCategoryColors({})
    setFilter(EMPTY_FILTER)
  }

  return (
    <>
      <ReactiveBackground />
      <div className="app-shell">
        <Sidebar view={view} onChange={setView} />
        <main className="main-content">
          <Header
            title={VIEW_TITLES[view]}
            query={filter.query}
            theme={theme}
            onQueryChange={handleSearch}
            onAdd={openAdd}
            onToggleTheme={toggleTheme}
          />
          {budgetAlert && (
            <BudgetAlert alert={budgetAlert} onDismiss={() => setBudgetAlert(null)} />
          )}
          {view === 'dashboard' && (
            <DashboardView
              expenses={expenses}
              categories={categories}
              colors={categoryColors}
              budgets={budgets}
              onAdd={openAdd}
              onEdit={handleEdit}
              onGoBudgets={() => setView('budgets')}
              onGoExpenses={() => setView('expenses')}
            />
          )}
          {view === 'expenses' && (
            <ExpensesView
              expenses={expenses}
              categories={categories}
              colors={categoryColors}
              filter={filter}
              sort={sort}
              onFilterChange={setFilter}
              onSortChange={setSort}
              onAdd={openAdd}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          {view === 'recurring' && (
            <RecurringView
              rules={recurring}
              categories={categories}
              colors={categoryColors}
              onAdd={addRecurring}
              onRemove={removeRecurring}
            />
          )}
          {view === 'calendar' && <CalendarView expenses={expenses} colors={categoryColors} />}
          {view === 'budgets' && <BudgetsView expenses={expenses} categories={categories} colors={categoryColors} budgets={budgets} onChange={setBudgets} />}
          {view === 'reports' && <ReportsView expenses={expenses} categories={categories} colors={categoryColors} />}
          {view === 'settings' && (
            <SettingsView
              theme={theme}
              expenseCount={expenses.length}
              categories={categories}
              colors={categoryColors}
              onToggleTheme={toggleTheme}
              onAddCategory={addCategory}
              onRemoveCategory={removeCategory}
              onChangeCategoryColor={changeCategoryColor}
              onExport={handleExport}
              onImportBackup={handleImportBackup}
              syncConfig={syncConfig}
              onSyncConfigChange={setSyncConfig}
              syncState={createBackup(expenses, budgets, categories, categoryColors, recurring)}
              onReset={resetData}
            />
          )}
        </main>
      </div>
      {modalOpen && (
        <ExpenseModal title={editingId ? 'ویرایش هزینه' : 'ثبت هزینه جدید'} onClose={closeModal}>
          <ExpenseForm
            categories={categories}
            title={title}
            amount={amount}
            category={category}
            date={date}
            error={error}
            editing={editingId !== null}
            onTitleChange={setTitle}
            onAmountChange={setAmount}
            onCategoryChange={setCategory}
            onDateChange={setDate}
            onCancel={closeModal}
            onSubmit={handleSubmit}
          />
        </ExpenseModal>
      )}
      {lastDeleted && (
        <UndoToast
          title={lastDeleted.title}
          onUndo={handleUndo}
          onDismiss={() => setLastDeleted(null)}
        />
      )}
    </>
  )
}

export default App
