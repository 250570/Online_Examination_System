## Notes for the class

## how to write commits
1. feat :
        When you add any feature to your project.
        for example: feat(login): added user login to the controller
        foler
2. fix :
        When you add some fixes to your project
        for example: fix(login): fixed user not being able to click the login button
3. test : 
        When you add test case to your project
        for example: test(login): tested login against all constraints with success

# JWT
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# React
npm create vite@latest frontend -- --templet react
cd frontend
npm install

#Tailwind
npm install tailwindcss @tailwindcss/vite
npm install react-router-dom

## Project notes

### How to install and run
- **Backend** (`/backend`):
  ```bash
  cd backend
  npm install
  cp .env.example .env
  npm run dev
  ```
- **Frontend** (`/frontend`):
  ```bash
  cd frontend
  npm install
  cp .env.example .env
  npm run dev
  ```

### Required `.env` variables (`backend/.env`)
- `PORT` (e.g. `8000`)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` (required; server fails fast if missing)
- `JWT_EXPIRES_IN` (e.g. `1d`)
- `CLIENT_URL` (e.g. `http://localhost:5173`)

### First Admin Setup
- When no admin exists in the database, open `/admin/register` in the browser to create the first administrator account.
- Once an admin exists, `/admin/register` redirects to `/admin/login` and `POST /api/auth/setup-admin` returns `403`.
- Teachers and Students are created only by an Admin from the Users page.

### Role Routing Table
| Role | Login Page | Dashboard |
| --- | --- | --- |
| `admin` | `/admin/login` | `/dashboard` |
| `teacher` | `/teacher/login` | `/teacher/dashboard` |
| `student` | `/student/login` | `/student/dashboard` |
