import { CATEGORY_COLORS } from '../categoryColors'
import { DonutChart } from '../components/DonutChart'
import { MonthlyBars } from '../components/MonthlyBars'
import {
  calculateTotal,
  currentMonthKey,
  expensesInMonth,
  monthlyTotals,
  sortExpensesBy,
  sumByCategory,
  type Expense,
} from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
}

export function ReportsView({ expenses }: Props) {
  const allTotal = calculateTotal(expenses)
  const allSlices = sumByCategory(expenses)
  const monthSlices = sumByCategory(expensesInMonth(expenses, currentMonthKey()))
  const monthExpenses = expensesInMonth(expenses, currentMonthKey())
  const top = sortExpensesBy(expenses, 'amount').slice(0, 5)

  return (
    <div className="view-stack">
      <div className="two-column">
        <section className="panel">
          <div className="panel-head"><h2>توزیع کل هزینهها</h2></div>
          <DonutChart slices={allSlices} total={allTotal} label="جمع کل" />
        </section>
        <section className="panel">
          <div className="panel-head"><h2>روند شش ماه اخیر</h2></div>
          <MonthlyBars data={monthlyTotals(expenses, 6)} />
        </section>
      </div>

      <div className="two-column">
        <section className="panel">
          <div className="panel-head"><h2>دسته‌بندی‌های ماه جاری</h2></div>
          {monthSlices.length === 0 ? (
            <p className="empty">هزینه‌ای برای ماه جاری ثبت نشده است.</p>
          ) : (
            <ul className="report-list">
              {monthSlices.map((slice) => (
                <li key={slice.category}>
                  <span className="dot" style={{ background: CATEGORY_COLORS[slice.category] }} />
                  <span>{slice.category}</span>
                  <span className="report-bar">
                    <i style={{ width: `${slice.percent}%`, background: CATEGORY_COLORS[slice.category] }} />
                  </span>
                  <strong>{slice.amount.toLocaleString('fa-IR')}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>پرمصرف‌ترین هزینهها</h2></div>
          {top.length === 0 ? (
            <p className="empty">هنوز هزینه‌ای ثبت نشده است.</p>
          ) : (
            <ul className="report-list">
              {top.map((expense) => (
                <li key={expense.id}>
                  <span className="dot" style={{ background: CATEGORY_COLORS[expense.category] }} />
                  <span>{expense.title}</span>
                  <span className="report-bar">
                    <i style={{ width: `${(expense.amount / Math.max(1, top[0].amount)) * 100}%`, background: CATEGORY_COLORS[expense.category] }} />
                  </span>
                  <strong>{expense.amount.toLocaleString('fa-IR')}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="hint-line">گزارشها بر اساس هزینه‌های ذخیره‌شده در همین مرورگر محاسبه می‌شوند ({monthExpenses.length} هزینه در ماه جاری).</p>
    </div>
  )
}
