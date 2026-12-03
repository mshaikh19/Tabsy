# Tabsy

Tabsy is a collaborative expense-splitting and settlement platform. It helps groups track shared expenses, split bills, settle balances, and analyze spending — all in a polished, modern UI.

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4, React Router 7
- **Backend**: Node.js (Express) — see `backend/`
- **Icons**: Material Symbols Outlined
- **Fonts**: Plus Jakarta Sans,  Inter

## Project Structure

```
Tabsy/
├── backend/                 # Express API server
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.jsx          # Route definitions
│       ├── main.jsx         # App entry point
│       ├── index.css        # Tailwind theme + global styles
│       ├── assets/
│       ├── components/
│       │   ├── auth/        # Authentication components
│       │   └── layout/      # App layout, navbar, breadcrumbs
│       ├── context/         # React context (AuthContext)
│       ├── constants/       # Shared constants
│       ├── services/        # API service layer
│       └── pages/
│           ├── analytics/   # Analytics, reports, trends, statements
│           ├── balances/    # Balances, settlements, payments
│           ├── dashboard/   # Dashboard, activity, notifications
│           ├── expenses/    # Expenses, categories, history
│           ├── friends/     # Friends, requests, balances
│           ├── groups/      # Groups, members, expenses, settings
│           ├── landing/     # Landing page
│           └── onboarding/  # Onboarding & profile setup
└── README.md
```

## Frontend Organization

Pages are grouped by feature domain under `frontend/src/pages/`:

| Folder | Contents |
|---|---|
| `analytics/` | Analytics, CategoryAnalysis, GroupWiseAnalysis, IndividualSpending, ExpenseTrends, ReportBuilder, DownloadStatements, MonthlyReport, YearlyReport, CategoryDrift, GroupAnalysis |
| `balances/` | Balances, OverallBalances, WhoOwesWhom, SettleUp, PaymentConfirmation, PendingSettlements, SettlementHistory, SettlementDetails, SimplifyDebts, PaymentMethods |
| `dashboard/` | Dashboard, Activity, QuickActions, Notifications |
| `expenses/` | Expenses, ExpenseDetails, SplitExpense, EditExpense, DeleteExpense, RecurringExpenses, ExpenseHistory, Categories, CategoryDrift |
| `friends/` | Friends, AddFriend, FriendRequests, FriendManage, FriendProfile, FriendTransactions, FriendBalances, FriendActivity |
| `groups/` | Groups, CreateGroup, GroupDetails, GroupExpenses, AddExpense, GroupMembers, GroupBalances, GroupActivity, GroupSettings, LeaveGroup, EditGroup, AddMembers, ManageParticipants, GroupAnalysis |
| `landing/` | Landing |
| `onboarding/` | Onboarding, OnboardingPersonalize, ProfileSetup, ProfileSetupPreferences |

## Key Routes

| Path | Page |
|---|---|
| `/` | Landing |
| `/login`, `/signup` | Auth |
| `/dashboard` | Dashboard |
| `/groups` | Groups |
| `/expenses` | Expenses |
| `/friends` | Friends |
| `/balances` | OverallBalances |
| `/analytics` | Analytics |
| `/category-analysis` | CategoryAnalysis |
| `/group-wise-analysis` | GroupWiseAnalysis |
| `/individual-spending` | IndividualSpending |
| `/expense-trends` | ExpenseTrends |
| `/report-builder` | ReportBuilder |
| `/download-statements` | DownloadStatements |

## Setup

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm start
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run lint` | Run oxlint |
| `npm run preview` | Preview production build |

## Data-backed reports and expense history

- Group analysis and report previews use the authenticated `GET /api/v1/analytics/overview` endpoint.
- Expense statements export the signed-in user's group expenses as CSV.
- `GET /api/v1/expenses/:expenseId/history` returns creation, edit, split-change, and deletion activity for group members. New expense changes include before/after snapshots; older activity remains available without reconstructed snapshots.
- `POST /api/v1/auth/change-password` changes an authenticated user's password after verifying the current password and revokes other refresh-token sessions.
- Password recovery sends a single-use reset link by SMTP. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS` in the backend environment; `SMTP_FROM` is optional and defaults to `SMTP_USER`. `FRONTEND_URL` (or `CLIENT_URL`) determines the link destination. SMTP credentials must be configured in the deployment host before email recovery can send messages.

## Notes

- All paths are case-sensitive; ensure import casing matches file names (important for Linux/Vercel builds).
- Tailwind theme tokens are defined in `frontend/src/index.css`.
- New pages should be placed under the appropriate domain folder in `frontend/src/pages/` and registered in `App.jsx`.
```

