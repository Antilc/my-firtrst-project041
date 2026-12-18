import type { Category } from '../features/expenses/expenseLogic'
import { CATEGORIES } from '../features/expenses/expenseLogic'

type Props = {
  title: string
  amount: string
  category: Category
  date: string
  error: string
  editing: boolean
  onTitleChange: (v: string) => void
  onAmountChange: (v: string) => void
  onCategoryChange: (v: Category) => void
  onDateChange: (v: string) => void
  onCancel: () => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}

export function ExpenseForm({
  title,
  amount,
  category,
  date,
  error,
  editing,
  onTitleChange,
  onAmountChange,
  onCategoryChange,
  onDateChange,
  onCancel,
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
        دسته‌بندی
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

      <label>
        تاریخ شمسی
        <input
          type="text"
          inputMode="numeric"
          required
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          placeholder="مثلاً ۱۴۰۵/۰۹/۲۹"
        />
      </label>

      <div className="form-actions">
        <button type="submit">{editing ? 'ذخیره تغییرات' : 'افزودن هزینه'}</button>
        {editing && (
          <button type="button" className="cancel-button" onClick={onCancel}>
            لغو ویرایش
          </button>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  )
}
