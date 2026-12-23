# Backend–Frontend API Contract Agreement

**Project:** Haramaya University — Lost and Found Item Management System (Group 20)  
**Contract Owners:** Yihune Belay (Backend Core) & Nedhi Jemal (Frontend Core)  
**Implementers:** Burka Mahammed (Backend Developer) & Nejash Anwar (Frontend Developer)  
**Baseline Documents:** `miniSRS_group20.pdf` (14 User Stories) · `Group20_Deliverable2.pdf` (Microsoft SQL Server, 9 Tables, 3NF)  
**Live Docs:** `/swagger` (enabled once `backend/` is running)

> **Rule:** Neither team silently changes an agreed endpoint, field name, status string, or error format. Any change requires approval from both Yihune and Nedhi and an update to this file first.

---

## 1. Base URL, Route Prefixes & Shared Conventions

* **Base URL:** `/api`
* **Auth Header (protected routes):** `Authorization: Bearer <jwt_token>`
* **Content Type:** `application/json` *(exception: `POST /api/lost-reports` uses `multipart/form-data` for optional photo upload)*
* **JSON Casing:** `camelCase` for all request and response keys
* **Date-Only Fields:** `"YYYY-MM-DD"` (e.g., `dateLost`, `dateFound`, `startDate`, `endDate`)
* **Timestamp Fields:** ISO 8601 UTC string (e.g., `"2026-12-22T14:30:00Z"`)
* **Exact Role Strings:** `"Campus User"` · `"Lost & Found Officer"` · `"System Administrator"`
* **Exact Status Values:**
  * `LostReports.status`: `"Open"` | `"Matched"` | `"Resolved"` | `"Cancelled"`
  * `FoundItems.status`: `"Pending Verification"` | `"Available"` | `"Claimed"` | `"Returned"` | `"Rejected"`
  * `Claims.status`: `"Pending"` | `"Approved"` | `"Rejected"`
* **Privacy Rule (`NFR-03`):** `privateDetails` is never returned in any endpoint accessible to `Campus User`.

### Route Prefixes by Access Level
* `/api/auth/*` — Public registration & login
* `/api/lost-reports/*` — Logged-in user (own lost reports)
* `/api/found-items/*` — Logged-in user (submit found item & search `Available` items)
* `/api/claims/*` — `Campus User` (submit ownership claim)
* `/api/my-activity` — Logged-in user (personal 3-tab dashboard)
* `/api/officer/*` — `Lost & Found Officer` only
* `/api/admin/*` — `System Administrator` only
* `/api/reports/*` — `Lost & Found Officer` or `System Administrator`

---

## 2. Standard Response & Error Envelopes

### Success Envelope (`200 OK` / `201 Created`)
```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {},
  "errors": null
}
```

### Error Envelope (`400` / `401` / `403` / `404` / `409` / `500`)
```json
{
  "success": false,
  "message": "Validation failed.",
  "data": null,
  "errors": {
    "email": ["Email is already registered."]
  }
}
```
* Internal stack traces, SQL errors, and server paths are never returned (`NFR-09`).

---

## 3. Standard HTTP Status Codes

| Status Code | Meaning | When Used in This System |
| :---: | :--- | :--- |
| **`200 OK`** | Request succeeded | Successful login, GET lists/details, PUT/PATCH updates, report generation |
| **`201 Created`** | Resource created | Registration, lost/found report creation, match creation, claim submission, handover recording, new category/location |
| **`400 Bad Request`** | Validation or input rule error | Missing required fields, invalid email, password < 8 chars, future date, invalid photo (> 2 MB or not JPG/PNG), proof < 15 chars, missing bin code/rejection note/reason, `startDate > endDate` |
| **`401 Unauthorized`** | Not authenticated | Missing/expired/invalid JWT, wrong email/password, or deactivated account login |
| **`403 Forbidden`** | Authenticated but not allowed | Wrong role (e.g., Campus User calling `/api/officer/*` or `/api/admin/*`) or trying to edit/cancel another user's lost report |
| **`404 Not Found`** | Resource not found | Invalid `lostReportId`, `foundItemId`, `claimId`, `userId`, `categoryId`, or `locationId` |
| **`409 Conflict`** | Business rule / duplicate conflict | Duplicate email, duplicate active claim on same item, claiming non-`Available` item, editing `Matched`/`Resolved` report, matching `Resolved`/`Cancelled` report, duplicate handover, duplicate category/location name, deleting in-use category/location |
| **`500 Internal Server Error`** | Unexpected server error | Unhandled exception caught by `GlobalExceptionMiddleware` (returns safe generic message) |

---

## 4. Detailed Endpoints by User Story (`US-01` – `US-14`)

### US-01: User Registration
* **Method & Endpoint:** `POST /api/auth/register`
* **Access:** Public
* **Request JSON:**
```json
{
  "fullName": "Abebe Kebede",
  "email": "abebe.kebede@haramaya.edu.et",
  "phoneNumber": "+251911223344",
  "password": "Password123!"
}
```
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Account registered successfully.",
  "data": {
    "userId": 12,
    "fullName": "Abebe Kebede",
    "email": "abebe.kebede@haramaya.edu.et",
    "roleName": "Campus User"
  }
}
```
* **Validation & Errors:** `400` missing/invalid email or password `< 8` chars · `409` `"Email is already registered."`

---

### US-02: User Login
* **Method & Endpoint:** `POST /api/auth/login`
* **Access:** Public
* **Request JSON:**
```json
{
  "email": "abebe.kebede@haramaya.edu.et",
  "password": "Password123!"
}
```
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "<jwt_token>",
    "expiresAt": "2026-12-23T14:30:00Z",
    "user": {
      "userId": 12,
      "fullName": "Abebe Kebede",
      "email": "abebe.kebede@haramaya.edu.et",
      "roleName": "Campus User"
    }
  }
}
```
* **Validation & Errors:** `401` wrong credentials or deactivated account (`IsActive = 0`) · `403` returned on protected routes when role does not match.

---

### US-03: Report Lost Item
* **Method & Endpoint:** `POST /api/lost-reports`
* **Access:** Authenticated (`Campus User`, `Lost & Found Officer`, `System Administrator`)
* **Content Type:** `multipart/form-data`
* **Request Fields:**
  * `title` (string, required, max 100)
  * `categoryId` (int, required)
  * `locationId` (int, required)
  * `dateLost` (`"YYYY-MM-DD"`, required, `<= today`)
  * `description` (string, required, max 1000)
  * `photo` (file, optional, `image/jpeg` or `image/png`, `<= 2097152` bytes / 2 MB)
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Lost item report submitted successfully.",
  "data": {
    "lostReportId": 45,
    "referenceCode": "LR-2026-000045",
    "categoryId": 1,
    "locationId": 3,
    "title": "Black HP Laptop Charger",
    "description": "Black HP 65W charger left near reading table 4.",
    "dateLost": "2026-12-20",
    "photoUrl": "/uploads/lost-photos/a1b2c3.png",
    "status": "Open",
    "createdAt": "2026-12-22T10:15:00Z"
  },
  "errors": null
}
```
* **Reference Code Format:** `LR-YYYY-XXXXXX` (for example `LR-2026-000045`).
* **Validation & Errors:** `400` `"Date lost cannot be in the future."` · `400` invalid file format or size > 2 MB · `400` inactive category/location · `404` nonexistent `categoryId` or `locationId` · `400` model-validation errors use the standard `ApiResponse` error envelope.

---

### US-04: Report Found Item
* **Method & Endpoint:** `POST /api/found-items`
* **Access:** Authenticated
* **Request JSON:**
```json
{
  "title": "Black HP Laptop Charger",
  "categoryId": 1,
  "locationId": 3,
  "dateFound": "2026-12-20",
  "publicDescription": "65W HP charger found near reading table 4.",
  "privateDetails": "Small white tape with initials AK near the plug."
}
```
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Found item report submitted and awaiting verification.",
  "data": {
    "foundItemId": 18,
    "referenceCode": "FI-2026-000018",
    "categoryId": 1,
    "locationId": 3,
    "title": "Black HP Laptop Charger",
    "publicDescription": "65W HP charger found near reading table 4.",
    "dateFound": "2026-12-20",
    "status": "Pending Verification",
    "createdAt": "2026-12-22T10:20:00Z"
  },
  "errors": null
}
```
* **Reference Code Format:** `FI-YYYY-XXXXXX` (for example `FI-2026-000018`).
* **Privacy:** `privateDetails` is stored for officer review but is never included in this response DTO.
* **Validation & Errors:** `400` `"Date found cannot be in the future."` · `400` inactive category/location · `404` nonexistent `categoryId` or `locationId` · Item stays hidden from `US-06` public search until verified.

---

### US-05: Edit or Cancel Report
#### 1. Edit Lost Report
* **Method & Endpoint:** `PUT /api/lost-reports/{id}`
* **Access:** Owner only
* **Request JSON:**
```json
{
  "title": "Black HP 65W Laptop Charger",
  "categoryId": 1,
  "locationId": 3,
  "dateLost": "2026-12-19",
  "description": "Updated description with more details."
}
```
* **Response (`200 OK`):** Updated lost report object with `updatedAt`.

#### 2. Cancel Lost Report
* **Method & Endpoint:** `PATCH /api/lost-reports/{id}/cancel`
* **Access:** Owner only
* **Request Body:** *(none)*
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Lost report cancelled.",
  "data": {
    "lostReportId": 45,
    "status": "Cancelled",
    "updatedAt": "2026-12-22T11:00:00Z"
  }
}
```
* **Validation & Errors:** `403` not report owner · `404` report not found · `409` `"Matched or resolved reports cannot be modified."`

---

### US-06: Search and Filter Items
* **Method & Endpoint:** `GET /api/found-items`
* **Access:** Authenticated (`Campus User`, `Lost & Found Officer`)
* **Query Parameters:** `keyword` (optional), `categoryId` (int, optional), `locationId` (int, optional), `fromDate` (`YYYY-MM-DD`, optional), `toDate` (`YYYY-MM-DD`, optional), `page` (default `1`), `pageSize` (default `12`)
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Found items retrieved.",
  "data": {
    "items": [
      {
        "foundItemId": 18,
        "referenceCode": "FI-2026-000018",
        "title": "Black HP Laptop Charger",
        "categoryName": "Electronics",
        "locationName": "Main Library",
        "publicDescription": "65W HP charger found near reading table 4.",
        "dateFound": "2026-12-20",
        "status": "Available"
      }
    ],
    "totalCount": 1,
    "page": 1,
    "pageSize": 12
  }
}
```
* **Rules:** Only `Status = "Available"` items are returned. `privateDetails` is **excluded**.

---

### US-07: Verify Found Item
#### 1. Get Pending Verification Queue
* **Method & Endpoint:** `GET /api/officer/found-items/pending`
* **Access:** `Lost & Found Officer`
* **Response (`200 OK`):** List of found items with `status = "Pending Verification"`.

#### 2. Verify & Publish Found Item
* **Method & Endpoint:** `PATCH /api/officer/found-items/{id}/verify`
* **Access:** `Lost & Found Officer`
* **Request JSON:** `{ "storageBinCode": "BIN-A3" }`
* **Response (`200 OK`):** `{ "foundItemId": 18, "status": "Available", "storageBinCode": "BIN-A3", "checkedByUserId": 2, "checkedAt": "2026-12-22T12:00:00Z" }`
* **Errors:** `400` `"Storage location code is required."`

#### 3. Reject Found Item
* **Method & Endpoint:** `PATCH /api/officer/found-items/{id}/reject`
* **Access:** `Lost & Found Officer`
* **Request JSON:** `{ "rejectionNote": "Duplicate submission." }`
* **Response (`200 OK`):** `{ "foundItemId": 18, "status": "Rejected", "rejectionNote": "Duplicate submission.", "checkedAt": "2026-12-22T12:05:00Z" }`
* **Errors:** `400` missing `rejectionNote`.

---

### US-08: Match Lost and Found Items
#### 1. Get Suggested Matches
* **Method & Endpoint:** `GET /api/officer/found-items/{id}/suggested-matches`
* **Access:** `Lost & Found Officer`
* **Response (`200 OK`):** Ranked list of `Open` lost reports in the same category, prioritizing matching location and nearby dates.

#### 2. Confirm Match
* **Method & Endpoint:** `POST /api/officer/matches`
* **Access:** `Lost & Found Officer`
* **Request JSON:** `{ "lostReportId": 45, "foundItemId": 18 }`
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Match confirmed successfully.",
  "data": {
    "matchId": 7,
    "lostReportId": 45,
    "foundItemId": 18,
    "lostReportStatus": "Matched",
    "matchedAt": "2026-12-22T13:00:00Z"
  }
}
```
* **Errors:** `409` if lost report is `Resolved`/`Cancelled` or already matched, or found item is not `Available`.

---

### US-09: Submit Ownership Claim
* **Method & Endpoint:** `POST /api/claims`
* **Access:** `Campus User`
* **Request JSON:**
```json
{
  "foundItemId": 18,
  "proofDescription": "It has a small white tape with my initials AK near the plug.",
  "contactPhone": "+251911223344"
}
```
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Claim submitted successfully.",
  "data": {
    "claimId": 31,
    "foundItemId": 18,
    "status": "Pending",
    "submittedAt": "2026-12-22T13:30:00Z"
  }
}
```
* **Errors:** `400` `proofDescription` `< 15` characters or missing phone · `409` `"You already have an active claim for this item."` · `409` item is not `Available`.

---

### US-10: Review Claims
#### 1. Get Pending Claims (Side-by-Side)
* **Method & Endpoint:** `GET /api/officer/claims/pending`
* **Access:** `Lost & Found Officer`
* **Response (`200 OK`):** Array of `Pending` claims including `proofDescription`, `contactPhone`, `claimantName`, and the found item's `privateDetails`.

#### 2. Approve Claim (Transactional)
* **Method & Endpoint:** `PATCH /api/officer/claims/{id}/approve`
* **Access:** `Lost & Found Officer`
* **Request Body:** *(none)*
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Claim approved and other pending claims rejected.",
  "data": {
    "claimId": 31,
    "status": "Approved",
    "itemStatus": "Claimed",
    "autoRejectedCount": 2,
    "reviewedAt": "2026-12-22T14:00:00Z"
  }
}
```
* **Note:** Other `Pending` claims on the same item are automatically set to `Rejected` with reason `"Approved for another verified claimant."`

#### 3. Reject Claim
* **Method & Endpoint:** `PATCH /api/officer/claims/{id}/reject`
* **Access:** `Lost & Found Officer`
* **Request JSON:** `{ "rejectionReason": "Proof details do not match item description." }`
* **Response (`200 OK`):** `{ "claimId": 32, "status": "Rejected", "rejectionReason": "...", "reviewedAt": "2026-12-22T14:02:00Z" }`
* **Errors:** `400` `"Rejection reason is required."`

---

### US-11: Record Item Handover
* **Method & Endpoint:** `POST /api/officer/handovers`
* **Access:** `Lost & Found Officer`
* **Request JSON:**
```json
{
  "claimId": 31,
  "idDocumentType": "Campus ID",
  "idDocumentNumber": "HU/1063/15",
  "notes": "Collected in person with valid ID."
}
```
* **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Item handover recorded successfully.",
  "data": {
    "handoverId": 14,
    "claimId": 31,
    "itemStatus": "Returned",
    "lostReportStatus": "Resolved",
    "handedOverAt": "2026-12-22T15:00:00Z"
  }
}
```
* **Errors:** `400` `"An approved claim is required before handover."` · `409` duplicate handover on already `Returned` item.

---

### US-12: View Personal Dashboard
* **Method & Endpoint:** `GET /api/my-activity`
* **Access:** Authenticated (returns only the logged-in user's records)
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Personal activity loaded successfully.",
  "data": {
    "lostReports": [
      {
        "lostReportId": 45,
        "referenceCode": "LR-2026-000045",
        "title": "Black HP Laptop Charger",
        "categoryName": "Electronics",
        "locationName": "Main Library",
        "dateLost": "2026-12-20",
        "status": "Matched",
        "isMatched": true,
        "matchNotice": "A potential match has been recorded by the Lost & Found Office.",
        "createdAt": "2026-12-22T10:15:00Z"
      }
    ],
    "foundReports": [
      {
        "foundItemId": 18,
        "referenceCode": "FI-2026-000018",
        "title": "Black HP Laptop Charger",
        "categoryName": "Electronics",
        "locationName": "Main Library",
        "dateFound": "2026-12-20",
        "status": "Pending Verification",
        "createdAt": "2026-12-22T10:20:00Z"
      }
    ],
    "claims": [
      {
        "claimId": 31,
        "foundItemId": 18,
        "foundItemTitle": "Black HP Laptop Charger",
        "status": "Approved",
        "submittedAt": "2026-12-22T13:30:00Z",
        "storageBinCode": "BIN-A3",
        "pickupInstructions": "Visit the Haramaya University Lost & Found Office with your Campus ID to collect this item.",
        "rejectionReason": null
      }
    ]
  },
  "errors": null
}
```
* **Rules:** Only the authenticated caller's records are returned. `storageBinCode` and `pickupInstructions` are populated only for `Approved` claims; `rejectionReason` is populated only for `Rejected` claims. `privateDetails` is never returned.

---

### US-13: Manage Users and Reference Data
* **Access:** `System Administrator` only

| Method & Endpoint | Request Body | Success & Key Errors |
| :--- | :--- | :--- |
| `GET /api/admin/users` | *(none)* | `200` List of users with `userId`, `fullName`, `email`, `phoneNumber`, `roleId`, `roleName`, `isActive`, `createdAt` (never `passwordHash`) · `403` non-admin |
| `PATCH /api/admin/users/{id}` | `{ "roleId": 2, "isActive": true }` | `200` Updated user account with the same fields as `GET` · `400` invalid `roleId` · `403` non-admin · `404` user not found |
| `GET /api/admin/categories` | *(none)* | `200` All categories (active & inactive) |
| `POST /api/admin/categories` | `{ "name": "Electronics" }` | `201` Created · `409` `"Name already exists."` |
| `PUT /api/admin/categories/{id}` | `{ "name": "Electronics", "isActive": false }` | `200` Updated · `409` `"Name already exists."` |
| `DELETE /api/admin/categories/{id}` | *(none)* | `200` Deleted (if unused) · `409` In use — deactivate instead |
| `GET /api/admin/locations` | *(none)* | `200` All campus locations (active & inactive) |
| `POST /api/admin/locations` | `{ "name": "Main Library" }` | `201` Created · `409` `"Name already exists."` |
| `PUT /api/admin/locations/{id}` | `{ "name": "Main Library", "isActive": false }` | `200` Updated · `409` `"Name already exists."` |
| `DELETE /api/admin/locations/{id}` | *(none)* | `200` Deleted (if unused) · `409` In use — deactivate instead |

---

### US-14: Generate Reports
* **Method & Endpoint:** `GET /api/reports/summary?startDate=2026-11-01&endDate=2026-12-22`
* **Access:** `Lost & Found Officer` or `System Administrator`
* **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Summary report generated.",
  "data": {
    "totalLostReports": 40,
    "totalVerifiedFoundItems": 30,
    "totalReturnedItems": 18,
    "recoveryRatePercent": 60.0,
    "byCategory": [
      { "categoryName": "Electronics", "lostCount": 15, "foundCount": 12, "returnedCount": 8 }
    ],
    "byLocation": [
      { "locationName": "Main Library", "lostCount": 10, "foundCount": 9, "returnedCount": 5 }
    ],
    "agingUnclaimedItems": [
      {
        "foundItemId": 4,
        "referenceCode": "FI-2026-000004",
        "title": "Blue Water Bottle",
        "storageBinCode": "BIN-B2",
        "dateFound": "2026-11-10",
        "daysSinceFound": 42
      }
    ]
  }
}
```
* **Errors:** `400` `"Start date must be on or before end date."`

---

## 5. Parallel Mock-to-Live Workflow
1. **Frontend** sets `VITE_USE_MOCK_API=true` in `.env.development` and returns matching JSON from `frontend/src/api/mocks/`.
2. **Backend** implements the endpoint, verifies it in `/swagger`, and merges the PR into `backend`.
3. **Integration:** Frontend switches that module to the live ASP.NET Core API and both teams verify all 3 Mini-SRS acceptance criteria together.