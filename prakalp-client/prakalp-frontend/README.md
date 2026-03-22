# Prakalp Frontend

A production-grade React frontend for the Prakalp Task & Project Management System.

## Stack
- **Vite** + **React 18**
- **React Router v6** — client-side routing with protected routes
- **Redux Toolkit** + **RTK Query** — state management & API layer
- **Custom CSS Modules** — no Tailwind/Bootstrap (per BRD requirement)

## Project Structure
```
src/
├── app/
│   ├── apiService.js      # RTK Query — all API endpoints
│   └── store.js           # Redux store
├── features/
│   ├── auth/              # Login, Register, authSlice
│   ├── dashboard/         # User & Manager dashboards
│   ├── projects/          # Projects list + detail
│   ├── tasks/             # Tasks board/list + detail
│   └── admin/             # Admin user management
├── components/
│   ├── layout/            # AppLayout + sidebar
│   └── ui/                # Shared components (Button, Modal, Badge, etc.)
└── styles/
    └── global.css         # Design system CSS variables
```

## Setup

1. **Install dependencies**
```bash
npm install
```

2. **Configure API URL**
```bash
cp .env.example .env
# Edit .env and set VITE_API_URL to your backend
```

3. **Run dev server**
```bash
npm run dev
```

4. **Build for production**
```bash
npm run build
```

## API Endpoints Used

### Auth (public)
- `POST /api/auth/register` — register with name, email, password, role
- `POST /api/auth/login` — login, token returned in `Authorization` header

### Auth (protected)
- `GET /api/auth/users` — list all users (Admin)
- `PATCH /api/auth/users/:id/role` — change user role (Admin)
- `DELETE /api/auth/users/:id` — delete user (Admin)
- `DELETE /api/auth/bulk/users` — bulk delete users (Admin)
- `PATCH /api/auth/bulk/users/role` — bulk role change (Admin)

### Projects
- `GET /api/project` — list projects
- `POST /api/project` — create project
- `GET /api/project/:id` — project detail
- `PATCH /api/project/:id` — update project
- `DELETE /api/project/:id` — delete project
- `POST /api/project/:id/members` — add member
- `DELETE /api/project/:id/members/:userId` — remove member
- `POST /api/project/:id/members/bulk` — bulk add members

### Tasks
- `GET /api/tasks` — all tasks
- `GET /api/tasks/my` — my tasks
- `GET /api/tasks/:id` — task detail
- `POST /api/tasks` — create task
- `PATCH /api/tasks/:id` — update task
- `DELETE /api/tasks/:id` — delete task

### Comments
- `GET /api/comments/task/:taskId` — task comments
- `POST /api/comments` — create comment

### Dashboard
- `GET /api/dashboard/user` — user dashboard stats
- `GET /api/dashboard/manager` — manager dashboard stats

### Activity
- `GET /api/activity/:entity/:entityId` — entity activity log

## Roles
- **USER** — view/update own tasks, add comments, user dashboard
- **PROJECT_MANAGER** — full project/task management, manager dashboard
- **ADMIN** — all above + user management panel
