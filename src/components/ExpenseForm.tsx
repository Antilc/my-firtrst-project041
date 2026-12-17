import type { Category } from '../features/expenses/expenseLogic'
import { CATEGORIES } from '../features/expenses/expenseLogic'

type Props = {
  title: string
  amount: string
  category: Category
  error: string
  onTitleChange: (v: string) => void
  onAmountChange: (v: string) => void
  onCategoryChange: (v: Category) => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}

export function ExpenseForm({
  title,
  amount,
  category,
  error,
  onTitleChange,
  onAmountChange,
  onCategoryChange,
  onSubmit,
}: Props) {
  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label>
        عنوان
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="مثلاً ناهار"
        />
      </label>

      <label>
        مبلغ (تومان)
        <input
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          placeholder="مثلاً ۱۵۰۰۰۰"
        />
      </label>

      <label>
        دسته بندی
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as Category)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <button type="submit">افزودن هزینه</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  )
}
