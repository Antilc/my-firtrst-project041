export const CATEGORY_COLORS: Record<string, string> = {
  خوراک: '#14b8a6',
  'حمل و نقل': '#3b82f6',
  خانه: '#8b5cf6',
  سلامت: '#f43f5e',
  تفریح: '#f59e0b',
  سایر: '#64748b',
}

export type CategoryColors = Record<string, string>

export const PALETTE = [
  '#14b8a6', '#3b82f6', '#8b5cf6', '#f43f5e', '#f59e0b', '#64748b',
  '#06b6d4', '#6366f1', '#a855f7', '#84cc16', '#f97316', '#0ea5e9',
]

function hashColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

/** رنگ ذخیره‌شدهی کاربر، سپس رنگ پیش‌فرض، سپس رنگ پایدار بر اساس نام. */
export function categoryColor(name: string, overrides: CategoryColors = {}): string {
  return overrides[name] || CATEGORY_COLORS[name] || hashColor(name)
}
