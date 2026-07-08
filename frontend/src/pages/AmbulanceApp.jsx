import React from 'react';
import { MapPin, Navigation2, ShieldAlert, Share2, Home, Building2, Map as MapIcon, User } from 'lucide-react';

function AmbulanceApp() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
      
      {/* Home Screen */}
      <div className="mobile-app-container" style={{ marginRight: '2rem' }}>
        <div className="mobile-app-header">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Home</h2>
          
          <div className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-bg)', borderRadius: '50%' }}>
              <MapPin size={20} color="var(--color-primary)" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Current Location</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>37467 Hospital, Near, Rav, L...</div>
            </div>
          </div>
          
          <button className="btn" style={{ width: '100%', padding: '1rem', fontSize: '1rem', borderRadius: '12px', marginBottom: '0.5rem' }}>
            Quick Emergency Button
          </button>
        </div>
        
        <div className="mobile-app-content">
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', padding: '0 0.5rem' }}>Nearby Location</h3>
          
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 40, height: 40, backgroundColor: 'var(--color-primary-light)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={24} color="var(--color-primary)" />
              </div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Nearby Hospital</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Hospital, Location</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Available</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>500 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>Beds</span></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>ICU</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>380 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>ICU</span></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Ventilators</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>22 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>Beds</span></div>
              </div>
            </div>
          </div>
          
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', padding: '0 0.5rem', marginTop: '1.5rem' }}>Hospitals</h3>
          
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 40, height: 40, backgroundColor: 'var(--color-primary-light)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={24} color="var(--color-primary)" />
              </div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Nearby Hospital</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Hospital, Location</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Available</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>500 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>Beds</span></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>ICU</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>120 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>ICU</span></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Ventilators</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>15 <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>Beds</span></div>
              </div>
            </div>
          </div>
          
          <div style={{ height: '80px' }}></div> {/* Spacer for bottom nav */}
        </div>
        
        <div className="mobile-bottom-nav">
          <div className="nav-tab active"><Home size={24} /><span>Home</span></div>
          <div className="nav-tab"><Building2 size={24} /><span>Hospitals</span></div>
          <div className="nav-tab"><MapIcon size={24} /><span>Map</span></div>
          <div className="nav-tab"><ShieldAlert size={24} /><span>Emergency</span></div>
          <div className="nav-tab"><User size={24} /><span>Profile</span></div>
        </div>
      </div>
      
      {/* Live Tracking Screen */}
      <div className="mobile-app-container">
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#E5E7EB' }}>
          {/* Mock Map Background */}
          <div style={{ position: 'absolute', top: '30%', left: '20%', width: 16, height: 16, backgroundColor: 'var(--color-primary)', borderRadius: '50%', border: '3px solid white', boxShadow: '0 0 0 4px rgba(37,99,235,0.2)' }}></div>
          <div style={{ position: 'absolute', top: '70%', left: '70%', width: 16, height: 16, backgroundColor: 'var(--color-primary)', borderRadius: '50%', border: '3px solid white', boxShadow: '0 0 0 4px rgba(37,99,235,0.2)' }}></div>
          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
            <line x1="20%" y1="30%" x2="70%" y2="70%" stroke="var(--color-primary)" strokeWidth="4" />
          </svg>
        </div>
        
        <div style={{ position: 'absolute', top: '2rem', left: '1rem', right: '1rem', display: 'flex', justifyContent: 'space-between' }}>
          <div className="card" style={{ padding: '0.75rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48 }}>
            <Navigation2 size={24} />
          </div>
        </div>
        
        <div style={{ position: 'absolute', bottom: '100px', left: '1rem', right: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button className="btn btn-danger" style={{ width: '100%', padding: '1rem', borderRadius: '12px', justifyContent: 'flex-start', backgroundColor: '#1F2937' }}>
            <ShieldAlert size={20} color="var(--color-alert)" />
            Floating Emergency Button
          </button>
          <button className="btn btn-secondary" style={{ width: '100%', padding: '1rem', borderRadius: '12px', justifyContent: 'flex-start', backgroundColor: '#1F2937', color: 'white', border: 'none' }}>
            <Share2 size={20} />
            Patient Detail Share
          </button>
          
          <div className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Navigation2 size={20} color="var(--color-text-muted)" />
              <span style={{ fontWeight: 600 }}>ETA Tracking</span>
            </div>
            <button className="btn btn-danger" style={{ borderRadius: '50%', width: 40, height: 40, padding: 0 }}>
              +
            </button>
          </div>
        </div>
        
        <div className="mobile-bottom-nav">
          <div className="nav-tab"><Home size={24} /><span>Home</span></div>
          <div className="nav-tab"><Building2 size={24} /><span>Hospitals</span></div>
          <div className="nav-tab active"><MapIcon size={24} /><span>Map</span></div>
          <div className="nav-tab"><ShieldAlert size={24} /><span>Emergency</span></div>
          <div className="nav-tab"><User size={24} /><span>Profile</span></div>
        </div>
      </div>
      
    </div>
  );
}

export default AmbulanceApp;
