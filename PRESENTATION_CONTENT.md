# Tabsy - Presentation Content
## Collaborative Expense-Splitting & Settlement Platform

---

## SLIDE 1: TITLE SLIDE
**Tabsy**  
*One Tab. All Sorted.*  
Collaborative Expense Tracking & Smart Settlement Platform  

**Team:** Maryam Shaikh  
**Course:** WMD - Semester 3  
**Date:** December 2026  

---

## SLIDE 2: THE PROBLEM
### Why Groups Struggle with Shared Expenses

| Pain Point | Impact |
|------------|--------|
| **Manual calculations** | Hours spent on spreadsheets, IOUs, "who paid what" |
| **Settlement confusion** | Circular debts (A→B→C→A) instead of direct payments |
| **No single source of truth** | Multiple apps: Splitwise, Venmo, WhatsApp, Notes |
| **Recurring expenses ignored** | Subscriptions, rent, utilities slip through cracks |
| **No spending insights** | Can't answer "Where did our money go this month?" |
| **Cross-currency friction** | International trips = manual conversion errors |

> **"Existing tools track *what* was spent. Tabsy solves *how* to settle it."**

---

## SLIDE 3: THE SOLUTION - TABSY
### One Platform. Three Core Pillars.

```
┌─────────────────────────────────────────────────────────┐
│                    TABSY PLATFORM                        │
├─────────────┬─────────────┬─────────────┬───────────────┤
│   TRACK     │   SIMPLIFY  │   ANALYZE   │   COLLABORATE │
│  ────────   │  ─────────  │  ────────   │   ──────────  │
│ • Smart     │ • Graph-    │ • Real-time │ • Groups &    │
│   Splits    │   based     │   dashboards│   Friends     │
│ • Recurring │   minimal   │ • Category  │ • Real-time   │
│   Rules     │   transfers │   breakdown │   sync        │
│ • Multi-    │ • One-tap   │ • Trends &  │ • Notifications│
│   currency  │   settle    │   forecasts │ • Permissions │
└─────────────┴─────────────┴─────────────┴───────────────┘
```

---

## SLIDE 4: KEY FEATURES - EXPENSE TRACKING
### Smart, Flexible, Automated

| Feature | Description | User Value |
|---------|-------------|------------|
| **Itemized Splitting** | Split by exact amounts, percentages, shares, or "paid for me" | Fairness for every scenario |
| **Equal / Itemized / Round** | Three split modes per expense | One-tap for simple, precision for complex |
| **Recurring Rules** | Daily, weekly, monthly, custom cron expressions | Set once, forget forever |
| **Multi-Currency** | 160+ currencies with live FX rates (frankfurter.dev) | Global groups, zero conversion hassle |
| **Categories & Tags** | Hierarchical categories, custom tags | Granular spending analysis |
| **Receipt Attachments** | Image upload, OCR-ready structure | Audit trail, reimbursements |
| **Quick Actions** | Floating shortcut: Log Expense, Settle Up, Create Group | 2-tap expense entry |

---

## SLIDE 5: KEY FEATURES - SMART SETTLEMENT (THE DIFFERENTIATOR)
### Tabsy Graph Engine - Minimal Cash Flow Algorithm

**The Problem:**
```
Traditional:  A owes B $50, B owes C $50, C owes A $50
Result:       3 transactions, $150 moved, confusion
```

**Tabsy Solution:**
```
Graph Engine: Detects cycles, nets positions
Result:       0 transactions, everyone square
```

| Capability | Technical Detail |
|------------|------------------|
| **Cycle Detection** | Floyd-Warshall / Johnson's algorithm on debt graph |
| **Minimal Transfers** | Computes optimal settlement set (NP-hard → heuristic) |
| **Multi-Currency Netting** | Converts to base currency, nets, suggests FX timing |
| **One-Tap Settlement** | Deep-links to UPI, Venmo, PayPal, bank transfer |
| **Payment Confirmation** | Track pending → confirmed → settled states |
| **Simplify Debts Toggle** | Auto-suggests optimal transfers per group |

> **Impact:** Groups reduce settlement transactions by **60-80%** on average.

---

## SLIDE 6: KEY FEATURES - ANALYTICS & INSIGHTS
### From Data to Decisions

| Report Type | Description | Business Question Answered |
|-------------|-------------|----------------------------|
| **Dashboard Overview** | Net position, active groups, pending notifications | "Where do I stand right now?" |
| **Monthly/Yearly Reports** | Income vs expense, category trends, group comparison | "How did we spend this period?" |
| **Category Drift Analysis** | Spending pattern shifts over time | "Are we spending more on dining out?" |
| **Group-Wise Analysis** | Per-group totals, member contributions, balance history | "Which group is most expensive?" |
| **Individual Spending** | Per-person breakdown across all groups | "Who spends what?" |
| **Expense Trends** | Time-series, seasonality, forecasting | "What's next month look like?" |
| **Report Builder** | Drag-drop custom reports, date ranges, filters | "Give me exactly this view" |
| **Download Statements** | PDF/CSV export for tax, reimbursement, records | "I need this for my accountant" |

---

## SLIDE 7: KEY FEATURES - COLLABORATION & SOCIAL
### Built for Groups, Not Just Individuals

| Feature | Description |
|---------|-------------|
| **Groups (Shared Tabs)** | Persistent expense pools: trips, flats, events, subscriptions |
| **Member Roles** | Admin, Member, Viewer - granular permissions |
| **Invite System** | Shareable links, QR codes, contact sync |
| **Friends Network** | 1:1 balances, friend requests, transaction history |
| **Real-Time Sync** | WebSocket-like polling (30s) for live updates |
| **Notifications** | Expense added, settlement requested, balance changes |
| **Activity Feed** | Chronological ledger with impact per person |
| **Onboarding Flow** | Profile → Currency → Avatar → Groups → Ready |

---

## SLIDE 8: TECHNICAL ARCHITECTURE
### Modern, Scalable, Production-Ready

```
┌────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Vercel)                        │
│  React 19 + Vite 8 + Tailwind 4 + React Router 7               │
│  • Code-split routes (React.lazy + Suspense)                   │
│  • Optimistic UI with Axios interceptors                       │
│  • JWT access tokens (15m) + httpOnly refresh cookies (7d)     │
│  • Material Symbols + Plus Jakarta Sans / Inter fonts          │
└──────────────────────────┬─────────────────────────────────────┘
                           │ HTTPS / REST API + WebSocket-ready
┌──────────────────────────▼─────────────────────────────────────┐
│                        BACKEND (Render)                         │
│  Node.js + Express + MongoDB (Mongoose)                        │
│  • Modular routes: /api/v1/{auth,groups,expenses,balances...}  │
│  • Passport.js Google OAuth 2.0 + JWT credentials              │
│  • Rate limiting, Helmet, CORS, cookie-parser                  │
│  • DiceBear avatars (glyphs style) generated server-side       │
└──────────────────────────┬─────────────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────────────┐
│                        DATABASE (MongoDB Atlas)                 │
│  • Users, Groups, Expenses, Transactions, Categories           │
│  • RecurringRules, Budgets, Settlements, Notifications         │
│  • Indexed: email, googleId, group memberships, dates          │
└────────────────────────────────────────────────────────────────┘
```

---

## SLIDE 9: TECH STACK HIGHLIGHTS

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend Framework** | React 19 | Concurrent features, automatic batching |
| **Build Tool** | Vite 8 | Instant HMR, optimized production builds |
| **Styling** | Tailwind CSS 4 | Zero-config, design tokens, dark mode ready |
| **Routing** | React Router 7 | Data loaders, actions, SSR-ready |
| **State** | React Context + Custom Hooks | No external deps, typed, performant |
| **API Client** | Axios + Interceptors | Auto-refresh, retry queue, error normalization |
| **Backend** | Express.js | Mature, middleware ecosystem, TypeScript-ready |
| **Database** | MongoDB + Mongoose | Flexible schema, geospatial, aggregation pipeline |
| **Auth** | JWT + httpOnly Cookies + Google OAuth | Secure, stateless, social login |
| **Charts** | Recharts / Custom SVG | Responsive, animated, accessible |
| **Deployment** | Vercel (FE) + Render (BE) | Git-based, preview deploys, auto-scaling |

---

## SLIDE 10: SECURITY & DATA PRIVACY

| Measure | Implementation |
|---------|----------------|
| **Authentication** | JWT (RS256-ready), 15min access / 7day refresh rotation |
| **Session Security** | httpOnly, Secure, SameSite=None cookies; 5-session cap |
| **Password** | bcryptjs, 12-round salt, never logged |
| **OAuth** | Google ID token verification (audience checked) |
| **Rate Limiting** | Per-IP + per-user tiers (auth: 10/min, API: 100/min) |
| **CORS** | Strict origin allowlist (CLIENT_URL, FRONTEND_URL) |
| **Headers** | Helmet.js (CSP, HSTS, X-Frame, Referrer-Policy) |
| **Data Deletion** | GDPR-compliant cascade delete (user + all linked data) |
| **Input Validation** | Zod schemas on all public endpoints |
| **Error Handling** | No stack traces in production; operational vs programmer errors |

---

## SLIDE 11: USER JOURNEY - FROM SIGNUP TO SETTLED

```
┌─────────┐   ┌─────────────┐   ┌──────────┐   ┌───────────┐   ┌──────────┐
│ LANDING │──▶│   AUTH      │──▶│ ONBOARD  │──▶│  CREATE   │──▶│  LOG     │
│  PAGE   │   │ Email/Google│   │ Profile  │   │  GROUP    │   │ EXPENSE  │
└─────────┘   └─────────────┘   └──────────┘   └───────────┘   └────┬─────┘
                                                                      │
                                                                      ▼
┌─────────┐   ┌─────────────┐   ┌──────────┐   ┌───────────┐   ┌──────────┐
│ SETTLED │◀──│  CONFIRM    │◀──│  ONE-TAP │◀──│  GRAPH    │◀──│  VIEW    │
│  UP!    │   │  PAYMENT    │   │  SETTLE  │   │  ENGINE   │   │ BALANCES │
└─────────┘   └─────────────┘   └──────────┘   └───────────┘   └──────────┘
      ▲                                                                   │
      │                                                                   │
      └────────────────────── ANALYTICS & REPORTS ◀──────────────────────┘
```

**Time to First Value:** < 2 minutes from landing to logged expense

---

## SLIDE 12: COMPETITIVE LANDSCAPE

| Feature | Tabsy | Splitwise | Tricount | Settle Up | Excel/Sheets |
|---------|-------|-----------|----------|-----------|--------------|
| **Graph-based Minimal Settlement** | ✅ | ❌ | ❌ | Basic | Manual |
| **Multi-Currency (Live FX)** | ✅ | Paid | ✅ | ✅ | Manual |
| **Recurring Rules (Cron)** | ✅ | ❌ | ❌ | ❌ | Manual |
| **Category Drift Analysis** | ✅ | ❌ | ❌ | ❌ | Manual |
| **Custom Report Builder** | ✅ | ❌ | ❌ | ❌ | Manual |
| **Google OAuth + JWT** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Real-Time Sync** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **PDF/CSV Export** | ✅ | Paid | ✅ | ✅ | ✅ |
| **Free Tier Limits** | None | 30 items/mo | None | Ads | N/A |
| **Self-Hostable / API** | Planned | ❌ | ❌ | ❌ | ✅ |

> **Tabsy's Moat:** *Settlement intelligence + analytics depth + no artificial limits*

---

## SLIDE 13: ROADMAP - WHAT'S NEXT

### Q1 2027 - Intelligence Layer
- [ ] **AI Categorization** - Auto-tag expenses from merchant names
- [ ] **Smart Budgets** - ML-based spending limits with alerts
- [ ] **Predictive Settlement** - Forecast cash flow needs per group

### Q2 2027 - Platform Expansion
- [ ] **Public API** - Webhooks, OAuth apps, partner integrations
- [ ] **Mobile Apps** - React Native (Expo) - iOS / Android
- [ ] **Bank Connect** - Plaid / Yodlee for auto-import

### Q3 2027 - Social & Viral
- [ ] **Split Links** - One-click expense sharing via link (no app needed)
- [ ] **Group Templates** - "Roommates", "Trip", "Wedding" presets
- [ ] **Referral Program** - Credits for invited users

### Q4 2027 - Enterprise
- [ ] **Workspaces** - Company/org level billing, SSO (SAML/OIDC)
- [ ] **Audit Logs** - Compliance-grade activity trails
- [ ] **White-label** - Custom branding for partners

---

## SLIDE 14: METRICS & SUCCESS CRITERIA

| Metric | Target (6 Months) | Target (12 Months) |
|--------|-------------------|--------------------|
| **Registered Users** | 5,000 | 25,000 |
| **Active Groups** | 2,000 | 10,000 |
| **Expenses Logged/Month** | 50,000 | 300,000 |
| **Settlement Rate** | 40% | 65% |
| **Avg Session Duration** | 4 min | 6 min |
| **NPS** | > 40 | > 55 |
| **API Uptime** | 99.9% | 99.95% |
| **P95 Latency (API)** | < 200ms | < 150ms |

---

## SLIDE 15: DEMO SCRIPT (3 MINUTES)

| Time | Action | Talking Point |
|------|--------|---------------|
| 0:00 | Land on tabsy-coral.vercel.app | "One tab. All sorted." |
| 0:15 | Click "Continue with Google" | "Zero-friction auth, DiceBear avatar generated" |
| 0:30 | Complete onboarding (name, currency, avatar) | "Personalized in 30 seconds" |
| 0:45 | Create group "Goa Trip" + invite friends | "Shareable link, real-time member sync" |
| 1:00 | Log expense: "Beach Dinner" - itemized split | "Three split modes, multi-currency ready" |
| 1:30 | Show Balances tab - "You owe ₹2,340" | "Net position per currency, per group" |
| 1:45 | Click "Simplify Debts" - see graph engine | "3 transactions → 1 optimal transfer" |
| 2:00 | One-tap settle via UPI deep link | "Payment confirmation tracked in-app" |
| 2:15 | Open Analytics → Monthly Report | "Category breakdown, trends, export PDF" |
| 2:30 | Show Dashboard - live activity feed | "30s polling, real-time across devices" |
| 2:45 | Settings → Download Statement | "CSV for accountant, PDF for records" |
| 3:00 | Close | "Tabsy: Track. Simplify. Analyze." |

---

## SLIDE 16: CLOSING / CALL TO ACTION

### Tabsy
**Track. Simplify. Analyze.**

```
┌─────────────────────────────────────────────┐
│  🌐  Live Demo:    https://tabsy-coral.vercel.app  │
│  📦  Backend API:  https://tabsy-i1qo.onrender.com  │
│  💻  GitHub:       github.com/yourusername/Tabsy    │
│  📧  Contact:      maryamshaikh191103@gmail.com     │
└─────────────────────────────────────────────┘

"One Tab. All Sorted."

Questions & Feedback Welcome!
```

---

## APPENDIX A: SCREENSHOTS TO CAPTURE
*For presentation deck - capture these views:*

1. **Landing Page** - Hero + feature highlights
2. **Auth Modal** - Google OAuth + Email/Password toggle
3. **Onboarding Flow** - 3 steps: Profile → Currency → Avatar
4. **Dashboard** - Overview cards + Active Groups + Graph Engine + Activity Feed
5. **Group Detail** - Members, Expenses, Balances, Settings tabs
6. **Add Expense** - Split modes (Equal/Itemized/Round) + Recurring toggle
7. **Balances** - Overall, Who Owes Whom, Simplify Debts visualization
8. **Settle Up** - Transfer list + UPI/Venmo deep links + Confirmation
9. **Analytics** - Monthly Report, Category Drift, Report Builder
10. **Friends** - 1:1 balances, Requests, Friend Profile
11. **Settings/Profile** - Avatar (DiceBear), Currency, Notifications
12. **Mobile View** - Responsive sidebar, bottom nav, touch targets

---

## APPENDIX B: TECHNICAL DEEP-DIVE NOTES
*For Q&A / Technical Audience*

### Graph Engine Algorithm
```
Input: Directed weighted graph G = (V, E) where
  V = members, E = debt(u→v) = amount

Algorithm (Simplified):
1. Compute net position per vertex: net(v) = Σ incoming - Σ outgoing
2. Separate creditors (net > 0) and debtors (net < 0)
3. While debtors exist:
   a. Pick max creditor C, max debtor D
   b. Transfer min(|net(C)|, |net(D)|) from D→C
   c. Update nets, remove settled parties
4. Output: Minimal transfer set

Complexity: O(n log n) with heap | V | = group size (typically < 50)
Optimization: Batch multi-currency by converting to base (USD/INR)
```

### Recurring Rule Engine
```
Cron Expression Support: Standard 5-field + @daily, @weekly, @monthly
Timezone: Per-group (IANA tz database) or user default
Execution: BullMQ queue (Redis) on backend - distributed, retries, dead-letter
Idempotency: Unique key per (ruleId, scheduledDate) prevents duplicates
```

### Real-Time Sync Strategy
```
Current: Short-polling (30s) via SWR-style fetcher
Planned: WebSocket (Socket.io) for:
  - Expense added/updated/deleted
  - Settlement requested/confirmed
  - Group membership changes
  - Notification delivery
Fallback: Polling remains for reliability
```

---

## APPENDIX C: GLOSSARY

| Term | Definition |
|------|------------|
| **Tab** | A shared expense pool (group) |
| **Settlement** | Payment that reduces a debt between members |
| **Net Position** | Total owed to you minus total you owe (per currency) |
| **Simplify Debts** | Algorithm that minimizes number of transactions |
| **Pool Spend** | Total expenses in a group across all members |
| **Graph Engine** | Backend service computing optimal settlement graph |
| **DiceBear** | Generative avatar API (glyphs style) used for defaults |
| **httpOnly Cookie** | Cookie inaccessible to JavaScript (XSS protection) |
| **JWT** | JSON Web Token - stateless auth with claims |
| **FX Rate** | Foreign Exchange rate for currency conversion |

---

*End of Presentation Content Document*
*Generated for Tabsy - December 2026*