import { categoryColor, type CategoryColors } from '../categoryColors'
import { Icon } from '../components/Icon'
import {
  availableMonths,
  calculateTotal,
  currentMonthKey,
  filterExpenses,
  formatJalaliMonth,
  formatPersianDate,
  sortExpensesBy,
  type Category,
  type Expense,
  type ExpenseFilter,
  type SortMode,
} from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  categories: string[]
  colors: CategoryColors
  filter: ExpenseFilter
  sort: SortMode
  onFilterChange: (filter: ExpenseFilter) => void
  onSortChange: (sort: SortMode) => void
  onAdd: () => void
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

export function ExpensesView({
  expenses,
  categories,
  colors,
  filter,
  sort,
  onFilterChange,
  onSortChange,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const months = [...new Set([currentMonthKey(), ...availableMonths(expenses)])].sort((a, b) =>
    b.localeCompare(a),
  )
  const visible = sortExpensesBy(filterExpenses(expenses, filter), sort)
  const total = calculateTotal(visible)

  return (
    <div className="view-stack">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>همه هزینه‌ها</h2>
            <p>{visible.length.toLocaleString('fa-IR')} هزینه · جمع {total.toLocaleString('fa-IR')} تومان</p>
          </div>
          <button type="button" className="primary-button" onClick={onAdd}>
            <Icon name="plus" size={18} />
            <span>افزودن</span>
          </button>
        </div>
        <div className="filter-bar">
          <label>
            جستجو
            <input
              type="search"
              value={filter.query}
              onChange={(e) => onFilterChange({ ...filter, query: e.target.value })}
              placeholder="عنوان یا تاریخ..."
            />
          </label>
          <label>
            دسته‌بندی
            <select
              value={filter.category}
              onChange={(e) => onFilterChange({ ...filter, category: e.target.value as Category | '' })}
            >
              <option value="">همه دسته‌ها</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            ماه
            <select value={filter.month} onChange={(e) => onFilterChange({ ...filter, month: e.target.value })}>
              <option value="">همه ماهها</option>
              {months.map((month) => (
                <option key={month} value={month}>{formatJalaliMonth(month)}</option>
              ))}
            </select>
          </label>
          <label>
            مرتبسازی
            <select value={sort} onChange={(e) => onSortChange(e.target.value as SortMode)}>
              <option value="newest">جدید‌ترین</option>
              <option value="oldest">قدیمی‌ترین</option>
              <option value="amount">بیش‌ترین مبلغ</option>
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <Icon name="search" size={28} />
            <p>هزینه‌ای با این فیلترها پیدا نشد.</p>
          </div>
        ) : (
          <div className="table-card">
            <div className="table-head">
              <span>عنوان</span><span>دسته‌بندی</span><span>تاریخ</span><span>مبلغ</span><span>عملیات</span>
            </div>
            {visible.map((expense) => (
              <div className="table-row" key={expense.id}>
                <strong className="row-title">{expense.title}</strong>
                <span className="category-chip">
                  <span className="dot" style={{ background: categoryColor(expense.category, colors) }} />
                  {expense.category}
                </span>
                <span className="row-date">{formatPersianDate(expense.date)}</span>
                <span className="row-amount">{expense.amount.toLocaleString('fa-IR')} تومان</span>
                <span className="row-actions">
                  <button type="button" className="icon-button small" onClick={() => onEdit(expense)} aria-label={`ویرایش ${expense.title}`}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="icon-button small danger" onClick={() => onDelete(expense.id)} aria-label={`حذف ${expense.title}`}>
                    <Icon name="trash" size={16} />
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
