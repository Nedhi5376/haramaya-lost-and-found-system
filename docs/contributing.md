# GitHub Collaboration & Contribution Guide

**Project:** Haramaya University — Lost and Found Item Management System (Group 20)  
**Repository:** [nedhi5376/haramaya-lost-and-found-system](https://github.com/nedhi5376/haramaya-lost-and-found-system)

> This guide defines how all four team members collaborate cleanly, avoid merge conflicts, and maintain code quality—regardless of schedule or work pace.

---

## 1. Branch Strategy

| Branch | Purpose | Who Can Merge | Direct Push Allowed? |
| :--- | :--- | :--- | :---: |
| **`main`** | Stable, integrated, demo-ready codebase | Yihune & Nedhi (coordinated) | No |
| **`backend`** | Backend team integration branch | Yihune Belay (Backend Core) | No |
| **`frontend`** | Frontend team integration branch | Nedhi Jemal (Frontend Core) | No |
| **`be/us-xx-*`** | Short-lived backend feature branches | PR into `backend` | Feature owner |
| **`fe/us-xx-*`** | Short-lived frontend feature branches | PR into `frontend` | Feature owner |
| **`docs/*`** | Documentation or API contract updates | PR into `main` (approved by Yihune & Nedhi) | Author |

### Branch Naming Examples
* `be/us-01-auth-register`
* `be/us-03-lost-reports`
* `be/us-07-verify-item`
* `fe/us-02-login-routing`
* `fe/us-03-lost-form`
* `fe/us-12-my-activity`
* `docs/update-api-contract`

---

## 2. Commit Message Prefixes

Use clear, consistent prefixes so Git history stays easy to read:

* **`feat(be):`** — New backend feature *(e.g., `feat(be): add lost report photo upload (US-03)`)*
* **`feat(fe):`** — New frontend feature *(e.g., `feat(fe): build My Activity 3-tab dashboard (US-12)`)*
* **`fix(be):` / `fix(fe):`** — Bug fix *(e.g., `fix(fe): display 409 duplicate email error (US-01)`)*
* **`refactor:`** — Code cleanup without changing behavior
* **`test:`** — Adding or updating tests
* **`docs:`** — Documentation or `docs/api-contract.md` updates
* **`chore:`** — Project setup, NuGet/npm packages, or config changes

---

## 3. Team Contribution Workflow

### Standard Step-by-Step Flow
1. **Sync first:** Pull the latest changes from your team branch (`backend` or `frontend`).
   ```bash
   git checkout backend
   git pull origin backend
   ```
2. **Create a feature branch:**
   ```bash
   git checkout -b be/us-03-lost-reports
   ```
3. **Build & test locally:** Implement your assigned user story and verify its acceptance criteria before committing.
4. **Commit & push:**
   ```bash
   git status
   git add .
   git commit -m "feat(be): implement lost item report endpoint (US-03)"
   git push -u origin be/us-03-lost-reports
   ```
5. **Open a Pull Request (PR):** Target `backend` (for BE work) or `frontend` (for FE work). Include the User Story ID (`US-xx`) and a short summary of what you tested.
6. **Review & Merge:**
   * **Backend PRs:** Reviewed and merged by **Yihune Belay**.
   * **Frontend PRs:** Reviewed and merged by **Nedhi Jemal**.
   * **Core Integration (`backend`/`frontend` → `main`):** Coordinated together by **Yihune** and **Nedhi**.

---

## 4. Rules to Prevent Merge Conflicts

1. **Pull before every new branch:** Always start from the latest `backend` or `frontend`.
2. **Stay inside your folder:** Backend only modifies `backend/`; Frontend only modifies `frontend/`.
3. **Protect shared entry files:**
   * Backend: Only **Yihune** edits `Program.cs` and `AppDbContext.cs` directly (coordinate before adding registrations/DbSets).
   * Frontend: Only **Nedhi** edits `AppRoutes.jsx` and `axiosClient.js` directly (coordinate before adding routes/interceptors).
4. **Keep PRs focused:** One PR per user story or task—avoid mixing unrelated features.
5. **Clean working tree:** Never switch branches with uncommitted edits; commit or stash first.
6. **Never force-push:** Do not run `git push --force` on shared branches. If a conflict occurs, resolve it carefully with the other contributor and re-test locally before merging.

---

## 5. API Contract & Parallel Work Rule

* Both teams follow [`docs/api-contract.md`](./api-contract.md) as the shared agreement.
* Neither team changes an agreed endpoint, JSON field name, role string, status value, or error envelope silently.
* If a change is required, update `docs/api-contract.md` via PR and get approval from both **Yihune** and **Nedhi**.
* Frontend continues independently using mock JSON (`VITE_USE_MOCK_API=true`) and swaps each module to the live ASP.NET Core API once its backend PR is merged.

---

## 6. Pull Request Checklist

Before requesting a review, confirm:
- [ ] Code compiles / runs cleanly locally without errors.
- [ ] Changes stay strictly within your assigned user story and folder.
- [ ] API requests, responses, roles, and statuses match `docs/api-contract.md`.
- [ ] `privateDetails` is never exposed to `Campus User` responses (`NFR-03`).
- [ ] Exact Mini-SRS validation and error messages are used where specified.
- [ ] No passwords, secrets, or local database credentials are committed.