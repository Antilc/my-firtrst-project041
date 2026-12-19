import {
  calculateTotal,
  jalaliDateParts,
  jalaliMonthLength,
  jalaliToISO,
  todayISO,
  type Expense,
} from './expenseLogic.ts'

export type CalendarCell = {
  day: number
  iso: string
  amount: number
  count: number
}

export type JalaliMonth = { year: number; month: number }

export function currentJalaliMonth(fromISO: string = todayISO()): JalaliMonth {
  const { year, month } = jalaliDateParts(fromISO)
  return { year, month }
}

export function shiftJalaliMonth(month: JalaliMonth, delta: number): JalaliMonth {
  const absolute = month.year * 12 + (month.month - 1) + delta
  return { year: Math.floor(absolute / 12), month: (absolute % 12) + 1 }
}

export function jalaliMonthCells(month: JalaliMonth, expenses: Expense[]): CalendarCell[] {
  const totals = new Map<string, { amount: number; count: number }>()
  for (const expense of expenses) {
    const entry = totals.get(expense.date) ?? { amount: 0, count: 0 }
    entry.amount += expense.amount
    entry.count += 1
    totals.set(expense.date, entry)
  }
  const cells: CalendarCell[] = []
  for (let day = 1; day <= jalaliMonthLength(month.year, month.month); day++) {
    const iso = jalaliToISO(month.year, month.month, day)
    if (!iso) continue
    const entry = totals.get(iso) ?? { amount: 0, count: 0 }
    cells.push({ day, iso, amount: entry.amount, count: entry.count })
  }
  return cells
}

export function weekdayOffset(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number)
  return (new Date(year, month - 1, day).getDay() + 1) % 7
}

export type MonthForecast = {
  spent: number
  predicted: number
  daysElapsed: number
  daysInMonth: number
  daysLeft: number
  previousTotal: number
  changePercent: number | null
}

export function forecastMonth(expenses: Expense[], fromISO: string = todayISO()): MonthForecast {
  const month = currentJalaliMonth(fromISO)
  const cells = jalaliMonthCells(month, expenses)
  const current = new Set(cells.map((cell) => cell.iso))
  const spent = calculateTotal(expenses.filter((expense) => current.has(expense.date)))

  const previous = shiftJalaliMonth(month, -1)
  const previousCells = jalaliMonthCells(previous, expenses)
  const previousDates = new Set(previousCells.map((cell) => cell.iso))
  const previousTotal = calculateTotal(expenses.filter((expense) => previousDates.has(expense.date)))

  const daysInMonth = cells.length
  const daysElapsed = Math.max(1, jalaliDateParts(fromISO).day)
  const predicted = Math.round((spent / daysElapsed) * daysInMonth)
  const changePercent = previousTotal > 0 ? ((predicted - previousTotal) / previousTotal) * 100 : null

  return {
    spent,
    predicted,
    daysElapsed,
    daysInMonth,
    daysLeft: Math.max(0, daysInMonth - daysElapsed),
    previousTotal,
    changePercent,
  }
}
