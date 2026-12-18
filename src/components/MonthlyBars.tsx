import { formatJalaliMonth } from '../features/expenses/expenseLogic'

type Props = {
  data: Array<{ month: string; amount: number }>
}

export function MonthlyBars({ data }: Props) {
  const max = Math.max(1, ...data.map((item) => item.amount))

  return (
    <div className="bar-chart" role="img" aria-label="روند هزینه‌های شش ماه اخیر">
      {data.map((item, index) => (
        <div className="bar-column" key={item.month}>
          <span className="bar-value">{item.amount > 0 ? item.amount.toLocaleString('fa-IR') : ''}</span>
          <div className="bar-track">
            <div
              className={`bar-fill${index === data.length - 1 ? ' current' : ''}`}
              style={{ height: `${Math.max(item.amount > 0 ? 6 : 0, (item.amount / max) * 100)}%` }}
            />
          </div>
          <span className="bar-label">{formatJalaliMonth(item.month).split(' ')[0]}</span>
        </div>
      ))}
    </div>
  )
}
