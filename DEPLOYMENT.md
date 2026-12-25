# Lab 13 - Deploy with Docker and CI/CD (step by step, no credit card)

Time the first time: about 1.5 hours (most of it waiting for Docker and builds).

```
your PC             GitHub Actions pipeline                                   Free hosting (no card)
-------             ---------------------------------------------------       ----------------------
git push  ------->  1 backend-ci   build + test with PostgreSQL
                    2 frontend-ci  build
                    3 stack-test   docker compose: whole stack, tested
                    4 docker-publish  images -> ghcr.io
                    5 release      moves branch "release" to the tested commit --> SnapDeploy builds the Dockerfiles
                    6 verify       checks that the live site answers                  and runs both containers
                                                                                   Neon = the PostgreSQL database
```

Free services used: **Docker Desktop**, **GitHub** + **GitHub Actions** + **GitHub Container Registry**,
**Neon** (database) and **SnapDeploy** (runs the two containers). None of them asks for a card.

---------------------------------------------------------------------------------------------

## STEP 1 - Install Docker Desktop (20 min, one time)

1. Download **Docker Desktop for Windows (AMD64)** from docker.com/products/docker-desktop and install it (keep "Use WSL 2" ticked).
2. Restart the PC when asked, then open **Docker Desktop** and wait for **"Engine running"** (green, bottom left).
3. Check in PowerShell:
```powershell
docker --version
docker compose version
git --version
node --version
```
If it complains about WSL: open PowerShell **as Administrator**, run `wsl --install`, restart the PC. Virtualization must be enabled in the BIOS.
Docker Desktop must be running whenever you use a `docker` command.

## STEP 2 - Create the GitHub repository and clone it

1. github.com -> **+** (top right) -> **New repository**. Name `nila-bazaar`, **Public**, do **not** tick "Add a README". **Create repository**.
2. Copy the HTTPS URL, then in PowerShell:
```powershell
mkdir D:\Lab13
cd D:\Lab13
git clone https://github.com/YOUR-USERNAME/nila-bazaar.git
```

## STEP 3 - Copy the project into the cloned folder

1. Extract the zip. In File Explorer turn on **View -> Show -> Hidden items** (the folder `.github` is hidden).
2. Open the extracted `Nila-Bazaar-FullStack` folder, press **Ctrl+A**, **Ctrl+C**.
3. Open `D:\Lab13\nila-bazaar` and press **Ctrl+V**.

Copy the **contents**. Afterwards `D:\Lab13\nila-bazaar` must directly contain `backend`, `frontend`, `docker-compose.yml` and the hidden `.github` folder.

## STEP 4 - Run everything in Docker on your PC (10 min)

1. VS Code -> **File -> Open Folder** -> `D:\Lab13\nila-bazaar`.
2. Stop your normal `npm run start:dev` backend (port 3000 must be free).
3. **Terminal -> New Terminal**, then:
```powershell
docker compose up --build
```
First time: 3 to 6 minutes. Wait for `Nila Bazaar API running on http://localhost:3000`, then open **http://localhost:8080**.
You do NOT run `npm install`, `setup:env`, `db:migrate` or `db:seed`: Docker does all of it inside the containers.
4. Stop with **Ctrl+C**, then `docker compose down`.

If this fails, copy the red text and send it to me. Do not continue until it works.

## STEP 5 - Push to GitHub and run the pipeline (10 min)

In the same terminal:
```powershell
git add .
git commit -m "Add Docker images and CI/CD pipeline for Nila Bazaar"
git push -u origin main
```
(First time only, if Git asks who you are: `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.
If it says the branch is `master`: `git branch -M main` and push again.)

Open your repo on github.com -> **Actions** tab -> **CI/CD Pipeline**. Wait 8 to 15 minutes.
All 6 jobs must turn green. Job 6 "check the live site" will say it is skipped (warning), that is correct for now.

When job 5 is green, GitHub has a new branch called **release** (repo page -> branch dropdown). SnapDeploy will watch it.

## STEP 6 - Free database on Neon (5 min)

1. Go to **console.neon.tech/signup** and sign in with GitHub or Google (no card).
2. **Create project**: name `nila-bazaar`, keep the defaults, region: the closest one (for Pakistan, Singapore or Frankfurt). Create.
3. Click **Connect**. Turn **OFF** "Connection pooling" (use the direct connection).
4. Copy the connection string. It looks like
   `postgresql://neondb_owner:xxxx@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require`
   Paste it as it is (the `?sslmode=...` part may stay). Keep it secret: do not put it in GitHub or in screenshots.

## STEP 7 - Run the two containers on SnapDeploy (25 min)

SnapDeploy builds the two Dockerfiles from your repository and runs them. Free plan: 4 containers, 512 MB each,
sleeps after 15 minutes without visitors (first visit after that takes 60 to 90 seconds), **5 deploys in any 12 hours**.

1. Go to **snapdeploy.dev/register**, create the account (no card) and **connect GitHub** when asked
   (allow access to the `nila-bazaar` repository).
2. Make two random secrets (run the command twice, keep both results):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**7.1 Backend container** - deploy a new app **from GitHub**:

| Setting | Value |
|---|---|
| Repository | `nila-bazaar` |
| Branch | **`release`** (not main) |
| Advanced options -> Root directory | `backend` |
| Name | `nila-bazaar-api` (SnapDeploy may add a few characters to the end) |
| Size | the free one (512 MB) |
| Port | leave on automatic (the Dockerfile says 3000) |

Environment variables (add exactly these; ignore any others it suggests such as `DB_HOST`):

| Key | Value |
|---|---|
| `DATABASE_URL` | the Neon connection string from step 6 |
| `JWT_ACCESS_SECRET` | the first random secret |
| `JWT_REFRESH_SECRET` | the second random secret (different) |
| `RUN_SEED` | `true` |

Deploy. Wait 3 to 6 minutes until it is **RUNNING**. Open the container URL
(like `https://nila-bazaar-api-xxxxx.containers.snapdeploy.app`): you must see a welcome message in JSON.
Also open `.../products`: you must see the products. **Copy this backend URL.**

**7.2 Frontend container** - deploy a second app from GitHub:

| Setting | Value |
|---|---|
| Repository / Branch | `nila-bazaar` / **`release`** |
| Advanced options -> Root directory | `frontend` |
| Name | `nila-bazaar-web` |
| Size / Port | free size, port automatic (the Dockerfile says 80) |

Environment variable: `API_URL` = the backend URL from 7.1 (starts with `https://`, no `/` at the end).
(If you forgot it, add it later in the container settings; it applies with a quick restart, no rebuild.)

Deploy, wait until **RUNNING**, open the URL, log in with the demo buttons. **This URL is your deployed URL for the submission.**

## STEP 8 - Tell the pipeline the two URLs (2 min)

GitHub repo -> **Settings** -> **Secrets and variables** -> **Actions** -> tab **Variables** -> **New repository variable**:
`BACKEND_URL` = backend URL, `FRONTEND_URL` = frontend URL. (No secrets are needed in GitHub.)

## STEP 9 - Test the whole pipeline once more

```powershell
git commit --allow-empty -m "Trigger the pipeline"
git push
```
Actions: all 6 jobs green (job 6 now really checks your live backend). A few minutes later SnapDeploy shows a new deployment of both containers.

**Watch the deploy limit:** every push to `main` moves `release`, and that rebuilds BOTH containers (2 deploys). The free plan allows
5 deploys in 12 hours (failed builds count). Do not push more than twice in 12 hours once the site is deployed. Push only when needed.

---------------------------------------------------------------------------------------------

## What to submit

1. **Deployed URL**: the frontend URL from step 7.2
2. **GitHub repository URL**: `https://github.com/YOUR-USERNAME/nila-bazaar`
3. **Configurations** (all in the repo): `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`,
   `.github/workflows/ci-cd.yml`, `CONFIGURATION.md`
4. Screenshots: green Actions run (6 jobs), the SnapDeploy dashboard with 2 running containers, the Neon project, the live website.

**Before showing the site:** open the backend URL first and wait until you see the JSON, then open the frontend
(free containers sleep, and the shop needs the backend awake).

---------------------------------------------------------------------------------------------

## Problems and fixes

| Problem | Fix |
|---|---|
| Docker Desktop does not start | enable virtualization in BIOS, `wsl --install` (admin PowerShell), restart the PC |
| `port is already allocated` | close `npm run start:dev` and any old `docker compose` |
| `docker compose up` stops because the backend failed | `docker compose logs backend` and send me the text |
| Actions job is red | click the job, copy the red lines, send them to me |
| No `release` branch on GitHub | job 5 did not run: jobs 1 to 4 must be green and you must push to `main` |
| SnapDeploy build failed | open the deployment, read the top error line and the build log tail, send it to me |
| Backend log says `JWT_ACCESS_SECRET` error | the two secrets are missing, shorter than 32 characters or identical |
| Backend log says it cannot connect to the database | check `DATABASE_URL` (paste it again from Neon, direct connection, no quotes) |
| Website opens, products do not load | the backend is asleep or `API_URL` is wrong: open the backend URL first and wait for the JSON, check `API_URL` has `https://` and no `/` at the end |
| `DEPLOY_CAP_REACHED` / 429 on SnapDeploy | the free limit of 5 deploys per 12 hours is used: wait until it resets |
| First visit takes a minute | normal: free containers (and the free Neon database after 5 minutes idle) wake up on the first request |
