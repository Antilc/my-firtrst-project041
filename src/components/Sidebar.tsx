import { Icon, type IconName } from './Icon'

export type View = 'dashboard' | 'expenses' | 'budgets' | 'reports' | 'settings'

const NAV: Array<{ id: View; label: string; icon: IconName }> = [
  { id: 'dashboard', label: 'داشبورد', icon: 'dashboard' },
  { id: 'expenses', label: 'هزینهها', icon: 'expenses' },
  { id: 'budgets', label: 'بودجهها', icon: 'budgets' },
  { id: 'reports', label: 'گزارشها', icon: 'reports' },
  { id: 'settings', label: 'تنظیمات', icon: 'settings' },
]

type Props = {
  view: View
  onChange: (view: View) => void
}

export function Sidebar({ view, onChange }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">ت</span>
        <div>
          <strong>هزینه‌یار</strong>
          <small>مدیریت هزینه‌های شخصی</small>
        </div>
      </div>
      <nav className="nav" aria-label="منوی اصلی">
        {NAV.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`nav-item${view === item.id ? ' active' : ''}`}
            onClick={() => onChange(item.id)}
            aria-current={view === item.id ? 'page' : undefined}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">نسخه ۱٫۰ · ذخیره محلی</div>
    </aside>
  )
}
