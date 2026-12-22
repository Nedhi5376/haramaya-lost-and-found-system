<div align="center">

# ⚙️ Backend — ASP.NET Core Web API (`LostAndFound.Api`)

![ASP.NET Core](https://img.shields.io/badge/ASP.NET%20Core-Web%20API-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3NF%20%7C%209%20Tables-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![JWT Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![xUnit](https://img.shields.io/badge/Testing-xUnit-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Status](https://img.shields.io/badge/Status-Foundation%20Ready-2EA44F?style=for-the-badge)

*Layered REST API foundation for the Haramaya University — Lost and Found Item Management System.*

[Root README](../README.md) · [API Contract](../docs/api-contract.md) · [Git Workflow](../docs/contributing.md)

</div>

---

## 📌 Overview

This folder contains the **foundation structure** (folders, layers, and placeholder files) for the ASP.NET Core Web API backed by **SQLite** (temporary local database for development).

- **Layered Architecture:** `Middleware` → `Controllers` → `Services` (`Interfaces` + Implementations) → `Data` / `Models`
- **9 Normalized Tables (3NF):** 16 foreign keys with `ON DELETE NO ACTION`, `CHECK` constraints, and filtered unique indexes
- **14 User Stories:** `US-01` through `US-14` aligned with [`docs/api-contract.md`](../docs/api-contract.md)
- **Strict Separation:** Controllers handle HTTP only; Services own business rules, validations, and DB transactions

---

## 🔗 Key Backend Rules & Links

| Topic | Reference / Rule |
| :--- | :--- |
| **API Contract** | [`docs/api-contract.md`](../docs/api-contract.md) — Exact routes, HTTP status codes, `camelCase` JSON envelopes |
| **Git Workflow** | [`docs/contributing.md`](../docs/contributing.md) — Branch from `backend`, open `be/us-xx-*` PRs into `backend` |
| **Protected Shared Files** | Only **Yihune Belay** edits `Program.cs` and `AppDbContext.cs` directly (coordinate before changes) |
| **Security & Privacy** | Never expose `PasswordHash` or `PrivateDetails` to `Campus User` endpoints (`NFR-03`) |
| **Secrets & Uploads** | Never commit passwords, JWT keys, DB credentials, or files inside `Uploads/lost-photos/` |

---

## 🏗 Layer Responsibilities

| Layer | Purpose |
| :--- | :--- |
| **`Middleware/`** | Catches unhandled exceptions and returns the standard JSON error envelope (`NFR-09`) |
| **`Controllers/`** | Thin HTTP endpoints only — routing, model binding, `[Authorize]`, and status codes |
| **`Services/`** | Business rules, validations, photo upload checks, and database transactions (with `Interfaces/` for DI) |
| **`DTOs/`** | Request & response contracts (`Common/` for `ApiResponse` and `PagedResult`) |
| **`Helpers/`** | Reusable utilities (`JwtTokenHelper`, `ReferenceCodeHelper`, `AppConstants`) |
| **`Data/`** | `AppDbContext`, `SeedData`, and EF Core `Migrations/` |
| **`Models/`** | 9 database entity classes mapped 1:1 with Deliverable 2 |
| **`Uploads/lost-photos/`** | Local JPG/PNG photo storage (`<= 2 MB`, ignored via `.gitignore`) |
| **`tests/LostAndFound.Tests/`** | xUnit unit and service tests |

---

## 👥 Backend Ownership (`US-01` – `US-14`)

| Member | Role | Assigned Ownership | Primary Files |
| :--- | :--- | :--- | :--- |
| **Yihune Belay** | Backend Core | Foundation scaffold, `Program.cs`, `AppDbContext`, `SeedData`, `Middleware`, `Helpers`, Auth (`US-01`, `US-02`), Claim Review (`US-10`), Handover (`US-11`), Dashboard (`US-12`), Reports (`US-14`), BE PR reviews | `Auth*`, `Officer*`, `MyActivity*`, `Report*`, `Data/`, `Helpers/`, `Middleware/` |
| **Burka Mahammed** | Backend Developer | SQLite migration & seed verification, Lost/Found Reports (`US-03`–`US-05`), Search (`US-06`), Verification (`US-07`), Matching (`US-08`), Submit Claim (`US-09`), Admin Users & Ref Data (`US-13`) | `LostReport*`, `FoundItem*`, `Officer*`, `Claim*`, `Admin*`, `Data/Migrations/` |

---

## 🚀 Backend Setup & Current Status

- **Branch:** `backend`
- **Database (temporary):** SQLite — `Data Source=haramaya_lost_found.db` via `appsettings.json`
- **Apply migration:** `dotnet ef database update` (run from `backend/src/LostAndFound.Api/`)
- **Run API:** `ASPNETCORE_ENVIRONMENT=Development dotnet run` → Swagger at `http://localhost:5000/swagger` (or the URL printed by `dotnet run`)
- **Local secrets:** set `Jwt:Key` (and optionally `ConnectionStrings:DefaultConnection`) with `dotnet user-secrets`; `appsettings.Development.json`, `*.db`, and uploaded photos are git-ignored.
- **Seeded data:** 3 roles + default Admin `admin@haramaya.edu.et` with seed password `ChangeMe@123` (**change before final demo**). In Development, `DemoDataSeeder` also adds demo accounts, categories, locations, and sample reports — see [`docs/demo-data.md`](../docs/demo-data.md).
- **Live endpoints:** `POST /api/auth/register`, `POST /api/auth/login` (`US-01`, `US-02`); `POST /api/lost-reports`, `POST /api/found-items` (`US-03`, `US-04`); `GET /api/my-activity` (`US-12`); `GET /api/admin/users`, `PATCH /api/admin/users/{id}` (`US-13`). Uploaded photos are served from `/uploads/lost-photos/`.

**What to do next:**
1. Create short-lived feature branches from `backend` as `be/us-xx-<short-name>`.
2. Follow the `DTO → Service Interface → Service Logic → Thin Controller → ApiResponse<T>` pattern.
3. Verify `dotnet build && dotnet test` and contract compliance, then open a PR into **`backend`**.

---

## 📂 Backend Structure

```text
backend/
├── LostAndFound.sln
├── src/
│   └── LostAndFound.Api/
│       ├── Controllers/                  # HTTP endpoints only (no business logic)
│       │   ├── AuthController.cs         # US-01, US-02
│       │   ├── LostReportsController.cs  # US-03, US-05
│       │   ├── FoundItemsController.cs   # US-04, US-06
│       │   ├── ClaimsController.cs       # US-09
│       │   ├── MyActivityController.cs   # US-12
│       │   ├── OfficerController.cs      # US-07, US-08, US-10, US-11
│       │   ├── AdminController.cs        # US-13
│       │   └── ReportsController.cs      # US-14
│       │
│       ├── Data/                         # Database setup & migrations
│       │   ├── AppDbContext.cs           # 9 DbSets, 16 FKs, CHECKs, filtered unique indexes
│       │   ├── SeedData.cs               # Seeds 3 Roles + 1 default Admin account
│       │   └── Migrations/               # Generated by `dotnet ef migrations add`
│       │
│       ├── Models/                       # 9 database entities (1:1 with Deliverable 2)
│       │   ├── Role.cs
│       │   ├── User.cs
│       │   ├── ItemCategory.cs
│       │   ├── CampusLocation.cs
│       │   ├── LostReport.cs
│       │   ├── FoundItem.cs
│       │   ├── Match.cs
│       │   ├── Claim.cs
│       │   └── Handover.cs
│       │
│       ├── DTOs/                         # Request & Response shapes (never expose PasswordHash / PrivateDetails)
│       │   ├── Common/
│       │   │   ├── ApiResponse.cs        # Standard { success, message, data } envelope
│       │   │   └── PagedResult.cs        # { items, totalCount, page, pageSize }
│       │   ├── Auth/
│       │   ├── LostReports/
│       │   ├── FoundItems/
│       │   ├── Claims/
│       │   ├── Officer/
│       │   ├── Admin/
│       │   └── Reports/
│       │
│       ├── Services/                     # Business rules, validations & DB transactions
│       │   ├── Interfaces/               # IAuthService.cs, IClaimService.cs, etc.
│       │   ├── AuthService.cs            # US-01, US-02 (Yihune)
│       │   ├── LostReportService.cs      # US-03, US-05 (Burka)
│       │   ├── FoundItemService.cs       # US-04, US-06 (Burka)
│       │   ├── OfficerService.cs         # US-07, US-08 (Burka) · US-10, US-11 (Yihune)
│       │   ├── ClaimService.cs           # US-09 (Burka)
│       │   ├── MyActivityService.cs      # US-12 (Yihune)
│       │   ├── AdminService.cs           # US-13 (Burka)
│       │   ├── ReportService.cs          # US-14 (Yihune)
│       │   └── FileStorageService.cs     # JPG/PNG <= 2 MB local photo upload helper (US-03)
│       │
│       ├── Helpers/                      # Small reusable utilities
│       │   ├── JwtTokenHelper.cs         # Generates signed JWT with UserId, Email, Role claims
│       │   ├── ReferenceCodeHelper.cs    # Generates LR-YYYY-XXXXXX / FI-YYYY-XXXXXX
│       │   └── AppConstants.cs           # Exact Role & Status strings (prevents typos)
│       │
│       ├── Middleware/
│       │   └── GlobalExceptionMiddleware.cs  # Catches errors -> returns standard JSON envelope
│       │
│       ├── Uploads/
│       │   └── lost-photos/              # Stored lost report photos (ignored in .gitignore)
│       │
│       ├── Program.cs                    # DI, SQLite, JWT Auth, CORS, Swagger, Static Files
│       ├── appsettings.json              # SQLite connection string & JWT config
│       └── appsettings.Development.json  # Local machine override
│
└── tests/
    └── LostAndFound.Tests/               # xUnit unit & service tests
```
