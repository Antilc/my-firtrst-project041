import { calculateTotal, formatPersianDate, sortExpenses } from '../features/expenses/expenseLogic'
import type { Expense } from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

export function ExpenseList({ expenses, onEdit, onDelete }: Props) {
  const ordered = sortExpenses(expenses)

  return (
    <section className="list-section">
      <h2>فهرست هزینه‌ها</h2>
      <p className="total">جمع کل: {calculateTotal(expenses).toLocaleString('fa-IR')} تومان</p>
      {ordered.length === 0 ? (
        <p className="empty">هنوز هزینه‌ای ثبت نشده است.</p>
      ) : (
        <ul className="expense-list">
          {ordered.map((exp) => (
            <li key={exp.id} className="expense-item">
              <div className="expense-main">
                <span className="expense-title">{exp.title}</span>
                <span className="expense-category">{exp.category}</span>
                <span className="expense-date">{formatPersianDate(exp.date)}</span>
              </div>
              <span className="expense-amount">
                {exp.amount.toLocaleString('fa-IR')} تومان
              </span>
              <div className="item-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => onEdit(exp)}
                  aria-label={`ویرایش ${exp.title}`}
                >
                  ویرایش
                </button>
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => onDelete(exp.id)}
                  aria-label={`حذف ${exp.title}`}
                >
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
