# Nila Bazaar - Backend (NestJS + TypeORM + PostgreSQL)

REST API for the store. The data lives in a **PostgreSQL** database that you can open in **pgAdmin 4**.

## Run (in this order)

```powershell
npm install
npm run setup:env        # creates .env with random JWT secrets
```

Open the new `.env` file and set `DB_PASSWORD` to your PostgreSQL password
(the one you use to log in to the server in pgAdmin 4). Create an empty database named
`nila_bazaar` in pgAdmin 4 (steps below). Then:

```powershell
npm run db:check         # is the connection and the database OK?
npm run db:migrate       # creates the tables
npm run db:seed          # adds demo users, products and reviews
npm run start:dev        # starts the API on http://localhost:3000
```

Each `db:` command prints what to do next. `db:check` can be run any time.

## Create the database in pgAdmin 4

1. Open pgAdmin 4 and connect to your server (Servers -> PostgreSQL).
2. Right click **Databases** -> **Create** -> **Database...**
3. Name: `nila_bazaar` -> **Save**.

To look at the data later: Databases -> nila_bazaar -> Schemas -> public -> Tables ->
right click a table (for example `products`) -> **View/Edit Data** -> **All Rows**.
(The `migrations` table is TypeORM's list of migrations that were already run.)

## Commands

| Command | What it does |
|---|---|
| `npm run setup:env` | creates `.env` from `.env.example` with random JWT secrets |
| `npm run db:check` | connects to PostgreSQL, lists the tables, says what to do next |
| `npm run db:migrate` | runs the migrations (creates / updates the tables) |
| `npm run db:revert` | undoes the last migration (for the first one this drops all tables) |
| `npm run db:seed` | adds the demo data. Tables that already have data are skipped |
| `npm run db:reset` | **deletes all tables and data in the database**, then migrates and seeds it again (asks you to type YES) |
| `npm run start:dev` | starts the API and restarts it when you change a file |
| `npm start` | starts the API once (after `npm run build`) |

**Reset everything (fresh start):** `npm run db:reset` and type `YES`.

## Settings (`.env`)

| Name | Meaning |
|---|---|
| `DB_HOST`, `DB_PORT` | where PostgreSQL runs (`localhost`, `5432`) |
| `DB_USER`, `DB_PASSWORD` | your PostgreSQL login (`postgres` and your password) |
| `DB_NAME` | the database you created in pgAdmin (`nila_bazaar`) |
| `PORT` | port of this API (default 3000) |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | created by `npm run setup:env` |

## Common problems

| Message | Fix |
|---|---|
| `Wrong password for the user "postgres"` | set `DB_PASSWORD` in `.env` |
| `The database "nila_bazaar" does not exist yet` | create it in pgAdmin 4 (steps above) |
| `Could not connect to PostgreSQL at localhost:5432` | start the PostgreSQL service, check the port in pgAdmin -> Server -> Properties -> Connection |
| `relation "users" already exists` or `[PROBLEM] The tables already exist...` | the tables are there but the migration was not recorded. Run `npm run db:reset` |
| `The tables do not exist yet` / `tables are missing` | run `npm run db:migrate` |
| `The tables are empty` | run `npm run db:seed` |

## How the database part is organised (`src/database/`)

| File | Job |
|---|---|
| `database.config.ts` | the PostgreSQL connection settings (read from `.env`), used by everything |
| `migrations/1766000000000-InitialSchema.ts` | the SQL that creates the 7 tables |
| `check.ts`, `migrate.ts`, `seed.ts`, `reset.ts` | the `db:` commands |
| `seed-data.ts` | the demo data |
| `explain-error.ts` | turns connection errors into help messages |

The tables are described by the classes in `src/entities/` (`User`, `Session`, `Product`, `CartItem`,
`Order`, `OrderItem`, `Review`). `synchronize` is off, so the tables are only changed by migrations.
Placing an order runs in one **transaction**: stock is checked and reduced, the order is saved and
the cart is emptied. If anything fails, nothing is saved.

## Request pipeline

```
request -> 1 Middleware (RequestLoggerMiddleware)
        -> 2 Guards (JwtAccessGuard = token, RolesGuard = role)
        -> 3 Interceptors, before (LoggingInterceptor, ResponseInterceptor)
        -> 4 Pipes (ValidationPipe + DTOs, PositiveIdPipe)
        -> 5 Controller -> Service -> PostgreSQL (TypeORM)
        -> 6 Interceptor, after (wraps the answer as { success, path, data, timestamp })
errors  -> 7 Exception filter (AllExceptionsFilter) -> { success:false, statusCode, message, ... }
```

## Demo accounts (created by `npm run db:seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@nilabazaar.pk | Admin@12345 |
| Seller | seller@nilabazaar.pk | Seller@12345 |
| Customer | customer@nilabazaar.pk | Customer@12345 |

## Endpoints

| Method | URL | Access |
|---|---|---|
| POST | /auth/signup | open (role: customer or seller) |
| POST | /auth/login | open |
| POST | /auth/refresh | open (needs refreshToken) |
| GET | /auth/me | any logged-in user |
| POST | /auth/logout | any logged-in user |
| GET | /products, /products/:id | open |
| GET | /products/mine | seller (own products), admin (all) |
| POST | /products | seller, admin |
| PUT, DELETE | /products/:id | seller (own products only), admin |
| GET | /cart?coupon=NILA10 | customer |
| POST | /cart/items | customer |
| PATCH, DELETE | /cart/items/:productId | customer |
| POST | /orders | customer |
| GET | /orders, /orders/:id | customer (own), admin (all) |
| GET | /reviews?productId=1, /reviews/summary | open |
| POST | /reviews | customer |

Delivery is Rs. 250, free above Rs. 5,000. Coupon `NILA10` gives 10% off.
Wrong or missing token gives 401, wrong role gives 403, bad input gives 400.
