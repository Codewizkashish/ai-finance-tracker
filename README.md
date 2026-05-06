# AI Expense Tracker

Full-stack expense management app built with Next.js App Router, TypeScript, MongoDB Atlas, and Google Gemini. Add expenses from the dashboard, let AI classify each transaction, import CSV statements, set monthly budgets, detect recurring spend, and review practical budgeting insights.

## Setup

```bash
npm install
```

Create `.env.local`:

```bash
MONGODB_URI="mongodb+srv://..."
GEMINI_API_KEY="..."
```

Run locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Expense creation with amount, merchant, note, and date.
- Gemini-powered transaction categorization with a deterministic local fallback.
- MongoDB Atlas persistence through serverless API routes.
- Dashboard totals, average spend, monthly comparison, category split, filtering, and deletion.
- Monthly budget tracking with category-level health status.
- CSV import/export workflow for bank-style transaction data.
- Six-month trend visualization and recurring merchant detection.
- AI spending insights with safe fallback recommendations.
- Request validation, text sanitization, rate limiting, security headers, and server-side error logging.
- Demo mode with sample data when MongoDB is not reachable, so the UI can still be reviewed.

## Resume Bullets

- Built a full-stack AI finance dashboard using Next.js, TypeScript, MongoDB Atlas, and Google Gemini to classify transactions and generate personalized spending insights.
- Designed serverless API routes for expense CRUD, CSV bulk import, budget management, analytics aggregation, validation, rate limiting, and resilient AI fallback behavior.
- Implemented recruiter-demo-ready product features including budget health tracking, recurring payment detection, six-month spending trends, search/filtering, CSV export, and responsive dashboard UI.

## Testing

```bash
npm run typecheck
npm run build
```

`npm test` runs both commands. If `npm` has local Windows permission issues, run the local binaries directly:

```bash
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\next.cmd build
```

MongoDB Atlas must be reachable from the machine or deployment platform. If API routes return 500 and logs show `querySrv ECONNREFUSED`, check the Atlas URI, DNS/network access, and Atlas network allowlist.

## CSV Format

```csv
amount,description,merchant,spentAt,note
1250,Dinner with friends,Social Cafe,2026-05-05,Weekend
2200,Monthly internet bill,Airtel,2026-05-01,Recurring
```
