import { useState } from 'react'
import { categoryColor, PALETTE, type CategoryColors } from '../categoryColors'
import { Icon } from '../components/Icon'
import { SyncPanel } from '../components/SyncPanel'
import { parseBackup, type BackupData } from '../features/expenses/backup'
import { isDefaultCategory } from '../features/expenses/expenseLogic'
import type { Theme } from '../features/expenses/expenseStorage'
import type { SyncConfig } from '../features/expenses/sync'
import { readTextFile } from '../utils/files'

type Props = {
  theme: Theme
  expenseCount: number
  categories: string[]
  colors: CategoryColors
  onToggleTheme: () => void
  onAddCategory: (name: string, color: string) => boolean
  onRemoveCategory: (name: string) => boolean
  onChangeCategoryColor: (name: string, color: string) => void
  onExport: (kind: 'json' | 'csv') => void
  onImportBackup: (data: BackupData) => void
  syncConfig: SyncConfig
  onSyncConfigChange: (config: SyncConfig) => void
  syncState: BackupData
  onReset: () => void
}

export function SettingsView({
  theme,
  expenseCount,
  categories,
  colors,
  onToggleTheme,
  onAddCategory,
  onRemoveCategory,
  onChangeCategoryColor,
  onExport,
  onImportBackup,
  syncConfig,
  onSyncConfigChange,
  syncState,
  onReset,
}: Props) {
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PALETTE[6])
  const [message, setMessage] = useState('')
  const [importing, setImporting] = useState(false)

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const data = parseBackup(await readTextFile(file))
      onImportBackup(data)
      setMessage(`پشتیبان با ${data.expenses.length} هزینه بازیابی شد.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'بازیابی پشتیبان ناموفق بود.')
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!onAddCategory(newName, newColor)) {
      setMessage('این دسته از قبل وجود دارد یا نام آن خالی است.')
      return
    }
    setNewName('')
    setNewColor(PALETTE[(PALETTE.indexOf(newColor) + 1) % PALETTE.length])
    setMessage('دسته جدید اضافه شد.')
  }

  function handleRemove(name: string) {
    if (!onRemoveCategory(name)) {
      setMessage('دسته‌های پیش‌فرض و دسته‌ای که هزینه‌ای دارند قابل حذف نیستند.')
      return
    }
    setMessage(`دسته «${name}» حذف شد.`)
  }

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
        <div className="panel-head">
          <div>
            <h2>دسته‌بندیها</h2>
            <p>دسته دلخواه خود را بسازید، رنگ آن را عوض کنید یا دسته‌های بلااستفاده را حذف کنید</p>
          </div>
          <span className="badge">{categories.length} دسته</span>
        </div>
        <div className="category-list">
          {categories.map((name) => (
            <div className="category-row" key={name}>
              <input
                type="color"
                aria-label={`رنگ ${name}`}
                value={categoryColor(name, colors)}
                onChange={(e) => onChangeCategoryColor(name, e.target.value)}
              />
              <strong>{name}</strong>
              <span className="category-kind">{isDefaultCategory(name) ? 'پیش‌فرض' : 'سفارشی'}</span>
              <button
                type="button"
                className="icon-button small danger"
                onClick={() => handleRemove(name)}
                aria-label={`حذف ${name}`}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          ))}
        </div>
        <form className="category-add" onSubmit={handleAdd}>
          <input
            type="text"
            value={newName}
            maxLength={24}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="نام دسته جدید"
            aria-label="نام دسته جدید"
          />
          <input
            type="color"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            aria-label="رنگ دسته جدید"
          />
          <button type="submit" className="primary-button">
            <Icon name="plus" size={16} />
            <span>افزودن دسته</span>
          </button>
        </form>
        {message && <p className="setting-note" role="status">{message}</p>}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>پشتیبان‌گیری</h2>
            <p>یک فایل JSON کامل یا فایل CSV هزینه‌ها ذخیره کنید و هر وقت خواستید بازیابی کنید</p>
          </div>
        </div>
        <div className="backup-actions">
          <button type="button" className="soft-button" onClick={() => onExport('json')}>
            <Icon name="download" size={16} />
            خروجی JSON
          </button>
          <button type="button" className="soft-button" onClick={() => onExport('csv')}>
            <Icon name="download" size={16} />
            خروجی CSV
          </button>
          <label className="soft-button file-button">
            <Icon name="arrow" size={16} />
            {importing ? 'در حال خواندن...' : 'بازیابی از JSON'}
            <input type="file" accept=".json,application/json" onChange={handleImportFile} disabled={importing} />
          </label>
        </div>
        <p className="setting-note">فایل CSV فقط هزینه‌ها را دارد و برای خواندن در اکسل مناسب است؛ بازیابی کامل با فایل JSON انجام می‌شود.</p>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>همگام‌سازی ابری</h2>
            <p>پشتیبان خود را بین دستگاه‌ها جابه‌جا کنید (Supabase)</p>
          </div>
        </div>
        <SyncPanel
          config={syncConfig}
          onConfigChange={onSyncConfigChange}
          state={syncState}
          onApplyRemote={onImportBackup}
        />
      </section>

      <section className="panel">
        <div className="panel-head"><h2>نصب روی گوشی</h2></div>
        <p className="setting-note">
          این برنامه قابل نصب است (PWA). از منوی مرورگر گزینه «افزودن به صفحه اصلی» را انتخاب کنید تا مانند یک اپلیکیشن اجرا شود و آفلاین هم در دسترس باشد.
        </p>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>داده‌ها</h2></div>
        <p className="setting-note">در حال حاضر {expenseCount.toLocaleString('fa-IR')} هزینه و بودجه‌ها روی همین دستگاه ذخیره‌شدهاند.</p>
        <button type="button" className="danger-button" onClick={onReset}>
          <Icon name="trash" size={16} />
          پاک کردن تمام داده‌ها
        </button>
      </section>
      <p className="hint-line">هزینه‌یار · نسخه ۱٫۰ · ساخته‌شده با React و Vite</p>
    </div>
  )
}
