import { parseJalaliDate, type Expense } from './expenseLogic.ts'
import {
  createRecurring,
  materializeRecurring,
  nextOccurrenceISO,
  normalizeRecurring,
  occurrenceISO,
  validateRecurringDraft,
  type RecurringRule,
} from './recurring.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runRecurringTests(): void {
  const valid = validateRecurringDraft({ title: ' اجاره ', amount: '500000', category: 'خانه', day: '۱' })
  assert(valid.ok, 'valid recurring draft should pass')
  if (!valid.ok) return
  assert(valid.value.title === 'اجاره' && valid.value.amount === 500000 && valid.value.day === 1, 'draft should be normalized')
  assert(!validateRecurringDraft({ title: '', amount: '1', category: 'خانه', day: '1' }).ok, 'empty title should fail')
  assert(!validateRecurringDraft({ title: 'x', amount: '0', category: 'خانه', day: '1' }).ok, 'zero amount should fail')
  assert(!validateRecurringDraft({ title: 'x', amount: '1', category: 'خانه', day: '32' }).ok, 'invalid day should fail')
  assert(!validateRecurringDraft({ title: 'x', amount: '1', category: 'ناشناخته', day: '1' }).ok, 'unknown category should fail')

  const rule: RecurringRule = {
    id: 'rent',
    title: 'اجاره',
    amount: 500000,
    category: 'خانه',
    day: 1,
    startISO: '2026-01-01',
  }
  const first = occurrenceISO(rule, 1405, 9)
  assert(first === parseJalaliDate('۱۴۰۵/۰۹/۰۱'), 'day 1 should map to first of jalali month')
  assert(nextOccurrenceISO(rule, '2026-12-18') === parseJalaliDate('۱۴۰۵/۱۰/۰۱'), 'next occurrence should be next month')

  const lastDayRule = { ...rule, id: 'last', day: 31 }
  const clamped = occurrenceISO(lastDayRule, 1405, 9)
  assert(clamped === parseJalaliDate('۱۴۰۵/۰۹/۳۰'), 'day 31 should clamp to 30 in a 30-day month')

  const futureRule = { ...rule, id: 'future', startISO: '2030-01-01' }
  assert(occurrenceISO(futureRule, 1405, 9) === null, 'rule should not apply before its start date')

  const stored: Expense[] = [
    { id: 'other', title: 'ناهار', amount: 100, category: 'خوراک', date: '2026-12-10' },
  ]
  const generated = materializeRecurring([rule, lastDayRule, futureRule], stored, '2026-12-21')
  assert(generated.length === 2, 'two applicable rules should be materialized')
  assert(generated.every((item) => item.id.startsWith('rent:') || item.id.startsWith('last:')), 'ids should be deterministic')
  assert(materializeRecurring([rule, lastDayRule], [...stored, ...generated], '2026-12-21').length === 0, 'materializing twice should not duplicate')

  const created = createRecurring(valid.value)
  assert(created.id && created.startISO && created.day === 1, 'createRecurring should fill id and start date')

  const normalized = normalizeRecurring([created, { id: 'bad', title: 'x', amount: 'x', category: 'خانه', day: 1, startISO: '2026-01-01' }])
  assert(normalized.length === 1 && normalized[0].id === created.id, 'invalid rules should be filtered')
}
