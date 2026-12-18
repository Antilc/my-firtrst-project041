import { useEffect, useState } from 'react'
import { ReactiveBackground } from './components/ReactiveBackground'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { UndoToast } from './components/UndoToast'
import {
  CATEGORIES,
  createExpense,
  formatJalaliDate,
  todayJalali,
  updateExpense,
  validateExpenseDraft,
  type Category,
  type Expense,
} from './features/expenses/expenseLogic'
import { loadExpenses, saveExpenses } from './features/expenses/expenseStorage'

function App() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORIES[0])
  const [date, setDate] = useState(todayJalali)
  const [error, setError] = useState('')
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null)

  useEffect(() => {
    saveExpenses(expenses)
  }, [expenses])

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
    resetForm()
  }

  function handleEdit(expense: Expense) {
    setTitle(expense.title)
    setAmount(String(expense.amount))
    setCategory(expense.category)
    setDate(formatJalaliDate(expense.date))
    setEditingId(expense.id)
    setError('')
  }

  function handleDelete(id: string) {
    const found = expenses.find((expense) => expense.id === id)
    if (!found) return
    setLastDeleted(found)
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
    if (editingId === id) resetForm()
  }

  function handleUndo() {
    if (!lastDeleted) return
    setExpenses((prev) => [...prev, lastDeleted])
    setLastDeleted(null)
  }

  return (
    <>
      <ReactiveBackground />
      <main className="container">
        <h1>ثبت هزینه شخصی</h1>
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
          onCancel={resetForm}
          onSubmit={handleSubmit}
        />
        <ExpenseList expenses={expenses} onEdit={handleEdit} onDelete={handleDelete} />
        {lastDeleted && (
          <UndoToast
            title={lastDeleted.title}
            onUndo={handleUndo}
            onDismiss={() => setLastDeleted(null)}
          />
        )}
      </main>
    </>
  )
}

export default App
