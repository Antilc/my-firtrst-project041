import {
  availableMonths,
  budgetUsage,
  calculateTotal,
  checkBudgetAlert,
  currentMonthKey,
  emptyBudgets,
  expensesInMonth,
  isDefaultCategory,
  filterExpenses,
  formatJalaliDate,
  formatJalaliMonth,
  formatPersianDate,
  isISODate,
  monthlyTotals,
  monthKey,
  normalizeBudgets,
  normalizeCategories,
  parseJalaliDate,
  sortExpensesBy,
  sortExpenses,
  sumByCategory,
  todayISO,
  todayJalaliDay,
  updateExpense,
  validateExpenseDraft,
  type Expense,
} from './expenseLogic.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runExpenseLogicTests(): void {
  const valid = validateExpenseDraft({
    title: '  ناهار  ',
    amount: '150000',
    category: 'خوراک',
    date: '۱۴۰۵/۰۹/۲۹',
  })
  assert(valid.ok, 'valid draft should pass')
  if (valid.ok) {
    assert(valid.value.title === 'ناهار', 'title should be trimmed')
    assert(valid.value.amount === 150000, 'amount should be a number')
    assert(valid.value.category === 'خوراک', 'category should be kept')
    assert(isISODate(valid.value.date), 'jalali date should become ISO date')
    assert(parseJalaliDate(formatJalaliDate(valid.value.date)) === valid.value.date, 'date should roundtrip')
  }

  for (const amount of ['', '0', '-5', '12.5', 'abc']) {
    assert(
      !validateExpenseDraft({ title: 'ناهار', amount, category: 'خوراک', date: '۱۴۰۵/۰۹/۲۹' }).ok,
      'invalid amount should fail: ' + amount,
    )
  }

  assert(!validateExpenseDraft({ title: '  ', amount: '100', category: 'خوراک', date: '۱۴۰۵/۰۹/۲۹' }).ok, 'empty title should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'نامعتبر', date: '۱۴۰۵/۰۹/۲۹' }).ok, 'unknown category should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'خوراک', date: '' }).ok, 'empty date should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'خوراک', date: '۱۴۰۵/۱۳/۰۱' }).ok, 'invalid month should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'خوراک', date: '۱۴۰۵/۰۹/۳۱' }).ok, 'invalid day should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'خوراک', date: 'not-a-date' }).ok, 'invalid date should fail')
  assert(validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'خوراک', date: '1405/9/29' }).ok, 'latin digits should work')

  for (const iso of ['2026-12-18', '2024-03-20', '2025-06-21', '2026-03-21', '2023-09-23']) {
    assert(parseJalaliDate(formatJalaliDate(iso)) === iso, 'date should roundtrip: ' + iso)
  }
  assert(formatJalaliDate('2026-12-10') === '۱۴۰۵/۰۹/۱۹', 'known jalali date should match')
  assert(formatPersianDate('2026-12-10') === '۱۹ آذر ۱۴۰۵', 'persian date should match')
  assert(formatJalaliMonth('2026-12') === 'آذر ۱۴۰۵', 'jalali month should match')
  assert(todayJalaliDay() >= 1 && todayJalaliDay() <= 31, 'today jalali day should be in range')

  const items = [
    { id: '1', title: 'الف', amount: 100, category: 'خوراک', date: '2026-04-01' },
    { id: '2', title: 'ب', amount: 250, category: 'حمل و نقل', date: '2026-04-02' },
    { id: '3', title: 'ج', amount: 50, category: 'خوراک', date: '2026-05-02' },
  ] as Expense[]
  assert(calculateTotal(items) === 400, 'total should sum amounts')
  assert(calculateTotal([]) === 0, 'empty total should be zero')

  const updated = updateExpense(items[0], { title: 'جدید', amount: 200, category: 'خانه', date: '2026-04-03' })
  assert(updated.id === '1', 'update should keep id')
  assert(updated.title === 'جدید' && updated.amount === 200 && updated.category === 'خانه' && updated.date === '2026-04-03', 'update should apply fields')

  const sorted = sortExpenses([
    { id: '1', title: 'قدیم', amount: 1, category: 'خوراک', date: '2026-04-01' },
    { id: '2', title: 'جدید', amount: 2, category: 'خوراک', date: '2026-04-10' },
    { id: '3', title: 'وسط', amount: 3, category: 'خوراک', date: '2026-04-05' },
  ] as Expense[])
  assert(sorted.map((e) => e.id).join(',') === '2,3,1', 'sort should be newest date first')
  assert(sortExpensesBy(items, 'oldest')[0].id === '1', 'oldest sort should work')
  assert(sortExpensesBy(items, 'amount')[0].id === '2', 'amount sort should work')

  assert(isISODate('2026-04-10'), 'iso date should be valid')
  assert(!isISODate('2026-99-99'), 'impossible date should be invalid')
  assert(/^\d{4}-\d{2}-\d{2}$/.test(todayISO()), 'todayISO should be ISO date')
  assert(/^[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}$/.test(formatJalaliDate(todayISO())), 'today jalali date should be formatted')

  assert(monthKey('2026-04-10') === '2026-04', 'monthKey should slice ISO date')
  assert(expensesInMonth(items, '2026-04').length === 2, 'expensesInMonth should filter by month')
  assert(availableMonths(items).join(',') === '2026-05,2026-04', 'availableMonths should be unique and descending')

  const slices = sumByCategory(items)
  assert(slices.find((s) => s.category === 'خوراک')?.amount === 150, 'category sum should work')
  assert(Math.abs(slices.reduce((sum, slice) => sum + slice.percent, 0) - 100) < 0.001, 'percents should add up')

  const monthly = monthlyTotals(items, 6)
  assert(monthly.length === 6, 'monthlyTotals should return requested count')
  assert(monthly[monthly.length - 1].month === currentMonthKey(), 'last month should be current month')

  assert(filterExpenses(items, { query: 'الف', category: '', month: '' }).length === 1, 'query should filter by title')
  assert(filterExpenses(items, { query: '۱۴۰۵/۰۱/۱۲', category: '', month: '' }).length >= 1, 'persian query should filter by date')
  assert(filterExpenses(items, { query: '', category: 'خوراک', month: '' }).length === 2, 'category filter should work')
  assert(filterExpenses(items, { query: '', category: '', month: '2026-05' }).length === 1, 'month filter should work')

  const empty = emptyBudgets()
  assert(empty.total === 0 && Object.keys(empty.categories).length === 6, 'emptyBudgets should have all categories')
  const normalized = normalizeBudgets({ total: 1000, categories: { خوراک: 500, bad: 9, خانه: -3 } })
  assert(normalized.total === 1000 && normalized.categories.خوراک === 500 && normalized.categories.خانه === 0, 'budgets should be normalized')
  assert(normalizeBudgets(null).total === 0, 'invalid budgets should be empty')

  const custom = normalizeCategories(['  کتاب  ', 'کتاب', '', 'ورزش', 42])
  assert(custom[0] === 'کتاب' && custom.includes('ورزش'), 'custom categories should be cleaned and unique')
  assert(custom.length === 8 && isDefaultCategory('خوراک') && !isDefaultCategory('کتاب'), 'defaults should always be included')
  assert(
    validateExpenseDraft({ title: 'کتاب', amount: '10', category: 'کتاب', date: '۱۴۰۵/۰۹/۲۹' }, custom).ok,
    'custom category should pass validation',
  )
  assert(
    !validateExpenseDraft({ title: 'x', amount: '10', category: 'ناشناخته', date: '۱۴۰۵/۰۹/۲۹' }, custom).ok,
    'unknown category should still fail',
  )
  const customBudgets = normalizeBudgets({ total: 100, categories: { کتاب: 50 } }, custom)
  assert(customBudgets.categories.کتاب === 50 && Object.keys(customBudgets.categories).length === 8, 'budgets should follow custom categories')

  assert(checkBudgetAlert(0, 50, 100) === null, 'no alert below threshold')
  assert(checkBudgetAlert(79, 80, 100)?.level === 'near', '80 percent should warn')
  assert(checkBudgetAlert(100, 110, 100)?.level === 'over', 'crossing limit should warn')
  assert(checkBudgetAlert(120, 130, 100) === null, 'already over budget should not warn again')
  assert(checkBudgetAlert(0, 500, 0) === null, 'zero limit should not warn')

  const usage = budgetUsage(80, 100)
  assert(usage.percent === 80 && usage.near && !usage.over && usage.remaining === 20, 'near budget should be detected')
  const over = budgetUsage(120, 100)
  assert(over.over && over.remaining === -20, 'over budget should be detected')
  assert(budgetUsage(50, 0).percent === 0, 'zero budget should not divide by zero')
}
