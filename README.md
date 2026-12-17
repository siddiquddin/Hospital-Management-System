# ArogyaCare HMS (Basic Starter)

Simple React (JSX) + Express (JS) + MongoDB starter for Hospital authentication and role portals.

## Folder Structure

```text
d:\Hospital\
├── backend\                  # Express + Mongoose + JWT + bcryptjs (JavaScript)
│   ├── .env                  # PORT=5000, MONGODB_URI (MongoDB Atlas), JWT_SECRET
│   └── src\
│       ├── config\db.js      # MongoDB connection
│       ├── models\User.js    # Patient, Doctor, Nurse, Admin schema
│       ├── middleware\auth.js# JWT auth & role check
│       ├── routes\authRoutes.js
│       ├── seed.js           # Seeds 4 demo users (password: Demo@1234)
│       ├── app.js
│       └── server.js
└── frontend\                 # React + Vite (JSX, plain JavaScript)
    ├── vite.config.js        # Proxies /api -> http://127.0.0.1:5000
    └── src\
        ├── api.js            # Fetch helpers for /api/auth/*
        ├── styles.css        # Simple clinical styling
        ├── components\
        │   ├── Header.jsx
        │   └── Footer.jsx
        └── pages\
            ├── AuthPage.jsx       # Patient Sign In & Register
            ├── StaffLoginPage.jsx # Doctor & Nurse Login
            ├── AdminLoginPage.jsx # Admin Login
            └── DashboardPage.jsx  # Role Dashboard + Admin Create Staff
```

## How to Run

1. **Configure MongoDB Atlas in [backend/.env](file:///d:/Hospital/backend/.env):**
   Set `MONGODB_URI` to your valid MongoDB Atlas connection string and keep `PORT=5000`.
2. **Start Backend (Terminal 1):**
   ```powershell
   cd d:\Hospital\backend
   npm run dev
   ```
3. **Start Frontend (Terminal 2):**
   ```powershell
   cd d:\Hospital\frontend
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Demo Accounts (Password: `Demo@1234`)

- **Patient:** `9876543210` / `UHID-2026-1042`
- **Doctor:** `MMC-45821`
- **Nurse:** `NUR-204`
- **Admin:** `ADM-001`
