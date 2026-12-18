import {
  calculateTotal,
  formatJalaliDate,
  formatPersianDate,
  isISODate,
  parseJalaliDate,
  sortExpenses,
  todayISO,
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

  const items = [
    { id: '1', title: 'الف', amount: 100, category: 'خوراک', date: '2026-04-01' },
    { id: '2', title: 'ب', amount: 250, category: 'حمل و نقل', date: '2026-04-02' },
  ] as Expense[]
  assert(calculateTotal(items) === 350, 'total should sum amounts')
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

  assert(isISODate('2026-04-10'), 'iso date should be valid')
  assert(!isISODate('2026-99-99'), 'impossible date should be invalid')
  assert(/^\d{4}-\d{2}-\d{2}$/.test(todayISO()), 'todayISO should be ISO date')
  assert(/^[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}$/.test(formatJalaliDate(todayISO())), 'today jalali date should be formatted')
}
