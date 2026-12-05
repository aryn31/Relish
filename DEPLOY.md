# Deploying Relish

Relish is two services plus one PostgreSQL database:

| Service | Folder | Dockerfile | Public? |
|---|---|---|---|
| **frontend** (Next.js site) | `frontend/` | `frontend/Dockerfile` | **yes** — this is your website |
| **backend** (Express API) | `backend/` | `backend/Dockerfile` | no — only the frontend needs to reach it |
| **PostgreSQL 16** | — | — | no |

Images are stored in the database, so **no disk/volume is needed**. Tables and the super admin
are created automatically when the backend first starts.

The steps use **Railway** (simplest). Any host that runs Dockerfiles works the same way — see the end.

---

## 1. Push the code

```bash
cd ~/Desktop/restro-menu
git add -A
git commit -m "Split into frontend and backend"
git push
```

## 2. Railway project

In your Railway project (or **New Project → Deploy from GitHub repo**):

1. **Database:** *Create → Database → Add PostgreSQL* (skip if you already have one).
2. **Backend service:** *Create → GitHub Repo →* your repo. Then *Settings → Source → Root Directory* = `backend`.
3. **Frontend service:** add the same repo again, *Root Directory* = `frontend`.
   On the frontend: *Settings → Networking → Generate Domain* (this is your site address).

> If you deployed the old single-folder version before, change that existing service's Root Directory
> to `frontend`, then add a new service for `backend`.

## 3. Variables

**backend** (Variables → Raw Editor):
```
DATABASE_URL=${{Postgres.DATABASE_URL}}
SESSION_SECRET=<output of: openssl rand -base64 48>
SUPER_ADMIN_EMAIL=<your email>
SUPER_ADMIN_PASSWORD=<a strong password>
BASE_URL=https://<your-frontend-domain>
PORT=4000
SETUP_FEE_ENABLED=false
EMAIL_VERIFICATION_ENABLED=false
```

**frontend:**
```
BACKEND_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:4000
BASE_URL=https://<your-frontend-domain>
DEMO_MODE=false
```

- `backend` in `${{backend.…}}` is the backend service's name in Railway — use your actual service name.
- `BACKEND_URL` uses Railway's private network, so the backend never needs a public address.
- `BASE_URL` (same value on both) is your public site address with no trailing slash. It goes into the
  table QR codes, so set it before printing any.

## 4. Check

- `https://<your-site>/api/health` → `{"ok":true,"backend":true}` (frontend, backend and database all up)
- Sign in at `/login` with `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD`.
- Optional: *Settings → Deploy → Healthcheck Path* = `/api/health` on both services.

## 5. Demo data in production (optional)

Demo accounts all use the password `Demo@1234` (list in README.md). Demo data is recognised by email
(`@demo.com` / `.demo`), so it can be removed later without touching real restaurants, accounts or orders.

You need the production database connection string. For Neon: **Connect** → copy the connection string
(show the password; remove `&channel_binding=require` from the end). Keep the double quotes.

### Add demo data
```bash
cd ~/Desktop/restro-menu/backend
export DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=verify-full"
export DATABASE_SSL=true
npm run seed
npm run photos
```
Then, to show the clickable demo-accounts panel on the login page: Vercel → Environment Variables →
`DEMO_MODE=true` → redeploy.

### Remove demo data
```bash
cd ~/Desktop/restro-menu/backend
export DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=verify-full"
export DATABASE_SSL=true
npm run unseed
npm run unseed -- --yes
```
- `npm run unseed` is a dry run: it only shows what would be removed.
- `npm run unseed -- --yes` removes it: demo restaurants, accounts, menus, orders, images, emails and photo credits.
- Afterwards set `DEMO_MODE=false` on Vercel and redeploy.
- Orders that real customers placed at demo restaurants are removed too.

### Troubleshooting
- `getaddrinfo ENOTFOUND …neon.tech`: your internet provider's DNS can't find Neon (common on Jio).
  Switch your Mac's DNS to public DNS, then retry:
  `networksetup -setdnsservers Wi-Fi 1.1.1.1 8.8.8.8` (undo: `networksetup -setdnsservers Wi-Fi empty`).
- `number expected` in zsh: you pasted a line with a `# comment`; run the commands without comments.
- `password authentication failed`: the password in `DATABASE_URL` is wrong or still `********`.

## Image bucket (optional)

By default images are stored in Postgres. To store new images in an S3-compatible bucket
(Neon storage, AWS S3, Cloudflare R2…), add these to the **backend**:
```
AWS_ENDPOINT_URL_S3=<bucket endpoint>
AWS_ACCESS_KEY_ID=<access key id>
AWS_SECRET_ACCESS_KEY=<secret access key>
AWS_REGION=<region>
S3_BUCKET=<bucket name>
```
Images already in the database keep working. The bucket can stay private, because the backend serves images itself.
With a bucket, back up both the database and the bucket.

## Email (optional)

By default emails (verification, password reset, application status, order receipts…) are only logged
to the console and `/super/emails`. To actually send them via Gmail SMTP, add these to the **backend**:
```
SMTP_USER=relish976@gmail.com
SMTP_PASS=<Gmail App Password>
```
`SMTP_PASS` is a **Gmail App Password**, not the account's login password — Gmail SMTP rejects plain
account passwords. Generate one at Google Account → Security → 2-Step Verification (must be turned on
first) → App passwords, using the `relish976@gmail.com` account. Every email is still recorded at
`/super/emails` whether or not SMTP is configured.

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request. It type-checks both projects,
builds the frontend and the backend Docker image, and runs the end-to-end tests against a fresh Postgres.
Its checks are named **Type-check, build and end-to-end test** and **Backend Docker image**.

To deploy only after those checks pass:
- **Render** (backend): *Settings → Build & Deploy → Auto-Deploy* = **After CI Checks Pass**.
- **Vercel** (frontend): *Settings → Deployment Checks* → add both checks, so a deployment is promoted to
  production only after they pass.
- **GitHub** (optional): *Settings → Branches → Add rule* for `main` → *Require status checks to pass*,
  so pull requests can't be merged while tests fail.

## Updating later

`git push` — Railway rebuilds only the service whose folder changed.

## Own domain

Frontend service → *Settings → Networking → Custom Domain*; add the CNAME at your DNS provider;
then update `BASE_URL` on **both** services.

## Backups

Railway → Postgres → **Backups**, or manually: `pg_dump "<public url>" > relish-backup.sql`.
Images live in the database, so that file is a complete backup.

---

## Other hosts

- **Render:** create a PostgreSQL, a *Private Service* from `backend/` (Docker) and a *Web Service* from
  `frontend/` (Docker). Set `BACKEND_URL` to the backend's internal address (e.g. `http://relish-backend:4000`).
  For an external database URL also set `DATABASE_SSL=true` on the backend.
- **Your own server (VPS):** `docker compose --profile app up -d --build` runs Postgres, backend and frontend
  (see `docker-compose.yml`; set `SESSION_SECRET`, `SUPER_ADMIN_*`, `BASE_URL` in a `.env` file next to it),
  then put a reverse proxy with HTTPS (e.g. Caddy) in front of port 3000.
- **Vercel (frontend only):** the frontend can run on Vercel with the backend elsewhere; set `BACKEND_URL`
  to the backend's public HTTPS address.

## Before real restaurants use it

- Keep `DEMO_MODE=false`.
- Email sends via Gmail SMTP (`relish976@gmail.com`) once `SMTP_PASS` is set on the backend — a Gmail
  App Password (Google Account → Security → 2-Step Verification → App passwords), not the account's
  login password. Without it, emails are only logged to the console and `/super/emails`.
- Add the real Terms of Service and Privacy Policy text.
