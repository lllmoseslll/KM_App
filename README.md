# KM_App (Kiswa Maternal Care)

A maternal care tracker for Kiswa Health Centre (Nakawa Division, Kampala). Mothers use a mobile app to see their antenatal care (ANC) schedule. Doctors use a web dashboard to follow mothers, update visits and set risk levels. Both talk to one Express and MongoDB API.

## What it does

**Mother app (Expo)**
- Register and log in with email and password.
- Registration takes last menstrual period (LMP) and calculates the expected due date (LMP + 280 days).
- Eight ANC visits are generated automatically, at weeks 12, 20, 26, 30, 34, 36, 38 and 40.
- Tabs for Home, ANC Schedule and Profile.
- English or Luganda language preference.

**Doctor dashboard (Next.js)**
- Doctor sign-up and login.
- Dashboard stats and an attendance chart.
- Mothers list and a detail page per mother.
- Set a mother's risk level (Low, Medium, High), add notes, and mark appointments as Scheduled, Attended or Missed.
- Reports page with monthly appointment totals for the last six months.

**API**
- Separate JWT roles for mothers and doctors; passwords are hashed with bcrypt.
- A daily job at 07:00 emails a reminder for appointments due the next day.
- Registration sends a welcome email, including a short welcome line written by Gemini. Both are optional steps: registration still succeeds if they fail.

## Tech stack

- Mobile app: Expo 56, React Native 0.85, Expo Router, Axios, AsyncStorage
- Dashboard: Next.js 16, React 19, Tailwind CSS 4, Recharts, Axios
- API: Node.js (ES modules), Express 5, Mongoose / MongoDB, JSON Web Tokens, node-cron, Nodemailer, Google Gen AI SDK

## Project structure

- `backend/` - Express API: `routes/` (auth, mothers, doctor), `model/` (Mother, Doctor, Appointment), `services/` (email, reminder scheduler), `middleware/` (role checks)
- `frontend/` - Expo mobile app for mothers (`app/` routes, `services/api.ts`, `context/AuthContext.tsx`)
- `dashboard/` - Next.js doctor dashboard (`app/login`, `app/signup`, `app/dashboard/...`)

## Getting started

Prerequisites: Node.js and npm, a MongoDB database (for example MongoDB Atlas), and the Expo Go app or an emulator for the mobile app.

### 1. API

```bash
cd backend
npm install
npm run dev     # nodemon; use `npm start` for plain node
```

Create `backend/.env` with these variables (names only):

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - secret used to sign tokens
- `PORT` - optional, defaults to 5000
- `GEMINI_API_KEY` - Gemini key for the welcome message
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` - SMTP settings for emails

Create the first doctor account by sending a `POST` to `/api/doctor/setup` with `username`, `password` and `name`, or use the dashboard sign-up page.

### 2. Mobile app

```bash
cd frontend
npm install
npx expo start      # or: npm run android / npm run ios / npm run web
```

Optional `frontend/.env`: `EXPO_PUBLIC_API_URL` (the API base URL, ending in `/api`). Without it the app falls back to localhost defaults for the platform.

### 3. Dashboard

```bash
cd dashboard
npm install
npm run dev     # http://localhost:3000
```

Optional `dashboard/.env.local`: `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5000/api`).

Designed and built by [Moses Peter](https://mosespeter.com).
