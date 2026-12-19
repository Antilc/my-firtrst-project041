import type { BudgetAlert as Alert } from '../features/expenses/expenseLogic'
import { Icon } from './Icon'

type Props = {
  alert: Alert
  onDismiss: () => void
}

export function BudgetAlert({ alert, onDismiss }: Props) {
  return (
    <div className={`budget-alert ${alert.level}`} role="status">
      <Icon name="budgets" size={18} />
      <span>{alert.message}</span>
      <button type="button" onClick={onDismiss} aria-label="بستن هشدار">
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
