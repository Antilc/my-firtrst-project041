import { useState } from 'react'
import { categoryColor, type CategoryColors } from '../categoryColors'
import { Icon } from '../components/Icon'
import { formatPersianDate, normalizeDigits } from '../features/expenses/expenseLogic'
import {
  nextOccurrenceISO,
  validateRecurringDraft,
  type RecurringRule,
} from '../features/expenses/recurring.ts'

type Props = {
  rules: RecurringRule[]
  categories: string[]
  colors: CategoryColors
  onAdd: (value: Omit<RecurringRule, 'id' | 'startISO'>) => void
  onRemove: (id: string) => void
}

export function RecurringView({ rules, categories, colors, onAdd, onRemove }: Props) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [day, setDay] = useState('۱')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const result = validateRecurringDraft({ title, amount, category, day }, categories)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onAdd(result.value)
    setTitle('')
    setAmount('')
    setDay('۱')
    setError('')
  }

  return (
    <div className="view-stack">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>هزینه‌های تکرار‌شونده</h2>
            <p>مثل اجاره، حق اشتراک یا حقوق؛ هر ماه در همان روز ثبت می‌شوند</p>
          </div>
          <span className="badge">{rules.length} قانون</span>
        </div>
        <form className="recurring-add" onSubmit={handleSubmit}>
          <label>
            عنوان
            <input type="text" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="مثلاً اجاره خانه" />
          </label>
          <label>
            مبلغ (تومان)
            <input type="text" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="مثلاً ۵۰۰۰۰۰" />
          </label>
          <label>
            دسته‌بندی
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label>
            روز ماه شمسی
            <input type="text" inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value)} placeholder="۱ تا ۳۱" />
          </label>
          <button type="submit" className="primary-button">
            <Icon name="plus" size={16} />
            <span>افزودن قانون</span>
          </button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <section className="panel">
        <div className="panel-head"><h2>قوانین ثبت‌شده</h2></div>
        {rules.length === 0 ? (
          <div className="empty-state">
            <Icon name="repeat" size={28} />
            <p>هنوز قانون تکرار‌شوندهای ثبت نشده است.</p>
          </div>
        ) : (
          <div className="recurring-list">
            {rules.map((rule) => {
              const next = nextOccurrenceISO(rule)
              return (
                <div className="recurring-row" key={rule.id}>
                  <span className="dot large" style={{ background: categoryColor(rule.category, colors) }} />
                  <div className="recurring-main">
                    <strong>{rule.title}</strong>
                    <span>
                      {rule.category} · روز {normalizeDigits(String(rule.day))} هر ماه
                      {next ? ` · بعدی: ${formatPersianDate(next)}` : ''}
                    </span>
                  </div>
                  <strong className="recurring-amount">{rule.amount.toLocaleString('fa-IR')} تومان</strong>
                  <button type="button" className="icon-button small danger" onClick={() => onRemove(rule.id)} aria-label={`حذف ${rule.title}`}>
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
        <p className="hint-line">هزینه‌های ماه جاری به محض باز شدن برنامه به‌صورت خود‌کار اضافه می‌شوند و دوباره تکرار نمی‌شوند.</p>
      </section>
    </div>
  )
}
