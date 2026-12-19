import { categoryColor, type CategoryColors } from '../categoryColors'
import { DonutChart } from '../components/DonutChart'
import { Icon, type IconName } from '../components/Icon'
import { MonthlyBars } from '../components/MonthlyBars'
import {
  budgetUsage,
  calculateTotal,
  currentMonthKey,
  expensesInMonth,
  formatPersianDate,
  monthlyTotals,
  sortExpensesBy,
  sumByCategory,
  todayISO,
  todayJalaliDay,
  type Budgets,
  type Expense,
} from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  categories: string[]
  colors: CategoryColors
  budgets: Budgets
  onAdd: () => void
  onEdit: (expense: Expense) => void
  onGoBudgets: () => void
  onGoExpenses: () => void
}

export function DashboardView({ expenses, categories, colors, budgets, onAdd, onEdit, onGoBudgets, onGoExpenses }: Props) {
  const monthExpenses = expensesInMonth(expenses, currentMonthKey())
  const monthTotal = calculateTotal(monthExpenses)
  const todayTotal = calculateTotal(expenses.filter((expense) => expense.date === todayISO()))
  const average = monthTotal / Math.max(1, todayJalaliDay())
  const budget = budgetUsage(monthTotal, budgets.total)
  const slices = sumByCategory(monthExpenses, categories)
  const recent = sortExpensesBy(expenses, 'newest').slice(0, 5)

  const stats: Array<{ label: string; value: string; hint: string; icon: IconName; tone: string }> = [
    { label: 'هزینه امروز', value: todayTotal.toLocaleString('fa-IR'), hint: 'تومان', icon: 'dashboard', tone: 'teal' },
    { label: 'هزینه‌این ماه', value: monthTotal.toLocaleString('fa-IR'), hint: 'تومان', icon: 'expenses', tone: 'blue' },
    { label: 'میانگین روزانه', value: Math.round(average).toLocaleString('fa-IR'), hint: 'تومان در روز', icon: 'reports', tone: 'violet' },
    {
      label: budgets.total > 0 ? 'بودجه باقیمانده' : 'بودجه ماهانه',
      value: budgets.total > 0 ? Math.abs(budget.remaining).toLocaleString('fa-IR') : 'تنظیم نشده',
      hint: budgets.total > 0 ? (budget.over ? 'تومان · تجاوز کرده' : 'تومان') : 'برای پیگیری تنظیم کنید',
      icon: 'budgets',
      tone: budget.over ? 'rose' : 'amber',
    },
  ]

  return (
    <div className="view-stack">
      <section className="stat-grid" aria-label="خلاصه هزینه‌ها">
        {stats.map((stat) => (
          <article className={`stat-card tone-${stat.tone}`} key={stat.label}>
            <span className="stat-icon"><Icon name={stat.icon} /></span>
            <span className="stat-label">{stat.label}</span>
            <strong className="stat-value">{stat.value}</strong>
            <span className="stat-hint">{stat.hint}</span>
          </article>
        ))}
      </section>

      <section className="panel budget-summary">
        <div className="panel-head">
          <div>
            <h2>بودجه این ماه</h2>
            <p>نمایش میزان مصرف بودجه در مقایسه با هزینه‌های ثبت‌شده</p>
          </div>
          <button type="button" className="text-button" onClick={onGoBudgets}>مدیریت بودجه</button>
        </div>
        {budgets.total > 0 ? (
          <>
            <div className="progress-line">
              <div
                className={`progress-fill${budget.over ? ' over' : budget.near ? ' near' : ''}`}
                style={{ width: `${Math.min(100, budget.percent)}%` }}
              />
            </div>
            <div className="progress-meta">
              <span>{Math.round(budget.percent)}٪ از بودجه مصرف شد</span>
              <span className={budget.over ? 'danger-text' : ''}>
                {budget.over ? `${Math.abs(budget.remaining).toLocaleString('fa-IR')} تومان تجاوز` : `${budget.remaining.toLocaleString('fa-IR')} تومان باقی`}
              </span>
            </div>
          </>
        ) : (
          <p className="empty">هنوز بودجه‌ای تنظیم نکرده‌اید. با تنظیم بودجه، هزینه‌هایتان را بهتر کنترل کنید.</p>
        )}
      </section>

      <div className="two-column">
        <section className="panel">
          <div className="panel-head"><h2>توزیع هزینه‌های ماه</h2></div>
          <DonutChart slices={slices} colors={colors} total={monthTotal} label="هزینه ماه" />
        </section>
        <section className="panel">
          <div className="panel-head"><h2>روند شش ماه اخیر</h2></div>
          <MonthlyBars data={monthlyTotals(expenses, 6)} />
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>آخرین هزینه‌ها</h2>
          <button type="button" className="text-button" onClick={onGoExpenses}>همه هزینه‌ها</button>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state">
            <Icon name="expenses" size={28} />
            <p>هنوز هزینه‌ای ثبت نشده است.</p>
            <button type="button" className="primary-button" onClick={onAdd}>ثبت اولین هزینه</button>
          </div>
        ) : (
          <ul className="recent-list">
            {recent.map((expense) => (
              <li key={expense.id}>
                <span className="dot" style={{ background: categoryColor(expense.category, colors) }} />
                <div className="recent-main">
                  <strong>{expense.title}</strong>
                  <span>{expense.category} · {formatPersianDate(expense.date)}</span>
                </div>
                <span className="recent-amount">{expense.amount.toLocaleString('fa-IR')} تومان</span>
                <button type="button" className="icon-button small" onClick={() => onEdit(expense)} aria-label={`ویرایش ${expense.title}`}>
                  <Icon name="edit" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
