import React, { useState, useEffect } from 'react';

function AuditLogs({ user }) {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/records/audit', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setLogs(data);
      else setError(data.error);
    } catch (err) {
      setError('Failed to fetch audit logs');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Audit Logs (Immutable History)</h2>
      {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
      
      <div className="glass card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>Timestamp</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>User (Role)</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>Action</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>Record ID</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>Changes</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log._id}>
                <td style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}><span className="mono">{new Date(log.timestamp).toLocaleString()}</span></td>
                <td style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>
                  {log.userId?.name || <span className="mono">{log.userId}</span>} <span className="badge">{log.role}</span>
                </td>
                <td style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}>
                  <span className={`badge ${log.action === 'create' ? 'available' : log.action === 'update' ? 'occupied' : ''}`}>{log.action}</span>
                </td>
                <td style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)' }}><span className="mono">{log.recordId}</span></td>
                <td style={{ padding: '1rem', borderBottom: '1px solid var(--color-line)', fontSize: '0.8rem', color: 'var(--color-paper)', opacity: 0.8 }}>
                  {log.action === 'update' ? (
                    <div>
                      <details>
                        <summary>View Changes</summary>
                        <strong>Before:</strong> <pre>{JSON.stringify(log.before, null, 2)}</pre>
                        <strong>After:</strong> <pre>{JSON.stringify(log.after, null, 2)}</pre>
                      </details>
                    </div>
                  ) : log.action === 'create' ? (
                    <details>
                      <summary>View Payload</summary>
                      <pre>{JSON.stringify(log.after, null, 2)}</pre>
                    </details>
                  ) : '-'}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No audit logs found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AuditLogs;

