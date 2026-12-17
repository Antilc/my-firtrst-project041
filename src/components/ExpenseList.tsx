import type { Expense } from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
}

export function ExpenseList({ expenses }: Props) {
  return (
    <section className="list-section">
      <h2>Expenses</h2>
      {expenses.length === 0 ? (
        <p className="empty">No expenses yet.</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((exp) => (
            <li key={exp.id} className="expense-item">
              <div className="expense-main">
                <span className="expense-title">{exp.title}</span>
                <span className="expense-category">{exp.category}</span>
              </div>
              <span className="expense-amount">
                {exp.amount.toLocaleString('fa-IR')} tomans
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
