# Expense Lab (step 1)

Small RTL personal expense app scaffolded with React + TypeScript + Vite.

## Current status (step 4)
- Add expense: title, positive integer amount (tomans), category
- Show expense list, total amount, and delete button for each expense
- Expenses are saved in browser localStorage and restored after refresh
- Input validation and mobile-friendly responsive layout
- No server, no database, no authentication

## Local run
```bash
npm install
npm run dev
```
Then open the URL shown (usually `http://localhost:5173`).

## Production build
```bash
npm run build
```
Output directory: `dist`

## Tests
```bash
npm test
```

## Acceptance criteria (step 1)
1. Submitting a valid title, positive integer amount, and category shows the item in the list immediately.
2. Empty/invalid/zero/negative amounts are rejected with a short error message.
3. Added expenses are visible during the same page session.

## Step 2 acceptance criteria
1. The total shows the sum of all current expenses and updates after add/delete.
2. Each expense has a delete button; clicking it removes that item from the list.

## Step 3 acceptance criteria
1. Added expenses persist in localStorage and appear again after page refresh.
2. Deleting an expense updates both the list and the persisted data.

## Step 4 acceptance criteria
1. Invalid amounts (empty, zero, negative, non-integer, non-numeric) are rejected with a visible message.
2. On narrow screens, the form and expense rows remain readable and usable.
3. Final checks pass: `npm test` and `npm run build`.

## Publishing to Vercel (static)
1. Create a GitHub repository and push this project to it.
2. In Vercel, choose **Add New -> Project** and import that GitHub repository.
3. Vercel should detect Vite. If not, set:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy, then open the published URL on both desktop and mobile.
5. Test manually: add an expense, delete an expense, and refresh the page.

Note: delete and persistence (`localStorage`) are planned for later steps; do not consider the published version final until those steps are implemented and verified.
