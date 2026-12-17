import { calculateTotal, validateExpenseDraft, type Expense } from './expenseLogic.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runExpenseLogicTests(): void {
  const valid = validateExpenseDraft({ title: '  ناهار  ', amount: '150000', category: 'خوراک' })
  assert(valid.ok, 'valid draft should pass')
  if (valid.ok) {
    assert(valid.value.title === 'ناهار', 'title should be trimmed')
    assert(valid.value.amount === 150000, 'amount should be a number')
    assert(valid.value.category === 'خوراک', 'category should be kept')
  }

  for (const amount of ['', '0', '-5', '12.5', 'abc']) {
    assert(
      !validateExpenseDraft({ title: 'ناهار', amount, category: 'خوراک' }).ok,
      'invalid amount should fail: ' + amount,
    )
  }

  assert(!validateExpenseDraft({ title: '  ', amount: '100', category: 'خوراک' }).ok, 'empty title should fail')
  assert(!validateExpenseDraft({ title: 'ناهار', amount: '100', category: 'نامعتبر' }).ok, 'unknown category should fail')

  const items = [
    { id: '1', title: 'الف', amount: 100, category: 'خوراک' },
    { id: '2', title: 'ب', amount: 250, category: 'حمل و نقل' },
  ] as Expense[]
  assert(calculateTotal(items) === 350, 'total should sum amounts')
  assert(calculateTotal([]) === 0, 'empty total should be zero')
}
