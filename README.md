# Prakalp PM

> A full-stack **Task & Project Management System** built with Node.js + Express on the backend and Vite + React on the frontend.

Prakalp PM lets teams create projects, assign and track tasks, collaborate through comments, and monitor progress through role-aware dashboards — all secured with JWT-based authentication and role-based access control.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the repository](#1-clone-the-repository)
  - [2. Backend setup](#2-backend-setup)
  - [3. Frontend setup](#3-frontend-setup)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [API Overview](#api-overview)
- [User Roles](#user-roles)
- [Database Schema](#database-schema)
- [SOLID Principles](#solid-principles)
- [Optional: Docker](#optional-docker)

---

## Features

### Authentication & Security
- User registration and login via form-encoded requests
- JWT-based auth — token issued in the `Authorization` response header
- Password hashing with argon2
- Role-based access control (RBAC) across all protected routes
- Auto-logout on 401 from any API call

### Project Management
- Create, update, and delete projects
- Set project status: `PLANNED`, `ACTIVE`, or `COMPLETED`
- Add and remove members individually or in bulk
- View all projects you are a member of or have created

### Task Management
- Create tasks within projects with title, description, priority, status, and due date
- Assign tasks to project members
- Update task status: `PENDING`, `IN_PROGRESS`, `COMPLETED`
- Filter and search tasks by priority and status

### Comments
- Add, edit, and delete comments on any task
- Comments display author name and timestamp

### Dashboards (role-layered)
| Role | Sections visible |
|---|---|
| User | My task stats (`/api/dashboard/me`) |
| Project Manager | Project dashboard + team performance (per project picker) + my task stats |
| Admin | System overview + project dashboard + team performance + my task stats |

### Admin Panel
- View and search all registered users
- Change user roles individually or in bulk
- Delete users individually or in bulk

### Activity Log
- Every significant action (task created, comment added, status changed) is logged
- Activity feed visible on each task detail page

---

## Tech Stack

### Backend (`prakalp-server`)
| Concern | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT + argon2 |
| Validation | Zod |
| API Docs | Swagger / OpenAPI (`/api-docs`) |
| Architecture | SOLID — service layer, repository pattern, dependency injection |

### Frontend (`prakalp-client`)
| Concern | Technology |
|---|---|
| Build tool | Vite |
| UI library | React 18 |
| Routing | React Router v6 |
| State & data fetching | Redux Toolkit + RTK Query |
| Styling | Custom CSS Modules (no Tailwind / Bootstrap) |
| Fonts | Syne (display) + DM Sans (body) |

---

## Project Structure

```
prakalp-pm
├── docs
│   └── schema_erd_diagram.pdf
├── notes
│   ├── Prakalp.postman_collection.json
│   └── specification.json
├── postman
│   └── Prakalp.postman_collection.json
├── prakalp-client
│   ├── src
│   │   ├── app
│   │   │   ├── apiService.js
│   │   │   └── store.js
│   │   ├── components
│   │   │   ├── layout
│   │   │   │   ├── AppLayout.jsx
│   │   │   │   └── AppLayout.module.css
│   │   │   └── ui
│   │   │       ├── index.jsx
│   │   │       ├── NotFound.module.css
│   │   │       ├── NotFoundPage.jsx
│   │   │       └── ui.module.css
│   │   ├── features
│   │   │   ├── admin
│   │   │   │   ├── Admin.module.css
│   │   │   │   └── AdminPage.jsx
│   │   │   ├── auth
│   │   │   │   ├── Auth.module.css
│   │   │   │   ├── authSlice.js
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── RegisterPage.jsx
│   │   │   ├── dashboard
│   │   │   │   ├── Dashboard.module.css
│   │   │   │   └── DashboardPage.jsx
│   │   │   ├── projects
│   │   │   │   ├── ProjectDetail.module.css
│   │   │   │   ├── ProjectDetailPage.jsx
│   │   │   │   ├── Projects.module.css
│   │   │   │   └── ProjectsPage.jsx
│   │   │   └── tasks
│   │   │       ├── TaskDetail.module.css
│   │   │       ├── TaskDetailPage.jsx
│   │   │       ├── Tasks.module.css
│   │   │       └── TasksPage.jsx
│   │   ├── styles
│   │   │   └── global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
├── prakalp-server
│   ├── generated
│   │   └── prisma
│   │       ├── internal
│   │       │   ├── class.ts
│   │       │   ├── prismaNamespace.ts
│   │       │   └── prismaNamespaceBrowser.ts
│   │       ├── models
│   │       │   ├── ActivityLog.ts
│   │       │   ├── Comment.ts
│   │       │   ├── Project.ts
│   │       │   ├── ProjectMember.ts
│   │       │   ├── Task.ts
│   │       │   └── User.ts
│   │       ├── browser.ts
│   │       ├── client.ts
│   │       ├── commonInputTypes.ts
│   │       ├── enums.ts
│   │       └── models.ts
│   ├── prisma
│   │   ├── migrations
│   │   │   ├── 20260317091227_init
│   │   │   │   └── migration.sql
│   │   │   ├── 20260321141934_project_end_date_optional
│   │   │   │   └── migration.sql
│   │   │   └── migration_lock.toml
│   │   └── schema.prisma
│   ├── src
│   │   ├── app
│   │   │   ├── lifecycle.ts
│   │   │   └── root.routes.ts
│   │   ├── config
│   │   │   ├── constants.ts
│   │   │   ├── cors.ts
│   │   │   ├── database.ts
│   │   │   ├── logger.ts
│   │   │   ├── rateLimit.ts
│   │   │   └── swagger.ts
│   │   ├── middlewares
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── rbac.middleware.ts
│   │   │   └── validate.middleware.ts
│   │   ├── modules
│   │   │   ├── activity
│   │   │   │   ├── activity.repository.ts
│   │   │   │   ├── activity.routes.ts
│   │   │   │   ├── activity.service.ts
│   │   │   │   └── activity.types.ts
│   │   │   ├── auth
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.repository.ts
│   │   │   │   ├── auth.routes.ts
│   │   │   │   ├── auth.schema.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── auth.types.ts
│   │   │   ├── comment
│   │   │   │   ├── comment.controller.ts
│   │   │   │   ├── comment.repository.ts
│   │   │   │   ├── comment.routes.ts
│   │   │   │   ├── comment.schema.ts
│   │   │   │   └── comment.service.ts
│   │   │   ├── dashboard
│   │   │   │   ├── dashboard.controller.ts
│   │   │   │   ├── dashboard.repository.ts
│   │   │   │   ├── dashboard.routes.ts
│   │   │   │   ├── dashboard.service.ts
│   │   │   │   └── dashboard.types.ts
│   │   │   ├── project
│   │   │   │   ├── project.controller.ts
│   │   │   │   ├── project.mapper.ts
│   │   │   │   ├── project.repository.ts
│   │   │   │   ├── project.routes.ts
│   │   │   │   ├── project.schema.ts
│   │   │   │   ├── project.service.ts
│   │   │   │   └── project.types.ts
│   │   │   └── tasks
│   │   │       ├── task.controller.ts
│   │   │       ├── task.mapper.ts
│   │   │       ├── task.repository.ts
│   │   │       ├── task.routes.ts
│   │   │       ├── task.schema.ts
│   │   │       └── task.service.ts
│   │   ├── utils
│   │   │   ├── errors
│   │   │   │   ├── AppError.ts
│   │   │   │   └── errors.ts
│   │   │   ├── interfaces
│   │   │   │   └── api.ts
│   │   │   ├── scripts
│   │   │   │   └── clearDB.ts
│   │   │   └── assert.ts
│   │   ├── app.ts
│   │   ├── express.d.ts
│   │   └── server.ts
│   ├── tests
│   │   └── handlers
│   │       └── user.test.ts
│   ├── .env
│   ├── .env.example
│   ├── jest.config.js
│   ├── package-lock.json
│   ├── package.json
│   ├── prisma.config.ts
│   ├── tsconfig.json
│   └── tsconfig.tsbuildinfo
├── .gitignore
├── README.md
└── script.js
```

---

## Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher (comes with Node.js)
- [Git](https://git-scm.com/)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ThePhoenix08/prakalp-pm.git
cd prakalp-pm
```

---

### 2. Backend setup

```bash
cd prakalp-server
```

**Install dependencies:**
```bash
npm install
```

**Configure environment variables:**
```bash
cp .env.example .env
```

Edit `.env` — see [Environment Variables](#environment-variables) for the full list.

**Run Prisma migrations to set up the database:**
```bash
npx prisma migrate dev --name init
```

**Generate the Prisma client:**
```bash
npx prisma generate
```

*(Optional) Seed the database:*
```bash
npm run seed
```

---

### 3. Frontend setup

Open a new terminal:

```bash
cd prakalp-client
```

**Install dependencies:**
```bash
npm install
```

**Configure environment variables:**
```bash
cp .env.example .env
```

Set `VITE_API_URL` to your backend URL (default `http://localhost:3000`).

---

## Environment Variables

### Backend — `prakalp-server/.env`

```env
# Server
PORT=3000
NODE_ENV=development

# Database (Prisma PostgreSQL connection string)
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/prakalp_db"

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### Frontend — `prakalp-client/.env`

```env
# Point to your running backend
VITE_API_URL=http://localhost:3000
```

---

## Running the App

### Backend

```bash
# Development (with hot-reload via nodemon)
cd prakalp-server
npm run dev

# Production
npm start
```

Server starts at `http://localhost:3000`
Swagger docs available at `http://localhost:3000/api-docs`

---

### Frontend

```bash
# Development
cd prakalp-client
npm run dev

# Production build
npm run build
npm run preview
```

Frontend dev server starts at `http://localhost:5173`

---

### Running both together (from the root)

If a root-level `package.json` with concurrently is set up:

```bash
npm run dev
```

Otherwise open two terminals and run each independently as shown above.

---

## API Overview

All protected routes require the `Authorization: Bearer <token>` header.

| Group | Method | Endpoint | Auth | Description |
|---|---|---|---|---|
| **Auth** | POST | `/api/auth/register` | Public | Register a new user |
| | POST | `/api/auth/login` | Public | Login, returns token in `Authorization` header |
| | GET | `/api/auth/me` | Any | Get logged-in user profile |
| | GET | `/api/auth/users` | Admin | List all users |
| | PATCH | `/api/auth/users/:id/role` | Admin | Change a user's role |
| | DELETE | `/api/auth/users/:id` | Admin | Delete a user |
| | DELETE | `/api/auth/bulk/users` | Admin | Bulk delete users |
| | PATCH | `/api/auth/bulk/users/role` | Admin | Bulk role change |
| **Projects** | GET | `/api/project` | Any | List projects |
| | POST | `/api/project` | PM / Admin | Create project |
| | GET | `/api/project/:id` | Any | Project detail |
| | PATCH | `/api/project/:id` | PM / Admin | Update project |
| | DELETE | `/api/project/:id` | PM / Admin | Delete project |
| | POST | `/api/project/:id/members` | PM / Admin | Add member |
| | DELETE | `/api/project/:id/members/:userId` | PM / Admin | Remove member |
| | POST | `/api/project/:id/members/bulk` | PM / Admin | Bulk add members |
| **Tasks** | GET | `/api/tasks` | Any | List tasks (filter by query params) |
| | POST | `/api/tasks` | PM / Admin | Create task |
| | GET | `/api/tasks/:id` | Any | Task detail |
| | PATCH | `/api/tasks/:id` | Any | Update task (status, etc.) |
| | DELETE | `/api/tasks/:id` | PM / Admin | Delete task |
| **Comments** | GET | `/api/comments/task/:taskId` | Any | Get comments for a task |
| | POST | `/api/comments` | Any | Add a comment |
| | PATCH | `/api/comments/:id` | Any | Edit a comment |
| | DELETE | `/api/comments/:id` | Any | Delete a comment |
| **Dashboard** | GET | `/api/dashboard/me` | Any | My task stats |
| | GET | `/api/dashboard/admin` | Admin | System-wide stats |
| | GET | `/api/dashboard/project/:id` | PM / Admin | Project dashboard |
| | GET | `/api/dashboard/project/:id/team` | PM / Admin | Team performance |
| **Activity** | GET | `/api/activity/:entity/:entityId` | Any | Activity log for an entity |

Full interactive documentation is available at `/api-docs` once the server is running.

---

## User Roles

| Role | Permissions |
|---|---|
| `USER` | View and update own tasks, add comments, view personal dashboard |
| `PROJECT_MANAGER` | All of the above + create/manage projects, create/assign tasks, view project dashboards and team performance |
| `ADMIN` | All of the above + manage all users, roles, and system-wide settings, view admin dashboard |

---

## Database Schema

Six tables backed by PostgreSQL, managed via Prisma:

```
users
  └──< projects         (one user creates many projects)
  └──< project_members  (many-to-many with projects)
  └──< tasks            (assigned user, nullable)
  └──< comments
  └──< activity_logs

projects
  └──< project_members
  └──< tasks
        └──< comments
```

Enums used: `Role`, `ProjectStatus`, `TaskPriority`, `TaskStatus`.

All cascade deletes are set so removing a project removes its tasks, comments, and member entries automatically.

---

## SOLID Principles

The backend architecture explicitly follows SOLID principles as required by the BRD:

| Principle | Implementation |
|---|---|
| **S** — Single Responsibility | Each controller handles one resource; services contain only business logic; repositories handle only data access |
| **O** — Open/Closed | Service interfaces can be extended without modifying existing route handlers |
| **L** — Liskov Substitution | Repository implementations can be swapped (e.g. mock repos for testing) without changing service code |
| **I** — Interface Segregation | Auth, project, task, comment, dashboard, and activity concerns are split into separate modules |
| **D** — Dependency Inversion | Services depend on repository interfaces, not concrete Prisma calls; injected at the controller level |

---

## License

This project was built as a college assignment submission. All rights reserved by the author.

---

<p align="center">Built by <a href="https://github.com/ThePhoenix08">ThePhoenix08</a></p>