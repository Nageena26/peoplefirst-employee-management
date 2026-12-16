
import { useEffect, useState } from 'react';
import {
  Users, UserPlus, UserMinus, RefreshCw, Search,
  UserRound, BriefcaseBusiness
} from 'lucide-react';
import api, { errorMessage } from '../api';
import { Status } from './Dashboard';

const initials = name =>
  name?.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [available, setAvailable] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [teamRes, availableRes] = await Promise.all([
        api.get('/employees'),
        api.get('/employees/available')
      ]);

      setEmployees(teamRes.data.employees || []);
      setAvailable(availableRes.data.employees || []);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addEmployee = async () => {
    if (!selected) {
      setError('Please select an employee.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const { data } = await api.post(`/employees/${selected}/assign`);
      setNotice(data.message);
      setSelected('');
      await loadData();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const removeEmployee = async employee => {
    if (!window.confirm(
      `Remove ${employee.name} from your team? Their employee account will remain active.`
    )) return;

    setError('');
    setNotice('');

    try {
      const { data } = await api.delete(`/employees/${employee._id}`);
      setNotice(data.message);
      await loadData();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const filtered = employees.filter(employee =>
    [
      employee.name,
      employee.email,
      employee.employeeCode,
      employee.department,
      employee.jobTitle
    ].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="heading">
        <div>
          <small>TEAM MANAGEMENT</small>
          <h1>My team</h1>
          <p>View your team and manage employee assignments.</p>
        </div>

        <button className="btn primary" onClick={loadData}>
          <RefreshCw /> Refresh
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {notice && (
        <div className="success">
          {notice}
          <button onClick={() => setNotice('')}>Dismiss</button>
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <span className="stat-icon blue"><Users /></span>
          <small>My team</small>
          <strong>{employees.length}</strong>
          <em>Assigned employees</em>
        </div>

        <div className="stat">
          <span className="stat-icon green"><UserRound /></span>
          <small>Active employees</small>
          <strong>{employees.filter(x => x.status === 'Active').length}</strong>
          <em>Currently active</em>
        </div>

        <div className="stat">
          <span className="stat-icon amber"><BriefcaseBusiness /></span>
          <small>Available employees</small>
          <strong>{available.length}</strong>
          <em>Not assigned to a manager</em>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-head">
          <div>
            <small>TEAM ASSIGNMENT</small>
            <h2>Add an available employee</h2>
          </div>
          <UserPlus />
        </div>

        <p>Select an unassigned employee to add them to your team.</p>

        <div className="toolbar">
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
          >
            <option value="">Select an employee</option>
            {available.map(employee => (
              <option key={employee._id} value={employee._id}>
                {employee.name} — {employee.employeeCode || employee.email}
              </option>
            ))}
          </select>

          <button
            className="btn primary"
            onClick={addEmployee}
            disabled={busy || !selected}
          >
            <UserPlus /> {busy ? 'Adding…' : 'Add to my team'}
          </button>
        </div>

        {!available.length && !loading && (
          <div className="empty-small">
            No unassigned active employees are currently available.
          </div>
        )}
      </section>

      <section className="panel directory">
        <div className="panel-head">
          <div>
            <small>YOUR EMPLOYEES</small>
            <h2>Team directory</h2>
          </div>
          <Users />
        </div>

        <div className="toolbar">
          <div className="search">
            <Search />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search employees..."
            />
          </div>
        </div>

        <div className="table-caption">
          <span><b>{filtered.length}</b> team members</span>
          <span>Only your assigned employees are shown</span>
        </div>

        {loading ? (
          <div className="empty">Loading your team…</div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>EMPLOYEE ID</th>
                  <th>JOB TITLE</th>
                  <th>DEPARTMENT</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(employee => (
                  <tr key={employee._id}>
                    <td>
                      <div className="table-person">
                        <span className="avatar">
                          {initials(employee.name)}
                        </span>
                        <span>
                          <b>{employee.name}</b>
                          <small>{employee.email}</small>
                        </span>
                      </div>
                    </td>

                    <td>{employee.employeeCode || '—'}</td>
                    <td>{employee.jobTitle}</td>
                    <td>{employee.department}</td>
                    <td><Status value={employee.status} /></td>

                    <td>
                      <button
                        className="icon-btn danger"
                        title="Remove from my team"
                        onClick={() => removeEmployee(employee)}
                      >
                        <UserMinus />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!filtered.length && (
              <div className="empty">
                <Users />
                <b>No team members found</b>
                <small>Add an available employee or try another search.</small>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
