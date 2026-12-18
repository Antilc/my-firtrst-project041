import { useEffect, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseModal } from './components/ExpenseModal'
import { Header } from './components/Header'
import { ReactiveBackground } from './components/ReactiveBackground'
import { Sidebar, type View } from './components/Sidebar'
import { UndoToast } from './components/UndoToast'
import {
  CATEGORIES,
  createExpense,
  emptyBudgets,
  formatJalaliDate,
  todayJalali,
  updateExpense,
  validateExpenseDraft,
  type Category,
  type Expense,
  type ExpenseFilter,
  type SortMode,
} from './features/expenses/expenseLogic'
import {
  loadBudgets,
  loadExpenses,
  loadTheme,
  saveBudgets,
  saveExpenses,
  saveTheme,
  type Theme,
} from './features/expenses/expenseStorage'
import { BudgetsView } from './views/BudgetsView'
import { DashboardView } from './views/DashboardView'
import { ExpensesView } from './views/ExpensesView'
import { ReportsView } from './views/ReportsView'
import { SettingsView } from './views/SettingsView'

const VIEW_TITLES: Record<View, string> = {
  dashboard: 'داشبورد',
  expenses: 'هزینهها',
  budgets: 'بودجهها',
  reports: 'گزارشها',
  settings: 'تنظیمات',
}

const EMPTY_FILTER: ExpenseFilter = { query: '', category: '', month: '' }

function App() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORIES[0])
  const [date, setDate] = useState(todayJalali)
  const [error, setError] = useState('')
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [budgets, setBudgets] = useState(loadBudgets)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [view, setView] = useState<View>('dashboard')
  const [filter, setFilter] = useState<ExpenseFilter>(EMPTY_FILTER)
  const [sort, setSort] = useState<SortMode>('newest')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null)

  useEffect(() => saveExpenses(expenses), [expenses])
  useEffect(() => saveBudgets(budgets), [budgets])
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
    setCategory(CATEGORIES[0])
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
    const result = validateExpenseDraft({ title, amount, category, date })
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

  function resetData() {
    if (!window.confirm('همه هزینهها و بودجهها پاک شوند؟ این عمل قابل بازگشت نیست.')) return
    setExpenses([])
    setBudgets(emptyBudgets())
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
          {view === 'dashboard' && (
            <DashboardView
              expenses={expenses}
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
              filter={filter}
              sort={sort}
              onFilterChange={setFilter}
              onSortChange={setSort}
              onAdd={openAdd}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          {view === 'budgets' && <BudgetsView expenses={expenses} budgets={budgets} onChange={setBudgets} />}
          {view === 'reports' && <ReportsView expenses={expenses} />}
          {view === 'settings' && (
            <SettingsView
              theme={theme}
              expenseCount={expenses.length}
              onToggleTheme={toggleTheme}
              onReset={resetData}
            />
          )}
        </main>
      </div>
      {modalOpen && (
        <ExpenseModal title={editingId ? 'ویرایش هزینه' : 'ثبت هزینه جدید'} onClose={closeModal}>
          <ExpenseForm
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
