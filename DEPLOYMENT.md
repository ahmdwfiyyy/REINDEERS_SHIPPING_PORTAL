# Deploying Reindeers to Vercel

This guide puts the portal online as a public website, with a free PostgreSQL database and a **Try the demo** button so visitors can use it without an account.

The repository is already set up for Vercel:

- [vercel.json](vercel.json) builds the React frontend into static files and runs the FastAPI backend as a serverless function.
- [api/index.py](api/index.py) is the function's entry point. On the first request it creates the database tables, the first admin account, the demo account (if enabled) and loads the sample rate card from [backend/sample](backend/sample).

You need a GitHub account with this project pushed to a repository. Everything else in this guide uses free plans.

---

## 1. Push the latest code to GitHub

Vercel deploys whatever is on the `main` branch, so commit and push your changes first:

```bash
git status                 # .env, backend/data and real rate cards must not be listed
git add .
git commit -m "Describe the change"
git push
```

## 2. Import the repository into Vercel

1. Sign up at https://vercel.com/signup with **Continue with GitHub**, on the free **Hobby** plan. It allows personal, non-commercial projects such as a portfolio.
2. On the dashboard, click **Add New… → Project**.
3. Find the repository under **Import Git Repository** and click **Import**. If it is not listed, click **Adjust GitHub App Permissions** and give Vercel access to it.
4. On **New Project**:
   - **Project Name:** this becomes the address, e.g. `my-project` gives `my-project.vercel.app`. Use lowercase letters and hyphens, not underscores.
   - **Application Preset:** Vercel may detect several apps (backend, frontend and a Python app) and suggest **Services**. Change it to **Other**, so the whole repository deploys as one project that follows `vercel.json`. Do not click any **Import single project** button: each would deploy only part of the app.
   - **Root Directory:** leave it as `./`.
   - Leave **Build and Output Settings** unchanged. `vercel.json` sets the build command, output folder and backend function.
5. Click **Deploy**. The first deployment may not work yet because there is no database. That is expected; you will redeploy in step 5.

## 3. Create the database

Vercel does not keep files between requests, so the SQLite file used locally will not work. The backend switches to PostgreSQL when `DATABASE_URL` is set.

1. In the project, open the **Storage** tab and click **Create Database**.
2. Choose **Neon** (Serverless Postgres) and the free plan.
3. Pick the region closest to your users. For Malaysia, choose **Singapore**.
4. Name it (e.g. `reindeers-db`) and click **Create**. On **Connect a Project**:
   - **Environments:** Production and Preview.
   - **Create database branch for deployment:** untick **Production**, so the live site always uses the main database and keeps its accounts and quotes. Keep **Preview** ticked: test deployments then get their own copy.
   - **Custom Prefix:** type `DATABASE`. The app reads a variable named exactly `DATABASE_URL`, and the name is built from this prefix plus `_URL`.
   - **Sensitive:** leave it on.
5. Click **Connect**, then check under **Settings → Environment Variables** that `DATABASE_URL` is listed.

## 4. Set the environment variables

Open **Settings → Environment Variables** and add these, each with **Production** ticked:

| Name | Value | Purpose |
| --- | --- | --- |
| `SECRET_KEY` | A long random string | Signs login tokens. Never reuse the one from your local `.env`. |
| `ADMIN_USERNAME` | Your admin username | The first admin account on the live site. |
| `ADMIN_PASSWORD` | A strong password | The site is public: never use `admin123` here. |
| `ADMIN_FULL_NAME` | Your name | Shown in the header and on quotes. |
| `DEMO_MODE` | `true` | Shows **Try the demo** on the landing and sign-in pages. It is built into the page, so the button appears instantly, and a change only takes effect after a redeploy. |

Check that `DATABASE_URL` from step 3 is also in the list, and that **no variable is empty**. An empty `SECRET_KEY` makes every sign-in fail with a server error (`HMAC key must not be empty`).

To generate a `SECRET_KEY`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

The `ADMIN_*` values are only used when the database has no users yet. Changing them later has no effect: change the password from inside the app (key icon in the header) instead.

## 5. Deploy

1. Open the **Deployments** tab.
2. Open the **⋯** menu next to the latest deployment and choose **Redeploy**. Environment variables only apply to deployments made after they were added.
3. Wait for the status to show **Ready** (usually 1–3 minutes), then click **Visit**. Opening the address before then shows `404 DEPLOYMENT_NOT_FOUND`.

The first request sets up the database, so the first page load can take 5–10 seconds.

**Optional, for speed:** Vercel runs the backend in Washington, USA by default. If your database is in Singapore, open **Settings → Functions**, set **Function Region** to **Singapore (sin1)** and redeploy, so the backend sits next to the database.

## 6. Check the live site

1. Open `https://<your-project>.vercel.app/api/demo`. It should return `{"enabled":true}`, which confirms the backend and database work.
2. Open the home page and click **Try the demo**. You are signed in as **Demo visitor**, a staff account.
3. Compare a shipment: destination **Singapore**, one box of 0.4 × 0.3 × 0.3 m weighing 1.2 kg. Three services should appear, each billed at 7.5 kg.
4. Sign out, then sign in with your `ADMIN_USERNAME` and `ADMIN_PASSWORD`. The Dashboard, History, Rate Cards, Users and Settings tabs should appear.
5. Open the site on a phone as well.

## 7. Share the link

- On the GitHub repository, click ⚙️ next to **About** and put the Vercel address in **Website**.
- Add a line at the top of the README, for example: `**Live demo:** https://<your-project>.vercel.app (click "Try the demo", no account needed)`.
- Since demo visitors only see the staff view, consider adding screenshots of the admin dashboard to the README.

---

## Updating the site

Every push to `main` deploys automatically:

```bash
git add .
git commit -m "Describe the change"
git push
```

Pushes to other branches get their own preview address, so you can check a change before it goes live.

## About the demo account

- With `DEMO_MODE=true`, a staff account called `demo` is created with a random password that is never shown. **Try the demo** signs visitors in to it without a password.
- It can only use the rate calculator. Its password cannot be changed, so one visitor cannot lock out the next.
- To turn the demo off, set `DEMO_MODE` to `false` and redeploy, or deactivate the `demo` account under **Users**.
- Quotes submitted by demo visitors appear in History and on the Dashboard as "Demo visitor". To clear everything, delete and recreate the Neon database, then redeploy. The app sets itself up again on the first request.

## Limits of the free plans

- After a quiet period, the first request takes a few seconds while the backend starts. Later requests are fast.
- Uploaded rate cards must be under 4.5 MB. The sample card is about 30 KB.
- Vercel Hobby is for personal, non-commercial use. Real company use needs a paid plan or self-hosting with Docker (see the README).

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| The build fails | An error in the frontend build | Read the red lines in the build log, and run `npm run build` in `frontend` locally to reproduce it. |
| `PYTHON_REQUIREMENTS_PARSE_ERROR` | The root `requirements.txt` uses `-r` to include another file, which Vercel cannot follow | List the packages directly in the root `requirements.txt` (it should match `backend/requirements.txt`). |
| `404 DEPLOYMENT_NOT_FOUND` | No deployment has finished successfully yet | Wait for **Ready** on the **Deployments** tab, or fix the failed build. |
| Sign-in or **Try the demo** gives a server error (500) | `SECRET_KEY` exists but is empty | Give it a value under **Settings → Environment Variables**, then redeploy. |
| The home page loads but sign-in fails, or `/api/demo` shows an error | `DATABASE_URL` or `SECRET_KEY` is missing | Check **Settings → Environment Variables**, then redeploy. |
| No **Try the demo** button | `DEMO_MODE` is not `true`, or the site was not redeployed after setting it | Set it, then redeploy. |
| The calculator finds no countries | No rate card was loaded | Check that `backend/sample/sample-rate-card.xlsx` is in the repository and that `vercel.json` has `"includeFiles": "backend/**"`, then redeploy. |
| Any other backend error | | Open the project's **Logs** tab and filter by `/api`. |

## Optional: your own domain

Under **Settings → Domains**, add a domain you own (e.g. `reindeers.dev`). Vercel shows the DNS records to add at your domain registrar, and sets up HTTPS automatically.
