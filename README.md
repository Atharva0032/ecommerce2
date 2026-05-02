# STORE — Production E-Commerce App

A complete, production-ready e-commerce application built with Next.js 15 (App Router), Tailwind CSS, Prisma ORM, Supabase PostgreSQL, and NextAuth.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| ORM | Prisma |
| Auth | NextAuth v4 (JWT) |
| Validation | Zod |
| Deployment | Vercel / Docker |

---

## 📁 Project Structure

```
ecommerce/
├── app/
│   ├── (auth)/          # Login, Signup pages
│   ├── (root)/          # Home page
│   ├── (shop)/          # Products, Cart, Checkout, Orders
│   ├── admin/           # Admin dashboard, products, orders, users
│   └── api/             # REST API routes
├── components/
│   ├── admin/           # Admin-specific components
│   ├── layout/          # Header, Footer
│   ├── product/         # Product cards, filters, add-to-cart
│   └── ui/              # Shared UI primitives
├── hooks/               # useCart context hook
├── lib/                 # prisma.ts, auth.ts, utils.ts, validations.ts
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data (12 products + 2 users)
├── types/               # TypeScript types + NextAuth extensions
├── middleware.ts        # Auth & role-based route protection
├── Dockerfile           # Multi-stage production Docker build
├── docker-compose.yml
├── vercel.json
└── .env.example
```

---

## 🚀 Quick Start (Local Development)

### 1. Clone & install

```bash
git clone <your-repo>
cd ecommerce
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in:
```env
DATABASE_URL="postgresql://..."       # Supabase pooled connection
DIRECT_URL="postgresql://..."         # Supabase direct connection
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Set up the database

```bash
# Push schema to Supabase
npm run db:push

# Seed with demo products and users
npm run db:seed
```

### 4. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

**Demo accounts (created by seed):**
- User: `user@store.com` / `user123`
- Admin: `admin@store.com` / `admin123`

---

## 🗄️ Supabase Setup

### Step 1 — Create project

1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a region close to your users
3. Set a strong database password

### Step 2 — Get connection strings

In Supabase: **Project Settings → Database → Connection string**

- **Transaction pooler** (port 6543) → use as `DATABASE_URL`
  - Add `?pgbouncer=true` at the end
- **Session pooler or Direct** (port 5432) → use as `DIRECT_URL`

```env
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
```

### Step 3 — Push schema

```bash
npx prisma db push
npx prisma db seed
```

### Step 4 — (Optional) Enable Row Level Security

The app uses Prisma server-side — RLS is not required for this setup. If you want to add it later for direct client access, configure policies in the Supabase dashboard.

---

## 🌍 Vercel Deployment

### Step 1 — Push to GitHub

```bash
git init && git add . && git commit -m "init"
git remote add origin https://github.com/you/ecommerce.git
git push -u origin main
```

### Step 2 — Import to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Framework preset: **Next.js** (auto-detected)

### Step 3 — Add environment variables

In Vercel project → **Settings → Environment Variables**, add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Your Supabase pooled URL |
| `DIRECT_URL` | Your Supabase direct URL |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Your Vercel domain (e.g. `https://store.vercel.app`) |
| `NEXT_PUBLIC_APP_URL` | Same as NEXTAUTH_URL |

### Step 4 — Deploy

Click **Deploy**. Vercel automatically:
- Runs `npx prisma generate && next build`
- Deploys to global edge network

> ⚠️ After first deploy, run seed via Vercel CLI or set up a migration script.

---

## 🐳 Docker Deployment (Render / Koyeb / VPS)

### Build & run locally

```bash
# Build the image
docker build -t ecommerce-store .

# Run with env vars
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e DIRECT_URL="..." \
  -e NEXTAUTH_SECRET="..." \
  -e NEXTAUTH_URL="http://localhost:3000" \
  ecommerce-store
```

### Using docker-compose

```bash
# Copy and fill env
cp .env.example .env

# Build and start
docker-compose up --build -d

# View logs
docker-compose logs -f
```

### Deploy to Render

1. Create new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Set **Environment**: Docker
4. Add environment variables (same as Vercel above)
5. Set **Health Check Path**: `/`
6. Deploy

### Deploy to Koyeb

1. Create new App on [app.koyeb.com](https://app.koyeb.com)
2. Connect GitHub repo → Docker deployment
3. Expose port `3000`
4. Add environment variables
5. Deploy

### Deploy to VPS (DigitalOcean / Hetzner)

```bash
# On your server:
git clone <repo>
cd ecommerce
cp .env.example .env
# Fill in .env values

docker-compose up -d --build

# Set up nginx reverse proxy on port 80/443 → 3000
# Use certbot for SSL
```

---

## ⚡ API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/[...nextauth]` | NextAuth handlers |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List with filters & pagination |
| POST | `/api/products` | Admin | Create product |
| GET | `/api/products/[id]` | Public | Single product |
| PATCH | `/api/products/[id]` | Admin | Update product |
| DELETE | `/api/products/[id]` | Admin | Delete product |

**GET `/api/products` query params:**
- `search` — full-text search
- `category` — filter by category
- `minPrice` / `maxPrice` — price range
- `page` / `limit` — pagination (default 1/12)
- `sort` — `newest` | `price_asc` | `price_desc` | `name`

### Cart
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/cart` | User | Get cart with items |
| POST | `/api/cart` | User | Add item `{productId, quantity}` |
| DELETE | `/api/cart` | User | Clear cart |
| PATCH | `/api/cart/[itemId]` | User | Update quantity |
| DELETE | `/api/cart/[itemId]` | User | Remove item |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orders` | User | List own orders |
| POST | `/api/orders` | User | Create order from cart |
| GET | `/api/orders/[id]` | User/Admin | Order details |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/orders` | Admin | All orders |
| PATCH | `/api/admin/orders/[id]` | Admin | Update order status |
| GET | `/api/admin/users` | Admin | All users |

---

## 🔐 Security Features

- **bcrypt** password hashing (12 rounds)
- **JWT** sessions via NextAuth
- **Zod** input validation on all API routes
- **Role-based middleware** — admin routes server-side protected
- **Row ownership checks** — users can only access their own cart/orders
- **Stock validation** — prevents overselling in transactions
- **CSRF protection** — built into NextAuth

---

## 🎨 Design System

Built on a custom design system with:
- **Colors**: `ink` scale (near-black to off-white) + `accent` (warm gold)
- **Typography**: Playfair Display (headings) + Inter (body)
- **Components**: `btn-primary`, `btn-secondary`, `btn-ghost`, `input`, `label`, `card`, `badge`
- **Motion**: Subtle `fade-in`, `slide-up`, `slide-in` animations

---

## 📋 Available Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run db:push      # Push Prisma schema (no migration)
npm run db:migrate   # Create & run migration
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio GUI
npm run db:generate  # Regenerate Prisma client
```

---

## 🌱 Database Seeding

The seed script creates:
- **Admin**: `admin@store.com` / `admin123`
- **User**: `user@store.com` / `user123`  
- **12 Products** across 5 categories (Electronics, Clothing, Accessories, Footwear, Home)

---

## 🔧 Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | Supabase pooled Postgres URL |
| `DIRECT_URL` | ✅ | Supabase direct connection (migrations) |
| `NEXTAUTH_SECRET` | ✅ | Random secret for JWT signing |
| `NEXTAUTH_URL` | ✅ | App base URL (no trailing slash) |
| `NEXT_PUBLIC_APP_URL` | Optional | Client-side base URL |
