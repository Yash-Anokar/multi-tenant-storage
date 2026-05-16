import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">StoreLedger</p>
          <h1>Object Storage Control Plane</h1>
        </div>
        <div className="header-meta">
          <nav className="app-nav">
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/usage">Usage</NavLink>
            <NavLink to="/billing">Billing</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className="user-chip">
            <span>{user?.name}</span>
            <small>{user?.role}</small>
          </div>
          <button type="button" className="button button-secondary" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <main className="page-shell">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
