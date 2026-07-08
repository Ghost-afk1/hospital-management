import React, { useState, useEffect } from 'react';
import PersonSelect from '../components/PersonSelect';

function Records({ user }) {
  const [records, setRecords] = useState([]);
  const [formData, setFormData] = useState({ patientId: '', diagnosis: '', prescription: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/records', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setRecords(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const url = editingId 
        ? `http://localhost:5000/api/records/${editingId}` 
        : 'http://localhost:5000/api/records';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Failed to save record');
        return;
      }

      setSuccess(`Record ${editingId ? 'updated' : 'created'} successfully!`);
      setFormData({ patientId: '', diagnosis: '', prescription: '' });
      setEditingId(null);
      fetchRecords();
    } catch (err) {
      setError('Network error');
    }
  };

  const handleEdit = (record) => {
    setFormData({
      patientId: record.patientId._id || record.patientId,
      diagnosis: record.diagnosis,
      prescription: record.prescription || ''
    });
    setEditingId(record._id);
  };

  const canEdit = ['admin', 'doctor'].includes(user.role === 'employee' ? user.designation : user.role);

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Electronic Health Records (EHR)</h2>
      
      {canEdit && (
        <div className="form-container" style={{ marginBottom: '3rem' }}>
          <div className="glass card">
            <h3 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Record' : 'Create New Record'}</h3>
            {error && <div style={{ color: 'var(--color-alert)', marginBottom: '1rem' }}>{error}</div>}
            {success && <div style={{ color: 'var(--color-vital)', marginBottom: '1rem' }}>{success}</div>}
            
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Patient</label>
              <PersonSelect 
                role="patient" 
                value={formData.patientId} 
                onChange={(id) => setFormData({...formData, patientId: id})} 
                placeholder="Search patients..." 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Diagnosis</label>
              <textarea className="form-control" rows="3" value={formData.diagnosis} onChange={e => setFormData({...formData, diagnosis: e.target.value})} required></textarea>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Prescription</label>
              <textarea className="form-control" rows="2" value={formData.prescription} onChange={e => setFormData({...formData, prescription: e.target.value})}></textarea>
            </div>
            <div>
              <button type="submit" className="btn">{editingId ? 'Update Record' : 'Save Record'}</button>
              {editingId && (
                <button type="button" className="btn btn-danger" style={{ marginLeft: '1rem' }} onClick={() => { setEditingId(null); setFormData({ patientId: '', diagnosis: '', prescription: '' }); }}>
                  Cancel Edit
                </button>
              )}
            </div>
              </form>
          </div>
        </div>
      )}

      <div className="card-grid">
        {records.map(record => (
          <div key={record._id} className="glass card">
            <h4>Patient: {record.patientId?.name || <span className="mono">{record.patientId}</span>}</h4>
            <p style={{ color: 'var(--color-paper)', opacity: 0.7, fontSize: '0.9rem' }}>Doctor: {record.doctorId?.name || <span className="mono">{record.doctorId}</span>}</p>
            <div style={{ marginTop: '1rem' }}>
              <strong>Diagnosis:</strong>
              <p style={{ color: 'var(--color-paper)', opacity: 0.8 }}>{record.diagnosis}</p>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <strong>Prescription:</strong>
              <p style={{ color: 'var(--color-paper)', opacity: 0.8 }}>{record.prescription || 'None'}</p>
            </div>
            {canEdit && (
              <button onClick={() => handleEdit(record)} className="btn" style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>
                Edit Record
              </button>
            )}
          </div>
        ))}
        {records.length === 0 && <p>No records found.</p>}
      </div>
    </div>
  );
}

export default Records;

