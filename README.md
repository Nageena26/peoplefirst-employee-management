# PeopleFirst — Employee Management System

A full-stack MERN team workspace with manager and employee accounts. Managers create and manage their own team; employees sign in to view their personal profile.

## Features

- Manager registration, login and protected workspace.
- Employee login using credentials created by their manager.
- Team-scoped access: managers can only list, update and delete employees assigned to them.
- Employee create, read, update and delete (CRUD).
- Employee fields: name, work email, employee ID, department, job title, phone and employment status.
- Search, department filter and status filter.
- Dashboard metrics: total, active, on-leave and inactive employees, plus department breakdown.
- Employee self-service profile (read-only).
- JWT authentication, bcrypt password hashing, server-side validation, duplicate email checks, auth rate limiting, Helmet security headers and centralized API error handling.
- Responsive React interface.

## Technology

- Frontend: React 18, Vite, React Router, Axios, Lucide icons, CSS.
- Backend: Node.js, Express, Mongoose, MongoDB.
- Authentication: JSON Web Tokens and bcryptjs.

## Requirements

- Node.js 20 LTS or newer (Node 22 recommended) and npm.
- MongoDB Community Server running locally **or** a MongoDB Atlas connection string.

## Setup

Open two terminals from the project root.

### 1. Backend

```bash
cd server
npm install
```

In Windows PowerShell, `npm install` may also be run as `npm.cmd install` if script execution policy blocks `npm.ps1`.

Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`. In Windows PowerShell, run `Copy-Item .env.example .env` while your terminal is inside the `server` folder. The example URI works if MongoDB is running locally on its default port. Set `JWT_SECRET` to a private random value of at least 32 characters. Do not commit `.env`.

Example `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/peoplefirst
JWT_SECRET=replace_with_a_long_random_secret_value
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the API:

```bash
npm run dev
```

API: `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`. In Windows PowerShell, run `Copy-Item .env.example .env` while your terminal is inside the `client` folder. The default API URL is already `http://localhost:5000/api`.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Demo accounts (optional)

After configuring the backend and starting MongoDB, open a terminal in `server` and run:

```bash
npm run seed
```

Demo credentials:

| Role | Email | Password |
|---|---|---|
| Manager | `manager@peoplefirst.demo` | `Manager123!` |
| Employee | `jordan@peoplefirst.demo` | `Employee123!` |

The seed creates two additional sample employee profiles. It does not overwrite existing accounts. Change or remove demo credentials before any public deployment. This seed is for local demonstration only.

You can also register your own manager account from the registration page and create employee accounts from the directory.

## API routes

Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Register a manager |
| POST | `/api/auth/login` | Public | Sign in manager or employee |
| GET | `/api/auth/me` | Signed in | Current account |
| GET | `/api/employees` | Signed in | Manager's team or employee's own profile |
| GET | `/api/employees/stats/summary` | Manager | Dashboard metrics |
| POST | `/api/employees` | Manager | Create employee login and profile |
| PATCH | `/api/employees/:id` | Manager | Update a team employee |
| DELETE | `/api/employees/:id` | Manager | Delete a team employee account |

## Suggested assessment test checklist

1. Register a new manager and verify the dashboard opens.
2. Add an employee with a valid email and temporary password; verify the employee appears in the directory.
3. Sign out and sign in with the employee credentials; verify the employee sees their profile only.
4. Sign back in as the manager; edit the employee's department/status and verify dashboard metrics update.
5. Search for the employee and filter by status and department.
6. Try an invalid email, missing required values, a short password and a duplicate email; verify the API rejects them with a useful message.
7. Delete a test employee and verify that their login no longer works.
8. Restart the API and verify records remain in MongoDB.
9. Register a second manager and verify that manager cannot see or modify the first manager's employees.

## Project structure

```text
peoplefirst-employee-management/
├── client/
│   ├── src/components/       # Layout, protected routes, employee form
│   ├── src/context/          # Authentication state
│   ├── src/pages/            # Login, registration, dashboard, directory
│   ├── src/api.js            # Axios client and auth token header
│   ├── src/main.jsx
│   └── src/styles.css
├── server/
│   ├── src/config/           # MongoDB connection
│   ├── src/middleware/       # Authentication and role checks
│   ├── src/models/           # Mongoose user model
│   ├── src/routes/           # Auth and employee APIs
│   ├── src/utils/            # Request validation helpers
│   ├── src/seed.js
│   └── src/server.js
└── README.md
```

## Scope and security notes

- Manager registration is open for this assessment prototype. A public production system should restrict manager account creation.
- Employee accounts are created by a manager and linked to that manager's MongoDB user ID.
- JWTs are stored in browser local storage for this prototype. Production deployment should use an appropriately hardened session design, secure HTTP-only cookies and refresh-token rotation.
- Password reset, email verification, invitations, payroll, leave approval, audit logs, file uploads and email delivery are outside this project's current scope.
- Use HTTPS and a managed secrets store before deployment.

## License and attribution

This project was generated as a new assessment starter application. Add a license if required by your institution or assessment instructions.
