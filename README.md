# PeopleFirst — Employee Management System

A full-stack MERN team workspace with manager and employee accounts. Managers create and manage their own team; employees sign in to view their personal profile.

## Features

- Manager registration, login and protected workspace.
- Employee login using credentials created by their manager.
- Team-scoped access: managers can only list, update and delete employees assigned to them.
- Employee create, read, update and delete (CRUD).
- Employee fields: name, work email, employee ID, department, job title, phone and employment status.
- Employee search by name and employee ID (case-insensitive).
- Independent department and status filters.
- Dashboard metrics: total, active, on-leave and inactive employees, plus department breakdown.
- Employee self-service profile (read-only).
- JWT authentication, bcrypt password hashing, server-side validation, duplicate email checks, auth rate limiting, Helmet security headers and centralized API error handling.
- Responsive React interface.

## Technology

- **Frontend:** React 18, Vite, React Router, Axios, Lucide icons, CSS.
- **Backend:** Node.js, Express, Mongoose, MongoDB.
- **Authentication:** JSON Web Tokens and bcryptjs.

## Requirements

- Node.js 20 LTS or newer (Node 22 recommended) and npm.
- MongoDB Community Server running locally or a MongoDB Atlas connection string.

## Setup

Open two terminals from the project root.

### 1. Backend

```powershell
cd server
npm.cmd install
```

Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`.

In Windows PowerShell, run:

```powershell
Copy-Item .env.example .env
```

Run this command while your terminal is inside the `server` folder.

The example URI works if MongoDB is running locally on its default port. Set `JWT_SECRET` to a private random value of at least 32 characters. Do not commit `.env`.

Example `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/peoplefirst
JWT_SECRET=replace_with_a_long_random_secret_value
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the API:

```powershell
npm.cmd run dev
```

API: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### 2. Frontend

Open a second terminal from the project root:

```powershell
cd client
npm.cmd install
```

Copy `client/.env.example` to `client/.env`.

In Windows PowerShell, run:

```powershell
Copy-Item .env.example .env
```

Run this command while your terminal is inside the `client` folder. The default API URL is already `http://localhost:5000/api`.

Start the frontend:

```powershell
npm.cmd run dev
```

Open `http://localhost:5173`.

Keep both backend and frontend terminals running while using the application.

## Demo Accounts (Optional)

After configuring the backend and starting MongoDB, open a terminal in the `server` folder and run:

```powershell
npm.cmd run seed
```

Demo credentials:

| Role | Email | Password |
|---|---|---|
| Manager | `manager@peoplefirst.demo` | `Manager123!` |
| Employee | `jordan@peoplefirst.demo` | `Employee123!` |

The seed creates two additional sample employee profiles. It does not overwrite existing accounts. Change or remove demo credentials before any public deployment. This seed is for local demonstration only.

You can also register your own manager account from the registration page and create employee accounts from the directory.

## API Routes

Protected routes require:

`Authorization: Bearer <token>`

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

## Suggested Assessment Test Checklist

1. Register a new manager and verify the dashboard opens.
2. Add an employee with a valid email and temporary password; verify the employee appears in the directory.
3. Sign out and sign in with the employee credentials; verify the employee sees their profile only.
4. Sign back in as the manager; edit the employee's department/status and verify dashboard metrics update.
5. Search employees by name and employee ID using different letter cases; verify that department and status filters work independently.
6. Try an invalid email, missing required values, a short password and a duplicate email; verify the API rejects them with a useful message.
7. Delete a test employee and verify that their login no longer works.
8. Restart the API and verify records remain in MongoDB.
9. Register a second manager and verify that manager cannot see or modify the first manager's employees.

## Project Structure

```text
peoplefirst-employee-management/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, protected routes, employee form
│   │   ├── context/          # Authentication state
│   │   ├── pages/            # Login, registration, dashboard, directory
│   │   ├── api.js            # Axios client and auth token header
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── middleware/       # Authentication and role checks
│   │   ├── models/           # Mongoose user model
│   │   ├── routes/           # Auth and employee APIs
│   │   ├── utils/            # Request validation helpers
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── Code0_Evidence/
│   ├── Activity-1-Employee-Deletion/
│   ├── Activity-2-Case-Insensitive-Search/
│   └── Activity-3-Search-Name-and-ID/
│
├── README.md
└── TESTING.md
```

## Scope and Security Notes

- Manager registration is open for this assessment prototype. A public production system should restrict manager account creation.
- Employee accounts are created by a manager and linked to that manager's MongoDB user ID.
- JWTs are stored in browser local storage for this prototype. Production deployment should use an appropriately hardened session design, secure HTTP-only cookies and refresh-token rotation.
- Password reset, email verification, invitations, payroll, leave approval, audit logs, file uploads and email delivery are outside this project's current scope.
- Use HTTPS and a managed secrets store before deployment.
- Never upload `.env` files or expose database credentials, JWT secrets or passwords in the public repository.

## License and Attribution

This project was generated as a new assessment starter application. Add a license if required by your institution or assessment instructions.