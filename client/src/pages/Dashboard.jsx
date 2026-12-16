
import { useEffect, useState } from 'react';
import {
  Users, UserCheck, Coffee, UserX, Plus, ArrowUpRight,
  BriefcaseBusiness, CalendarDays, ShieldCheck, UserRound
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

const initials = n =>
  n?.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();

export function Status({ value }) {
  return (
    <span className={'status ' + (value || 'Active').toLowerCase().replace(' ', '-')}>
      {value || 'Active'}
    </span>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.role === 'manager') {
      Promise.all([
        api.get('/employees/stats/summary'),
        api.get('/employees')
      ]).then(([a, b]) => {
        setStats(a.data);
        setRecent(b.data.employees.slice(0, 5));
      }).catch(e => setError(errorMessage(e)));
    }

    if (user.role === 'employee') {
      api.get('/employees')
        .then(res => setProfile(res.data.employees?.[0] || null))
        .catch(e => setError(errorMessage(e)));
    }

    if (user.role === 'admin') {
      api.get('/admin/users')
        .then(res => {
          const users = res.data.users || [];
          setStats({
            total: users.length,
            admins: users.filter(x => x.role === 'admin').length,
            managers: users.filter(x => x.role === 'manager').length,
            employees: users.filter(x => x.role === 'employee').length,
            active: users.filter(x => x.status === 'Active').length
          });
        })
        .catch(e => setError(errorMessage(e)));
    }
  }, [user.role]);

  if (user.role === 'employee') {
    const manager = profile?.manager;

    return (
      <>
        <div className="heading">
          <div>
            <small>EMPLOYEE PORTAL</small>
            <h1>Welcome, {user.name.split(' ')[0]}</h1>
            <p>Here’s your employee information.</p>
          </div>
          <Status value={user.status} />
        </div>

        {error && <div className="error">{error}</div>}

        <section className="profile">
          <div className="profile-banner">
            <span>{initials(user.name)}</span>
            <div>
              <h2>{user.name}</h2>
              <p>{user.jobTitle}</p>
            </div>
          </div>

          <div className="profile-grid">
            {[
              ['Work email', user.email],
              ['Employee ID', user.employeeCode || 'Not assigned'],
              ['Department', user.department],
              ['Phone', user.phone || 'Not provided'],
              ['Status', user.status],
              ['Reporting manager', manager?.name || 'Not Assigned'],
              ['Manager Employee ID', manager?.employeeCode || '—'],
              ['Joined', user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : '—']
            ].map(([a, b]) => (
              <div key={a}>
                <small>{a}</small>
                <b>{b}</b>
              </div>
            ))}
          </div>
        </section>

        <div className="note">
          <BriefcaseBusiness />
          <span>
            <b>Your personal workspace</b>
            <small>Your manager maintains your employee information. Contact your administrator if any account details need updating.</small>
          </span>
        </div>
      </>
    );
  }

  if (user.role === 'admin') {
    const cards = [
      ['Total accounts', stats?.total ?? '—', 'Organisation-wide', Users, 'blue'],
      ['Administrators', stats?.admins ?? '—', 'Admin accounts', ShieldCheck, 'slate'],
      ['Managers', stats?.managers ?? '—', 'Team managers', BriefcaseBusiness, 'amber'],
      ['Employees', stats?.employees ?? '—', 'Employee accounts', UserRound, 'green']
    ];

    return (
      <>
        <div className="heading">
          <div>
            <small>ADMINISTRATOR WORKSPACE</small>
            <h1>Welcome, {user.name.split(' ')[0]}</h1>
            <p>Manage your organisation and its people.</p>
          </div>
          <Link className="btn primary" to="/workspace/users">
            <Users /> Manage organisation
          </Link>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="stats">
          {cards.map(([label, value, note, Icon, tone]) => (
            <div className="stat" key={label}>
              <span className={'stat-icon ' + tone}><Icon /></span>
              <small>{label}</small>
              <strong>{value}</strong>
              <em>{note}</em>
            </div>
          ))}
        </div>

        <section className="panel">
          <div className="panel-head">
            <div>
              <small>ORGANISATION MANAGEMENT</small>
              <h2>Administration</h2>
            </div>
            <ShieldCheck />
          </div>

          <p>Manage user accounts, create administrators and managers, assign employees to teams, transfer employees and manage employment status.</p>

          <Link className="btn primary" to="/workspace/users">
            Open organisation directory <ArrowUpRight />
          </Link>
        </section>
      </>
    );
  }

  const cards = [
    ['Total employees', stats?.total ?? '—', 'Across your team', Users, 'blue'],
    ['Active', stats?.active ?? '—', 'Currently working', UserCheck, 'green'],
    ['On leave', stats?.onLeave ?? '—', 'Taking time off', Coffee, 'amber'],
    ['Inactive', stats?.inactive ?? '—', 'Not currently active', UserX, 'slate']
  ];

  return (
    <>
      <div className="heading">
        <div>
          <small>YOUR WORKSPACE</small>
          <h1>Good to see you, {user.name.split(' ')[0]} <i>✦</i></h1>
          <p>Here’s what’s happening with your team today.</p>
        </div>
        <Link className="btn primary" to="/workspace/employees">
          <Plus /> Manage team
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats">
        {cards.map(([label, value, note, Icon, tone]) => (
          <div className="stat" key={label}>
            <span className={'stat-icon ' + tone}><Icon /></span>
            <small>{label}</small>
            <strong>{value}</strong>
            <em>{note}</em>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <small>YOUR PEOPLE</small>
              <h2>Recently added</h2>
            </div>
            <Link to="/workspace/employees">
              View directory <ArrowUpRight />
            </Link>
          </div>

          {recent.length ? recent.map(p => (
            <div className="recent" key={p._id}>
              <span className="avatar">{initials(p.name)}</span>
              <span className="recent-info">
                <b>{p.name}</b>
                <small>{p.jobTitle} · {p.department}</small>
              </span>
              <Status value={p.status} />
            </div>
          )) : (
            <div className="empty">
              <Users />
              <b>Your team starts here</b>
              <small>Add available employees to your team to see them here.</small>
              <Link className="btn pale" to="/workspace/employees">Manage team</Link>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <small>TEAM COMPOSITION</small>
              <h2>By department</h2>
            </div>
            <BriefcaseBusiness />
          </div>

          {stats && Object.entries(stats.departments || {}).length ? (
            Object.entries(stats.departments)
              .sort((a, b) => b[1] - a[1])
              .map(([name, n]) => (
                <div className="dept" key={name}>
                  <div><span>{name}</span><b>{n}</b></div>
                  <div className="bar">
                    <span style={{ width: `${Math.max(8, n / (stats.total || 1) * 100)}%` }} />
                  </div>
                </div>
              ))
          ) : (
            <div className="empty-small">
              Department insights will appear when your team has employees.
            </div>
          )}

          <div className="dept-foot">
            <CalendarDays /> Team information updates as you make changes.
          </div>
        </section>
      </div>
    </>
  );
}
