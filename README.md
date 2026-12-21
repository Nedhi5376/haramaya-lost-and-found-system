<div align="center">

# 🎓 Haramaya University — Lost and Found Item Management System


![ASP.NET Core](https://img.shields.io/badge/ASP.NET%20Core-Web%20API-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![SQL Server](https://img.shields.io/badge/Microsoft%20SQL%20Server-3NF%20%7C%209%20Tables-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)
![JWT Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Development-2EA44F?style=for-the-badge)

*A centralized web application replacing paper registers, notice boards, and informal social media groups at Haramaya University.*

[API Contract](./docs/api-contract.md) · [Git Workflow](./docs/contributing.md) · [Figma Design](https://www.figma.com/proto/LzFrCUXJXqaY07UIt0jJk4/Untitled?node-id=3-17&t=6Gac4TVV9RDKXluM-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=3%3A2&show-proto-sidebar=1)

</div>

---

## 📌 Overview

The **Lost and Found Item Management System** enables the Haramaya University community to report, verify, match, claim, and return lost and found belongings in one place with full handover traceability.

- **3 User Roles:** `Campus User`, `Lost & Found Officer`, `System Administrator`
- **14 User Stories:** `US-01` through `US-14` (Mini-SRS Baseline)
- **9 Normalized Tables (3NF):** 16 foreign keys with `ON DELETE NO ACTION`

---

## 🔗 Project Links & Documentation

| Resource | Location | Description |
| :--- | :--- | :--- |
| **GitHub Repository** | [nedhi5376/haramaya-lost-and-found-system](https://github.com/nedhi5376/haramaya-lost-and-found-system) | Main monorepo (`backend/`, `frontend/`, `docs/`) |
| **API Contract** | [`docs/api-contract.md`](./docs/api-contract.md) | Shared endpoints, JSON envelopes, and mock strategy |
| **Git Workflow** | [`docs/contributing.md`](./docs/contributing.md) | Branching, commit prefixes, and conflict prevention |
| **UI/UX Design** | [Figma Prototype](https://www.figma.com/proto/LzFrCUXJXqaY07UIt0jJk4/Untitled?node-id=3-17&t=6Gac4TVV9RDKXluM-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=3%3A2&show-proto-sidebar=1) | Figma screens mapped to `US-01` – `US-14` |
| **Baseline Docs** | `miniSRS_group20.pdf` · `Group20_Deliverable2.pdf` | Official Mini-SRS and SQL Server Logical Schema |

---

## 🛠 Technology Stack

- **Backend:** C#, ASP.NET Core Web API (REST)
- **Database:** Microsoft SQL Server (`Microsoft.EntityFrameworkCore.SqlServer`)
- **Frontend:** Web SPA (in `/frontend`)
- **Security:** JWT Bearer Tokens, password hashing (≥ 8 chars), role-based authorization, private item details hidden from Campus Users

---

## 👥 Team Structure & Assigned Roles

| Member | Role | Branch | Review / Next Step |
| :--- | :--- | :---: | :--- |
| **Yihune Belay** | Project Coordinator & Backend Core | `backend` | Review & merge Burka's PRs into `backend` |
| **Burka Mahammed** | Backend Developer | `backend` | Start with `be/us-13-reference-data` |
| **Nedhi Jemal** | Frontend Core | `frontend` | Review & merge Nejash's PRs into `frontend` |
| **Nejash Anwar** | Frontend Developer | `frontend` | Start with `fe/ui-components` |

### 1. Yihune Belay — Project Coordinator & Backend Core (`backend` branch)
- **Foundation:** Push `backend/` scaffold, SQL Server `AppDbContext` (9 tables, 16 FKs, `CHECK` constraints, filtered unique indexes), `SeedData`, `GlobalExceptionMiddleware`, and JWT auth config.
- **Assigned Stories:**
  - **US-01:** User Registration (`POST /api/auth/register`)
  - **US-02:** User Login (`POST /api/auth/login`)
  - **US-10:** Review Claims (`GET /api/officer/claims/pending`, `PATCH .../approve`, `PATCH .../reject`)
  - **US-11:** Record Item Handover (`POST /api/officer/handovers`)
  - **US-12:** View Personal Dashboard (`GET /api/my-activity`)
  - **US-14:** Generate Reports (`GET /api/reports/summary?startDate=&endDate=`)
- **Review Duty:** Review & merge Burka's PRs into `backend`.

### 2. Burka Mahammed — Backend Developer (`backend` branch)
- **Foundation:** Pull `backend`, configure SQL Server locally, run migration/seed check to verify all 9 tables.
- **Assigned Stories:**
  - **US-03:** Report Lost Item (`POST /api/lost-reports`, photo JPG/PNG ≤ 2 MB)
  - **US-04:** Report Found Item (`POST /api/found-items`)
  - **US-05:** Edit or Cancel Report (`PUT /api/lost-reports/{id}`, `PATCH .../cancel`)
  - **US-06:** Search & Filter Items (`GET /api/found-items` — exclude `privateDetails`)
  - **US-07:** Verify Found Item (`GET .../pending`, `PATCH .../verify`, `PATCH .../reject`)
  - **US-08:** Match Lost & Found Items (`GET .../suggested-matches`, `POST /api/officer/matches`)
  - **US-09:** Submit Ownership Claim (`POST /api/claims`)
  - **US-13:** Manage Users & Reference Data (`/api/admin/users`, `/categories`, `/locations`)
- **Start Here:** Pull `backend` and create branch `be/us-13-reference-data`.

### 3. Nedhi Jemal — Frontend Core (`frontend` branch)
- **Foundation:** Push `frontend/` scaffold, routing, `AuthContext`, `ProtectedRoute`, API client with mock JSON toggle (`VITE_USE_MOCK_API=true`).
- **Assigned Stories:**
  - **US-01:** Register page (`/register`)
  - **US-02:** Login & Access Denied pages (`/login`, `/unauthorized`)
  - **US-06:** Search & Filter Found Items (`/found-items`)
  - **US-07:** Officer Verification Queue (`/officer/verification`)
  - **US-08:** Officer Suggested Matches (`/officer/matches/:foundItemId`)
  - **US-10:** Officer Claim Review side-by-side (`/officer/claims`)
  - **US-11:** Officer Handover form (`/officer/handovers`)
  - **US-13:** Admin Users & Reference Data (`/admin/users`, `/admin/reference-data`)
  - **US-14:** Operational Reports (`/reports`)
- **Review Duty:** Review & merge Nejash's PRs into `frontend`.

### 4. Nejash Anwar — Frontend Developer (`frontend` branch)
- **Foundation:** Pull `frontend`, build reusable UI components (`StatusBadge`, `Button`, `InputField`, `Modal`, `EmptyState`, tables).
- **Assigned Stories:**
  - **US-03:** Report Lost Item form (`/lost/new`, date & 2 MB JPG/PNG validation)
  - **US-04:** Report Found Item form (`/found/new`, public + private details)
  - **US-05:** Edit / Cancel Lost Report modal (`/my-activity`)
  - **US-09:** Submit Ownership Claim modal (`/found-items/:id`, proof ≥ 15 chars)
  - **US-12:** My Activity 3-tab Dashboard (`/my-activity` + pickup info & rejection reasons)
- **Extra:** Verify mobile responsiveness across all pages (`NFR-08`).
- **Start Here:** Pull `frontend` and create branch `fe/ui-components`.

---

## ✅ Working Rules (No Waiting & No Conflicts)

1. Frontend builds immediately using mock JSON from [`docs/api-contract.md`](./docs/api-contract.md) and switches to the live API as backend PRs are merged.
2. Never push directly to `main`, `backend`, or `frontend` — always pull first and use feature branches (`be/us-xx-...` or `fe/us-xx-...`).
3. **Daily Check-in:** Post `Name | Done (Task ID) | Next (Task ID) | Blocker` in the group chat.

---

## 📂 Repository Structure

```text
haramaya-lost-and-found-system/
├── docs/
│   ├── api-contract.md        # Shared Backend–Frontend API agreement
│   └── contributing.md        # Git branching, prefixes & conflict rules
├── backend/                   # ASP.NET Core Web API + Microsoft SQL Server
├── frontend/                  # Web SPA + Mock API layer
└── README.md
```
