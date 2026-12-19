import { parseBackup, type BackupData } from './backup.ts'

export type SyncConfig = {
  url: string
  anonKey: string
  email: string
}

export type SyncCredentials = SyncConfig & { password: string }

export type RemoteState = {
  data: BackupData
  updatedAt: string
}

export type SyncSession = {
  token: string
  userId: string
}

export function normalizeSyncConfig(value: unknown): SyncConfig {
  const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const url = typeof raw.url === 'string' ? raw.url.trim().replace(/\/+$/, '') : ''
  const validUrl = /^https:\/\/[^\s]+\.supabase\.co$/i.test(url)
  return {
    url: validUrl ? url : '',
    anonKey: typeof raw.anonKey === 'string' ? raw.anonKey.trim().slice(0, 1000) : '',
    email: typeof raw.email === 'string' ? raw.email.trim().slice(0, 200) : '',
  }
}

export function buildSyncUrl(config: SyncConfig, path: string): string {
  return `${config.url.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`
}

export function parseRemoteState(value: unknown): RemoteState | null {
  if (!Array.isArray(value) || !value.length) return null
  const row = value[0]
  if (!row || typeof row !== 'object') return null
  const raw = row as { data?: unknown; updated_at?: unknown }
  if (!raw.data || typeof raw.data !== 'object') return null
  return {
    data: parseBackup(JSON.stringify(raw.data)),
    updatedAt: typeof raw.updated_at === 'string' ? raw.updated_at : '',
  }
}

function headers(config: SyncConfig, token?: string): Record<string, string> {
  return {
    apikey: config.anonKey,
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function request(config: SyncConfig, path: string, init: RequestInit, token?: string): Promise<Response> {
  const extra = (init.headers ?? {}) as Record<string, string>
  const response = await fetch(buildSyncUrl(config, path), {
    ...init,
    headers: { ...headers(config, token), ...extra },
  })
  if (!response.ok) {
    let detail = ''
    try {
      const body = (await response.json()) as { msg?: string; message?: string; error_description?: string }
      detail = body.msg ?? body.message ?? body.error_description ?? ''
    } catch {
      detail = response.statusText
    }
    throw new Error(detail ? `خطای سرور: ${detail}` : `خطای سرور (${response.status})`)
  }
  return response
}

function validateConfig(config: SyncConfig): void {
  if (!config.url || !config.anonKey || !config.email) {
    throw new Error('آدرس پروژه، کلید anon و ایمیل را وارد کنید.')
  }
}

export async function signIn(credentials: SyncCredentials): Promise<SyncSession> {
  validateConfig(credentials)
  if (!credentials.password) throw new Error('رمز عبور را وارد کنید.')
  const response = await request(credentials, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: credentials.email, password: credentials.password }),
  })
  const body = (await response.json()) as { access_token?: string; user?: { id?: string } }
  if (!body.access_token || !body.user?.id) throw new Error('پاسخ ورود معتبر نبود.')
  return { token: body.access_token, userId: body.user.id }
}

export async function signUp(credentials: SyncCredentials): Promise<SyncSession> {
  validateConfig(credentials)
  if (!credentials.password) throw new Error('رمز عبور را وارد کنید.')
  await request(credentials, '/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email: credentials.email, password: credentials.password }),
  })
  return signIn(credentials)
}

export async function pushState(session: SyncSession, config: SyncConfig, data: BackupData): Promise<void> {
  validateConfig(config)
  await request(config, '/rest/v1/expense_lab_state?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' } as HeadersInit,
    body: JSON.stringify({
      user_id: session.userId,
      data,
      updated_at: new Date().toISOString(),
    }),
  }, session.token)
}

export async function pullState(session: SyncSession, config: SyncConfig): Promise<RemoteState | null> {
  validateConfig(config)
  const query = `/rest/v1/expense_lab_state?user_id=eq.${encodeURIComponent(session.userId)}&select=data,updated_at`
  const response = await request(config, query, { method: 'GET' }, session.token)
  return parseRemoteState(await response.json())
}
