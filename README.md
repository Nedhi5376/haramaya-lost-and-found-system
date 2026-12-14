# Haramaya University Lost and Found Item Management System

## Project Overview

The **Lost and Found Item Management System** is a web-based application designed to help the Haramaya University community report lost items, register found items, search for reported items, submit ownership claims, and manage the item recovery process.
The system provides separate functionalities for Campus Users, Lost and Found Officers, and System Administrators.

## Project Team - Group 20

| No. | Team Member | Student ID | Main Responsibility |
|---|---|---|---|
| 1 | Yihune Belay | 1063/15 | Core System, Authentication & Administration |
| 2 | Nedhi Jemal | 5376/16 | Campus User Module |
| 3 | Burka Mahammed | 0260/15 | Officer Verification & Matching |
| 4 | Nejash Anwar | 0855/15 | Claims, Handover & Reports |

## Technology Stack

### Frontend
- React
- JavaScript / TypeScript
- CSS

### Backend
- ASP.NET Core Web API
- C#

### Database
- Microsoft SQL Server
- Entity Framework Core

### Development Tools
- Visual Studio / VS Code
- Git and GitHub
- Postman
- Figma

## System Modules and Responsibilities

### 1. Core System & Administration - Yihune Belay
- Backend project setup and configuration
- Database connection and Entity Framework Core
- User registration and authentication
- Role-Based Authorization
- User Management
- Item Category Management
- Campus Location Management
- Core system integration

### 2. Campus User Module - Nedhi Jemal
- Campus User Dashboard
- Report Lost Item
- Report Found Item
- Search and Filter Found Items
- Found Item Details
- Submit Ownership Claim
- My Activity

### 3. Officer Verification & Matching Module - Burka Mahammed
- Officer Dashboard
- Found Item Verification Queue
- Verify and Reject Found Items
- Storage Bin Code Management
- Lost and Found Item Matching
- Confirm Matches
- Officer Search and Filtering

### 4. Claims, Handover & Reports Module - Nejash Anwar
- Claims Review Queue
- Claim Approval and Rejection
- Automatic Rejection of Other Pending Claims
- Record Physical Handover
- Officer Reports
- Administrator Reports
- Aging Unclaimed Items

## Project Structure

```text
haramaya-lost-and-found-system/
├── frontend/
│   └── React Application
├── backend/
│   └── ASP.NET Core Web API
├── database/
│   └── SQL Scripts and Migrations
├── documentation/
│   └── Project Documentation
└── README.md
```

## Git Collaboration Guidelines
1. Clone the repository before starting development.
2. Create a separate feature branch for your assigned module.
3. Do not directly push unfinished work to the main branch.
4. Commit changes regularly with meaningful commit messages.
5. Create a Pull Request before merging into the main branch.
6. Review code and resolve conflicts together.
7. Test your module before requesting integration.

### Branch Naming

| Member | Branch |
|---|---|
| Yihune Belay | `feature/core-admin` |
| Nedhi Jemal | `feature/campus-user` |
| Burka Mahammed | `feature/officer-verification` |
| Nejash Anwar | `feature/claims-handover-reports` |

## Development Workflow
1. Project Setup
2. Database and Backend Development
3. Frontend Development
4. API Integration
5. Testing and Debugging
6. System Integration
7. Final Demonstration

## Important Note
All implementations must follow the approved Group 20 Mini SRS, database design, business rules, and Haramaya University project guidelines.

---
**Haramaya University - Software Engineering**
**Group 20 | Lost and Found Item Management System**
