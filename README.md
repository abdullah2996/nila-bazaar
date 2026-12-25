# Nila Bazaar - Full Stack (React + NestJS + PostgreSQL)

> **Lab 13 (Docker + CI/CD):** see `DEPLOYMENT.md` for the step by step guide (free hosting: Neon + SnapDeploy) and `CONFIGURATION.md` for the configuration summary.
> Quick start with Docker: `docker compose up --build`, then open http://localhost:8080

```
Nila-Bazaar-FullStack/
  backend/    NestJS API + TypeORM + PostgreSQL (migrations and seed scripts)
  frontend/   React app (Vite, React Router, axios, react-bootstrap)
```

You need: Node.js 20 or newer, PostgreSQL and pgAdmin 4.

## 1. Create the database (pgAdmin 4)

Servers -> PostgreSQL -> right click **Databases** -> **Create** -> **Database...** -> name `nila_bazaar` -> Save.

## 2. Backend (terminal 1)

```powershell
cd backend
npm install
npm run setup:env
```
Open `backend/.env` and set `DB_PASSWORD` to your PostgreSQL password. Then:
```powershell
npm run db:check
npm run db:migrate
npm run db:seed
npm run start:dev
```
Wait for `Nila Bazaar API running on http://localhost:3000`.

## 3. Frontend (terminal 2)

```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Try it

| Log in as | Email | Password | Try |
|---|---|---|---|
| Customer | customer@nilabazaar.pk | Customer@12345 | add to cart, coupon `NILA10`, checkout, My orders, write a review |
| Seller | seller@nilabazaar.pk | Seller@12345 | Sell with us: add, edit, delete a product |
| Admin | admin@nilabazaar.pk | Admin@12345 | All orders, manage any product |

The login page has buttons that fill these in. You can also sign up (customer or seller).
After placing an order, open pgAdmin 4 -> nila_bazaar -> Tables -> `orders` -> View/Edit Data to see it.

## Reset the data

```powershell
cd backend
npm run db:reset
```
Type `YES` when it asks. This deletes all tables and data in `nila_bazaar` and builds it again with the demo data.
Use it also if `db:migrate` says `relation "users" already exists`.

## Git

```powershell
git add .
git commit -m "Use PostgreSQL with TypeORM migrations and seed scripts (db:check, db:migrate, db:seed)"
git push
```
`.gitignore` keeps `node_modules`, `.env` (passwords and secrets) out of the repository.
