const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const bcrypt = require('bcrypt');
const User = require('./models/User');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// Set up io on req for route access
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('join_beds', () => {
    socket.join('beds');
    console.log(`Socket ${socket.id} joined room: beds`);
  });
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Routes
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const recordRoutes = require('./routes/records');
const bedRoutes = require('./routes/beds');
const billingRoutes = require('./routes/billing');
const pharmacyRoutes = require('./routes/pharmacy');
const userRoutes = require('./routes/users');
const statsRoutes = require('./routes/stats');
const notificationRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/beds', bedRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/notifications', notificationRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Internal Server Error' });
});

let replSet;

async function startServer() {
  try {
    let mongoUri = process.env.MONGO_URI;

      const fs = require('fs');
      const path = require('path');
      const dbPath = path.join(__dirname, 'local-database');
      if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

      // Force delete the lock file if it exists so the DB doesn't crash on restart
      const lockFile = path.join(dbPath, 'mongod.lock');
      if (fs.existsSync(lockFile)) {
        try { fs.unlinkSync(lockFile); } catch (e) { console.error('Could not delete mongod.lock', e); }
      }

      console.log('No MONGO_URI provided. Starting persistent local MongoDB replica set at', dbPath);
      replSet = await MongoMemoryReplSet.create({ 
        replSet: { count: 1, storageEngine: 'wiredTiger' },
        instanceOpts: [{ dbPath: dbPath, storageEngine: 'wiredTiger' }]
      });
      mongoUri = replSet.getUri();
      console.log(`Local MongoDB Replica Set started at ${mongoUri}`);

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Seed essential accounts to ensure they always exist
    await seedDatabase();

    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

async function seedDatabase() {
  try {
    const adminExists = await User.findOne({ email: 'admin@hospital.com' });
    if (!adminExists) {
      const hash = await bcrypt.hash('admin123', 10);
      await User.create({ name: 'System Admin', email: 'admin@hospital.com', password: hash, role: 'admin' });
      console.log('Seeded default Admin account (admin@hospital.com)');
    }

    const doctorExists = await User.findOne({ email: 'doctor@hospital.com' });
    if (!doctorExists) {
      const hash = await bcrypt.hash('doctor123', 10);
      await User.create({ name: 'Dr. Smith', email: 'doctor@hospital.com', password: hash, role: 'employee', designation: 'doctor', department: 'Cardiology' });
      console.log('Seeded default Doctor account (doctor@hospital.com)');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

// Ensure proper cleanup of the in-memory db
process.on('SIGINT', async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop({ doCleanup: false }); // keep data!
  process.exit(0);
});
process.on('SIGUSR2', async () => { // nodemon restart signal
  await mongoose.disconnect();
  if (replSet) await replSet.stop({ doCleanup: false });
  process.kill(process.pid, 'SIGUSR2');
});

if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer, replSet };
