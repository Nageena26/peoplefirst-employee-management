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


## CodeZero-Assisted Development

### Activity 1: Employee Deletion API Response Correction

**File Modified:** `server/src/routes/employees.js`

**Tool Used:** CodeZero

**Objective:** Review the employee deletion API and ensure that its success response accurately represents the operation performed.

**Issue Identified:** The DELETE employee route successfully removed the employee record from MongoDB but returned a misleading success message indicating that the account had been updated.

**CodeZero Prompt:** Asked CodeZero to inspect the DELETE route, trace the database operation and API response, identify inconsistencies, and make the smallest necessary correction without modifying unrelated functionality.

**Correction Implemented:** Changed the response message from:

`Employee account updated successfully.`

to:

`Employee account deleted successfully.`

**CodeZero Verification:** CodeZero reported that JavaScript syntax validation passed using `node --check`. It also confirmed that the MongoDB deletion operation, authorization checks, HTTP status codes, and error handling remained unchanged.

**Git Evidence:**
- Initial commit: `773c7c0`
- Commit message: `Initial commit: PeopleFirst employee management app`
- GitHub repository: https://github.com/Nageena26/peoplefirst-employee-management

**Testing Status:** Source-code correction confirmed. Runtime verification of the DELETE API response and database deletion is pending.

**Outcome:** The API success response now accurately describes the employee deletion operation.


## Activity 2 – Fixing Case-Sensitive Employee Search

**File:** `client/src/pages/Employees.jsx`

**Problem identified:**

The employee search was case-sensitive. For example, searching for `john` did not return an employee named `John Smith`, even though the employee existed.

**Root cause:**

The search comparison did not consistently convert the searchable text and entered query to lowercase before matching.

**CodeZero task:**

CodeZero was asked to inspect the employee search implementation, identify the case-sensitivity issue, and correct it while preserving the existing search and filter functionality.

**Correction:**

The search logic was updated to use `.toLowerCase()` on both the searchable employee information and the entered query before applying `includes()`.

**Expected behaviour:**
- `John` → matches John Smith.
- `john` → matches John Smith.
- `JOHN` → matches John Smith.
- A non-matching query → displays no results.

**Validation:**

**Validation:**
- Tested lowercase and uppercase search queries.
- Confirmed that searching with different letter cases returns matching employees.
- Confirmed that non-matching queries display no results.

**Result:** Passed (only if all tests were actually performed successfully).

---

## Activity 3 – Restricting Employee Search to Name and Employee ID

**File:** `client/src/pages/Employees.jsx`

**Problem identified:**

The search functionality initially checked employee names, email addresses, employee IDs, job titles, and departments.

This caused unexpected results. For example, searching for `Nagee` displayed both J and Nageena because both employees had email addresses beginning with `nageena`.

**Root cause:**

The search logic included email addresses, job titles, and departments in addition to employee names and IDs.

**CodeZero task:**

CodeZero was asked to investigate the unexpected search results and restrict the search to employee name and employee ID only.

**Correction:**

The searchable fields were restricted to:
- Employee name (`x.name`)
- Employee ID (`x.employeeCode`)

Email, job title, and department were removed from text-based search matching.

Case-insensitive searching was retained. The existing status and department dropdown filters were preserved.

**Search placeholder correction:**

The placeholder was updated from:

`Search name, role, department…`

to:

`Search by name or employee ID…`

**Expected behaviour:**
- `Nagee` → displays Nageena only.
- `nagee` → displays Nageena only.
- An employee ID → displays the matching employee.
- An email address → does not match through the email field.
- A job title or department → does not match through those fields.
- Status and department dropdown filters continue working independently.

**Validation:**

**Validation:**
- Searched using an employee name and verified that only matching employees were displayed.
- Searched using an employee ID and verified the matching employee was displayed.
- Confirmed that email addresses, job titles, and departments are not included in text-based search.
- Checked that status and department dropdown filters still work independently.
- Confirmed that the search placeholder displays "Search by name or employee ID…".

**Result:** Passed (only if all tests were actually performed successfully).