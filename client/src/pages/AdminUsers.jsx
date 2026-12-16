
import { useEffect, useState } from 'react';
import {
  Users, UserPlus, RefreshCw, Search, ShieldCheck,
  UserRound, BriefcaseBusiness, ArrowRightLeft,
  Copy, Pencil, KeyRound, Trash2, Power, UserMinus
} from 'lucide-react';
import api, { errorMessage } from '../api';
import { Status } from './Dashboard';

const emptyForm = {
  name: '', email: '', role: 'employee',
  department: 'General', jobTitle: '', phone: ''
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [managerSelections, setManagerSelections] = useState({});
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const admins = users.filter(u => u.role === 'admin');
  const managers = users.filter(
    u => u.role === 'manager' && u.status === 'Active'
  );
  const employees = users.filter(u => u.role === 'employee');

  const filtered = users.filter(u =>
    [u.name, u.email, u.employeeCode, u.role, u.department]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const createUser = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    setTemporaryPassword('');

    try {
      const { data } = await api.post('/admin/users', form);
      setTemporaryPassword(data.temporaryPassword);
      setNotice(`${data.user.name} created. Copy the temporary password.`);
      setForm(emptyForm);
      setShowForm(false);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = person => {
    setEditing(person._id);
    setForm({
      name: person.name || '',
      email: person.email || '',
      role: person.role,
      department: person.department || '',
      jobTitle: person.jobTitle || '',
      phone: person.phone || ''
    });
    setError('');
    setNotice('');
  };

  const saveEdit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.patch(`/admin/users/${editing}`, form);
      setNotice(data.message);
      setEditing(null);
      setForm(emptyForm);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async person => {
    if (!window.confirm(`Generate a new temporary password for ${person.name}?`)) return;
    setError('');
    setNotice('');
    setTemporaryPassword('');

    try {
      const { data } = await api.post(`/admin/users/${person._id}/reset-password`);
      setTemporaryPassword(data.temporaryPassword);
      setNotice(`New temporary password generated for ${person.name}. Copy it now.`);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const changeStatus = async person => {
    const next = person.status === 'Inactive' ? 'Active' : 'Inactive';
    if (!window.confirm(`${next === 'Active' ? 'Reactivate' : 'Deactivate'} ${person.name}'s account?`)) return;

    setError('');
    try {
      const { data } = await api.patch(`/admin/status/${person._id}`, {
        status: next
      });
      setNotice(data.message);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const assignOrTransfer = async employee => {
    const managerId = managerSelections[employee._id];
    if (!managerId) {
      setError('Select a manager first.');
      return;
    }

    setError('');
    try {
      const endpoint = employee.manager
        ? `/admin/transfer/${employee._id}`
        : `/admin/assign/${employee._id}`;

      const { data } = await api.patch(endpoint, { managerId });
      setNotice(data.message);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const terminate = async person => {
    if (!window.confirm(`Deactivate ${person.name}'s employment? They will no longer be able to sign in.`)) return;
    try {
      const { data } = await api.patch(`/admin/terminate/${person._id}`);
      setNotice(data.message);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const permanentlyDelete = async person => {
    if (!window.confirm(
      `PERMANENTLY delete ${person.name} (${person.employeeCode})? This cannot be undone.`
    )) return;

    try {
      const { data } = await api.delete(`/admin/users/${person._id}`);
      setNotice(data.message);
      await loadUsers();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setNotice('Temporary password copied.');
    } catch {
      setError('Copy failed. Select and copy the password manually.');
    }
  };

  const accountForm = (onSubmit, title) => (
    <section className="panel" style={{ marginBottom: 20 }}>
      <div className="panel-head">
        <div>
          <small>ACCOUNT DETAILS</small>
          <h2>{title}</h2>
        </div>
      </div>
      <form className="fields" onSubmit={onSubmit}>
        <label>Full name
          <input required maxLength="80" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>Work email
          <input required type="email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Role
          <select value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>Department
          <input value={form.department}
            onChange={e => setForm({ ...form, department: e.target.value })} />
        </label>
        <label>Job title
          <input value={form.jobTitle}
            onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
        </label>
        <label>Phone
          <input maxLength="25" value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })} />
        </label>
        <div className="modal-actions wide">
          <button type="button" className="btn pale"
            onClick={() => { setShowForm(false); setEditing(null); }}>
            Cancel
          </button>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}
          </button>
        </div>
      </form>
    </section>
  );

  return (
    <>
      <div className="heading">
        <div>
          <small>ORGANISATION ADMINISTRATION</small>
          <h1>Organisation</h1>
          <p>Manage accounts, managers and employee assignments.</p>
        </div>
        <button className="btn primary" onClick={() => {
          setEditing(null);
          setForm(emptyForm);
          setShowForm(!showForm);
        }}>
          <UserPlus /> Create account
        </button>
      </div>

      {error && <div className="error">{error}</div>}
      {notice && <div className="success">{notice}</div>}

      {temporaryPassword && (
        <section className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-head">
            <div>
              <small>ONE-TIME CREDENTIAL</small>
              <h2>Temporary password</h2>
            </div>
            <ShieldCheck />
          </div>
          <p>Share this password securely. It will not be shown again after leaving this screen.</p>
          <div className="toolbar">
            <input value={temporaryPassword} readOnly />
            <button className="btn primary" onClick={copyPassword}>
              <Copy /> Copy password
            </button>
          </div>
        </section>
      )}

      {showForm && accountForm(createUser, 'Create organisation account')}
      {editing && accountForm(saveEdit, 'Edit account')}

      <div className="stats">
        {[
          ['Total accounts', users.length, Users, 'blue'],
          ['Administrators', admins.length, ShieldCheck, 'slate'],
          ['Managers', managers.length, BriefcaseBusiness, 'amber'],
          ['Employees', employees.length, UserRound, 'green']
        ].map(([label, value, Icon, tone]) => (
          <div className="stat" key={label}>
            <span className={`stat-icon ${tone}`}><Icon /></span>
            <small>{label}</small>
            <strong>{value}</strong>
            <em>Organisation-wide</em>
          </div>
        ))}
      </div>

      <section className="panel directory">
        <div className="panel-head">
          <div>
            <small>ALL ACCOUNTS</small>
            <h2>People directory</h2>
          </div>
          <button className="icon-btn" title="Refresh" onClick={loadUsers}>
            <RefreshCw />
          </button>
        </div>

        <div className="toolbar">
          <div className="search">
            <Search />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, email, ID or role" />
          </div>
        </div>

        <div className="table-caption">
          <span><b>{filtered.length}</b> accounts found</span>
          <span>Organisation directory</span>
        </div>

        {loading ? <div className="empty">Loading accounts…</div> : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>PERSON</th>
                  <th>EMPLOYEE ID</th>
                  <th>ROLE</th>
                  <th>DEPARTMENT</th>
                  <th>MANAGER</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(person => (
                  <tr key={person._id}>
                    <td>
                      <div className="table-person">
                        <span className="avatar">{person.name?.charAt(0)?.toUpperCase()}</span>
                        <span><b>{person.name}</b><small>{person.email}</small></span>
                      </div>
                    </td>
                    <td>{person.employeeCode || '—'}</td>
                    <td>{person.role}</td>
                    <td>{person.department}</td>
                    <td>{person.manager?.name || 'Not Assigned'}</td>
                    <td><Status value={person.status} /></td>
                    <td>
                      <div className="actions">
                        <button className="icon-btn" title="Edit details"
                          onClick={() => startEdit(person)}><Pencil /></button>
                        <button className="icon-btn" title="Reset password"
                          onClick={() => resetPassword(person)}><KeyRound /></button>
                        <button className="icon-btn" title={person.status === 'Inactive' ? 'Reactivate' : 'Deactivate'}
                          onClick={() => changeStatus(person)}><Power /></button>

                        {person.role === 'employee' && person.status === 'Active' && (
                          <>
                            <select
                              value={managerSelections[person._id] || ''}
                              onChange={e => setManagerSelections({
                                ...managerSelections, [person._id]: e.target.value
                              })}
                            >
                              <option value="">Select manager</option>
                              {managers.map(m => (
                                <option key={m._id} value={m._id}>{m.name}</option>
                              ))}
                            </select>
                            <button className="icon-btn" title="Assign or transfer"
                              onClick={() => assignOrTransfer(person)}>
                              <ArrowRightLeft />
                            </button>
                            <button className="icon-btn danger" title="Terminate employment"
                              onClick={() => terminate(person)}>
                              <UserMinus />
                            </button>
                          </>
                        )}

                        {person.role === 'employee' && (
                          <button className="icon-btn danger" title="Permanently delete"
                            onClick={() => permanentlyDelete(person)}>
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <div className="empty">No accounts found.</div>}
          </div>
        )}
      </section>
    </>
  );
}
