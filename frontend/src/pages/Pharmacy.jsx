import React, { useState, useEffect } from 'react';
import PersonSelect from '../components/PersonSelect';

function Pharmacy({ user }) {
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Item Form
  const [itemForm, setItemForm] = useState({ name: '', price: '', stock: '' });
  // Action Form
  const [actionForm, setActionForm] = useState({ itemId: '', patientId: '', quantity: '', action: 'dispense' });

  useEffect(() => {
    fetchItems();
    if (canManage) fetchLogs();
  }, []);

  const canManage = ['admin', 'pharmacist'].includes(user.role === 'employee' ? user.designation : user.role);

  const fetchItems = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/pharmacy/items', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setItems(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/pharmacy/logs', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setLogs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/pharmacy/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...itemForm, price: Number(itemForm.price), stock: Number(itemForm.stock) })
      });
      if (res.ok) {
        setSuccess('Item added');
        setItemForm({ name: '', price: '', stock: '' });
        fetchItems();
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) {
      setError('Error adding item');
    }
  };

  const handleAction = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/pharmacy/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...actionForm, quantity: Number(actionForm.quantity) })
      });
      if (res.ok) {
        setSuccess(`Successfully ${actionForm.action}d items`);
        setActionForm({ itemId: '', patientId: '', quantity: '', action: 'dispense' });
        fetchItems();
        fetchLogs();
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) {
      setError('Error processing pharmacy action');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Pharmacy Management</h2>
      
      {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
      {success && <div style={{ color: 'var(--color-vital)', marginBottom: '1rem' }}>{success}</div>}

      {canManage && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          
          <div className="glass card">
            <h3 style={{ marginBottom: '1rem' }}>Add New Item</h3>
            <form onSubmit={handleAddItem}>
              <div className="form-group">
                <label>Name</label>
                <input type="text" className="form-control" value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Price</label>
                  <input type="number" className="form-control" value={itemForm.price} onChange={e => setItemForm({...itemForm, price: e.target.value})} required />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Initial Stock</label>
                  <input type="number" className="form-control" value={itemForm.stock} onChange={e => setItemForm({...itemForm, stock: e.target.value})} required />
                </div>
              </div>
              <button type="submit" className="btn">Add Item</button>
            </form>
          </div>

          <div className="glass card">
            <h3 style={{ marginBottom: '1rem' }}>Dispense / Restock</h3>
            <form onSubmit={handleAction}>
              <div className="form-group">
                <label>Item</label>
                <select className="form-control" value={actionForm.itemId} onChange={e => setActionForm({...actionForm, itemId: e.target.value})} required>
                  <option value="">Select Item...</option>
                  {items.map(item => <option key={item._id} value={item._id}>{item.name} (Stock: {item.stock})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Action</label>
                <select className="form-control" value={actionForm.action} onChange={e => setActionForm({...actionForm, action: e.target.value})} required>
                  <option value="dispense">Dispense</option>
                  <option value="restock">Restock</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Quantity</label>
                  <input type="number" min="1" className="form-control" value={actionForm.quantity} onChange={e => setActionForm({...actionForm, quantity: e.target.value})} required />
                </div>
                {actionForm.action === 'dispense' && (
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Patient (Optional)</label>
                    <PersonSelect 
                      role="patient" 
                      value={actionForm.patientId} 
                      onChange={(id) => setActionForm({...actionForm, patientId: id})} 
                      placeholder="Search patients..." 
                    />
                  </div>
                )}
              </div>
              <button type="submit" className="btn">Process Action</button>
            </form>
          </div>
        </div>
      )}

      <h3>Inventory</h3>
      <div className="card-grid" style={{ marginBottom: '2rem', marginTop: '1rem' }}>
        {items.map(item => (
          <div key={item._id} className="glass card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ marginBottom: '0.25rem' }}>{item.name}</h4>
              <p style={{ color: 'var(--color-paper)', opacity: 0.7 }}>Price: ${item.price}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`badge ${item.stock > 0 ? 'available' : 'occupied'}`}>Stock: {item.stock}</span>
            </div>
          </div>
        ))}
      </div>

      {canManage && (
        <>
          <h3>Action Logs</h3>
          <div className="glass card" style={{ marginTop: '1rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>Date</th>
                  <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>Item</th>
                  <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>Action</th>
                  <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>Qty</th>
                  <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>Processed By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}><span className="mono">{new Date(log.createdAt).toLocaleString()}</span></td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>{log.itemId?.name || <span className="mono">{log.itemId}</span>}</td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>
                      <span className={`badge ${log.action === 'restock' ? 'available' : 'occupied'}`}>{log.action}</span>
                    </td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>{log.quantity}</td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-line)' }}>{log.userId?.name || <span className="mono">{log.userId}</span>}</td>
                  </tr>
                ))}
                {logs.length === 0 && <tr><td colSpan="5" style={{ padding: '0.5rem', textAlign: 'center' }}>No logs found.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

    </div>
  );
}

export default Pharmacy;

