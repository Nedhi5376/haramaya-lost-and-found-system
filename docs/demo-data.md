# Development Demo Data (`DemoDataSeeder.cs`)

This document describes the automatic sample data seeded into the local **SQLite** database (`haramaya_lost_found.db`) when running the backend in **Development** mode (`ASPNETCORE_ENVIRONMENT=Development`).

> **Note:** No database migrations are required, and this seeder does **not** run in Production. It is safe to run multiple times without creating duplicate records.

## 1. Seeded Test Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **System Administrator** | `admin@haramaya.edu.et` | `ChangeMe@123` *(from `SeedData.cs`)* |
| **Lost & Found Officer** | `officer@haramaya.edu.et` | `Demo@123` |
| **Campus User (A)** | `abebe.demo@haramaya.edu.et` | `Demo@123` |
| **Campus User (B)** | `chaltu.demo@haramaya.edu.et` | `Demo@123` |

## 2. Reference Data (Categories & Locations)

- **Categories (6):** Electronics, Student ID & Documents, Books & Notebooks, Keys, Bags & Wallets, Clothing & Accessories
- **Locations (6):** Main Library, Central Cafeteria, College of Computing & Informatics (CCI), Student Union Hall, Dormitory Block 12, Main Gate Security Post

## 3. Sample Records for Testing

### Lost Reports (`LostReports`)
| Ref Code | Title | Owner | Status |
| :--- | :--- | :--- | :--- |
| `LR-DEMO-0001` | Silver HP Laptop Charger | Abebe | `Open` |
| `LR-DEMO-0002` | Haramaya University Student ID | Chaltu | `Open` |
| `LR-DEMO-0003` | Operating Systems Notebook | Abebe | `Open` |

### Found Items (`FoundItems`)
| Ref Code | Title | Bin Code | Status | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `FI-DEMO-0001` | HP Laptop Power Adapter | *(null)* | `Pending Verification` | Test **US-07** verify/reject queue |
| `FI-DEMO-0002` | Bunch of 3 Silver Keys | `BIN-A12` | `Available` | Test **US-06** search & **US-09** claim |
| `FI-DEMO-0003` | Navy Blue Canvas Backpack | `BIN-C04` | `Available` | **>30 days old** — test **US-14** aging report |

## 4. How to Run
1. Pull the latest `backend` branch.
2. Run `dotnet run` inside `backend/src/LostAndFound.Api/` with `ASPNETCORE_ENVIRONMENT=Development`.
3. Open `/swagger`, call `POST /api/auth/login` with any demo account above, then click **Authorize** and enter `Bearer <token>`.
4. Use `GET /api/my-activity` to confirm per-user data and `GET /api/admin/users` (as Admin) to see all seeded accounts.

## 5. Quick Verification Notes
- Demo seeding runs only in **Development** and is idempotent: restarting the API does not duplicate categories, locations, users, lost reports, or found items.
- Demo lost-report reference codes are `LR-DEMO-0001` … `LR-DEMO-0003`; live API-created reports use `LR-YYYY-XXXXXX`.
- Demo found-item reference codes are `FI-DEMO-0001` … `FI-DEMO-0003`; live API-created items use `FI-YYYY-XXXXXX`.
- `FI-DEMO-0001` is intentionally unverified (`Pending Verification`), while `FI-DEMO-0002` and `FI-DEMO-0003` are `Available` with storage bins set.
- `privateDetails` is never returned by `GET /api/my-activity` or any Campus User endpoint.
