# SOVRANO — Production Deployment Guide

## Architecture

```
Vercel (frontend)  →  Render (backend API)  →  Supabase (PostgreSQL + Auth + Storage)
```

---

## 1. Backend → Render

1. Go to **https://render.com** → New → **Web Service**
2. Connect your GitHub repo: `ahmedeissa11/sovrano`
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Instance Type:** Free (or Starter for no spin-down)
4. Environment Variables:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `4000` (Render auto-detects, but set explicitly) |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service-role key |
| `CORS_ORIGIN` | `https://sovrano.vercel.app` (your Vercel URL, set after Step 2) |
| `ADMIN_EMAIL` | `admin@sovrano.local` |
| `ADMIN_PASSWORD` | Your admin password |

5. Deploy. Note the URL: `https://sovrano-api.onrender.com` (example)

---

## 2. Frontend → Vercel

1. Go to **https://vercel.com** → New Project
2. Import repo: `ahmedeissa11/sovrano`
3. Settings (auto-detected from `vercel.json`):
   - **Framework:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Root Directory:** `.` (project root, NOT `server/`)
4. Environment Variables:

| Variable | Value |
|----------|-------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/publishable key |
| `VITE_API_URL` | `https://sovrano-api.onrender.com/api` (your Render URL + `/api`) |

5. Deploy.

---

## 3. Post-Deployment

1. After Vercel deploys, copy your Vercel URL (e.g., `https://sovrano.vercel.app`)
2. Go back to Render → Environment → update `CORS_ORIGIN` to your Vercel URL
3. Redeploy Render (or it auto-restarts)
4. Run `npm run admin:create` on the backend (via Render shell or locally) to ensure the admin user exists

---

## 4. Verify

- Frontend: `https://your-vercel-url.vercel.app/`
- Backend health: `https://your-render-url.onrender.com/api/health`
- Admin login: `https://your-vercel-url.vercel.app/admin/login`
- Storefront: browse products, add to cart, checkout

---

## Quick Reference

| Service | What | Build | Start |
|---------|------|-------|-------|
| Vercel | Frontend (storefront + admin) | `npm run build` | Static (`dist/`) |
| Render | Backend API (Express) | `npm run build` | `npm start` (`node dist/index.js`) |
| Supabase | Database + Auth + Storage | — | — |
