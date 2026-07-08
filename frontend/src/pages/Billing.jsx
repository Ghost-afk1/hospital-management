import React, { useState, useEffect } from 'react';
import PersonSelect from '../components/PersonSelect';

// Generates a UUID for the idempotency key
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : ((r & 0x3) | 0x8);
    return v.toString(16);
  });
}

function Billing({ user }) {
  const [bills, setBills] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [billForm, setBillForm] = useState({ patientId: '', amount: '', description: 'General Consultation' });

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/billing', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setBills(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePay = async (billId) => {
    setError('');
    setSuccess('');
    
    const idempotencyKey = generateUUID();
    
    try {
      const res = await fetch('http://localhost:5000/api/billing/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Idempotency-Key': idempotencyKey
        },
        body: JSON.stringify({ billId })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error);
        return;
      }

      setSuccess('Payment successful!');
      fetchBills();
      
    } catch (err) {
      setError('Network error during payment');
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    if (!billForm.patientId || !billForm.amount) return;

    try {
      const res = await fetch('http://localhost:5000/api/billing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...billForm, amount: Number(billForm.amount) })
      });
      if (res.ok) {
        setSuccess('Bill generated successfully');
        setBillForm({ patientId: '', amount: '', description: 'General Consultation' });
        fetchBills();
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) {
      setError('Error creating bill');
    }
  };

  const canCreate = ['admin', 'receptionist'].includes(user.role === 'employee' ? user.designation : user.role);

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Billing</h2>
      
      {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
      {success && <div style={{ color: 'var(--color-vital)', marginBottom: '1rem' }}>{success}</div>}

      {canCreate && (
        <div className="form-container" style={{ marginBottom: '3rem' }}>
          <div className="glass card">
            <h3 style={{ marginBottom: '1rem' }}>Generate New Bill</h3>
            <form onSubmit={handleCreateBill} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Patient</label>
                <PersonSelect 
                  role="patient" 
                  value={billForm.patientId} 
                  onChange={(id) => setBillForm({...billForm, patientId: id})} 
                  placeholder="Search patients..." 
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Amount ($)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={billForm.amount} 
                  onChange={e => setBillForm({...billForm, amount: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={billForm.description} 
                  onChange={e => setBillForm({...billForm, description: e.target.value})} 
                  required 
                />
              </div>
              <button type="submit" className="btn" style={{ marginTop: '0.5rem' }}>Generate Bill</button>
            </form>
          </div>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem' }}>Bills</h3>
      <div className="card-grid">
        {bills.map(bill => (
          <div key={bill._id} className="glass card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h3>Amount: ${bill.amount}</h3>
            <p style={{ color: 'rgba(231, 236, 245, 0.7)' }}>Status: <strong style={{ color: bill.status === 'paid' ? 'var(--color-vital)' : 'var(--color-alert)' }}>{bill.status}</strong></p>
            <p style={{ color: 'rgba(231, 236, 245, 0.7)', fontSize: '0.9rem' }}>Patient: {bill.patientId?.name || <span className="mono">{bill.patientId}</span>}</p>
            <p style={{ color: 'rgba(231, 236, 245, 0.7)', fontSize: '0.9rem' }}>Desc: {bill.description}</p>
            
            {bill.status === 'unpaid' && (user.role === 'patient' || user.role === 'admin') && (
              <button onClick={() => handlePay(bill._id)} className="btn" style={{ marginTop: '1rem' }}>Pay Now</button>
            )}
          </div>
        ))}
        {bills.length === 0 && <p style={{ color: 'rgba(231, 236, 245, 0.7)' }}>No bills found.</p>}
      </div>
    </div>
  );
}

export default Billing;
