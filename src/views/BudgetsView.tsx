import { categoryColor, type CategoryColors } from '../categoryColors'
import { Icon } from '../components/Icon'
import {
  budgetUsage,
  calculateTotal,
  currentMonthKey,
  expensesInMonth,
  sumByCategory,
  type Budgets,
  type Category,
  type Expense,
} from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  categories: string[]
  colors: CategoryColors
  budgets: Budgets
  onChange: (budgets: Budgets) => void
}

export function BudgetsView({ expenses, categories, colors, budgets, onChange }: Props) {
  const monthExpenses = expensesInMonth(expenses, currentMonthKey())
  const spent = calculateTotal(monthExpenses)
  const total = budgetUsage(spent, budgets.total)
  const byCategory = sumByCategory(monthExpenses, categories)
  const spentByCategory = (category: Category) =>
    byCategory.find((item) => item.category === category)?.amount ?? 0

  function setTotal(value: string) {
    onChange({ ...budgets, total: Math.max(0, Number(value) || 0) })
  }

  function setCategory(category: Category, value: string) {
    onChange({
      ...budgets,
      categories: { ...budgets.categories, [category]: Math.max(0, Number(value) || 0) },
    })
  }

  return (
    <div className="view-stack">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>بودجه کل ماهانه</h2>
            <p>سقف هزینه‌های شما برای ماه جاری</p>
          </div>
          <span className="badge">ماه جاری</span>
        </div>
        <label className="budget-total-field">
          بودجه ماهانه (تومان)
          <input type="number" min={0} step={1000} value={budgets.total || ''} onChange={(e) => setTotal(e.target.value)} placeholder="مثلاً ۳۰۰۰۰۰۰" />
        </label>
        {budgets.total > 0 && (
          <div className="budget-tracker">
            <div className="progress-line">
              <div
                className={`progress-fill${total.over ? ' over' : total.near ? ' near' : ''}`}
                style={{ width: `${Math.min(100, total.percent)}%` }}
              />
            </div>
            <div className="progress-meta">
              <span>{spent.toLocaleString('fa-IR')} تومان مصرف شده</span>
              <span className={total.over ? 'danger-text' : ''}>
                {total.over
                  ? `${Math.abs(total.remaining).toLocaleString('fa-IR')} تومان تجاوز`
                  : `${total.remaining.toLocaleString('fa-IR')} تومان باقی`}
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>بودجه به ازای هر دسته</h2>
            <p>با پر کردن هر دسته، نوار پیشرفت و هشدار آن نمایش داده می‌شود</p>
          </div>
        </div>
        <div className="budget-list">
          {categories.map((category) => {
            const limit = budgets.categories[category]
            const usage = budgetUsage(spentByCategory(category), limit)
            return (
              <div className={`budget-row${usage.over ? ' over' : ''}`} key={category}>
                <span className="dot large" style={{ background: categoryColor(category, colors) }} />
                <div className="budget-info">
                  <strong>{category}</strong>
                  <span>{spentByCategory(category).toLocaleString('fa-IR')} تومان مصرف</span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={limit || ''}
                  onChange={(e) => setCategory(category, e.target.value)}
                  placeholder="بدون بودجه"
                  aria-label={`بودجه ${category}`}
                />
                <div className="budget-progress">
                  <div className="progress-line">
                    <div
                      className={`progress-fill${usage.over ? ' over' : usage.near ? ' near' : ''}`}
                      style={{ width: `${Math.min(100, usage.percent)}%` }}
                    />
                  </div>
                  <span className={usage.over ? 'danger-text' : ''}>
                    {limit === 0 ? 'تنظیم نشده' : usage.over ? 'تجاوز از بودجه ⚠' : `${Math.round(usage.percent)}٪`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      <p className="hint-line"><Icon name="budgets" size={16} /> بودجه‌ها فقط روی همین دستگاه ذخیره می‌شوند و به‌صورت خودکار خالی نمی‌شوند.</p>
    </div>
  )
}
