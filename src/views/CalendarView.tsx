import { useState } from 'react'
import { categoryColor, type CategoryColors } from '../categoryColors'
import { Icon } from '../components/Icon'
import {
  currentJalaliMonth,
  forecastMonth,
  jalaliMonthCells,
  shiftJalaliMonth,
  weekdayOffset,
  type JalaliMonth,
} from '../features/expenses/calendar'
import {
  formatJalaliYearMonth,
  formatPersianDate,
  jalaliToISO,
  type Expense,
} from '../features/expenses/expenseLogic'

type Props = {
  expenses: Expense[]
  colors: CategoryColors
}

const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه\u200Cشنبه', 'چهار\u200Cشنبه', 'پنج\u200Cشنبه', 'جمعه']

export function CalendarView({ expenses, colors }: Props) {
  const [month, setMonth] = useState<JalaliMonth>(currentJalaliMonth)
  const [selected, setSelected] = useState<string | null>(null)
  const cells = jalaliMonthCells(month, expenses)
  const max = Math.max(1, ...cells.map((cell) => cell.amount))
  const firstISO = jalaliToISO(month.year, month.month, 1) ?? ''
  const offset = firstISO ? weekdayOffset(firstISO) : 0
  const forecast = forecastMonth(expenses)
  const selectedExpenses = selected ? expenses.filter((expense) => expense.date === selected) : []
  const change = forecast.changePercent
  const changeText = change === null
    ? 'ماه قبل هزینه‌ای نداشته است'
    : `${change >= 0 ? '+' : ''}${Math.round(change)}٪ نسبت به ماه قبل`

  return (
    <div className="view-stack">
      <section className="panel forecast-panel">
        <div className="panel-head">
          <div>
            <h2>پیش‌بینی هزینه پایان ماه</h2>
            <p>بر اساس میانگین هزینه روزهای گذشته</p>
          </div>
          <span className="badge">{formatJalaliYearMonth(month.year, month.month)}</span>
        </div>
        <div className="forecast-grid">
          <div>
            <span>پیش‌بینی تا آخر ماه</span>
            <strong>{forecast.predicted.toLocaleString('fa-IR')} تومان</strong>
          </div>
          <div>
            <span>هزینه تا امروز</span>
            <strong>{forecast.spent.toLocaleString('fa-IR')} تومان</strong>
          </div>
          <div>
            <span>روزهای باقی</span>
            <strong>{forecast.daysLeft.toLocaleString('fa-IR')} روز</strong>
          </div>
          <div>
            <span>مقایسه با ماه قبل</span>
            <strong className={change !== null && change > 0 ? 'danger-text' : ''}>{changeText}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>تقویم شمسی هزینه‌ها</h2>
            <p>رنگ‌های تیره‌تر نشان‌دهنده هزینه بیشتر است؛ روی یک روز کلیک کنید</p>
          </div>
          <div className="calendar-nav">
            <button type="button" className="icon-button small" onClick={() => setMonth((prev) => shiftJalaliMonth(prev, -1))} aria-label="ماه قبل">
              <Icon name="arrow" size={16} />
            </button>
            <button type="button" className="icon-button small" onClick={() => setMonth((prev) => shiftJalaliMonth(prev, 1))} aria-label="ماه بعد">
              <Icon name="arrow" size={16} className="flip-x" />
            </button>
          </div>
        </div>
        <div className="calendar-weekdays">
          {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="calendar-grid">
          {Array.from({ length: offset }, (_, index) => <span className="calendar-blank" key={`blank-${index}`} />)}
          {cells.map((cell) => (
            <button
              type="button"
              key={cell.iso}
              className={`calendar-cell heat-${cell.amount === 0 ? 0 : Math.min(4, Math.ceil((cell.amount / max) * 4))}${selected === cell.iso ? ' selected' : ''}`}
              onClick={() => setSelected(cell.iso)}
              aria-label={`${formatPersianDate(cell.iso)}، ${cell.amount.toLocaleString('fa-IR')} تومان`}
            >
              <span>{cell.day.toLocaleString('fa-IR')}</span>
              {cell.amount > 0 && <small>{cell.amount.toLocaleString('fa-IR')}</small>}
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>{formatPersianDate(selected)}</h2>
              <p>{selectedExpenses.length.toLocaleString('fa-IR')} هزینه در این روز</p>
            </div>
            <button type="button" className="text-button" onClick={() => setSelected(null)}>بستن</button>
          </div>
          {selectedExpenses.length === 0 ? (
            <p className="empty">هزینه‌ای در این روز ثبت نشده است.</p>
          ) : (
            <ul className="recent-list">
              {selectedExpenses.map((expense) => (
                <li key={expense.id}>
                  <span className="dot" style={{ background: categoryColor(expense.category, colors) }} />
                  <div className="recent-main">
                    <strong>{expense.title}</strong>
                    <span>{expense.category}</span>
                  </div>
                  <span className="recent-amount">{expense.amount.toLocaleString('fa-IR')} تومان</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
