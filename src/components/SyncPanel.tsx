import { useState } from 'react'
import type { BackupData } from '../features/expenses/backup'
import {
  pullState,
  pushState,
  signIn,
  signUp,
  type SyncConfig,
  type SyncSession,
} from '../features/expenses/sync'
import { Icon } from './Icon'

type Props = {
  config: SyncConfig
  onConfigChange: (config: SyncConfig) => void
  state: BackupData
  onApplyRemote: (data: BackupData) => void
}

type Action = 'login' | 'signup' | 'push' | 'pull'

export function SyncPanel({ config, onConfigChange, state, onApplyRemote }: Props) {
  const [password, setPassword] = useState('')
  const [session, setSession] = useState<SyncSession | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function field(key: keyof SyncConfig, value: string) {
    onConfigChange({ ...config, [key]: value })
  }

  async function run(action: Action) {
    setBusy(true)
    setMessage('')
    try {
      const credentials = { ...config, password }
      if (action === 'login' || action === 'signup') {
        const next = action === 'login' ? await signIn(credentials) : await signUp(credentials)
        setSession(next)
        setMessage(action === 'login' ? 'وارد شدید. اکنون میتوانید همگام‌سازی کنید.' : 'حساب ساخته شد و وارد شدید.')
      } else {
        if (!session) throw new Error('ابتدا وارد حساب خود شوید.')
        if (action === 'push') {
          await pushState(session, config, state)
          setMessage('داده‌ها به ابر ارسال شد.')
        } else {
          const remote = await pullState(session, config)
          if (!remote) {
            setMessage('هیچ پشتیبانی در ابر پیدا نشد.')
          } else {
            onApplyRemote(remote.data)
            setMessage('داده‌ها از ابر بازیابی شد.')
          }
        }
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'همگام‌سازی ناموفق بود.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sync-panel">
      <div className="sync-fields">
        <label>
          آدرس پروژه Supabase
          <input
            type="url"
            value={config.url}
            onChange={(e) => field('url', e.target.value)}
            placeholder="https://xxxx.supabase.co"
            dir="ltr"
          />
        </label>
        <label>
          کلید anon (عمومی)
          <input
            type="text"
            value={config.anonKey}
            onChange={(e) => field('anonKey', e.target.value)}
            placeholder="public anon key"
            dir="ltr"
          />
        </label>
        <label>
          ایمیل
          <input
            type="email"
            value={config.email}
            onChange={(e) => field('email', e.target.value)}
            placeholder="you@example.com"
            dir="ltr"
          />
        </label>
        <label>
          رمز عبور (ذخیره‌نمی‌شود)
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            dir="ltr"
          />
        </label>
      </div>
      <div className="sync-actions">
        <button type="button" className="soft-button" disabled={busy} onClick={() => run('login')}>
          <Icon name="arrow" size={16} />
          ورود
        </button>
        <button type="button" className="soft-button" disabled={busy} onClick={() => run('signup')}>
          <Icon name="plus" size={16} />
          ساخت حساب
        </button>
        <button type="button" className="soft-button" disabled={busy || !session} onClick={() => run('push')}>
          <Icon name="upload" size={16} />
          ارسال به ابر
        </button>
        <button type="button" className="soft-button" disabled={busy || !session} onClick={() => run('pull')}>
          <Icon name="download" size={16} />
          دریافت از ابر
        </button>
      </div>
      {message && <p className="setting-note" role="status">{message}</p>}
      <p className="setting-note">برای کار کردن این بخش باید جدول `expense_lab_state` و سیاستهای RLS را در پروژه Supabase بسازید (روش در README).</p>
    </div>
  )
}
