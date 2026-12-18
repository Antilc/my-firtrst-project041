import { formatPersianDate, todayISO } from '../features/expenses/expenseLogic'
import type { Theme } from '../features/expenses/expenseStorage'
import { Icon } from './Icon'

type Props = {
  title: string
  query: string
  theme: Theme
  onQueryChange: (value: string) => void
  onAdd: () => void
  onToggleTheme: () => void
}

export function Header({ title, query, theme, onQueryChange, onAdd, onToggleTheme }: Props) {
  return (
    <header className="topbar">
      <div className="greeting">
        <span className="eyebrow">{formatPersianDate(todayISO())}</span>
        <h1>{title}</h1>
        <p>سلام 👋 امروز هم می‌توانید هزینه‌هایتان را زیر نظر داشته باشید.</p>
      </div>
      <div className="topbar-actions">
        <label className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="جستجوی هزینه..."
            aria-label="جستجوی هزینه"
          />
        </label>
        <button
          type="button"
          className="icon-button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'روشن کردن تم روشن' : 'روشن کردن تم تیره'}
          title={theme === 'dark' ? 'تم روشن' : 'تم تیره'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        <button type="button" className="primary-button" onClick={onAdd}>
          <Icon name="plus" size={18} />
          <span>هزینه جدید</span>
        </button>
      </div>
    </header>
  )
}
