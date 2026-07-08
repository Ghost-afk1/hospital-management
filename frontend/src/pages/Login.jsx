import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Mail, Lock, User, Briefcase, PlusCircle } from 'lucide-react';

function Login({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: '', password: '', role: 'patient', name: '', designation: 'doctor', department: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? 'register' : 'login';
    
    try {
      const res = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error);
        return;
      }

      if (isRegister) {
        setIsRegister(false);
        setError('');
        alert('Account Created Successfully! Please login.');
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        navigate('/');
      }
    } catch (err) {
      setError('Network error: Unable to connect to server');
    }
  };

  return (
    <div className="app-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <div className="card" style={{ width: '100%', maxWidth: '450px', padding: '3rem 2.5rem', borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 56, height: 56, backgroundColor: 'var(--color-primary-light)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <HeartPulse size={32} color="var(--color-primary)" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: '0.5rem', textAlign: 'center' }}>
            {isRegister ? 'Create an Account' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
            {isRegister ? 'Enter your details to register.' : 'Enter your email and password to access your dashboard.'}
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'var(--color-alert-light)', color: 'var(--color-alert)', padding: '1rem', borderRadius: '12px', fontSize: '0.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
            <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: 'var(--color-alert)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>!</div>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {isRegister && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="text" className="form-control" style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '12px' }} placeholder="John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Account Type</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <select className="form-control" style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '12px', appearance: 'none' }} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                    <option value="patient">Patient</option>
                    <option value="employee">Hospital Employee</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>

              {formData.role === 'employee' && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Designation</label>
                  <select className="form-control" style={{ height: '48px', borderRadius: '12px' }} value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})}>
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="pharmacist">Pharmacist</option>
                  </select>
                </div>
              )}

              {formData.role === 'employee' && formData.designation === 'doctor' && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Department / Speciality</label>
                  <div style={{ position: 'relative' }}>
                    <PlusCircle size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type="text" className="form-control" style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '12px' }} placeholder="e.g. Cardiology" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="email" className="form-control" style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '12px' }} placeholder="mail@hospital.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
            </div>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.5rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="password" className="form-control" style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '12px' }} placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            </div>
          </div>

          <button type="submit" className="btn" style={{ width: '100%', height: '48px', borderRadius: '12px', fontSize: '1rem', fontWeight: 600, marginTop: '0.5rem' }}>
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            {isRegister ? 'Already have an account? ' : 'Not registered yet? '}
          </span>
          <span 
            onClick={() => setIsRegister(!isRegister)}
            style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
          >
            {isRegister ? 'Sign In' : 'Create an Account'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Login;

