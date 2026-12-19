# Expense Lab — هزینه‌یار

A Persian RTL personal expense dashboard built with React + TypeScript + Vite. No backend is required for local use: expenses, budgets, categories, recurring rules and theme live in `localStorage`.

## Features

- Fast expense entry with Jalali (Persian) date input and validation
- Edit, delete with undo toast, search, category/month filters and sorting
- Dashboard: today/month totals, daily average, budget progress, donut chart, six-month bars
- Budgets: monthly total and per-category limits with near/over warnings
- Custom categories with user-selected colors (defaults are always kept)
- Recurring expenses: monthly Jalali rules, materialized automatically on load
- Instant budget alert when a newly added expense crosses 80% or 100% of the budget
- Jalali calendar heatmap + end-of-month forecast and previous-month comparison
- JSON backup/restore (full state) and CSV export for spreadsheets
- Optional Supabase cloud sync (email/password, no extra dependency)
- Dark mode, PWA manifest/service worker, mouse-reactive wallpaper, favicon

## Local run

```bash
npm install
npm run dev
```

Open the printed URL (usually `http://localhost:5173`).

## Production build

```bash
npm run build
```

Output directory: `dist`.

## Tests

```bash
npm test
```

Covers domain logic, storage normalization, backup/CSV, recurring rules, Jalali calendar/forecast and sync helpers.

## Architecture

- `src/features/expenses/expenseLogic.ts` — pure domain logic (dates, validation, totals, budgets)
- `src/features/expenses/expenseStorage.ts` — `localStorage` persistence and normalization
- `src/features/expenses/{backup,recurring,calendar,sync}.ts` — pure helpers for each feature
- `src/views/` and `src/components/` — UI only
- `src/index.css` — styling and RTL/dark-mode tokens

## Supabase sync setup (optional)

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It creates one `expense_lab_state` table with RLS so each authenticated user can only read/write their own row.
3. In the app, open **Settings → Cloud sync** and enter:
   - Project URL (`https://xxxx.supabase.co`)
   - Public `anon` key (safe for client-side use; RLS is the real guard)
   - Email and password, then press **Sign in** or **Create account**
4. Use **Push to cloud** / **Pull from cloud**. The password is never persisted in the browser; only URL, anon key and email are stored locally.

Never put a service-role key or database password in this project.

## Publishing to Vercel

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project** and import the repo.
3. Framework preset: Vite; build command `npm run build`; output directory `dist`.
4. Deploy and verify add/edit/delete, backup export/import and the mobile layout.
