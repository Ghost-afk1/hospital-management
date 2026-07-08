import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Beds from './pages/Beds';
import Billing from './pages/Billing';
import Records from './pages/Records';
import AuditLogs from './pages/AuditLogs';
import Pharmacy from './pages/Pharmacy';
import AmbulanceApp from './pages/AmbulanceApp';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" />} />
        
        {/* Protected Routes wrapped in Layout */}
        <Route path="/*" element={
          user ? (
            <Layout user={user} setUser={setUser}>
              <Routes>
                <Route path="/" element={<Dashboard user={user} />} />
                <Route path="/patients" element={<Records user={user} />} />
                <Route path="/beds" element={<Beds user={user} />} />
                <Route path="/icu" element={<Beds user={user} />} />
                <Route path="/ventilators" element={<Beds user={user} />} />
                <Route path="/ambulances" element={<div>Ambulances View</div>} />
                <Route path="/ambulance-app" element={<AmbulanceApp />} />
                <Route path="/emergency" element={<div>Emergency Alerts</div>} />
                <Route path="/doctors" element={<Appointments user={user} />} />
                <Route path="/reports" element={<AuditLogs user={user} />} />
                <Route path="/iot" element={<div>IoT Monitoring</div>} />
                <Route path="/settings" element={<div>Settings</div>} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/login" />
          )
        } />
      </Routes>
    </Router>
  );
}

export default App;
