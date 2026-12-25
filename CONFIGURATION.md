# Configuration of the Nila Bazaar deployment

## Architecture

| Part | Technology | Image / service |
|---|---|---|
| Frontend | React + Vite, served by nginx | built from `frontend/Dockerfile` |
| Backend | NestJS + TypeORM | built from `backend/Dockerfile` |
| Database | PostgreSQL 16 | `postgres:16-alpine` (local compose) / Neon (live) |

## Files

| File | Purpose |
|---|---|
| `backend/Dockerfile` | 2 stages: build the TypeScript code, then a small runtime image (production dependencies only, non-root user, HEALTHCHECK) |
| `backend/docker-entrypoint.sh` | on every start: run migrations, add demo data (if `RUN_SEED=true`), start the API |
| `frontend/Dockerfile` | 2 stages: build the React app, then serve it with nginx |
| `frontend/nginx.conf.template` | listens on `$PORT`, opens `index.html` for React Router addresses, caches built files |
| `frontend/40-runtime-config.sh` | writes `config.js` when the container starts, so the backend address (`API_URL`) can be changed without rebuilding |
| `docker-compose.yml` | database + backend + frontend on one PC, with health checks and start order |
| `.github/workflows/ci-cd.yml` | the CI/CD pipeline |
| `backend/scripts/smoke-test.js` | automatic API test used by the pipeline (before and after deploy) |
| `.gitattributes` | keeps Linux line endings on `.sh` files |

## CI/CD pipeline (`.github/workflows/ci-cd.yml`)

Triggers: push to `main`, pull request to `main`, manual run.

| # | Job name | What it does | Runs on |
|---|---|---|---|
| 1 | Backend - install, build, test | `npm ci`, `npm run build`, starts a PostgreSQL service container, `db:migrate`, `db:seed`, starts the API, runs the smoke test | push, PR |
| 2 | Frontend - install and build | `npm ci`, `npm run build`, uploads `dist` as an artifact | push, PR |
| 3 | Docker Compose - run the whole stack and test it | builds both images, starts database + backend + frontend with `docker compose`, tests backend and frontend | push, PR |
| 4 | Docker - build and push image (backend, frontend) | builds each image with Buildx (matrix of 2), pushes to GitHub Container Registry with tags `latest` and the commit SHA (not on PRs) | push |
| 5 | Deploy - release the tested commit | moves the `release` branch to the tested commit. SnapDeploy watches `release`, builds both Dockerfiles and starts the containers | push to `main` |
| 6 | Deploy - check the live site | waits for the build, then runs the smoke test against the deployed backend | push to `main` |

Jobs 1 and 2 run in parallel. Job 3 needs 1 and 2. Job 4 needs 1, 2 and 3. Jobs 5 and 6 run one after another.
Deployment is **gated**: because only job 5 moves `release`, code that fails any test is never deployed.

## Settings (environment variables)

Backend container:

| Name | Meaning | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string (live). Replaces the `DB_*` values. `sslmode=require` in it switches SSL on | `postgresql://user:pass@host/db?sslmode=require` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | separate database settings (compose and local development) | `db`, `5432`, `postgres`, ..., `nila_bazaar` |
| `DB_SSL` | `true` forces SSL for the database connection | `true` |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | 32+ characters each, different from each other | random hex |
| `RUN_SEED` | add demo data on start (skipped if tables already have data) | `true` |
| `PORT` | port of the API (the host sets it) | `3000` |

Frontend container:

| Name | Meaning | Example |
|---|---|---|
| `API_URL` | address of the backend, used by the browser | `https://nila-bazaar-api-xxxxx.containers.snapdeploy.app` |
| `PORT` | port nginx listens on (default 80, the host may set it) | `80` |

GitHub (Settings -> Secrets and variables -> Actions -> Variables):

| Name | Meaning |
|---|---|
| `BACKEND_URL` | live backend URL (for the post-deploy check) |
| `FRONTEND_URL` | live frontend URL (shown on the deployment) |

No password or secret is stored in the repository. The pipeline uses the built-in `GITHUB_TOKEN` to push images and the `release` branch.

## Hosting (free, no credit card)

| Service | Where | Plan |
|---|---|---|
| Database | Neon (PostgreSQL) | Free, permanent, 1 GB, sleeps after 5 minutes idle |
| Backend | SnapDeploy container, built from `backend/Dockerfile` | Free: 512 MB, sleeps after 15 minutes idle |
| Frontend | SnapDeploy container, built from `frontend/Dockerfile` | Free: 512 MB, sleeps after 15 minutes idle |
| Images | GitHub Container Registry | Free |
| Pipeline | GitHub Actions | Free for public repositories |
