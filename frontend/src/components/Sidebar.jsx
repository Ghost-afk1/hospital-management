import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Bed, 
  Activity, 
  Fan, 
  Ambulance, 
  AlertCircle, 
  UserPlus, 
  FileText, 
  Wifi, 
  Settings 
} from 'lucide-react';

function Sidebar() {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Patients', path: '/patients', icon: <Users size={20} /> },
    { name: 'Beds', path: '/beds', icon: <Bed size={20} /> },
    { name: 'ICU', path: '/icu', icon: <Activity size={20} /> },
    { name: 'Ventilators', path: '/ventilators', icon: <Fan size={20} /> },
    { name: 'Ambulances', path: '/ambulances', icon: <Ambulance size={20} /> },
    { name: 'Emergency Alerts', path: '/emergency', icon: <AlertCircle size={20} /> },
    { name: 'Doctors', path: '/doctors', icon: <UserPlus size={20} /> },
    { name: 'Reports', path: '/reports', icon: <FileText size={20} /> },
    { name: 'IoT Monitoring', path: '/iot', icon: <Wifi size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Activity color="var(--color-primary)" size={24} />
        <span>Smart Hospital Management</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.icon}
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
