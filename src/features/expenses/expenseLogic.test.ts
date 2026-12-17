import { calculateTotal, validateExpenseDraft, type Expense } from './expenseLogic.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runExpenseLogicTests(): void {
  const valid = validateExpenseDraft({ title: '  lunch  ', amount: '150000', category: 'F' })
  assert(valid.ok, 'valid draft should pass')
  if (valid.ok) {
    assert(valid.value.title === 'lunch', 'title should be trimmed')
    assert(valid.value.amount === 150000, 'amount should be a number')
    assert(valid.value.category === 'F', 'category should be kept')
  }

  for (const amount of ['', '0', '-5', '12.5', 'abc']) {
    assert(
      !validateExpenseDraft({ title: 'lunch', amount, category: 'F' }).ok,
      'invalid amount should fail: ' + amount,
    )
  }

  assert(!validateExpenseDraft({ title: '  ', amount: '100', category: 'F' }).ok, 'empty title should fail')
  assert(!validateExpenseDraft({ title: 'lunch', amount: '100', category: 'bad' }).ok, 'unknown category should fail')

  const items = [
    { id: '1', title: 'a', amount: 100, category: 'F' },
    { id: '2', title: 'b', amount: 250, category: 'T' },
  ] as Expense[]
  assert(calculateTotal(items) === 350, 'total should sum amounts')
  assert(calculateTotal([]) === 0, 'empty total should be zero')
}
