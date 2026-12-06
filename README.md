# Sahan Restaurant — Full-Stack Restaurant Website

> **Taste the Difference.**
> A modern, production-oriented restaurant website with online ordering, customer accounts, an admin dashboard, a REST API, PostgreSQL + Prisma and Supabase Storage.

![Stack](https://img.shields.io/badge/React-Vite-61DAFB) ![Stack](https://img.shields.io/badge/Node-Express-3C873A) ![Stack](https://img.shields.io/badge/PostgreSQL-Prisma-336791) ![Stack](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-c8a24b)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Default Credentials](#default-credentials)
- [REST API](#rest-api)
- [Database Models](#database-models)
- [Deployment](#deployment)
- [Storage / Food Images](#storage--food-images)
- [Security Notes](#security-notes)
- [Troubleshooting](#troubleshooting)

---

## Features

### Customer
- Elegant responsive homepage, about, contact and menu pages.
- Dynamic menu from the database with category filters, search and sorting.
- Food detail pages with quantity selector and stock awareness.
- Persistent shopping cart (survives refresh).
- Checkout for **delivery** or **pickup** with guest or logged-in ordering.
- Orders stored in PostgreSQL with a unique order number and atomic transactions.
- Order confirmation and public **order tracking** by order number + phone.
- Customer registration, login and account page with order history.
- Working contact form saved to the database.

### Admin
- Secure admin login (JWT + role-based authorization).
- Dashboard overview: revenue, orders, customers, food count, pending/completed counts.
- Sales chart (14 days), status breakdown, top-selling items and recent orders.
- Full food management: create, edit, delete, upload images, set price/stock/availability/featured.
- Category management: create, edit, delete (with protection against deleting categories in use).
- Order management: view details, update status, cancel orders.
- Customer management: list customers, order counts, total spend, order history.
- Restaurant settings: name, logo, contact details, address and opening hours (reflected on the storefront).
- Contact message inbox.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, JavaScript, Tailwind CSS, React Router, Axios, React Icons, Recharts |
| Backend | Node.js, Express.js (ESM) |
| Database | PostgreSQL (Supabase compatible) |
| ORM | Prisma |
| Auth | JWT + bcryptjs |
| Validation | Zod |
| Storage | Supabase Storage (local disk fallback for development) |
| Deployment | Netlify (frontend), Render (backend), Supabase (DB + storage) |

---

## Project Structure

```
sahan-restaurant/
├─ backend/
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  └─ seed.js
│  ├─ src/
│  │  ├─ config/        # env, prisma client, supabase
│  │  ├─ controllers/   # request handlers
│  │  ├─ middleware/     # auth, validation, errors, rate limit, upload
│  │  ├─ routes/         # REST route definitions
│  │  ├─ services/       # business logic + DB access
│  │  ├─ utils/          # helpers (jwt, slugify, serialize, errors)
│  │  ├─ validators/     # zod schemas
│  │  ├─ app.js
│  │  └─ server.js
│  ├─ uploads/           # local image uploads (dev fallback)
│  └─ .env.example
├─ frontend/
│  ├─ src/
│  │  ├─ components/  pages/  layouts/  services/  context/  hooks/  utils/
│  │  ├─ App.jsx
│  │  └─ main.jsx
│  ├─ netlify.toml
│  └─ .env.example
├─ docs/API.md
├─ render.yaml
└─ README.md
```

---

## Prerequisites

- Node.js 18+ (20 recommended)
- npm 9+
- A PostgreSQL database. Easiest option: a free **Supabase** project.
- (Optional) A Supabase Storage bucket for image uploads.

---

## Local Setup

### 1. Clone & install

```bash
git clone <your-repo-url>
cd sahan-restaurant

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Create the database

**Option A — Supabase (recommended)**

1. Create a project at <https://supabase.com>.
2. Go to **Project Settings → Database → Connection string → URI**.
3. Copy the URI. It looks like:
   `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres?schema=public`
4. Use it as `DATABASE_URL` below.

**Option B — Local PostgreSQL**

```bash
createdb sahan
# DATABASE_URL="postgresql://postgres:password@localhost:5432/sahan?schema=public"
```

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
DATABASE_URL="postgresql://...your...connection...string"
JWT_SECRET="a-long-random-secret-at-least-32-characters"
CLIENT_URL=http://localhost:5173
PORT=5000
PUBLIC_API_URL=http://localhost:5000

ADMIN_EMAIL=admin@sahanrestaurant.com
ADMIN_PASSWORD=Admin@12345
ADMIN_NAME="Sahan Admin"

# Optional Supabase Storage (leave empty to use local uploads)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=food-images
```

### 4. Run migrations & seed

```bash
# from backend/
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

The seed creates 7 categories, 30 food items, sample customers and orders, contact messages, settings, and the admin account.

### 5. Start the backend

```bash
# from backend/
npm run dev
# API: http://localhost:5000
# Health: http://localhost:5000/api/health
```

### 6. Configure & start the frontend

```bash
cd ../frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm run dev
# App: http://localhost:5173
```

---

## Default Credentials

> Change these before production.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@sahanrestaurant.com` | `Admin@12345` |
| Customer | `amina@example.com` | `Customer@123` |
| Customer | `mohamed@example.com` | `Customer@123` |
| Customer | `sara@example.com` | `Customer@123` |

Admin panel: `http://localhost:5173/admin/login`

---

## REST API

Base URL: `http://localhost:5000/api`

Full endpoint documentation with request/response examples: **[docs/API.md](docs/API.md)**.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Login (returns JWT) |
| GET | `/auth/me` | Auth | Current user |
| GET | `/foods` | Public | List/filter/search foods |
| GET | `/foods/:id` | Public | Food details (id or slug) |
| POST | `/foods` | Admin | Create food |
| PUT | `/foods/:id` | Admin | Update food |
| PATCH | `/foods/:id/availability` | Admin | Toggle availability |
| DELETE | `/foods/:id` | Admin | Delete / archive food |
| GET | `/categories` | Public | List categories |
| POST | `/categories` | Admin | Create category |
| PUT | `/categories/:id` | Admin | Update category |
| DELETE | `/categories/:id` | Admin | Delete category |
| POST | `/orders` | Public/Auth | Place an order |
| GET | `/orders` | Admin | List orders |
| GET | `/orders/my` | Auth | My orders |
| GET | `/orders/track` | Public | Track by order number + phone |
| GET | `/orders/:id` | Owner/Admin | Order detail |
| PUT | `/orders/:id/status` | Admin | Update status |
| PUT | `/orders/:id/cancel` | Admin | Cancel order |
| GET | `/customers` | Admin | List customers |
| GET | `/customers/:id` | Admin | Customer detail + orders |
| GET | `/dashboard/stats` | Admin | Dashboard metrics |
| GET | `/dashboard/sales` | Admin | Sales, status, top items |
| POST | `/contact` | Public | Submit contact message |
| GET | `/contact` | Admin | List messages |
| PATCH | `/contact/:id/read` | Admin | Mark message read |
| GET | `/settings` | Public | Restaurant settings |
| PUT | `/settings` | Admin | Update settings |
| POST | `/uploads` | Admin | Upload food image (multipart `image`) |
| GET | `/health` | Public | API health check |

All responses are JSON: `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

---

## Database Models

- **User** — customers and admins (`role`), hashed passwords, unique email/phone.
- **Category** — menu categories, ordered, with many foods.
- **Food** — price (`Decimal(10,2)`), stock, availability, featured, category, many order items.
- **Order** — unique order number, customer snapshot, type, payment method, status, money totals, items.
- **OrderItem** — snapshot of name/price + quantity + line total, references Food.
- **ContactMessage** — contact form submissions with read flag.
- **RestaurantSettings** — singleton restaurant profile.

Timestamps (`createdAt`/`updatedAt`), indexes and foreign keys are defined in `backend/prisma/schema.prisma`. Order creation runs inside a Prisma **transaction** and decrements stock atomically.

---

## Deployment

### A. Database & Storage — Supabase

1. Create a Supabase project.
2. Copy the database connection URI into `DATABASE_URL` on your backend host.
3. **Storage (optional):** create a bucket named `food-images` (public), then set:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API → service_role)
   - `SUPABASE_STORAGE_BUCKET=food-images`
   Without these, images are saved to `backend/uploads` (not persistent on most hosts).

### B. Backend — Render

1. Push the repo to GitHub.
2. In Render choose **New → Blueprint** and select the repo (uses `render.yaml`), **or** create a Web Service manually:
   - Root directory: `backend`
   - Build command: `npm install && npx prisma generate && npx prisma migrate deploy`
   - Start command: `npm start`
   - Health check path: `/api/health`
3. Set environment variables:
   - `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (your Netlify URL), `PUBLIC_API_URL` (your Render URL)
   - optional Supabase Storage vars
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` if running the seed on the server
4. After the first deploy, run the seed once (Render Shell): `npm run seed`.

`PUBLIC_API_URL` must be the deployed API origin (e.g. `https://sahan-restaurant-api.onrender.com`) so locally uploaded images resolve correctly.

### C. Frontend — Netlify

**Option 1 (Git):** Add a new site from your repo.
- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `frontend/dist` (or `dist` when base is set)
- `netlify.toml` already defines the build and SPA redirect.

**Option 2 (CLI):**

```bash
cd frontend
npm run build
npx netlify deploy --prod --dir=dist
```

Set the environment variable in **Netlify → Site settings → Environment variables**:

```env
VITE_API_URL=https://your-render-api.onrender.com/api
```

Finally, set the backend `CLIENT_URL` to your Netlify URL (e.g. `https://sahan-restaurant.netlify.app`) and redeploy the backend so CORS allows it. Multiple origins can be comma-separated.

> Netlify config included: `frontend/netlify.toml` and `frontend/public/_redirects` (SPA fallback so React Router deep links work on refresh).

---

## Storage / Food Images

- If Supabase Storage is configured, uploads go to the `food-images` bucket and public URLs are returned.
- Otherwise uploads are written to `backend/uploads` and served at `/uploads/...` — good for local development, **not** persistent on Render's free tier.
- Food images can also be supplied as direct URLs (the seed uses Unsplash images).

---

## Security Notes

- Passwords hashed with bcrypt (10 rounds).
- JWT auth with role checks on all admin endpoints.
- Zod validation on every write endpoint.
- Helmet, CORS allow-list, rate limiting (global + auth + contact).
- Centralized error handling with safe messages.
- Image upload MIME + size validation (max 5MB).
- No secrets are exposed to the frontend; use `.env` files (never committed).
- Order status and order access are authorization-checked.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Database connection failed` | Check `DATABASE_URL`, ensure the DB is running/reachable and migrations ran. |
| CORS error in browser | Set backend `CLIENT_URL` to the exact frontend origin and restart. |
| 401 on admin pages | Log in at `/admin/login` with an admin account; token may have expired. |
| Images broken after upload on Render | Configure Supabase Storage (local disk is ephemeral). |
| `prisma migrate` fails on Supabase | Use the pooler connection string and add `?schema=public`. |
| Empty menu | Run `npm run seed` (or add food items in the admin dashboard). |

---

Built with care for **Sahan Restaurant** — *Taste the Difference.*
