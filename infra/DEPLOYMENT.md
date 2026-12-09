# Easiest Deployment Guide (Zero-Cost Stack)

This project is pre-configured to deploy all three parts with free hosting tiers:
- **Database**: MongoDB Atlas (Free M0 Cluster)
- **Backend API (`services/api`) + Web Portal (`apps/web`)**: Render Blueprint (`render.yaml`)
- **Mobile App (`apps/mobile`)**: Expo Go (instant) or Expo EAS Android APK

---

## Step 1: Create a Free MongoDB Atlas Database

1. Sign up at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a **Free (M0)** cluster.
2. Under **Database Access**, create a database user (username + password) with **Read and write to any database** permissions.
3. Under **Network Access**, click **Add IP Address** -> **Allow Access from Anywhere** (`0.0.0.0/0`) so Render can connect.
4. Click **Connect** -> **Drivers** -> copy your connection string, e.g.:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/nmc_civic?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your database user credentials, and keep `/nmc_civic` before `?`.

> On first boot against an empty database, the API automatically seeds default departments, categories, and starter accounts (`admin@nmc.gov.in`, `staff@nmc.gov.in`, `citizen@example.com` with password `Password@123`). **Change the admin password immediately after first login.**

---

## Step 2: Push Code to GitHub

1. Create a new empty repository on [https://github.com/new](https://github.com/new) (e.g. `nmc-smart-civic-portal`).
2. From the `NMC-SMART-CIVIC-PORTAL-main` folder, run:
   ```bash
   git init
   git add .
   git commit -m "Prepare project for deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nmc-smart-civic-portal.git
   git push -u origin main
   ```
   (`.gitignore` already excludes `.env` and `node_modules`.)

---

## Step 3: Deploy API + Web Portal on Render (One Blueprint)

1. Sign in to [https://dashboard.render.com](https://dashboard.render.com) with GitHub.
2. Click **New +** -> **Blueprint** and select your `nmc-smart-civic-portal` repository.
3. Render reads `render.yaml` and creates both `nmc-civic-api` and `nmc-civic-web`.
4. Fill in the prompted environment variables:
   - For **`nmc-civic-api`**:
     - `MONGODB_URI`: your MongoDB Atlas connection string from Step 1
     - `CORS_ORIGIN`: temporarily set `*` (after `nmc-civic-web` deploys, replace `*` with your exact web URL, e.g. `https://nmc-civic-web.onrender.com`)
   - For **`nmc-civic-web`**:
     - `VITE_API_URL`: your API URL with `/api/v1`, e.g. `https://nmc-civic-api.onrender.com/api/v1` (if you don't know the exact URL yet, deploy once, copy the `nmc-civic-api` URL from Render, set `VITE_API_URL`, and trigger **Manual Deploy -> Deploy latest commit** on `nmc-civic-web`).
5. Verify the API at `https://<your-api>.onrender.com/api/v1/health` and open `https://<your-web>.onrender.com`.

> Note: Render's free web service sleeps after 15 minutes of inactivity; the first request after sleep takes ~30–50 seconds, and the web client automatically retries once on timeout.

---

## Step 4: Deploy / Run the Mobile App (`apps/mobile`)

### Option A — Instant testing on your phone (Expo Go)
1. Install **Expo Go** from the Play Store / App Store.
2. Set `apps/mobile/.env`:
   ```env
   EXPO_PUBLIC_API_URL=https://<your-api>.onrender.com/api/v1
   ```
3. Run from `apps/mobile`:
   ```bash
   npx expo start --tunnel
   ```
4. Scan the QR code with Expo Go.

### Option B — Build an installable Android APK (EAS Build)
1. Install EAS CLI and log in to a free Expo account:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. From `apps/mobile`, set `EXPO_PUBLIC_API_URL` in EAS environment variables (or `apps/mobile/.env`) and build the APK:
   ```bash
   eas env:create --name EXPO_PUBLIC_API_URL --value https://<your-api>.onrender.com/api/v1 --environment preview
   eas build -p android --profile preview
   ```
3. Download and install the generated `.apk` on any Android phone.
