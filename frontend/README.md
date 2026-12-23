# Haramaya University · Lost & Found System

A modernized, frontend-only **Lost & Found Management System** built with **React 18**, **Vite 5**, and **Lucide React**, preserving the Haramaya University emerald heritage brand with academic gold accents and strict **role-based access control (RBAC)**.

> All data is mocked client-side and persisted automatically in `localStorage`. Use **Reset demo data** from the sidebar or profile menu anytime to restore the initial sample records.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Tech Stack

- **React 18** (`react`, `react-dom`) — component architecture & Context API state
- **Vite 5** (`@vitejs/plugin-react`) — fast dev server & production bundling
- **Lucide React** — crisp UI iconography
- **Vanilla CSS Design System** — CSS custom properties (`tokens.css`), modular layers, responsive layout & `@media print` receipt support

## Role-Based Workspaces & Demo Accounts

Sign in using any password on the login screen (or pick a quick demo account card). New self-registered accounts are always created as **Campus User** with their own isolated `U-xxxx` ID. Inactive accounts are blocked from signing in.

| Account | Email | Account ID | Role | Permissions |
| --- | --- | --- | --- | --- |
| Yihune Baley | `yihune.baley@haramaya.edu.et` | `U-0149` | **Campus User** | Browse public catalog, report lost/found items, view **own** reports & claims, submit claims |
| Nadhi Jamel | `nadhi.jamel@haramaya.edu.et` | `U-0007` | **Lost & Found Officer** | Desk queue, found-item intake & storage assignment, match review, claim verification, handover receipts |
| Burka Muhammed | `burka.muhammed@haramaya.edu.et` | `U-0002` | **Administrator** | System overview & analytics, manage users (add/edit/activate), audit log inspection & CSV export |
| Dawit Alemu | `dawit.alemu@haramaya.edu.et` | `U-0164` | Campus User *(Inactive)* | Blocked at sign-in until reactivated by an administrator |

Switching roles requires **Sign out / Switch account** — there is no unauthenticated role switcher inside active sessions. Unauthorized route access is blocked, shows an **Access Denied** screen, and writes a `Security` / `Blocked` entry to the audit log.

## Full Folder Structure

```text
frontend/
├── .env.development                     # Local mock-vs-live toggle (VITE_USE_MOCK_API=true)
├── .env.example                         # Environment template for ASP.NET Core Web API
├── .gitignore                           # Ignores node_modules, dist, and local env overrides
├── index.html                           # App entry HTML & Google Fonts
├── package.json                         # Dependencies & npm scripts
├── package-lock.json                    # Locked dependency tree
├── vite.config.js                       # Vite + React plugin configuration
├── README.md                            # Project documentation
└── src/
    ├── main.jsx                         # React root mount & CSS layer imports
    ├── api/
    │   ├── apiClient.js                 # Fetch wrapper with JWT Bearer & ApiResponse<T> envelope
    │   ├── contract.js                  # Exact Role, Status & upload limits from docs/api-contract.md
    │   ├── endpoints.js                 # All US-01 through US-14 REST endpoints
    │   └── index.js                     # Exported apiService facade ready for live integration
    ├── app/
    │   ├── App.jsx                      # Session state, RBAC route guards & page routing
    │   └── routes.js                    # Role-scoped sidebar menu & page-to-role map
    ├── components/
    │   ├── brand/
    │   │   └── BrandLogo.jsx            # Haramaya Lost & Found emerald & gold SVG emblem
    │   ├── items/
    │   │   ├── ItemCard.jsx             # Catalog grid card component
    │   │   └── ItemVisual.jsx           # Category-themed icon placeholder / uploaded photo
    │   ├── layout/
    │   │   ├── AppShell.jsx             # Persistent workspace layout & Ctrl+K shortcut
    │   │   ├── CommandPalette.jsx       # Role-scoped quick search modal (Ctrl+K)
    │   │   ├── Sidebar.jsx              # Role navigation rail & mobile slide-out drawer
    │   │   └── TopBar.jsx               # Search trigger, role badge, notifications & profile menu
    │   └── ui/
    │       ├── AccessDenied.jsx         # Restricted-route fallback card
    │       ├── Badge.jsx                # Semantic status pill badge
    │       ├── Button.jsx               # Reusable button variants & sizes
    │       ├── Card.jsx                 # Card, CardHeader & KeyValueList primitives
    │       ├── EmptyState.jsx           # Clean empty/zero-result states
    │       ├── Field.jsx                # Unified input, select, textarea & icon field
    │       ├── Modal.jsx                # Accessible Modal & slide-over Drawer
    │       ├── StatCard.jsx             # Dashboard KPI metric card
    │       ├── Stepper.jsx              # 4-step claim progress tracker
    │       └── Table.jsx                # Responsive data table with row actions
    ├── context/
    │   ├── StoreContext.jsx             # Centralized reactive store (localStorage persisted)
    │   └── ToastContext.jsx             # Toast notification queue
    ├── data/
    │   ├── constants.js                 # Categories, locations, storage slots, roles & tones
    │   └── mockData.js                  # Structured mock dataset & monthly stats
    ├── features/
    │   ├── auth/
    │   │   └── AuthPage.jsx             # Split-screen sign-in & Campus User registration
    │   ├── campus/
    │   │   ├── BrowseItems.jsx          # Search, category chips, sorting & grid/table toggle
    │   │   ├── CampusOverview.jsx       # Hero, match alerts, KPIs & recent activity
    │   │   ├── ClaimForm.jsx            # Ownership evidence form & attachment picker
    │   │   ├── ClaimSubmitted.jsx       # Post-submission claim confirmation & stepper
    │   │   ├── ItemDetails.jsx          # Public item details & claim call-to-action
    │   │   ├── MyClaims.jsx             # Owner-scoped 4-step claim tracker
    │   │   ├── MyReports.jsx            # Owner-scoped reports table & detail drawer
    │   │   └── ReportForm.jsx           # Lost/found form with live smart matching & photo preview
    │   ├── officer/
    │   │   ├── ClaimReview.jsx          # Evidence vs desk inspection verification workflow
    │   │   ├── HandoverForm.jsx         # ID check & confirmation modal for item return
    │   │   ├── IntakeForm.jsx           # Custody intake, storage slot picker & publish
    │   │   ├── MatchReview.jsx          # Side-by-side comparison & similarity score meter
    │   │   ├── OfficerOverview.jsx      # Filterable live work queue & desk KPIs
    │   │   └── ReturnReceipt.jsx        # Printable official handover receipt (RT-xxxx)
    │   └── admin/
    │       ├── AdminOverview.jsx        # Recovery trend chart, category breakdown & recent audit
    │       ├── AuditLog.jsx             # Filterable event log, JSON modal & CSV export
    │       └── ManageUsers.jsx          # User directory, add modal & slide-over edit drawer
    ├── hooks/
    │   └── useEscapeKey.js              # Shared Escape-key dismissal hook for modals & palette
    ├── styles/
    │   ├── tokens.css                   # Brand colors, typography, radii, shadows & motion
    │   ├── base.css                     # Reset, typography helpers, animations & print CSS
    │   ├── layout.css                   # App shell, sidebar, topbar & responsive rules
    │   ├── primitives.css               # Core UI primitives (cards, grids, forms, tables, stepper)
    │   ├── overlays.css                 # Overlay styles (modal, drawer, command palette, toasts)
    │   ├── widgets.css                  # Domain widgets (item cards, visuals, match meter, charts)
    │   └── pages.css                    # Auth split, hero banner, receipt & chart styles
    └── utils/
        ├── format.js                    # ID generators, date/time helpers, match scoring & CSV export
        └── rbac.js                      # Permissions matrix, role helpers & route access checks
```

## Key Features

- **Strict Role-Based Access Control (RBAC)** — Route guards, scoped data/search visibility, self-demotion protection for active admins, and blocked-access audit logging.
- **Smart Inventory Matching** — Real-time weighted similarity scoring (category, location, keyword overlap, date proximity) both while typing a lost report and inside the officer Match Review view.
- **End-to-End Frontend Workflows** — Report → Intake → Match → Claim → Review → Handover → Printable Receipt (`RT-xxxx`), all updating shared state, notifications, sidebar counts, and the audit log.
- **Command Palette (`Ctrl+K`)** — Role-scoped instant jump to authorized pages, items, reports, claims, users, and audit events.
- **Responsive & Print Ready** — Mobile slide-out navigation drawer and clean print styling for official handover receipts.
