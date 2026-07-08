import React, { useState, useEffect } from 'react';
import PersonSelect from '../components/PersonSelect';

const AVAILABLE_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
];

function Appointments({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({ doctorId: '', patientId: '', date: '', slot: '' });
  const [bookedSlots, setBookedSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (formData.doctorId && formData.date) {
      fetchBookedSlots();
    } else {
      setBookedSlots([]);
    }
  }, [formData.doctorId, formData.date]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/appointments', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setAppointments(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBookedSlots = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/slots?doctorId=${formData.doctorId}&date=${formData.date}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setBookedSlots(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!formData.slot) {
      setError('Please select a time slot.');
      return;
    }
    setError('');
    setSuccess('');
    
    try {
      const res = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (res.status === 409) {
          setError(data.error); 
        } else {
          setError(data.error || 'Failed to book appointment');
        }
        fetchBookedSlots();
        return;
      }

      setSuccess('Appointment booked successfully!');
      setFormData({ doctorId: '', patientId: '', date: '', slot: '' });
      fetchAppointments();
    } catch (err) {
      setError('Network error');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Appointments</h2>
      
      {(user.role === 'patient' || user.role === 'admin' || user.designation === 'receptionist') && (
        <div className="form-container" style={{ marginBottom: '3rem' }}>
          <div className="glass card">
            <h3 style={{ marginBottom: '1rem' }}>Book New Appointment</h3>
            {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
            {success && <div style={{ color: 'var(--color-vital)', marginBottom: '1rem' }}>{success}</div>}
            
            <form onSubmit={handleBook}>
              <div className="form-group">
                <label>Doctor</label>
                <PersonSelect 
                  role="doctor" 
                  value={formData.doctorId} 
                  onChange={(id) => setFormData({...formData, doctorId: id, slot: ''})} 
                  placeholder="Search doctors..." 
                />
              </div>
              
              {(user.role === 'admin' || user.designation === 'receptionist') && (
                <div className="form-group">
                  <label>Patient</label>
                  <PersonSelect 
                    role="patient" 
                    value={formData.patientId} 
                    onChange={(id) => setFormData({...formData, patientId: id})} 
                    placeholder="Search patients..." 
                  />
                </div>
              )}

              <div className="form-group">
                <label>Date</label>
                <input type="date" className="form-control" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value, slot: ''})} required />
              </div>
              
              {formData.doctorId && formData.date && (
                <div className="form-group">
                  <label>Available Slots</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {AVAILABLE_SLOTS.map(s => {
                      const isBooked = bookedSlots.includes(s);
                      const isSelected = formData.slot === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setFormData({...formData, slot: s})}
                          disabled={isBooked}
                          style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            border: `1px solid ${isSelected ? 'var(--color-vital)' : 'var(--color-line)'}`,
                            background: isSelected ? 'rgba(60, 223, 174, 0.2)' : isBooked ? 'rgba(255,255,255,0.05)' : 'var(--color-surface)',
                            color: isSelected ? 'var(--color-vital)' : isBooked ? 'rgba(231, 236, 245, 0.3)' : 'var(--color-paper)',
                            cursor: isBooked ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              
              <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>Book Slot</button>
            </form>
          </div>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem' }}>Your Schedule</h3>
      <div className="card-grid">
        {appointments.map(apt => (
          <div key={apt._id} className="glass card">
            <h4 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{apt.date} at <span className="mono">{apt.slot}</span></span>
              <span className={`badge ${apt.status === 'booked' ? 'available' : apt.status === 'cancelled' ? 'alert' : 'pending'}`}>
                {apt.status}
              </span>
            </h4>
            <div style={{ marginTop: '1rem' }}>
              <p style={{ color: 'rgba(231, 236, 245, 0.7)', fontSize: '0.9rem' }}>Doctor: {apt.doctorId?.name || <span className="mono">{apt.doctorId}</span>}</p>
              <p style={{ color: 'rgba(231, 236, 245, 0.7)', fontSize: '0.9rem' }}>Patient: {apt.patientId?.name || <span className="mono">{apt.patientId}</span>}</p>
            </div>
            
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
              {user.role === 'patient' && apt.status === 'booked' && (
                <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => updateStatus(apt._id, 'cancelled')}>Cancel</button>
              )}
              {(user.role === 'admin' || (user.role === 'employee' && user.designation === 'doctor')) && apt.status === 'booked' && (
                <>
                  <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => updateStatus(apt._id, 'completed')}>Complete</button>
                  <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => updateStatus(apt._id, 'cancelled')}>Cancel</button>
                </>
              )}
            </div>
          </div>
        ))}
        {appointments.length === 0 && <p style={{ color: 'rgba(231, 236, 245, 0.7)' }}>No appointments found.</p>}
      </div>
    </div>
  );
}

export default Appointments;
