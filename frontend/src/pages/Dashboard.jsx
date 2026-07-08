import React from 'react';
import { Bed, Activity, Ambulance, PlusSquare, Calendar, MoreHorizontal } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const bedUtilizationData = [
  { name: 'Sun', value: 30, icu: 20 },
  { name: 'Mon', value: 50, icu: 30 },
  { name: 'Tue', value: 40, icu: 45 },
  { name: 'Wed', value: 80, icu: 60 },
  { name: 'Thu', value: 100, icu: 80 },
  { name: 'Fri', value: 150, icu: 90 },
  { name: 'Sat', value: 120, icu: 70 },
];

const dailyAdmissionsData = [
  { name: 'Mon', value: 150 },
  { name: 'Wed', value: 100 },
  { name: 'Thu', value: 250 },
  { name: 'Fri', value: 200 },
  { name: 'Sat', value: 180 },
];

const bedManagementData = [
  { id: 'Bed 01', patient: 'Patient Name', status: 'Occupied', sensor: 'Available' },
  { id: 'Bed 02', patient: 'Patient Name', status: 'Occupied', sensor: 'Maintenance' },
  { id: 'Bed 03', patient: 'Patient Name', status: 'Available', sensor: 'Available' },
  { id: 'Bed 04', patient: 'Patient Name', status: 'Occupied', sensor: 'Available' },
];

function Dashboard({ user }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', color: 'var(--color-text-muted)' }}>Top Cards</h2>
        <select className="form-control" style={{ width: 'auto', padding: '0.25rem 0.5rem', background: 'transparent' }}>
          <option>Real-Time Stats</option>
        </select>
      </div>

      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-icon primary"><Bed size={24} /></div>
          <div>
            <div className="metric-value">500</div>
            <div className="metric-label">Total Beds</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon alert"><Bed size={24} /></div>
          <div>
            <div className="metric-value">380</div>
            <div className="metric-label">Occupied Beds</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon secondary"><Bed size={24} /></div>
          <div>
            <div className="metric-value">120</div>
            <div className="metric-label">Available Beds</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon primary"><Activity size={24} /></div>
          <div>
            <div className="metric-value">15</div>
            <div className="metric-label">ICU Available</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon warning"><PlusSquare size={24} /></div>
          <div>
            <div className="metric-value">22</div>
            <div className="metric-label">Ventilators Available</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon secondary"><Ambulance size={24} /></div>
          <div>
            <div className="metric-value">3</div>
            <div className="metric-label">Incoming Ambulances</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon alert"><PlusSquare size={24} /></div>
          <div>
            <div className="metric-value">7</div>
            <div className="metric-label">Emergency Cases</div>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-icon warning"><Calendar size={24} /></div>
          <div>
            <div className="metric-value">45</div>
            <div className="metric-label">Today's Admissions</div>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="card" style={{ padding: '1.5rem 1rem' }}>
          <div className="section-header" style={{ padding: '0 0.5rem' }}>
            <h3 className="section-title">Live Hospital Map</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Map data © OpenStreetMap</span>
          </div>
          <MapContainer center={[51.505, -0.09]} zoom={13} scrollWheelZoom={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[51.505, -0.09]}>
              <Popup>Hospital Location</Popup>
            </Marker>
            {/* Mock ambulance locations */}
            <Marker position={[51.51, -0.1]}>
              <Popup>Incoming Ambulance - ETA 22:45</Popup>
            </Marker>
            <Marker position={[51.50, -0.08]}>
              <Popup>Incoming Ambulance - ETA 12:30</Popup>
            </Marker>
          </MapContainer>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="section-header">
              <h3 className="section-title">Occupancy Analytics</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select className="form-control" style={{ padding: '0.25rem 0.5rem', width: 'auto' }}><option>Bed Utilization</option></select>
                <select className="form-control" style={{ padding: '0.25rem 0.5rem', width: 'auto' }}><option>Daily</option></select>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', height: '200px' }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>Bed Utilization</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bedUtilizationData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorIcu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-secondary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-secondary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                    <RechartsTooltip />
                    <Area type="monotone" dataKey="value" stroke="var(--color-primary)" fillOpacity={1} fill="url(#colorValue)" />
                    <Area type="monotone" dataKey="icu" stroke="var(--color-secondary)" fillOpacity={1} fill="url(#colorIcu)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>Daily Admissions</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyAdmissionsData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-header">
              <h3 className="section-title">Smart Bed Management</h3>
              <MoreHorizontal size={20} color="var(--color-text-muted)" />
            </div>
            
            <table>
              <thead>
                <tr>
                  <th>Bed ID</th>
                  <th>Patient Name</th>
                  <th>Status</th>
                  <th>IoT Sensor</th>
                </tr>
              </thead>
              <tbody>
                {bedManagementData.map((bed, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500 }}>{bed.id}</td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{bed.patient}</td>
                    <td>
                      <span className={`badge ${bed.status.toLowerCase()}`}>
                        {bed.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${bed.sensor.toLowerCase()}`}>
                        {bed.sensor}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
