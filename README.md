# Tabsy

**Live app:** [Open Tabsy](https://tabsy-coral.vercel.app)

Tabsy is a full-stack collaborative expense tracking and settlement app. It helps people record shared expenses, organize them into groups, understand balances, and keep track of repayments.

## Features

- Email/password authentication, optional Google sign-in, email verification, password changes, and SMTP-based password recovery.
- Shared groups with member management, group expenses, configurable splits, and activity history.
- Personal transactions, categories, category budgets, and merchant rules.
- Friend connections, requests, contact matching, and invitations.
- Per-group and overall balances, settlement tracking, and debt-simplification plans.
- Recurring expense rules, payment methods, notifications, and onboarding/profile preferences.
- Dashboard and analytics views, saved reports, CSV exports, and expense-history views.
- Admin endpoints for managing users, groups, expenses, settlements, reports, support, and audit data.

## Technology

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios
- **Backend:** Node.js, Express 5, Mongoose, MongoDB
- **Authentication:** JWT access tokens, httpOnly refresh-token cookies, optional Google OAuth
- **Email:** Nodemailer over SMTP for password-reset links
- **Deployment:** Vercel (frontend) and Render (backend)

## Requirements

- Node.js `20.19+` or `22.12+`
- npm
- A MongoDB database
- SMTP credentials to send password-reset emails
- Google OAuth credentials only if Google sign-in or Google Contacts integration is enabled

## Installation and execution

Install and start the backend from the repository root:

```bash
cd backend
npm install
# Create backend/.env and set the backend variables described below.
npm run dev
```

The backend listens on port `5000` by default. Check that it is running at `http://localhost:5000/api/health`.

In another terminal, install and start the frontend:

```bash
cd frontend
npm install
# Create frontend/.env.local with VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`.

### Useful commands

Run these commands from their respective package directories:

| Directory | Command | Purpose |
|---|---|---|
| `backend/` | `npm run dev` | Start the API with Nodemon |
| `backend/` | `npm start` | Start the API |
| `backend/` | `npm test` | Run backend tests |
| `frontend/` | `npm run dev` | Start the Vite development server |
| `frontend/` | `npm run build` | Create the production build in `dist/` |
| `frontend/` | `npm run preview` | Preview the production build locally |
| `frontend/` | `npm run lint` | Run Oxlint |
| `frontend/` | `npm test` | Run frontend tests |

## Environment variables

Create local environment files yourself; do not commit them. The repository ignores `.env` files. Production variables must be configured in the hosting provider—Render and Vercel do not automatically read your local files.

### Backend

Set these in `backend/.env` for local development and in the Render service environment for deployment:

| Variable | Requirement | Description |
|---|---|---|
| `MONGO_URI` | Required | MongoDB connection string |
| `JWT_SECRET` | Required in production | Secret used to sign access tokens; use a unique, strong value |
| `JWT_REFRESH_SECRET` | Required in production | Separate strong secret for refresh tokens |
| `SESSION_SECRET` | Required in production | Express session signing secret |
| `NODE_ENV` | Recommended | Use `development` locally and `production` on Render |
| `PORT` | Optional locally; supplied by Render | HTTP port; defaults to `5000` locally |
| `CLIENT_URL` | Required in production | Allowed frontend origin for credentialed CORS |
| `FRONTEND_URL` | Required in production | Frontend origin for reset links and OAuth redirects |
| `JWT_ACCESS_EXPIRES_IN` | Optional | Access-token lifetime; defaults to `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Optional | Refresh-token lifetime; defaults to `7d` |
| `SMTP_HOST` | Required for password-reset email | SMTP server hostname |
| `SMTP_USER` | Required for password-reset email | SMTP login/user |
| `SMTP_PASS` | Required for password-reset email | SMTP password or provider app password; keep it secret |
| `SMTP_PORT` | Optional for password-reset email | SMTP port; defaults to `587` |
| `SMTP_SECURE` | Optional for password-reset email | Set to `true` for implicit TLS; port `465` also enables it |
| `SMTP_FROM` | Optional | Sender address/name; defaults to `SMTP_USER` |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google OAuth when paired with the client secret |
| `GOOGLE_CLIENT_SECRET` | Optional | Secret for backend Google OAuth; never expose it in frontend variables |
| `API_BASE_URL` | Required for Google sign-in callback | Public backend origin, without `/api/v1` (for example, `https://api.example.com`) |
| `GOOGLE_CALLBACK_URL` | Optional | Google Contacts callback URL; set the deployed callback when enabling that integration |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Optional | Used only by the admin seed utility |

`CLIENT_URL` and `FRONTEND_URL` are usually the same site origin, such as `https://tabsy.example.com`, with no trailing slash. If SMTP is not configured, password recovery returns an explicit configuration error rather than reporting a successful send.

For local development, a minimal backend configuration looks like this (replace placeholders locally):

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<a-long-random-secret>
JWT_REFRESH_SECRET=<a-different-long-random-secret>
SESSION_SECRET=<another-long-random-secret>
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
```

Add the `SMTP_*` variables to test actual password-reset delivery. Add the Google variables only when configuring the corresponding Google integrations.

### Frontend

Set these in `frontend/.env.local` locally and in the Vercel project environment for deployment:

| Variable | Requirement | Description |
|---|---|---|
| `VITE_API_URL` | Required for deployment | Backend API base URL, including `/api/v1`; defaults locally to `http://localhost:5000/api/v1` |

Vite embeds `VITE_*` variables into browser code. Never put passwords, API secrets, or other private credentials in frontend variables.

### Deployment notes

- **Render:** Set the service root directory to `backend`. Add the backend variables above in the Render dashboard; secret values belong there, not in Git.
- **Vercel:** Set the project root directory to `frontend` and set `VITE_API_URL` to the Render API URL ending in `/api/v1`. Redeploy after changing frontend environment variables.
- Ensure Render's `CLIENT_URL` and `FRONTEND_URL` exactly match the deployed Vercel origin. If using Google OAuth, configure the matching origins and callback URLs with Google as well.

## Project structure

```text
Tabsy/
├── backend/
│   ├── render.yaml             # Render service configuration
│   ├── tests/                  # Backend tests
│   └── src/
│       ├── app.js              # Express app, middleware, health route
│       ├── config/             # Database and OAuth configuration
│       ├── controllers/        # HTTP request handlers
│       ├── middleware/         # Authentication, validation, errors, rate limits
│       ├── models/             # Mongoose models
│       ├── routes/             # Versioned API route definitions
│       ├── services/           # Business logic and integrations
│       ├── utils/              # Shared helpers
│       └── validators/         # Request schemas
├── frontend/
│   ├── public/                 # Static assets
│   ├── vercel.json             # Vercel build and SPA rewrite configuration
│   └── src/
│       ├── App.jsx             # Frontend route definitions
│       ├── components/         # Shared UI and authentication components
│       ├── context/            # React context, including authentication
│       ├── pages/              # Feature pages
│       ├── services/           # API client and domain services
│       └── utils/              # Frontend helpers
└── README.md
```

## API endpoints

The API base path is `/api/v1`. For example, the local login URL is `http://localhost:5000/api/v1/auth/login`. Routes below that are marked **authenticated** require an access token in `Authorization: Bearer <token>`. Admin routes additionally require an admin account. Login/refresh use an httpOnly refresh-token cookie.

### Health

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/health` | Public |
| `GET` | `/` | Public API welcome response |

### Authentication — `/auth`

| Method | Path | Access |
|---|---|---|
| `POST` | `/auth/register`, `/auth/login` | Public |
| `POST` | `/auth/forgot-password`, `/auth/reset-password` | Public |
| `POST` | `/auth/verify-email`, `/auth/refresh`, `/auth/logout` | Public/cookie-based |
| `POST` | `/auth/google` | Public; Google credentials required |
| `GET` | `/auth/google`, `/auth/google/callback` | OAuth redirect; Google credentials required |
| `GET`, `PATCH`, `DELETE` | `/auth/me` | Authenticated |
| `POST` | `/auth/change-password`, `/auth/resend-verification` | Authenticated |

### Users — `/users` (authenticated)

`GET /users/peers`, `GET /users/search`, `PATCH /users/me`, `PATCH /users/me/preferences`, `POST /users/me/onboarding`

### Categories — `/categories` (authenticated)

`GET /categories`, `GET /categories/settings`, `POST /categories`, `PUT /categories/:id`, `PUT /categories/budgets/:categoryId`, `DELETE /categories/budgets/:categoryId`, `PUT /categories/split-rules/:categoryId`, `POST /categories/merchant-rules`, `DELETE /categories/merchant-rules/:ruleId`

### Transactions — `/transactions` (authenticated)

`GET /transactions`, `POST /transactions`, `GET /transactions/:id`, `PUT /transactions/:id`, `DELETE /transactions/:id`

### Groups — `/groups` (authenticated)

`GET /groups`, `POST /groups`, `POST /groups/join`, `GET /groups/:id`, `PATCH /groups/:id`, `DELETE /groups/:id`, `GET /groups/:id/members`, `POST /groups/:id/members`, `PATCH /groups/:id/members/:userId/role`, `DELETE /groups/:id/members/:userId`, `POST /groups/:id/leave`

Group expenses and balances: `GET|POST /groups/:id/expenses`, `GET /groups/:id/balances`, `GET /groups/:id/balances/plan`, `GET /groups/:id/balances/peers`, `POST /groups/:id/settle`.

Group settlements and activity: `GET|POST /groups/:id/settlements`, `GET /groups/:id/activity`.

### Expenses — `/expenses` (authenticated)

`GET /expenses`, `GET /expenses/:expenseId`, `GET /expenses/:expenseId/history`, `PATCH /expenses/:expenseId`, `DELETE /expenses/:expenseId`, `PATCH /expenses/:expenseId/participants`

### Balances and settlements (authenticated)

- Balances: `GET /balances/overview`
- Settlements: `GET /settlements/:id`, `PATCH /settlements/:id/:settlementId`

### Friends — `/friends` (authenticated)

`GET /friends`, `GET /friends/affinity`, `GET /friends/requests`, `POST /friends/request`, `PATCH /friends/requests/:id/accept`, `PATCH /friends/requests/:id/reject`, `GET /friends/:id`, `DELETE /friends/:id`, `GET|PUT /friends/:id/rules`, `GET /friends/:id/balance`, `GET|POST /friends/:id/disputes`, `PATCH /friends/:id/disputes/:disputeId/resolve`

### Contacts — `/contacts` (authenticated)

`GET /contacts`, `GET /contacts/stats`, `POST /contacts/match`, `POST /contacts/invite`, `POST /contacts/manual`, `POST /contacts/bulk`, `GET /contacts/google/auth`, `GET /contacts/google/callback`, `GET /contacts/google/list`, `GET /contacts/google/status`, `POST /contacts/google/disconnect`

### Dashboard, activity, and notifications (authenticated)

- Dashboard: `GET /dashboard/overview`, `/dashboard/tabs`, `/dashboard/graph-plan`, `/dashboard/live-feed`
- Activity: `GET /activity`
- Notifications: `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`

### Analytics, reports, and recurring expenses (authenticated)

- Analytics: `GET /analytics/overview`
- Reports: `GET /reports`, `POST /reports`
- Recurring rules: `GET /recurring`, `POST /recurring`, `PATCH /recurring/:id`, `DELETE /recurring/:id`, `POST /recurring/:id/run`
- Payment methods: `GET /payment-methods`, `POST /payment-methods`, `PATCH /payment-methods/:id`, `DELETE /payment-methods/:id`

### Admin — `/admin` (authenticated admin only)

Overview and monitoring: `GET /admin/overview`, `/admin/velocity`, `/admin/expenses`, `/admin/settlements`, `/admin/reports`, `/admin/support`, `/admin/categories`, `/admin/analytics`, `/admin/settings`, `/admin/audit-logs`

Users and groups: `GET /admin/users`, `/admin/users/:id`, `/admin/users/:id/log`, `/admin/groups`, `/admin/groups/:id`; `POST /admin/users/:id/action`, `/admin/groups/:id/action`

Operations: `POST /admin/expenses/:id/action`, `/admin/settlements/retry-all`, `/admin/settlements/:id/action`, `/admin/reports/batch-resolve`, `/admin/reports/:id/action`, `/admin/support/:id/action`, `/admin/settings`, `/admin/categories`, `/admin/categories/:id/action`, `/admin/dag-sweep`, `/admin/flush-cache`

## Data-backed reports and expense history

- Group analysis and report previews use the authenticated `GET /api/v1/analytics/overview` endpoint.
- Expense statements export the signed-in user's group expenses as CSV.
- `GET /api/v1/expenses/:expenseId/history` returns creation, edit, split-change, and deletion activity for group members. New expense changes include before/after snapshots; older activity remains available without reconstructed snapshots.
- Password recovery sends a single-use SMTP reset link. Reset tokens are hashed at rest and expire after 30 minutes.

## Notes

- API paths and imports are case-sensitive; this matters for Linux deployments.
- Frontend styles and design tokens are defined in `frontend/src/index.css`.
- Keep all production secrets in the hosting provider's environment settings, not in source control or frontend variables.
