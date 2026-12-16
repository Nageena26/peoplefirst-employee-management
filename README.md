# PeopleFirst — Employee Management System

A full-stack MERN-based employee management platform that provides organisation-wide account administration, manager-led team management and employee self-service. The system uses role-based access control to ensure that Administrators, Managers and Employees have access to the appropriate features and information.

## Features

### 1. Admin — Organisation Management

- Secure Admin login and protected organisation workspace.
- Create Admin, Manager and Employee accounts.
- Automatically generate unique Employee IDs.
- Generate temporary login passwords for newly created accounts.
- Require users to change their temporary password on first login.
- View and search all organisation accounts.
- Edit account details, including name, email, department, job title and phone number.
- Reset user passwords and generate new temporary credentials.
- Assign employees to managers.
- Transfer employees between managers.
- Deactivate and reactivate accounts.
- Terminate employee employment while preserving account history.
- Permanently delete employee accounts when required.
- Prevent deactivated managers from retaining employee assignments.
- Protect the last active Admin account from deactivation or demotion.

### 2. Manager — Team Management

- Secure Manager login and protected workspace.
- View personal account information and Employee ID.
- View employees assigned to their team.
- View team statistics, including total, active, on-leave and inactive employees.
- View department-wise team distribution.
- Add available, unassigned employees to their team.
- Remove employees from their own team without deleting their accounts.
- Access only employees assigned to them.
- Cannot create organisation accounts, change employee roles or terminate employment.

### 3. Employee — Self-Service

- Secure Employee login using Admin-provided credentials.
- View personal profile and Employee ID.
- View reporting manager information.
- Display "Not Assigned" when no reporting manager is assigned.
- View department, job title, contact information and employment status.
- Change temporary password on first login.
- Change password through the self-service interface.
- Access only personal employee information.

## Additional System Features

- Role-based authentication and authorization.
- Employee assignment and transfer management.
- Unique Employee ID generation.
- Case-insensitive account email handling.
- Searchable organisation directory.
- Logical account deactivation to preserve employee records.
- Automatic unassignment of employees when their manager is deactivated.
- Protection against inactive accounts accessing protected APIs.
- Responsive React interface with dashboard statistics and navigation.

## Technology Stack

- **Frontend:** React 18, Vite, React Router, Axios, Lucide React and CSS.
- **Backend:** Node.js, Express.js and Mongoose.
- **Database:** MongoDB / MongoDB Atlas.
- **Authentication:** JSON Web Tokens (JWT).
- **Password Security:** bcryptjs password hashing.
- **Security:** Helmet, Express Rate Limit, server-side validation and role-based middleware.

## Requirements

- Node.js 20 LTS or newer (Node.js 22 recommended).
- npm.
- MongoDB Community Server or MongoDB Atlas.
- Git (optional, for cloning the repository).

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/Nageena26/peoplefirst-employee-management.git
cd peoplefirst-employee-management
```

### 1. Backend Setup

Open a terminal from the project root:

```powershell
cd server
npm.cmd install
```

Create the environment configuration file:

```powershell
Copy-Item .env.example .env
```

Configure `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Use a private, randomly generated JWT secret of at least 32 characters. Never commit `.env` or expose database credentials.

### 2. Create the Initial Admin Account

Configure the following private variables in `server/.env`:

```env
ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_initial_password
```

The initial Admin account is created using the setup script:

```powershell
node src/scripts/createAdmin.js
```

The script generates a unique Employee ID and creates the initial Admin account. The Admin can subsequently create additional Admin, Manager and Employee accounts through the application.

Run this initial setup only once for the configured Admin account.

### 3. Start the Backend

From the `server` directory:

```powershell
npm.cmd run dev
```

Backend API:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 4. Frontend Setup

Open a second terminal from the project root:

```powershell
cd client
npm.cmd install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

The default API URL is:

`http://localhost:5000/api`

Start the frontend:

```powershell
npm.cmd run dev
```

Open the application:

`http://localhost:5173`

Keep both frontend and backend terminals running while using the application.

## User Roles and Access Control

| Functionality | Admin | Manager | Employee |
|---|:---:|:---:|:---:|
| View organisation accounts | Yes | No | No |
| Create user accounts | Yes | No | No |
| Edit account details | Yes | No | No |
| Assign employees to managers | Yes | No | No |
| Transfer employees between managers | Yes | No | No |
| Deactivate/reactivate accounts | Yes | No | No |
| Terminate employee employment | Yes | No | No |
| Permanently delete employee accounts | Yes | No | No |
| View assigned team | Yes (organisation-wide data) | Yes | No |
| Add available employees to team | No | Yes | No |
| Remove employees from own team | No | Yes | No |
| View personal profile | Yes | Yes | Yes |
| Change own password | Yes | Yes | Yes |

## Account Status Management

The system supports three employment/account statuses:

| Status | Behaviour |
|---|---|
| Active | Account can sign in and access permitted features. |
| On Leave | Account remains accessible; employment status is displayed as On Leave. |
| Inactive | Account cannot sign in or access protected APIs. |

Deactivation preserves account records rather than immediately deleting them.

When a Manager is deactivated, employees assigned to that Manager are automatically unassigned. Their accounts remain intact and can subsequently be assigned to another active Manager.

Administrators can reactivate inactive accounts when required.

## API Routes

Protected endpoints require:

```http
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed in | Retrieve current account |
| POST | `/api/auth/change-password` | Signed in | Change password |

### Admin Organisation Management

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/admin/users` | Admin | View organisation accounts |
| POST | `/api/admin/users` | Admin | Create an account |
| PATCH | `/api/admin/users/:id` | Admin | Edit account details |
| POST | `/api/admin/users/:id/reset-password` | Admin | Generate temporary password |
| PATCH | `/api/admin/status/:id` | Admin | Change account status |
| PATCH | `/api/admin/assign/:employeeId` | Admin | Assign employee to manager |
| PATCH | `/api/admin/transfer/:employeeId` | Admin | Transfer employee |
| PATCH | `/api/admin/terminate/:employeeId` | Admin | Terminate employee employment |
| DELETE | `/api/admin/users/:id` | Admin | Permanently delete employee account |

### Manager Team Management

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/employees` | Manager / Employee | Retrieve team or personal profile |
| GET | `/api/employees/available` | Manager | View available employees |
| GET | `/api/employees/stats/summary` | Manager | Retrieve team statistics |
| POST | `/api/employees/:id/assign` | Manager | Add an available employee to own team |
| DELETE | `/api/employees/:id` | Manager | Remove employee from own team |

## Suggested Assessment Test Checklist

1. Sign in using the initial Admin account.
2. Create a Manager account and verify the generated Employee ID and temporary password.
3. Create Employee accounts and verify their generated Employee IDs.
4. Sign in using an Employee account and verify that the first-login password change is required.
5. Assign an employee to a Manager and verify the reporting manager appears in the employee profile.
6. Sign in as the Manager and verify that only assigned employees are visible.
7. Add an unassigned employee to a Manager's team.
8. Remove an employee from a Manager's team and verify that the account remains available.
9. Transfer an employee to another active Manager.
10. Deactivate a Manager and verify that their employees become unassigned.
11. Attempt login using a deactivated account and verify that access is denied.
12. Reactivate an account and verify that login works again.
13. Deactivate an Employee and verify that their account cannot access protected endpoints.
14. Reset a user's password and verify that the new temporary password requires a password change.
15. Verify that only Admins can terminate employment or permanently delete employee accounts.
16. Verify that the last active Admin cannot be deactivated or demoted.
17. Restart the backend and verify that records persist in MongoDB.

## Project Structure

```text
peoplefirst-employee-management/
├── client/
│   ├── src/
│   │   ├── components/       # Layout and protected routes
│   │   ├── context/          # Authentication context
│   │   ├── pages/            # Login, dashboards and management pages
│   │   ├── api.js            # Axios API configuration
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── middleware/       # Authentication and role authorization
│   │   ├── models/           # Mongoose user model
│   │   ├── routes/           # Authentication, Admin and Employee APIs
│   │   ├── scripts/          # Initial Admin setup
│   │   ├── utils/            # Validation helpers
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

## Security Considerations

- Passwords are hashed using bcryptjs before storage.
- JWT authentication protects application routes.
- Role-based middleware enforces server-side access restrictions.
- Inactive accounts are blocked from login and protected API access.
- Account creation and management operations are restricted to authorized roles.
- Temporary passwords are generated securely and must be changed on first login.
- API request validation and duplicate email checks help prevent invalid records.
- Helmet security headers and authentication rate limiting provide additional protection.
- Environment variables must remain private and must never be committed to GitHub.
- Production deployment should use HTTPS, secure HTTP-only cookies, appropriate session management and a managed secrets store.

## Scope and Future Enhancements

Potential future enhancements include:

- Email-based account invitations and password reset.
- Audit logs for administrative actions.
- Leave application and approval workflows.
- Employee attendance management.
- Payroll integration.
- Employee profile image uploads.
- Advanced organisation reporting and analytics.

## License and Attribution

This project was developed as an Employee Management System assessment application. Add an appropriate license if required by the institution or deployment requirements.
