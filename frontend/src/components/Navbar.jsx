import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="glass nav">
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h1>Hospital System</h1>
      </Link>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Link to="/appointments" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>Appointments</Link>
        <Link to="/beds" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>Beds</Link>
        <Link to="/billing" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>Billing</Link>
        <Link to="/records" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>EHR</Link>
        {['admin', 'pharmacist'].includes(user.role === 'employee' ? user.designation : user.role) && (
          <Link to="/pharmacy" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>Pharmacy</Link>
        )}
        {user.role === 'admin' && (
          <Link to="/audit-logs" style={{ color: 'var(--color-paper)', textDecoration: 'none' }}>Audit Logs</Link>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', borderLeft: '1px solid var(--color-line)', paddingLeft: '1rem' }}>
          <NotificationBell user={user} />
          <span style={{ color: 'var(--color-vital)' }}>{user.name} ({user.role})</span>
          <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.4rem 1rem' }}>Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

