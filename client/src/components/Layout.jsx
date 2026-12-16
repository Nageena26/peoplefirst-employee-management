
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Users,
  LogOut,
  UserRound,
  Menu,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();

  const role = user?.role;

  const handleSignOut = () => {
    signOut();
    nav('/login');
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon"><Building2 /></span>
          <span>
            people<b>first</b>
            <small>TEAM WORKSPACE</small>
          </span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {role === 'admin' && (
            <>
              <NavLink to="/workspace" end>
                <LayoutDashboard /> Overview
              </NavLink>
              <NavLink to="/workspace/users">
                <Users /> Organisation
              </NavLink>
            </>
          )}

          {role === 'manager' && (
            <>
              <NavLink to="/workspace" end>
                <LayoutDashboard /> Overview
              </NavLink>
              <NavLink to="/workspace/employees">
                <Users /> My team
              </NavLink>
            </>
          )}

          {role === 'employee' && (
            <NavLink to="/workspace">
              <UserRound /> My profile
            </NavLink>
          )}
        </nav>

        <div className="side-bottom">
          <div className="user-mini">
            <span className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <span>
              <b>{user?.name}</b>
              <small>{role}</small>
            </span>
          </div>

          <button className="logout" onClick={handleSignOut}>
            <LogOut /> Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>
            <Menu /> Workspace <i>/</i>{' '}
            {role === 'admin'
              ? 'Organisation'
              : role === 'manager'
                ? 'Team overview'
                : 'My profile'}
          </span>
          <span className="online">● &nbsp;Workspace active</span>
        </header>

        <div className="content">
          <Outlet />
        </div>

        <footer>
          PeopleFirst <i>·</i> Employee management workspace
        </footer>
      </main>
    </div>
  );
}
