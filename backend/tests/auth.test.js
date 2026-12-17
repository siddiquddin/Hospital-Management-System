import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import User from '../src/models/User.js';

const TEST_URI = 'mongodb://127.0.0.1:27017/arogyacare_hms_test';

describe('ArogyaCare Basic Auth API', () => {
  before(async () => {
    await mongoose.connect(TEST_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  after(async () => {
    await mongoose.disconnect();
  });

  it('GET /api/health returns database connection status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.db, 'connected');
  });

  it('registers a patient, forces PATIENT role, generates UHID, and rejects duplicate mobile', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Aarav Mehta',
      mobile: '9822011223',
      email: 'aarav@gmail.com',
      password: 'password123',
      role: 'ADMIN',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'PATIENT');
    assert.match(res.body.user.uhid, /^UHID-2026-\d+$/);
    assert.equal(res.body.user.passwordHash, undefined);
    assert.ok(res.body.token);

    const dup = await request(app).post('/api/auth/register').send({
      fullName: 'Duplicate User',
      mobile: '9822011223',
      password: 'password123',
    });
    assert.equal(dup.status, 409);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${res.body.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.fullName, 'Aarav Mehta');
  });

  it('logs in Patient, Doctor, Nurse, and Admin strictly by role and identifier', async () => {
    const passwordHash = await bcrypt.hash('Demo@1234', 10);
    await User.insertMany([
      {
        role: 'PATIENT',
        fullName: 'Priya Sharma',
        mobile: '9876543210',
        email: 'priya.sharma@gmail.com',
        uhid: 'UHID-2026-1042',
        passwordHash,
      },
      {
        role: 'DOCTOR',
        fullName: 'Dr. Kulkarni',
        staffId: 'MMC-45821',
        email: 'dr.kulkarni@gmail.com',
        department: 'General Medicine',
        passwordHash,
      },
      {
        role: 'NURSE',
        fullName: 'Meera Joshi',
        staffId: 'NUR-204',
        email: 'meera.joshi@gmail.com',
        department: 'OPD Triage',
        passwordHash,
      },
      {
        role: 'ADMIN',
        fullName: 'Rajesh Verma',
        staffId: 'ADM-001',
        email: 'admin.arogyacare@gmail.com',
        department: 'Hospital Operations',
        passwordHash,
      },
    ]);

    const docOk = await request(app).post('/api/auth/login').send({
      role: 'DOCTOR',
      identifier: 'MMC-45821',
      password: 'Demo@1234',
    });
    assert.equal(docOk.status, 200);
    assert.equal(docOk.body.user.role, 'DOCTOR');

    const nurseOk = await request(app).post('/api/auth/login').send({
      role: 'NURSE',
      identifier: 'NUR-204',
      password: 'Demo@1234',
    });
    assert.equal(nurseOk.status, 200);
    assert.equal(nurseOk.body.user.role, 'NURSE');

    // Wrong portal role fails
    const docOnPatient = await request(app).post('/api/auth/login').send({
      role: 'PATIENT',
      identifier: 'MMC-45821',
      password: 'Demo@1234',
    });
    assert.equal(docOnPatient.status, 401);

    // Wrong password fails
    const badPw = await request(app).post('/api/auth/login').send({
      role: 'ADMIN',
      identifier: 'ADM-001',
      password: 'wrong',
    });
    assert.equal(badPw.status, 401);
  });

  it('allows Admin to create Doctor/Nurse staff accounts and forbids non-admins', async () => {
    const passwordHash = await bcrypt.hash('Demo@1234', 10);
    await User.insertMany([
      {
        role: 'PATIENT',
        fullName: 'Priya Sharma',
        mobile: '9876543210',
        uhid: 'UHID-2026-1042',
        passwordHash,
      },
      {
        role: 'ADMIN',
        fullName: 'Rajesh Verma',
        staffId: 'ADM-001',
        passwordHash,
      },
    ]);

    const patLogin = await request(app).post('/api/auth/login').send({
      role: 'PATIENT',
      identifier: '9876543210',
      password: 'Demo@1234',
    });

    const forbidden = await request(app)
      .post('/api/auth/staff')
      .set('Authorization', `Bearer ${patLogin.body.token}`)
      .send({
        role: 'DOCTOR',
        fullName: 'Dr. Sneha Patil',
        staffId: 'MMC-67210',
        department: 'ENT',
        email: 'sneha@gmail.com',
        password: 'Staff@123',
      });
    assert.equal(forbidden.status, 403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      role: 'ADMIN',
      identifier: 'ADM-001',
      password: 'Demo@1234',
    });

    const created = await request(app)
      .post('/api/auth/staff')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send({
        role: 'DOCTOR',
        fullName: 'Dr. Sneha Patil',
        staffId: 'MMC-67210',
        department: 'ENT',
        email: 'sneha@gmail.com',
        password: 'Staff@123',
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.user.staffId, 'MMC-67210');

    const staffList = await request(app)
      .get('/api/auth/staff')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    assert.equal(staffList.status, 200);
    assert.equal(staffList.body.staff.length, 2);
  });
});
