# A4 Internet: Website + Shop Admin (React + Node + MongoDB)

## What you get
- **Public website** (customers see this first): sliding service showcase (one slide for each service on your banner: Aadhaar, PAN, certificates, Patta/Chitta, ration card, driving licence, passport, voter ID, payments, education, tickets, print), animated service cards, footer with your Google Maps location image and a live map.
- **Admin panel** at `/admin` (secure login with Admin Setup Key):
  - **Overview**: cash in hand, Kotak / KVB / Indian / Airtel balances, platform balances (Raja Tech Multicharge, PAN platform), today's income, expense, profit, borrowers pending.
  - **Daily entries**: cash received, cash to bank, bank to cash, bank to platform, platform used, income, expense.
  - **Banks and platforms**: add or edit accounts and opening balances.
  - **Borrowers**: add, update (edit) and delete with smooth pop-up forms, part payments, payment history, search, pending and cleared.
  - **Reports**: monthly totals, chart, category tables, day by day, print or save as PDF.

## Run it (needs Node.js 18+ and MongoDB)
1. Backend
   ```
   cd backend
   cp .env.example .env     # edit JWT_SECRET and ADMIN_SETUP_KEY, MONGO_URI
   npm install
   npm run dev
   ```
2. Frontend (new terminal)
   ```
   cd frontend
   npm install
   npm run dev
   ```
3. Open http://localhost:5173
4. Go to http://localhost:5173/admin. First time it asks for your **Admin setup key** (the value in `.env`). Create username and password. After that, login with username and password. Forgot password? Use "Forgot password" with the setup key.

## Edit your shop details
- `frontend/src/config.js`: phone, WhatsApp number, address, map search text.
- Footer image is your Google Maps screenshot at `frontend/public/location.png`; banner is `frontend/public/banner.png`. Replace them any time with new images of the same name.
- Service slides: `SLIDES` in `frontend/src/pages/Home.jsx`.

## How the money rules work
| Entry | Effect |
|---|---|
| Cash received | Cash in hand goes up |
| Cash to Bank | Cash down, that bank up |
| Bank to Cash | Bank down, cash up |
| Bank to Platform | Bank down, platform up |
| Platform used | Platform down |
| Income | Profit up (empty account = cash, else that bank) |
| Expense | Profit down (empty account = cash, else that bank) |

Profit = Income minus Expense. Set opening balances for each bank and platform once in "Banks and platforms".

## Deploy on Vercel (full process)

The project is deployed as **two Vercel projects from this one GitHub repository**:

| Project | Root Directory | What it is |
|---|---|---|
| Backend | `backend` | the API (Express + MongoDB), runs as a Vercel serverless function |
| Frontend | `frontend` | the website and admin panel (React + Vite) |

Files that make this work: `backend/api/index.js`, `backend/app.js`, `backend/db.js`, `backend/vercel.json`, `frontend/vercel.json`. `backend/server.js` is only for running on your own computer.

### Step 1. MongoDB Atlas (online database)
1. Create a free account at https://www.mongodb.com/atlas and a free **M0** cluster.
2. **Database Access** > Add New Database User > username and password (letters and numbers only is easiest).
3. **Network Access** > Add IP Address > **Allow access from anywhere** (`0.0.0.0/0`). Vercel needs this.
4. **Database > Connect > Drivers** > copy the link and make it look like this (your password, and `/a4internet` before the `?`):
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/a4internet?retryWrites=true&w=majority
   ```
   This is your `MONGO_URI`.

### Step 2. Backend on Vercel
1. https://vercel.com > **Add New > Project** > import this GitHub repository.
2. **Root Directory** > Edit > choose `backend`. **Framework Preset**: Other.
3. Add **Environment Variables**:

| Name | Value |
|---|---|
| `MONGO_URI` | the Atlas link from Step 1 |
| `JWT_SECRET` | a long random text, make one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_SETUP_KEY` | your own secret key (used to create the admin and to reset the password) |

4. **Deploy**. Copy the address, for example `https://a4-backend.vercel.app`.
5. Test in the browser:
   - `https://a4-backend.vercel.app/api/health` shows `{"ok":true,...}`
   - `https://a4-backend.vercel.app/api/auth/status` shows `{"setupDone":false}` (this proves the database works)

### Step 3. Frontend on Vercel
1. **Add New > Project** > import the **same** repository again.
2. **Root Directory**: `frontend`. Framework Preset: **Vite** (detected automatically).
3. Environment Variable:
   - `VITE_API_URL` = `https://a4-backend.vercel.app/api` (backend address + `/api`, nothing after it)
4. **Deploy**. Copy the website address, for example `https://a4-internet.vercel.app`.

### Step 4. Connect the backend to the website
1. Backend project > Settings > Environment Variables > add `CLIENT_URL` = `https://a4-internet.vercel.app` (no slash at the end).
2. Deployments > latest deployment > **Redeploy**. (A changed variable only works after a redeploy.)

### Step 5. First login
1. Open `https://a4-internet.vercel.app/admin`.
2. Enter the **Admin setup key** (`ADMIN_SETUP_KEY`), then choose a username and a password of 8+ characters.
3. Open **Banks and platforms** and enter each bank's and platform's opening balance once.

### Updating later
```
git add .
git commit -m "update"
git push
```
Both Vercel projects redeploy automatically. If you change `VITE_API_URL`, Redeploy the frontend (it is read when the site is built).

### Custom domain (optional)
Frontend project > Settings > Domains > add your domain. Then set `CLIENT_URL` in the backend project to `https://yourdomain.com,https://a4-internet.vercel.app` and Redeploy the backend.

### If something goes wrong
| Problem | Fix |
|---|---|
| Admin page says "Something went wrong" | `VITE_API_URL` is missing or wrong. Fix it and Redeploy the frontend. |
| CORS error in the browser console | `CLIENT_URL` does not exactly match the website address. Fix it and Redeploy the backend. |
| `/api/auth/status` shows a MongoDB error | Check the password and `/a4internet` in `MONGO_URI`, and that Atlas allows `0.0.0.0/0`. |
| "Missing environment variable" | Add `MONGO_URI`, `JWT_SECRET`, `ADMIN_SETUP_KEY` in the backend project and Redeploy. |
| Opening `/admin` directly gives 404 | `frontend/vercel.json` is missing from GitHub. |
| A slide image does not show | The file name in `frontend/public/` must match the name in `SLIDES` exactly. |
| Forgot admin password | Click **Forgot password** on the login page and use `ADMIN_SETUP_KEY`. |

### Good to know
- Never upload `.env` to GitHub (it is already in `.gitignore`). Keep `ADMIN_SETUP_KEY` and `JWT_SECRET` private.
- Vercel's free **Hobby** plan is meant for personal, non-commercial use. A shop website is a business, so Vercel may require the paid **Pro** plan.
- Your slide images are about 2 MB each. Compressing them (for example to .jpg or .webp around 200 to 300 KB) makes the website load much faster on mobile data.
