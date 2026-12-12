# Online_Examination_System

An Admin-first Online Examination System where administrators provision Teacher and Student accounts, manage subjects and exams, and enforce role-based access across dedicated login portals and dashboards.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), `bcryptjs`, `jsonwebtoken` (httpOnly cookie), `express-rate-limit`

## Setup Steps

1. **Configure environment variables:**
   - Copy `backend/.env.example` to `backend/.env` and set `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`.
   - Optionally copy `frontend/.env.example` to `frontend/.env` if you need a custom `VITE_API_URL`.

2. **Install dependencies and start the backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. **Install dependencies and start the frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Create the first Admin account:**
   - Open `/admin/register` in the browser to create the initial administrator account (one-time setup).
   - Afterward, log in at `/admin/login`, `/teacher/login`, or `/student/login`.
