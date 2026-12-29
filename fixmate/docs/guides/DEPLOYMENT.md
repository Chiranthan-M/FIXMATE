# FixMate Production Deployment Guide

This guide details deployment options for hosting FixMate on Node.js + Django servers or cloud platforms.

---

## 1. Local Production Architecture

FixMate runs two lightweight concurrent services:
1. **Frontend Server (`server.js`)**: Runs on port 3000. Serves `frontend/dist/` and proxies `/api/*` requests to port 8000.
2. **Django Backend (`backend/manage.py`)**: Runs on port 8000. Serves REST API endpoints and SQLite/PostgreSQL database.

### Starting Local Services:
```powershell
# 1. Start Django Backend
python backend/manage.py runserver 127.0.0.1:8000

# 2. In a separate terminal, start Production Server
node server.js
```
The app is immediately accessible at `http://localhost:3000`.

---

## 2. Production Build Commands

```powershell
# Compile Frontend
cd frontend
npm run build

# Run Model Package Unit Tests
cd ..
npm test

# Run Django Backend Tests
python backend/manage.py test api
```

---

## 3. Cloud Deployment (Vercel + Supabase / Railway)

1. **Frontend (Vercel):**
   - Keep **Root Directory** as `.` (`fixmate` repo root) — `[vercel.json](../../vercel.json)` runs `npm --prefix frontend install`, `npm --prefix frontend run build`, and publishes `frontend/dist` with SPA history rewrites while `[.vercelignore](../../.vercelignore)` excludes `backend/`, `docs/`, `scripts/`, and `archive/`.
   - Optional: set `VITE_API_URL` in Vercel Environment Variables to your hosted Django origin (e.g. `https://your-api.up.railway.app`) so `/api/*` requests connect to the backend; otherwise the frontend runs in offline catalog mode.
2. **Backend:** Deploy Django with Gunicorn/Uvicorn on Railway, Render, or AWS ECS connected to a managed PostgreSQL database. Set `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` accordingly.
