# Configuration of the Nila Bazaar deployment

## Architecture

| Part | Technology | Image |
|---|---|---|
| Frontend | React + Vite, served by nginx | `ghcr.io/<owner>/nila-bazaar-frontend` |
| Backend | NestJS + TypeORM | `ghcr.io/<owner>/nila-bazaar-backend` |
| Database | PostgreSQL 16 | `postgres:16-alpine` (local) / Render Postgres (live) |

## Files

| File | Purpose |
|---|---|
| `backend/Dockerfile` | 2 stages: build the TypeScript code, then a small runtime image (production dependencies only, runs as the non-root `node` user, has a HEALTHCHECK) |
| `backend/docker-entrypoint.sh` | on every start: run migrations, add demo data (if `RUN_SEED=true`), start the API |
| `frontend/Dockerfile` | 2 stages: build the React app, then serve it with nginx |
| `frontend/nginx.conf.template` | listens on `$PORT`, opens `index.html` for React Router addresses, caches built files |
| `frontend/40-runtime-config.sh` | writes `config.js` at start so the backend address (`API_URL`) can be changed without rebuilding the image |
| `docker-compose.yml` | database + backend + frontend on one PC, with health checks and start order |
| `.github/workflows/ci-cd.yml` | the CI/CD pipeline |
| `backend/scripts/smoke-test.js` | automatic API test used by the pipeline (before and after deploy) |

## CI/CD pipeline (`.github/workflows/ci-cd.yml`)

Triggers: push to `main`, pull request to `main`, manual run.

| # | Job name | What it does | Runs on |
|---|---|---|---|
| 1 | Backend - install, build, test | `npm ci`, `npm run build`, starts a PostgreSQL service container, `db:migrate`, `db:seed`, starts the API, runs the smoke test | push, PR |
| 2 | Frontend - install and build | `npm ci`, `npm run build`, uploads `dist` as an artifact | push, PR |
| 3 | Docker Compose - run the whole stack and test it | builds both images, starts database + backend + frontend with `docker compose`, tests backend and frontend | push, PR |
| 4 | Docker - build and push image (backend, frontend) | builds each image with Buildx (matrix of 2), pushes to GitHub Container Registry with tags `latest` and the commit SHA (not on PRs) | push |
| 5 | Deploy to Render | calls the Render deploy hook with the exact image tag (the commit SHA), then checks that the live backend answers | push to `main`, manual |

Jobs 1 and 2 run in parallel. Job 3 needs 1 and 2. Job 4 needs 1, 2 and 3. Job 5 needs 4.

## Settings (environment variables)

Backend container:

| Name | Meaning | Example |
|---|---|---|
| `DATABASE_URL` | connection string of PostgreSQL (live). Replaces the `DB_*` values | `postgresql://user:pass@host/db` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | separate database settings (used by compose and local development) | `db`, `5432`, `postgres`, ..., `nila_bazaar` |
| `DB_SSL` | `true` when the database is reached over the internet and needs SSL | `true` |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | 32+ characters each, different from each other | random hex |
| `RUN_SEED` | add demo data on start (skipped if tables have data) | `true` |
| `PORT` | port of the API (Render sets it by itself) | `3000` |

Frontend container:

| Name | Meaning | Example |
|---|---|---|
| `API_URL` | address of the backend, used by the browser | `https://nila-bazaar-api.onrender.com` |
| `PORT` | port nginx listens on (default 80, Render sets it by itself) | `80` |

GitHub (Settings -> Secrets and variables -> Actions):

| Type | Name | Meaning |
|---|---|---|
| Secret | `RENDER_BACKEND_DEPLOY_HOOK` | deploy hook URL of the backend service |
| Secret | `RENDER_FRONTEND_DEPLOY_HOOK` | deploy hook URL of the frontend service |
| Variable | `BACKEND_URL` | live backend URL (for the post-deploy check) |
| Variable | `FRONTEND_URL` | live frontend URL (shown on the deployment) |

No password or secret is stored in the repository. The pipeline uses the built-in `GITHUB_TOKEN` to push images.

## Hosting (free)

| Service | Where | Plan |
|---|---|---|
| Database | Render Postgres | Free (deleted after 30 days) |
| Backend | Render Web Service, from the GHCR image | Free (sleeps after 15 minutes idle) |
| Frontend | Render Web Service, from the GHCR image | Free (sleeps after 15 minutes idle) |
| Images | GitHub Container Registry | Free for public packages |
| Pipeline | GitHub Actions | Free for public repositories |
