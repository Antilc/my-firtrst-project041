import { CATEGORY_COLORS } from '../categoryColors'
import type { Category } from '../features/expenses/expenseLogic'

type Slice = { category: Category; amount: number; percent: number }

type Props = {
  slices: Slice[]
  total: number
  label?: string
}

export function DonutChart({ slices, total, label = 'جمع کل' }: Props) {
  let start = 0
  const stops = slices.map((slice) => {
    const end = start + slice.percent
    const part = `${CATEGORY_COLORS[slice.category]} ${start.toFixed(2)}% ${end.toFixed(2)}%`
    start = end
    return part
  })
  const background = stops.length
    ? `conic-gradient(${stops.join(', ')})`
    : 'conic-gradient(var(--border) 0% 100%)'

  return (
    <div className="donut-layout">
      <div className="donut" style={{ background }} role="img" aria-label="نمودار هزینهها بر حسب دسته">
        <div className="donut-hole">
          <strong>{total.toLocaleString('fa-IR')}</strong>
          <span>{label}</span>
        </div>
      </div>
      {slices.length === 0 ? (
        <p className="empty small">هنوز هزینه‌ای برای نمایش نمودار وجود ندارد.</p>
      ) : (
        <ul className="donut-legend">
          {slices.map((slice) => (
            <li key={slice.category}>
              <span className="dot" style={{ background: CATEGORY_COLORS[slice.category] }} />
              <span className="legend-name">{slice.category}</span>
              <span className="legend-value">{slice.amount.toLocaleString('fa-IR')} تومان</span>
              <span className="legend-percent">{Math.round(slice.percent)}٪</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
