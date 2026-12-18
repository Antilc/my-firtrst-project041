import { Icon } from '../components/Icon'
import type { Theme } from '../features/expenses/expenseStorage'

type Props = {
  theme: Theme
  expenseCount: number
  onToggleTheme: () => void
  onReset: () => void
}

export function SettingsView({ theme, expenseCount, onToggleTheme, onReset }: Props) {
  return (
    <div className="view-stack">
      <section className="panel">
        <div className="panel-head"><h2>ظاهر برنامه</h2></div>
        <div className="setting-row">
          <div>
            <strong>تم تیره</strong>
            <p>برای استفاده در شب و کاهش خستگی چشم</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            className={`switch${theme === 'dark' ? ' on' : ''}`}
            onClick={onToggleTheme}
          >
            <span />
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>نصب روی گوشی</h2></div>
        <p className="setting-note">
          این برنامه قابل نصب است (PWA). از منوی مرورگر گزینه «افزودن به صفحه اصلی» را انتخاب کنید تا مانند یک اپلیکیشن اجرا شود و آفلاین هم در دسترس باشد.
        </p>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>دادهها</h2></div>
        <p className="setting-note">در حال حاضر {expenseCount.toLocaleString('fa-IR')} هزینه و بودجهها روی همین دستگاه ذخیره‌شده‌اند.</p>
        <button type="button" className="danger-button" onClick={onReset}>
          <Icon name="trash" size={16} />
          پاک کردن تمام دادهها
        </button>
      </section>
      <p className="hint-line">هزینه‌یار · نسخه ۱٫۰ · ساخته‌شده با React و Vite</p>
    </div>
  )
}
