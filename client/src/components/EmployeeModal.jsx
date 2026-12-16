
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const blank = {
  name: '',
  email: '',
  department: 'Engineering',
  jobTitle: '',
  employeeCode: '',
  phone: '',
  status: 'Active',
  password: ''
};

export default function EmployeeModal({
  employee,
  onClose,
  onSave,
  busy
}) {
  const [v, setV] = useState(blank);
  const [error, setError] = useState('');

  useEffect(() => {
    setV(employee ? { ...blank, ...employee, password: '' } : blank);
    setError('');
  }, [employee]);

  const change = e => {
    setV({
      ...v,
      [e.target.name]: e.target.value
    });
  };

  const submit = async e => {
    e.preventDefault();
    setError('');

    if (
      !v.name.trim() ||
      !v.email.trim() ||
      !v.jobTitle.trim()
    ) {
      setError('Name, email and job title are required.');
      return;
    }

    if (!employee && v.password.length < 8) {
      setError('Temporary password must be at least 8 characters.');
      return;
    }

    try {
      const payload = { ...v };

      // Never send an empty password when editing an employee.
      if (employee) {
        delete payload.password;
      }

      await onSave(payload);
    } catch (x) {
      setError(x);
    }
  };

  return (
    <div
      className="overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal">
        <div className="modal-title">
          <div>
            <small>TEAM DIRECTORY</small>
            <h2>
              {employee ? 'Edit employee' : 'Add an employee'}
            </h2>
            <p>
              {employee
                ? 'Update this team member’s information.'
                : 'Create a team profile and login credentials.'}
            </p>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        <form onSubmit={submit} className="fields">
          <label className="wide">
            Full name
            <input
              name="name"
              value={v.name}
              onChange={change}
              required
              maxLength="80"
              placeholder="e.g. Jordan Lee"
            />
          </label>

          <label>
            Work email
            <input
              name="email"
              type="email"
              value={v.email}
              onChange={change}
              required
              placeholder="name@company.com"
            />
          </label>

          <label>
            Employee ID
            <input
              name="employeeCode"
              value={v.employeeCode}
              onChange={change}
              placeholder="PF-1004"
            />
          </label>

          <label>
            Department
            <select
              name="department"
              value={v.department}
              onChange={change}
            >
              {[
                'Engineering',
                'Design',
                'Operations',
                'Human Resources',
                'Finance',
                'Marketing',
                'Sales',
                'General'
              ].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Job title
            <input
              name="jobTitle"
              value={v.jobTitle}
              onChange={change}
              required
              placeholder="e.g. Product Designer"
            />
          </label>

          <label>
            Phone
            <input
              name="phone"
              value={v.phone}
              onChange={change}
              maxLength="25"
              placeholder="Optional"
            />
          </label>

          <label>
            Employment status
            <select
              name="status"
              value={v.status}
              onChange={change}
            >
              <option>Active</option>
              <option>On Leave</option>
              <option>Inactive</option>
            </select>
          </label>

          {!employee && (
            <label className="wide">
              Temporary password
              <input
                name="password"
                type="password"
                minLength="8"
                value={v.password}
                onChange={change}
                required
                placeholder="At least 8 characters"
              />
              <small>
                Share this with the employee so they can sign in.
              </small>
            </label>
          )}

          {error && (
            <div className="error wide">
              {error}
            </div>
          )}

          <div className="modal-actions wide">
            <button
              type="button"
              className="btn pale"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn primary"
              disabled={busy}
            >
              {busy
                ? 'Saving…'
                : employee
                  ? 'Save changes'
                  : 'Create employee'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
