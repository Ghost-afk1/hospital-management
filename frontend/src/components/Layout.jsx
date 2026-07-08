import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Bell, Grid, User as UserIcon, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function Layout({ children, user, setUser }) {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="app-wrapper">
      <div className="dashboard-window">
        <Sidebar />
        <div className="main-content">
          <header className="topbar">
            <div className="topbar-title">Dashboard Home</div>
            <div className="topbar-actions">
              <button 
                className="btn-secondary" 
                style={{ padding: '0.5rem', border: 'none', background: 'transparent' }}
                onClick={() => setIsDarkMode(!isDarkMode)}
                title="Toggle Theme"
              >
                {isDarkMode ? <Sun size={20} color="var(--color-text-muted)" /> : <Moon size={20} color="var(--color-text-muted)" />}
              </button>
              <button className="btn-secondary" style={{ padding: '0.5rem', border: 'none', background: 'transparent' }}>
                <Grid size={20} color="var(--color-text-muted)" />
              </button>
              <div style={{ position: 'relative', cursor: 'pointer' }}>
                <Bell size={20} color="var(--color-text-muted)" />
                <div style={{ 
                  position: 'absolute', top: -2, right: -2, 
                  width: 8, height: 8, backgroundColor: 'var(--color-alert)', 
                  borderRadius: '50%', border: '2px solid white' 
                }}></div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--color-border)' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserIcon size={16} color="var(--color-primary)" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.name || 'Hospital Admin'}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{user?.role || 'Admin'}</span>
                </div>
                <button onClick={handleLogout} className="btn-secondary" style={{ marginLeft: '1rem', padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
                  Logout
                </button>
              </div>
            </div>
          </header>
          <main className="page-container">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Layout;
