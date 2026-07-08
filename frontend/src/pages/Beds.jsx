import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Modal from '../components/Modal';

function Beds({ user }) {
  const [beds, setBeds] = useState([]);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBedNumber, setNewBedNumber] = useState('');

  useEffect(() => {
    // Initial fetch
    fetchBeds();

    // Setup Socket.io connection - Tier 1 Feature 2
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => {
      socket.emit('join_beds');
    });

    socket.on('bedUpdate', (updatedBed) => {
      setBeds((prevBeds) => {
        const exists = prevBeds.find(b => b._id === updatedBed._id);
        if (exists) {
          return prevBeds.map(b => b._id === updatedBed._id ? updatedBed : b);
        } else {
          return [...prevBeds, updatedBed];
        }
      });
    });

    return () => socket.disconnect();
  }, []);

  const fetchBeds = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/beds', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setBeds(data);
    } catch (err) {
      setError('Failed to fetch beds');
    }
  };

  const handleCreateBed = async () => {
    if (!newBedNumber) return;
    
    try {
      const res = await fetch('http://localhost:5000/api/beds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ bedNumber: newBedNumber })
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
      } else {
        setIsModalOpen(false);
        setNewBedNumber('');
      }
    } catch (err) {
      setError('Error creating bed');
    }
  };

  const toggleStatus = async (bed) => {
    const newStatus = bed.status === 'available' ? 'occupied' : 'available';
    try {
      const res = await fetch(`http://localhost:5000/api/beds/${bed._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error);
      }
    } catch (err) {
      alert('Error updating bed');
    }
  };

  const canEdit = ['admin', 'receptionist', 'nurse'].includes(user.role === 'employee' ? user.designation : user.role);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Bed Availability</h2>
        {canEdit && <button onClick={() => setIsModalOpen(true)} className="btn">Add Bed</button>}
      </div>
      
      {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
      
      <div className="card-grid">
        {beds.map(bed => (
          <div key={bed._id} className="glass card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3>Bed <span className="mono">{bed.bedNumber}</span></h3>
              <span className={`badge ${bed.status}`} style={{ marginTop: '0.5rem' }}>
                {bed.status}
              </span>
            </div>
            {canEdit && (
              <button onClick={() => toggleStatus(bed)} className="btn" style={{ padding: '0.5rem 1rem' }}>
                {bed.status === 'available' ? 'Assign' : 'Discharge'}
              </button>
            )}
          </div>
        ))}
        {beds.length === 0 && <p>No beds available.</p>}
      </div>

      {isModalOpen && (
        <Modal 
          title="Add New Bed" 
          onClose={() => { setIsModalOpen(false); setNewBedNumber(''); }} 
          onSubmit={handleCreateBed}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Bed Number</label>
            <input 
              type="text" 
              className="form-control" 
              value={newBedNumber} 
              onChange={e => setNewBedNumber(e.target.value)} 
              required 
              autoFocus
            />
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Beds;

