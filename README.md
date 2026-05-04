<div align="center">

<br/>

```
████████╗ █████╗ ███████╗██╗  ██╗███████╗██╗      ██████╗ ██╗    ██╗
╚══██╔══╝██╔══██╗██╔════╝██║ ██╔╝██╔════╝██║     ██╔═══██╗██║    ██║
   ██║   ███████║███████╗█████╔╝ █████╗  ██║     ██║   ██║██║ █╗ ██║
   ██║   ██╔══██║╚════██║██╔═██╗ ██╔══╝  ██║     ██║   ██║██║███╗██║
   ██║   ██║  ██║███████║██║  ██╗██║     ███████╗╚██████╔╝╚███╔███╔╝
   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝     ╚══════╝ ╚═════╝  ╚══╝╚══╝
```

### Enterprise-Grade Team Task Management Platform

[![Node.js](https://img.shields.io/badge/Node.js-v22-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)](https://postgresql.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express)](https://expressjs.com)
[![Railway](https://img.shields.io/badge/Deployed_on-Railway-0B0D0E?style=flat-square&logo=railway)](https://railway.app)
[![License](https://img.shields.io/badge/License-MIT-gold?style=flat-square)](LICENSE)

<br/>

**[Live Demo](https://taskflow.up.railway.app)** · **[Report Bug](https://github.com/JejureVidya/team-task-manager/issues)** · **[Request Feature](https://github.com/JejureVidya/team-task-manager/issues)**

<br/>

![TaskFlow Dashboard Preview](https://via.placeholder.com/900x500/0a1628/e8b831?text=TaskFlow+Dashboard)

</div>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Role-Based Access Control](#role-based-access-control)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment Guide](#deployment-guide)
- [Application Flow](#application-flow)
- [Design System](#design-system)
- [Contributing](#contributing)

---

## About the Project

TaskFlow is a full-stack collaborative task management platform built for modern engineering teams. It solves the core problem of scattered team communication and untracked work — bringing projects, tasks, team members, and progress analytics into one clean, fast interface.

Think of it as a lightweight alternative to Jira or Asana, but built from scratch with a clean codebase you can understand, extend, and own completely.

**Why I built this:**
Most task managers are either too simple (basic to-do lists) or too complex (enterprise tools with 200 settings nobody uses). TaskFlow hits the sweet spot — powerful enough for real teams, simple enough to onboard in minutes.

---

## Key Features

### User Management
- Secure signup and login with JWT authentication
- Bcrypt password hashing with salt rounds
- Token expiry and automatic session management
- User avatars with initials-based generation

### Project Management
- Create unlimited projects with custom color schemes
- Project creator automatically becomes Admin
- Admin can invite members by email
- Admin can promote/demote members or remove them
- Real-time member count and task count on project cards

### Task Management
- Full CRUD for tasks with rich metadata
- Title, description, due date, priority (Low/Medium/High)
- Status workflow: `To Do → In Progress → Done`
- Assign tasks to any project member
- Sub-tasks with completion progress tracking
- Task comments with threaded discussions
- Time tracking with estimated vs. logged hours comparison
- Color-coded priority labels on every view

### Dashboard & Analytics
- Live overview with 4 key metrics (Total, In Progress, Completed, Overdue)
- Visual task distribution bar with percentage breakdown
- Team performance tracker with per-member progress bars
- Recent tasks table with sortable columns
- Project-level analytics with velocity charts and burndown data
- Member contribution table with completion rates

### Advanced Features
- Kanban board with 3-column drag-style layout (To Do / In Progress / Done)
- Monthly calendar view with color-coded task pills by priority
- Global search with keyboard shortcut (⌘K / Ctrl+K)
- Real-time notifications with read/unread state
- Activity log per project showing all team actions
- Task watcher system — subscribe to updates on any task

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 | Component-based UI with hooks |
| **Build Tool** | Vite | Lightning-fast dev server and bundler |
| **Routing** | React Router v6 | Client-side navigation |
| **HTTP Client** | Axios | API calls with interceptors |
| **Backend** | Node.js + Express | REST API server |
| **Database** | PostgreSQL 16 | Relational data with ACID compliance |
| **Auth** | JWT + bcryptjs | Stateless authentication |
| **Validation** | express-validator | Request body validation |
| **Dev Server** | Nodemon | Auto-restart on file changes |
| **Deployment** | Railway | Full-stack cloud hosting |
| **Fonts** | Playfair Display, DM Sans | Premium typography pair |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT BROWSER                              │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                     REACT APPLICATION                        │    │
│  │                                                              │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │    │
│  │  │   Login  │  │Dashboard │  │ Projects │  │Analytics │   │    │
│  │  │  Signup  │  │          │  │  Detail  │  │ Calendar │   │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │               React Context (AuthContext)             │   │    │
│  │  │         Stores JWT token + user object in memory      │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │              Axios API Layer (src/api/index.js)       │   │    │
│  │  │   Attaches Bearer token · Handles 401 redirects       │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                              │  HTTPS Requests                       │
└──────────────────────────────┼──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         EXPRESS SERVER                               │
│                         (Node.js / Railway)                          │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                        MIDDLEWARE                            │    │
│  │   cors()  ──  express.json()  ──  authMiddleware (JWT)      │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐   │
│  │  /auth   │ │/projects │ │  /tasks  │ │/analytics│ │/search │   │
│  │          │ │          │ │          │ │          │ │        │   │
│  │ signup   │ │  CRUD    │ │  CRUD    │ │ project  │ │ global │   │
│  │ login    │ │ members  │ │ comments │ │  stats   │ │ search │   │
│  │ /me      │ │ labels   │ │ subtasks │ │ velocity │ │        │   │
│  └──────────┘ └──────────┘ │ time log │ └──────────┘ └────────┘   │
│                             │ watchers │                             │
│                             └──────────┘                             │
│                              │                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │              pg (node-postgres) Connection Pool               │   │
│  └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │  SQL Queries
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      POSTGRESQL DATABASE                             │
│                        (Railway Postgres)                            │
│                                                                      │
│  users  ──┬──  project_members  ──┬──  projects                     │
│           │                       │                                  │
│           └──  tasks  ────────────┤                                  │
│                  │                │                                  │
│                  ├──  task_comments                                   │
│                  ├──  time_logs                                       │
│                  ├──  task_labels  ──  labels                        │
│                  └──  task_watchers                                  │
│                                                                      │
│  notifications                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```
┌──────────────────┐         ┌──────────────────────┐        ┌─────────────────┐
│      users       │         │   project_members     │        │    projects     │
├──────────────────┤         ├──────────────────────┤        ├─────────────────┤
│ id (PK)          │◄────────│ user_id (FK)          │───────►│ id (PK)         │
│ name             │         │ project_id (FK)        │        │ name            │
│ email (UNIQUE)   │         │ role (admin|member)    │        │ description     │
│ password (hash)  │         │ joined_at              │        │ color           │
│ avatar_color     │         └──────────────────────┘        │ created_by (FK) │
│ bio              │                                           │ created_at      │
│ created_at       │                                           └─────────────────┘
└──────┬───────────┘                                                   │
       │                                                                │
       │    ┌─────────────────────────────────────────────────────────┘
       │    │
       ▼    ▼
┌─────────────────────────────────────────┐
│                  tasks                  │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ project_id (FK)  ◄── links to project   │
│ title                                   │
│ description                             │
│ due_date                                │
│ estimated_hours                         │
│ priority (low|medium|high)              │
│ status (todo|in_progress|done)          │
│ assigned_to (FK) ◄── nullable user      │
│ created_by (FK)  ◄── user who made it   │
│ parent_task_id (FK) ◄── self-reference  │
│ position                                │
│ created_at                              │
└──────────────────┬──────────────────────┘
                   │
       ┌───────────┼───────────────┬────────────────┐
       ▼           ▼               ▼                ▼
┌────────────┐ ┌──────────┐ ┌──────────────┐ ┌──────────────┐
│task_comments│ │time_logs │ │ task_labels  │ │task_watchers │
├────────────┤ ├──────────┤ ├──────────────┤ ├──────────────┤
│ id (PK)    │ │ id (PK)  │ │ task_id (FK) │ │ task_id (FK) │
│ task_id FK │ │task_id FK│ │label_id (FK) │ │ user_id (FK) │
│ user_id FK │ │user_id FK│ └──────────────┘ └──────────────┘
│ content    │ │ minutes  │         │
│ created_at │ │description│        ▼
│ updated_at │ │logged_at │ ┌──────────────┐
└────────────┘ └──────────┘ │    labels    │
                             ├──────────────┤
                             │ id (PK)      │
                             │ project_id FK│
                             │ name         │
                             │ color        │
                             └──────────────┘
```

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | ❌ | Register a new user |
| `POST` | `/api/auth/login` | ❌ | Login and receive JWT |
| `GET` | `/api/auth/me` | ✅ | Get current user profile |

**Login request body:**
```json
{
  "email": "you@example.com",
  "password": "yourpassword"
}
```

**Login response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Akshay Kale",
    "email": "akshay@example.com"
  }
}
```

---

### Projects

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| `GET` | `/api/projects` | Member | List all user's projects |
| `POST` | `/api/projects` | Any | Create a new project |
| `GET` | `/api/projects/:id` | Member | Get project with tasks and members |
| `PUT` | `/api/projects/:id` | Admin | Update project name/description |
| `DELETE` | `/api/projects/:id` | Admin | Delete project permanently |
| `POST` | `/api/projects/:id/members` | Admin | Add a member by email |
| `DELETE` | `/api/projects/:id/members/:userId` | Admin | Remove a member |

---

### Tasks

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| `GET` | `/api/tasks/my` | Any | All tasks assigned to me |
| `GET` | `/api/tasks/project/:id` | Member | All tasks in a project |
| `POST` | `/api/tasks` | Admin | Create a new task |
| `PUT` | `/api/tasks/:id` | Admin/Member* | Update task |
| `DELETE` | `/api/tasks/:id` | Admin | Delete task |
| `GET` | `/api/tasks/:id/comments` | Member | Get task comments |
| `POST` | `/api/tasks/:id/comments` | Member | Add a comment |
| `GET` | `/api/tasks/:id/subtasks` | Member | Get sub-tasks |
| `POST` | `/api/tasks/:id/subtasks` | Member | Add a sub-task |
| `GET` | `/api/tasks/:id/time` | Member | Get time logs |
| `POST` | `/api/tasks/:id/time` | Member | Log time |

> *Members can only update status on tasks assigned to them

---

### Dashboard & Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard` | Global stats across user's projects |
| `GET` | `/api/analytics/project/:id` | Full analytics for one project |
| `GET` | `/api/analytics/global` | Cross-project health scores |
| `GET` | `/api/calendar?year=&month=` | Tasks by due date for calendar |
| `GET` | `/api/search?q=` | Global search across tasks and projects |
| `GET` | `/api/notifications` | User's notification feed |
| `PUT` | `/api/notifications/read-all` | Mark all notifications as read |

---

## Role-Based Access Control

TaskFlow uses a two-role system scoped per project. A user can be Admin in Project A and a Member in Project B simultaneously.

```
╔══════════════════════════════════════════════════════════════╗
║                    PERMISSION MATRIX                         ║
╠═══════════════════════════════════════╦══════════╦══════════╣
║ Action                                ║  Admin   ║  Member  ║
╠═══════════════════════════════════════╬══════════╬══════════╣
║ View project and its tasks            ║    ✅    ║    ✅    ║
║ Create new tasks                      ║    ✅    ║    ❌    ║
║ Edit any task (all fields)            ║    ✅    ║    ❌    ║
║ Update status of own assigned tasks   ║    ✅    ║    ✅    ║
║ Delete tasks                          ║    ✅    ║    ❌    ║
║ Add/remove project members            ║    ✅    ║    ❌    ║
║ Delete the project                    ║    ✅    ║    ❌    ║
║ Create/manage labels                  ║    ✅    ║    ❌    ║
║ Log time on any task                  ║    ✅    ║    ✅    ║
║ Add comments on tasks                 ║    ✅    ║    ✅    ║
║ Watch / unwatch tasks                 ║    ✅    ║    ✅    ║
║ View analytics                        ║    ✅    ║    ✅    ║
╚═══════════════════════════════════════╩══════════╩══════════╝
```

**How it works in code:**

Every protected route calls a helper that queries `project_members` for the current user's role. The result is either `'admin'`, `'member'`, or `null` (not a member → 403 denied). No JWT claims are trusted for role — the database is the source of truth every request.

```javascript
// src/routes/tasks.js
const getRole = async (projectId, userId) => {
  const r = await pool.query(
    'SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',
    [projectId, userId]
  );
  return r.rows[0]?.role || null;  // null = access denied
};
```

---

## Project Structure

```
team-task-manager/
│
├── backend/                          # Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # PostgreSQL pool + auto table creation
│   │   ├── middleware/
│   │   │   └── auth.js               # JWT verification middleware
│   │   └── routes/
│   │       ├── auth.js               # Signup, login, /me
│   │       ├── projects.js           # Project CRUD + member management
│   │       ├── tasks.js              # Task CRUD with RBAC
│   │       ├── taskExtras.js         # Comments, sub-tasks, time, labels
│   │       ├── dashboard.js          # Aggregated stats query
│   │       ├── analytics.js          # Project and global analytics
│   │       ├── calendar.js           # Tasks by month
│   │       └── notifSearch.js        # Notifications + global search
│   │   └── server.js                 # Express app entry, route wiring
│   ├── .env.example                  # Template for environment config
│   └── package.json
│
├── frontend/                         # React + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js              # Axios instance + all API calls
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Global auth state (user, login, logout)
│   │   ├── components/
│   │   │   ├── Sidebar.jsx           # Vertical navy sidebar with nav + projects
│   │   │   ├── GlobalSearch.jsx      # ⌘K search modal
│   │   │   └── TaskDetailModal.jsx   # Full task detail with tabs
│   │   ├── pages/
│   │   │   ├── Login.jsx             # Split-screen auth page
│   │   │   ├── Signup.jsx            # Registration form
│   │   │   ├── Dashboard.jsx         # Stats, charts, recent tasks
│   │   │   ├── Projects.jsx          # Project card grid
│   │   │   ├── ProjectDetail.jsx     # Tasks, members, activity tabs
│   │   │   ├── Analytics.jsx         # Project analytics charts
│   │   │   └── Calendar.jsx          # Monthly task calendar
│   │   ├── App.jsx                   # Routes + AppLayout (Sidebar + main)
│   │   ├── main.jsx                  # React DOM entry
│   │   └── index.css                 # Royal design system tokens + components
│   ├── index.html
│   ├── vite.config.js                # Proxy /api → backend in dev
│   └── package.json
│
├── README.md                         # This file
├── .gitignore
└── package.json                      # Root convenience scripts
```

---

## Getting Started

### Prerequisites

Make sure you have these installed:

- **Node.js** v18 or higher → [nodejs.org](https://nodejs.org) (download LTS)
- **PostgreSQL** v14 or higher → [postgresql.org/download](https://postgresql.org/download)
- **Git** → [git-scm.com](https://git-scm.com)

Verify your installations:
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
psql --version    # Should show psql (PostgreSQL) 14.x or higher
```

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/JejureVidya/team-task-manager.git
cd team-task-manager
```

---

### Step 2 — Create the database

**Option A — Using SQL Shell (psql):**
```bash
psql -U postgres
```
```sql
CREATE DATABASE team_task_manager;
\q
```

**Option B — Using pgAdmin:**
1. Open pgAdmin 4 from your Start menu
2. Right-click **Databases** → **Create** → **Database**
3. Name it `team_task_manager` → click Save

> The database tables are created **automatically** when the backend starts for the first time. You never need to run any SQL migration files.

---

### Step 3 — Configure the backend

```bash
cd backend
npm install
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux
```

Open `.env` and fill in your values:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/team_task_manager
JWT_SECRET=replace_this_with_any_long_random_string_min_32_chars
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

You should see:
```
✅ Database initialized successfully
🚀 Server running on port 5000
```

---

### Step 4 — Configure the frontend

Open a **second terminal** and keep the backend running:

```bash
cd frontend
npm install
copy .env.example .env.local    # Windows
# cp .env.example .env.local    # Mac/Linux
```

The `.env.local` already has the correct value. No changes needed:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 300ms

  ➜  Local:   http://localhost:5173/
```

---

### Step 5 — Open the app

Navigate to **[http://localhost:5173](http://localhost:5173)** in your browser.

1. Click **Sign up** and create your account
2. Create a new project — you automatically become Admin
3. Add tasks, invite team members, and explore all features!

---

## Environment Variables

### Backend — `backend/.env`

| Variable | Required | Description | Example |
|---|---|---|---|
| `DATABASE_URL` | ✅ | Full PostgreSQL connection string | `postgresql://postgres:pass123@localhost:5432/team_task_manager` |
| `JWT_SECRET` | ✅ | Secret key used to sign JWT tokens. Use a long random string. | `mySuperSecretKey_changeThis_2026` |
| `PORT` | ✅ | Port for the Express server | `5000` |
| `NODE_ENV` | ✅ | `development` or `production` | `development` |
| `FRONTEND_URL` | ❌ | Allowed CORS origin for the frontend | `http://localhost:5173` |

### Frontend — `frontend/.env.local`

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_URL` | ✅ | Base URL for all API calls | `http://localhost:5000/api` |

---

## Deployment Guide

This project is configured for one-click deployment on **[Railway](https://railway.app)**.

### Step 1 — Push to GitHub

```bash
# From the project root
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/team-task-manager.git
git push -u origin main
```

### Step 2 — Build the frontend

The Express server serves the built React app in production. Build it first:

```bash
cd frontend
npm run build
cd ..
git add frontend/dist
git commit -m "Add production build"
git push
```

### Step 3 — Deploy on Railway

1. Go to [railway.app/new](https://railway.app/new) → **Deploy from GitHub**
2. Select your `team-task-manager` repository
3. Click **+ New** → **Database** → **Add PostgreSQL** (Railway sets `DATABASE_URL` automatically)
4. Click your service → **Settings** and configure:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

5. Go to **Variables** tab and add:

```
JWT_SECRET=your_production_secret_minimum_32_characters
NODE_ENV=production
PORT=5000
```

6. Go to **Settings** → **Networking** → **Generate Domain**

Your app is live! 🎉

### Step 4 — Auto-deploys

Every `git push` to `main` automatically triggers a Railway redeploy:

```bash
# Make changes, then:
cd frontend && npm run build && cd ..
git add .
git commit -m "Your change description"
git push
# Railway redeploys automatically within ~60 seconds
```

---

## Application Flow

### Authentication Flow

```
User visits app
      │
      ▼
Is JWT in localStorage?
      │
   Yes│              No
      ▼               ▼
Axios interceptor   Redirect to /login
attaches token
      │
      ▼
Request hits backend
      │
      ▼
authMiddleware verifies JWT
      │
  Valid│           Invalid/Expired
      ▼                  ▼
req.user = decoded    Return 401
token payload
      │
      ▼
Route handler executes    ◄── Axios interceptor catches 401,
                               clears localStorage, redirects to /login
```

### Task Creation Flow (Admin only)

```
Admin clicks "+ Add Task"
      │
      ▼
TaskModal opens (React state)
      │
      ▼
Admin fills: title, description,
due date, priority, assignee
      │
      ▼
POST /api/tasks  {project_id, title, ...}
      │
      ▼
Backend checks: is user Admin of this project?
      │
   Yes│              No
      ▼               ▼
INSERT into tasks   Return 403 Forbidden
      │
      ▼
If assigned_to is set:
INSERT into notifications for assignee
      │
      ▼
Return full task with joined
assignee_name, creator_name
      │
      ▼
Frontend updates task list
(no page reload — React state)
```

### RBAC Check Flow (every protected request)

```
Request arrives at any task/project route
      │
      ▼
authMiddleware: verify JWT → set req.user
      │
      ▼
Route calls getRole(projectId, req.user.id)
      │
      ▼
SELECT role FROM project_members
WHERE project_id = ? AND user_id = ?
      │
   ┌──┴──────────────┬──────────────┐
   ▼                 ▼              ▼
'admin'          'member'         null
   │                 │              │
All actions    Limited actions   403 Forbidden
allowed        (status only)
```

---

## Design System

TaskFlow uses a royal navy and gold color palette inspired by premium enterprise software and financial platforms.

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--navy` | `#0a1628` | Primary brand, sidebar background, headings |
| `--navy2` | `#0f1f3d` | Button hover states |
| `--gold` | `#c9a227` | Accent color, logo mark, borders |
| `--gold2` | `#e8b831` | Gradient highlights |
| `--goldd` | `#92740f` | Gold text on white backgrounds |
| `--goldl` | `#fef3c7` | Gold tint backgrounds |
| `--sage` | `#1a5c3a` | Success / Done status |
| `--crim` | `#8b1a1a` | Error / Overdue / High priority |
| `--white` | `#ffffff` | Card and content backgrounds |
| `--bg` | `#f9fafb` | Page background |

### Typography

| Role | Font | Weight | Usage |
|---|---|---|---|
| Display | Playfair Display | 700 | Page titles, numbers, project names |
| Body | DM Sans | 400–700 | All body text, buttons, labels |
| Mono | System mono | 400 | Code snippets |

### Design Principles

- **White backgrounds** with deep navy accents — clean and professional
- **Left-border badges** (not pill badges) — more formal and corporate
- **2px top rule** on stat cards — like financial dashboard cards
- **Playfair Display numbers** — give metrics a premium editorial feel
- Subtle `box-shadow` on hover, not on rest state — keeps the UI calm
- `letter-spacing: 0.1em` on uppercase labels — prevents visual crowding

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">

Built with care by **Akshay Kale** · [GitHub](https://github.com/JejureVidya) · [LinkedIn](https://linkedin.com/in/akshay-kale)

<br/>

*"Great teams deserve great tools."*

</div>
