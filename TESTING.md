# Verification checklist

Run these checks in the target environment and record the actual outcome before submission. Do not mark a test passed until it has been executed.

- [ ] Backend health endpoint returns `{ "status": "ok" }`.
- [ ] Manager registration and login work.
- [ ] Manager can create, list, edit and delete a team employee.
- [ ] Employee login opens the read-only profile view.
- [ ] Employee cannot access manager-only endpoints.
- [ ] Manager A cannot read, update or delete Manager B's employees.
- [ ] Invalid email, missing required values, short password and duplicate email are rejected.
- [ ] Search and status/department filters work.
- [ ] Dashboard metrics update after employee status changes.
- [ ] Records persist after restarting the backend.

## Known scope limitations

This is a local assessment prototype, not a hardened production HR platform. It does not implement password reset, email verification, invitation links, payroll, leave requests/approval, audit logging or automated browser tests. JWT storage uses local storage; production deployment should use a hardened session design.
