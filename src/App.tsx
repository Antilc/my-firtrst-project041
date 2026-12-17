import { useEffect, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import {
  CATEGORIES,
  createExpense,
  validateExpenseDraft,
  type Category,
  type Expense,
} from './features/expenses/expenseLogic'
import { loadExpenses, saveExpenses } from './features/expenses/expenseStorage'

function App() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORIES[0])
  const [error, setError] = useState('')
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)

  useEffect(() => {
    saveExpenses(expenses)
  }, [expenses])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const result = validateExpenseDraft({ title, amount, category })
    if (!result.ok) {
      setError(result.error)
      return
    }

    setExpenses((prev) => [createExpense(result.value), ...prev])
    setTitle('')
    setAmount('')
    setCategory(CATEGORIES[0])
    setError('')
  }

  function handleDelete(id: string) {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  return (
    <main className="container">
      <h1>ثبت هزینه شخصی</h1>
      <ExpenseForm
        title={title}
        amount={amount}
        category={category}
        error={error}
        onTitleChange={setTitle}
        onAmountChange={setAmount}
        onCategoryChange={setCategory}
        onSubmit={handleSubmit}
      />
      <ExpenseList expenses={expenses} onDelete={handleDelete} />
    </main>
  )
}

export default App
