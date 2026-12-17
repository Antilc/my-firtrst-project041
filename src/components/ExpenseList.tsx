import { calculateTotal } from '../features/expenses/expenseLogic'
import type { Expense } from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  onDelete: (id: string) => void
}

export function ExpenseList({ expenses, onDelete }: Props) {
  return (
    <section className="list-section">
      <h2>فهرست هزینه ها</h2>
      <p className="total">جمع کل: {calculateTotal(expenses).toLocaleString('fa-IR')} تومان</p>
      {expenses.length === 0 ? (
        <p className="empty">هنوز هزینه ای ثبت نشده است.</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((exp) => (
            <li key={exp.id} className="expense-item">
              <div className="expense-main">
                <span className="expense-title">{exp.title}</span>
                <span className="expense-category">{exp.category}</span>
              </div>
              <span className="expense-amount">
                {exp.amount.toLocaleString('fa-IR')} تومان
              </span>
              <button
                type="button"
                className="delete-button"
                onClick={() => onDelete(exp.id)}
                aria-label={`حذف ${exp.title}`}
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
