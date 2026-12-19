import { buildSyncUrl, normalizeSyncConfig, parseRemoteState } from './sync.ts'

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

export function runSyncTests(): void {
  const config = normalizeSyncConfig({
    url: ' https://example.supabase.co/// ',
    anonKey: ' public-key ',
    email: ' user@example.com ',
    password: 'secret-should-not-be-kept',
  })
  assert(config.url === 'https://example.supabase.co', 'url should be trimmed')
  assert(config.anonKey === 'public-key' && config.email === 'user@example.com', 'public fields should be kept')
  assert(!('password' in config), 'password should never be persisted')
  assert(buildSyncUrl(config, '/rest/v1/test') === 'https://example.supabase.co/rest/v1/test', 'url should be built correctly')

  assert(normalizeSyncConfig({ url: 'http://evil.com' }).url === '', 'non supabase http url should be rejected')
  assert(normalizeSyncConfig({ url: 'https://example.com' }).url === '', 'non supabase host should be rejected')
  assert(normalizeSyncConfig(null).url === '', 'empty config should be safe')

  const backup = {
    version: 1,
    exportedAt: '2026-12-18T00:00:00.000Z',
    expenses: [{ id: '1', title: 'ناهار', amount: 100, category: 'خوراک', date: '2026-12-10' }],
    budgets: { total: 1000, categories: { خوراک: 500 } },
    categories: ['خوراک'],
    colors: {},
    recurring: [],
  }
  const remote = parseRemoteState([{ data: backup, updated_at: '2026-12-18T10:00:00Z' }])
  assert(remote?.data.expenses.length === 1 && remote.updatedAt === '2026-12-18T10:00:00Z', 'remote state should parse')
  assert(parseRemoteState([]) === null, 'empty remote state should be null')
  assert(parseRemoteState([{ data: null }]) === null, 'malformed remote state should be null')
}
