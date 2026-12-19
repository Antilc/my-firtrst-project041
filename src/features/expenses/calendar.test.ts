import { jalaliToISO, type Expense } from './expenseLogic.ts'
import {
  forecastMonth,
  jalaliMonthCells,
  shiftJalaliMonth,
  weekdayOffset,
} from './calendar.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runCalendarTests(): void {
  const month = { year: 1405, month: 9 }
  const from = jalaliToISO(1405, 9, 19)
  assert(from !== null, 'known jalali date should exist')
  if (!from) return

  const currentA = jalaliToISO(1405, 9, 19)!
  const currentB = jalaliToISO(1405, 9, 4)!
  const previous = jalaliToISO(1405, 8, 10)!
  const expenses: Expense[] = [
    { id: 'a', title: 'الف', amount: 100, category: 'خوراک', date: currentA },
    { id: 'b', title: 'ب', amount: 200, category: 'خانه', date: currentB },
    { id: 'c', title: 'ج', amount: 400, category: 'خانه', date: previous },
  ]

  const cells = jalaliMonthCells(month, expenses)
  assert(cells.length === 30, 'month 9 should have 30 days')
  assert(cells.find((cell) => cell.day === 19)?.amount === 100, 'cell should include that day total')
  assert(cells.find((cell) => cell.day === 4)?.count === 1, 'cell should include that day count')

  const forecast = forecastMonth(expenses, from)
  assert(forecast.spent === 300, 'forecast should use current jalali month only')
  assert(forecast.daysElapsed === 19 && forecast.daysInMonth === 30, 'day counts should follow jalali calendar')
  assert(forecast.predicted === Math.round((300 / 19) * 30), 'forecast should scale by remaining days')
  assert(forecast.previousTotal === 400, 'previous month total should be computed')
  assert(forecast.changePercent !== null && forecast.changePercent > 0, 'change should compare predicted with previous month')

  assert(JSON.stringify(shiftJalaliMonth({ year: 1405, month: 1 }, -1)) === JSON.stringify({ year: 1404, month: 12 }), 'year rollover should work')
  assert(JSON.stringify(shiftJalaliMonth({ year: 1405, month: 12 }, 1)) === JSON.stringify({ year: 1406, month: 1 }), 'next year rollover should work')
  const [y, m, d] = from.split('-').map(Number)
  assert(weekdayOffset(from) === (new Date(y, m - 1, d).getDay() + 1) % 7, 'weekday offset should start at saturday')
}
