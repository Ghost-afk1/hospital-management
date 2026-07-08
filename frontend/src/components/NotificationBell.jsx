import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

function NotificationBell({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchNotifications();

    const socket = io('http://localhost:5000');
    socket.on(`notification_${user._id}`, (notification) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return () => socket.disconnect();
  }, [user._id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) setNotifications(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    const unreadCount = notifications.filter(n => !n.read).length;
    if (unreadCount === 0) return;

    try {
      await fetch('http://localhost:5000/api/notifications/read-all', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      markAllAsRead();
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={handleToggle}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          padding: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-paper)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: 0,
            right: 0,
            background: 'var(--color-alert)',
            color: 'white',
            borderRadius: '50%',
            width: '18px',
            height: '18px',
            fontSize: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            boxShadow: '0 0 10px rgba(242, 73, 92, 0.6)'
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '120%',
          right: '-1rem',
          width: '320px',
          maxHeight: '400px',
          overflowY: 'auto',
          background: 'var(--color-surface)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--color-line)',
          borderRadius: '12px',
          boxShadow: 'var(--glass-shadow)',
          zIndex: 1000,
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <h4 style={{ marginBottom: '0.5rem', borderBottom: '1px solid var(--color-line)', paddingBottom: '0.5rem' }}>Notifications</h4>
          {notifications.length === 0 ? (
            <p style={{ color: 'rgba(231, 236, 245, 0.5)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>No notifications</p>
          ) : (
            notifications.map(notif => (
              <div key={notif._id} style={{
                padding: '0.75rem',
                borderRadius: '8px',
                background: notif.read ? 'transparent' : 'rgba(60, 223, 174, 0.1)',
                border: `1px solid ${notif.read ? 'transparent' : 'rgba(60, 223, 174, 0.2)'}`,
                transition: 'all 0.2s ease'
              }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-paper)', marginBottom: '0.25rem' }}>{notif.message}</p>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'rgba(231, 236, 245, 0.5)', background: 'none', padding: 0 }}>
                  {new Date(notif.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
