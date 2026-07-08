const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const { app, server } = require('../server');
const User = require('../models/User');
const Bill = require('../models/Bill');
const Appointment = require('../models/Appointment');
const AuditLog = require('../models/AuditLog');
const IdempotencyKey = require('../models/IdempotencyKey');

let replSet;
let patientToken, doctorToken, adminToken;
let patientId, doctorId, adminId;

beforeAll(async () => {
  // Start in-memory replica set for transactions
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = replSet.getUri();
  await mongoose.connect(uri);

  // Setup users
  const patient = await User.create({ email: 'p@test.com', password: 'pwd', role: 'patient', name: 'Patient 1' });
  patientId = patient._id;
  const doctor = await User.create({ email: 'd@test.com', password: 'pwd', role: 'employee', designation: 'doctor', name: 'Doctor 1' });
  doctorId = doctor._id;
  const admin = await User.create({ email: 'a@test.com', password: 'pwd', role: 'admin', name: 'Admin 1' });
  adminId = admin._id;

  // Login users to get tokens (simulate by signing directly for speed)
  const jwt = require('jsonwebtoken');
  const signToken = (user) => jwt.sign({ id: user._id, role: user.role, designation: user.designation }, process.env.JWT_SECRET || 'secret');
  
  patientToken = signToken(patient);
  doctorToken = signToken(doctor);
  adminToken = signToken(admin);

  // Ensure indexes are built before running tests
  await Appointment.init();
  await IdempotencyKey.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
  server.close();
});

describe('Tier 1 Features', () => {
  
  test('Feature 1: Concurrency-safe appointment booking', async () => {
    // Attempt two simultaneous bookings for the same doctor, date, and slot
    const bookingData = { doctorId, date: '2024-01-01', slot: '10:00' };

    const req1 = request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send(bookingData);

    const req2 = request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send(bookingData);

    const [res1, res2] = await Promise.all([req1, req2]);

    // One should succeed (201) and one should fail with conflict (409)
    const statuses = [res1.statusCode, res2.statusCode].sort();
    expect(statuses).toEqual([201, 409]);

    if (res1.statusCode === 409) {
      expect(res1.body.error).toBe('This slot was just taken — please choose another');
    } else {
      expect(res2.body.error).toBe('This slot was just taken — please choose another');
    }

    const appointments = await Appointment.find({ date: '2024-01-01', slot: '10:00' });
    expect(appointments.length).toBe(1);
  });

  test('Feature 4: Idempotent payment endpoint', async () => {
    const bill = await Bill.create({ patientId, amount: 500, description: 'Consultation' });
    const idempotencyKey = 'test-uuid-1234';

    const req1 = request(app)
      .post('/api/billing/pay')
      .set('Authorization', `Bearer ${patientToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send({ billId: bill._id });

    const req2 = request(app)
      .post('/api/billing/pay')
      .set('Authorization', `Bearer ${patientToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send({ billId: bill._id });

    // Ensure they both complete. If we send them sequentially to test caching, or parallel
    const res1 = await req1;
    const res2 = await req2; // res2 should hit the cache

    expect(res1.statusCode).toBe(200);
    expect(res2.statusCode).toBe(200);
    expect(res1.body).toEqual(res2.body);
    expect(res1.body.message).toBe('Payment successful');

    const updatedBill = await Bill.findById(bill._id);
    expect(updatedBill.status).toBe('paid');
    
    // Attempting again without idempotency key should give 400 'already paid'
    const res3 = await request(app)
      .post('/api/billing/pay')
      .set('Authorization', `Bearer ${patientToken}`)
      .set('Idempotency-Key', 'different-key')
      .send({ billId: bill._id });
    
    expect(res3.statusCode).toBe(400);
    expect(res3.body.error).toBe('Bill already paid');
  });

});
