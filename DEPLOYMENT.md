# Lab 13 - Deploy with Docker and CI/CD (step by step)

Total time the first time: about 1 to 1.5 hours (most of it is waiting for downloads and builds).

```
your PC                GitHub                                   Render (free)
--------               ------------------------------------     ----------------------
git push  ---------->  Actions pipeline:                        Postgres database
                       1 backend-ci  (build + test, PostgreSQL) Backend  (Docker image)
                       2 frontend-ci (build)                    Frontend (Docker image)
                       3 stack-test  (docker compose, all up)        ^
                       4 docker-publish -> images in ghcr.io ------- pulls the new image
                       5 deploy -> Render deploy hook ------------->
```

---------------------------------------------------------------------------------------------

## PART 0 - One time checks (5 min)

You need: **Docker Desktop**, **Git**, a **GitHub** account. Open PowerShell:

```powershell
docker --version
docker compose version
git --version
node --version
```
All four must print a version. If Docker Desktop was just installed, start it and wait until it says
"Engine running". If it will not start: enable virtualization in the BIOS and install WSL 2
(`wsl --install` in an admin PowerShell, then restart the PC).

---------------------------------------------------------------------------------------------

## PART 1 - Run the whole store in Docker on your PC (10 min)

1. **Stop** your normal `npm run start:dev` backend (it uses port 3000, Docker needs that port).
2. Unzip the project to a NEW folder outside your lab repo, for example `D:\Lab13\Nila-Bazaar-FullStack`.
3. In PowerShell:

```powershell
cd D:\Lab13\Nila-Bazaar-FullStack
docker compose up --build
```

The first time it downloads images and builds (3 to 6 minutes). Wait until you see
`Nila Bazaar API running on http://localhost:3000` in the logs.

4. Open **http://localhost:8080**. Log in with the demo buttons (customer, seller, admin).
5. Stop with `Ctrl + C`, then:

```powershell
docker compose down          # stops it, keeps the database
docker compose down -v       # stops it AND deletes the database
```

Useful: `docker compose ps` (what is running), `docker compose logs backend` (backend messages).

---------------------------------------------------------------------------------------------

## PART 2 - Put the project on GitHub and run the pipeline (10 min)

The pipeline file must be at the **root of the repository**, so this project gets its own repository.

1. On github.com click **New repository**. Name: `nila-bazaar`. **Public**. Do NOT add a README. Create.
2. In PowerShell (inside `D:\Lab13\Nila-Bazaar-FullStack`):

```powershell
git init
git add .
git commit -m "Add Docker images and CI/CD pipeline for Nila Bazaar"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nila-bazaar.git
git push -u origin main
```

3. On GitHub open the **Actions** tab. The run **CI/CD Pipeline** starts by itself (5 to 10 minutes).
   Jobs 1 to 4 must turn green. Job 5 (Deploy) shows a warning "hook is not set, skipping" and still
   passes. That is correct, we add the hooks in Part 3.
   If a job is red, click it, copy the red text and send it to me.

4. **Make the images public** (so Render can download them without a password):
   GitHub -> your profile picture -> **Your profile** -> **Packages** tab. For BOTH
   `nila-bazaar-backend` and `nila-bazaar-frontend`:
   open the package -> **Package settings** (right side) -> bottom **Danger Zone** ->
   **Change visibility** -> **Public** -> type the package name to confirm.

---------------------------------------------------------------------------------------------

## PART 3 - Free hosting on Render (25 min)

Render's free web services sleep after 15 minutes without visitors and need about 1 minute to wake up.
The free database is deleted 30 days after it is created.

**3.1 Account** - go to render.com -> **Get Started** -> sign in with GitHub.
(If Render asks for a card here, see "If Render asks for a card" at the bottom.)

**3.2 Database** - **New +** -> **Postgres**
- Name: `nila-bazaar-db`, Region: pick one (remember it, use the same everywhere), Instance type: **Free** -> Create Database.
- When it is ready, copy the **Internal Database URL** (it starts with `postgresql://`).

**3.3 Backend** - **New +** -> **Web Service** -> **Existing Image** (not "Git repository")
- Image URL: `ghcr.io/YOUR-GITHUB-USERNAME-IN-LOWER-CASE/nila-bazaar-backend:latest` -> Connect
- Name: `nila-bazaar-api`, Region: **same as the database**, Instance type: **Free**
- Environment variables (Add Environment Variable):

| Key | Value |
|---|---|
| `DATABASE_URL` | the Internal Database URL from 3.2 |
| `JWT_ACCESS_SECRET` | a random text (see below) |
| `JWT_REFRESH_SECRET` | a DIFFERENT random text |
| `RUN_SEED` | `true` |

  Create two random secrets (run twice, use one for each):
  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- **Deploy Web Service**. Wait for the log line `Nila Bazaar API running`.
- Settings -> **Health Check Path** -> `/` -> Save.
- Copy the service URL, like `https://nila-bazaar-api-xxxx.onrender.com`. Open it: you should see a welcome JSON.
  Also open `.../products` to see the products.

**3.4 Frontend** - **New +** -> **Web Service** -> **Existing Image**
- Image URL: `ghcr.io/YOUR-GITHUB-USERNAME-IN-LOWER-CASE/nila-bazaar-frontend:latest`
- Name: `nila-bazaar-web`, same region, Instance type: **Free**
- Environment variable: `API_URL` = the backend URL from 3.3 (no `/` at the end)
- **Deploy Web Service**, then Settings -> Health Check Path -> `/`.
- Copy this URL. **This is your deployed URL** for the submission. Open it and log in.

**3.5 Connect the pipeline to Render (CD)**
- On each of the two Render services: **Settings** -> **Deploy Hook** -> copy the URL.
- GitHub repo -> **Settings** -> **Secrets and variables** -> **Actions**:
  - tab **Secrets** -> New repository secret:
    `RENDER_BACKEND_DEPLOY_HOOK` = backend hook URL, `RENDER_FRONTEND_DEPLOY_HOOK` = frontend hook URL
  - tab **Variables** -> New repository variable:
    `BACKEND_URL` = backend URL, `FRONTEND_URL` = frontend URL

**3.6 Test the full pipeline**
```powershell
git commit --allow-empty -m "Trigger deploy"
git push
```
In GitHub Actions all 5 jobs must be green, and in Render you will see a new deploy start by itself.
After about 2 minutes the website runs the new image.
(You can also use Actions -> CI/CD Pipeline -> **Run workflow**.)

---------------------------------------------------------------------------------------------

## PART 4 - What to submit

1. **Deployed URL**: the frontend URL from 3.4 (`https://nila-bazaar-web-xxxx.onrender.com`)
2. **GitHub repository URL**: `https://github.com/YOUR-USERNAME/nila-bazaar`
3. **Configurations**: they are all in the repository:
   `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`,
   `.github/workflows/ci-cd.yml`, and the file `CONFIGURATION.md` (explains each one).
4. Screenshots (take them while it works): green Actions run with the 5 jobs, the Packages page with the 2 images,
   the Render dashboard with the 3 services, the running website.

Before showing the website: open the backend URL once so it wakes up (the first load takes about a minute).

---------------------------------------------------------------------------------------------

## Problems and fixes

| Problem | Fix |
|---|---|
| Docker Desktop does not start | enable virtualization in BIOS, `wsl --install`, restart the PC |
| `port is already allocated` (3000 or 8080) | stop the other program: close `npm run start:dev` or any old `docker compose` |
| `docker compose up` stops because backend failed | `docker compose logs backend` and send me the text |
| Actions job is red | click the job, copy the red lines and send them to me |
| Render says `No public image found` / cannot pull | the package is still private: do Part 2 step 4 |
| Website opens but products do not load | backend asleep (open the backend URL, wait 1 minute) or `API_URL` on the frontend service is wrong (needs `https://`, no `/` at the end) |
| Backend log: `JWT_ACCESS_SECRET` error | the two secrets are missing, too short (less than 32 characters) or identical |
| Backend log: cannot connect to the database | use the **Internal** Database URL and put the database and backend in the same region |
| Everything worked, a month later the backend crashes | the free Render database expires after 30 days: create a new free database, change `DATABASE_URL`, redeploy (the demo data is added again) |

### If Render asks for a card
Render says no card is needed, but some accounts get an extra verification. Do not enter a card you do not want to use.
Tell me, and we will move the database to Neon (free, no card, no 30 day expiry; the backend already supports it with
`DATABASE_URL` and `DB_SSL=true`) and look at another free host for the two images.
