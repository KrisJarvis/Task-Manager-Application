# TaskFlow — Task Management Application

A full-stack task management application with a modern, premium UI. Built with **FastAPI** (Python), **Next.js** (React), and **PostgreSQL**.

![Tech Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![Tech Stack](https://img.shields.io/badge/Frontend-Next.js-000000?style=flat-square&logo=next.js)
![Tech Stack](https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=flat-square&logo=postgresql)
![Tech Stack](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC?style=flat-square&logo=tailwindcss)
![Tech Stack](https://img.shields.io/badge/UI-MUI-007FFF?style=flat-square&logo=mui)

---

## ✨ Features

### Core
- **Task CRUD** — Create, read, update, and delete tasks with title, description, status, priority, and due date
- **JWT Authentication** — Secure signup/login with hashed passwords and token-based auth
- **User Isolation** — Users can only view and modify their own tasks
- **Search & Sort** — Search tasks by title, sort by due date / priority / created date
- **Filtering & Pagination** — Filter by status and priority with paginated results
- **Responsive Design** — Works on mobile, tablet, and desktop

### Bonus
- 🔐 **Role-Based Access** — Admin role can view all users' tasks
- ⚡ **Real-Time Updates** — WebSocket-powered live task updates
- 🎯 **Optimistic UI** — Instant UI updates with rollback on failure
- 📎 **File Attachments** — Upload images and documents to tasks
- 📋 **Activity Log** — Full history of changes per task
- 🐳 **Dockerized Setup** — One-command local deployment with Docker Compose
- 🔄 **CI Pipeline** — GitHub Actions runs tests on every push
- 🌙 **Dark Mode** — Theme toggle with persisted preference

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.12, FastAPI, SQLAlchemy (async), Alembic |
| **Frontend** | Next.js 14+ (App Router), React 18 |
| **Database** | PostgreSQL 16 |
| **Styling** | Tailwind CSS + MUI Material UI |
| **Font** | Plus Jakarta Sans |
| **Auth** | JWT (python-jose), bcrypt (passlib) |
| **Real-time** | WebSocket (native) |
| **Testing** | pytest + httpx (backend) |
| **DevOps** | Docker, Docker Compose, GitHub Actions |

---

## 📋 Prerequisites

- **Docker & Docker Compose** (recommended) — [Install Docker](https://docs.docker.com/get-docker/)

**Or for local development:**
- Python 3.12+
- Node.js 20+
- PostgreSQL 16+

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd "Task Management Application"

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up --build

# The app will be available at:
# Frontend: http://localhost:3000
# Backend:  http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Local Development

#### 1. Database Setup
```bash
# Create a PostgreSQL database
createdb taskmanager
```

#### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate    # Linux/Mac
# venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Copy and configure .env
cp ../.env.example ../.env
# Edit .env with your database credentials

# Run migrations
alembic upgrade head

# Start the server
uvicorn app.main:app --reload --port 8000
```

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

#### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs (Swagger UI)
- **Alternative API Docs**: http://localhost:8000/redoc (ReDoc)

---

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_DB` | Database name | `taskmanager` |
| `POSTGRES_USER` | Database user | `postgres` |
| `POSTGRES_PASSWORD` | Database password | — |
| `DATABASE_URL` | Full connection string | — |
| `SECRET_KEY` | JWT signing secret (min 32 chars) | — |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token TTL | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token TTL | `7` |
| `CORS_ORIGINS` | Allowed frontend origins | `["http://localhost:3000"]` |
| `UPLOAD_DIR` | File upload directory | `./uploads` |
| `NEXT_PUBLIC_API_URL` | Backend URL for frontend | `http://localhost:8000` |

See [.env.example](.env.example) for a complete template.

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login and get tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (clear tokens) |
| GET | `/api/auth/me` | Get current user info |

### Tasks (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks` | List tasks (with filters) |
| GET | `/api/tasks/{id}` | Get a single task |
| PATCH | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

**Query Parameters for GET /api/tasks:**
- `status` — Filter: `todo`, `in_progress`, `done`
- `priority` — Filter: `low`, `medium`, `high`, `urgent`
- `search` — Search by title
- `sort_by` — Sort: `created_at`, `due_date`, `priority`, `title`
- `sort_order` — Order: `asc`, `desc`
- `page` — Page number (default: 1)
- `page_size` — Items per page (default: 10, max: 50)

### Attachments (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tasks/{id}/attachments` | Upload a file |
| GET | `/api/tasks/{id}/attachments` | List attachments |
| GET | `/api/attachments/{id}/download` | Download a file |
| DELETE | `/api/attachments/{id}` | Delete an attachment |

### Admin (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/tasks` | List all users' tasks |
| GET | `/api/admin/users` | List all users |

### WebSocket

| Protocol | Endpoint | Description |
|----------|----------|-------------|
| WS | `/api/ws?token={jwt}` | Real-time task updates |

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

Tests include:
- **Auth tests** — Signup, login, and protected route validation
- **Task CRUD tests** — Create, list, and pagination
- **Authorization tests** — User isolation (can't access other users' tasks)

---

## 📁 Project Structure

```
Task Management Application/
├── backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── main.py            # App entry point
│   │   ├── config.py          # Configuration
│   │   ├── database.py        # Database setup
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── routers/           # API route handlers
│   │   ├── services/          # Business logic
│   │   └── dependencies.py    # Auth dependencies
│   ├── alembic/               # Database migrations
│   ├── tests/                 # Backend tests
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                   # Next.js Frontend
│   ├── app/                   # App Router pages
│   ├── components/            # React components
│   ├── contexts/              # Auth & theme contexts
│   ├── hooks/                 # Custom hooks
│   ├── lib/                   # API client & validators
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci.yml
└── README.md
```

---

## 👤 First User = Admin

The first user to register automatically receives the **admin** role, granting access to the Admin Panel where they can view all users and their tasks. Subsequent users are assigned the regular **user** role.

---

## 📄 License

This project is for educational and demonstration purposes.
