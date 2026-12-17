export const CATEGORIES = ['خوراک', 'حمل و نقل', 'خانه', 'سلامت', 'تفریح', 'سایر'] as const

export type Category = (typeof CATEGORIES)[number]

export type Expense = {
  id: string
  title: string
  amount: number
  category: Category
}

export type ExpenseDraft = {
  title: string
  amount: string
  category: string
}

export type ValidationResult =
  | { ok: true; value: { title: string; amount: number; category: Category } }
  | { ok: false; error: string }

export function validateExpenseDraft(draft: ExpenseDraft): ValidationResult {
  const title = draft.title.trim()
  if (!title) {
    return { ok: false, error: 'عنوان هزینه را وارد کنید.' }
  }

  const amountNumber = Number(draft.amount)
  if (
    !draft.amount.trim() ||
    !Number.isFinite(amountNumber) ||
    !Number.isInteger(amountNumber) ||
    amountNumber <= 0
  ) {
    return { ok: false, error: 'مبلغ باید یک عدد صحیح و مثبت (تومان) باشد.' }
  }

  const category = CATEGORIES.find((c) => c === draft.category)
  if (!category) {
    return { ok: false, error: 'دسته بندی را انتخاب کنید.' }
  }

  return { ok: true, value: { title, amount: amountNumber, category } }
}

export function createExpense(draft: { title: string; amount: number; category: Category }): Expense {
  return {
    id: String(Date.now()) + '-' + Math.random().toString(16).slice(2),
    title: draft.title,
    amount: draft.amount,
    category: draft.category,
  }
}

export function calculateTotal(expenses: Expense[]): number {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0)
}
