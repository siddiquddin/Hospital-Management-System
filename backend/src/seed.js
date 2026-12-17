import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDb } from './config/db.js';
import User from './models/User.js';

dotenv.config({ override: true });

export async function seedDemoUsers() {
  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  const demoUsers = [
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
  ];

  for (const item of demoUsers) {
    const query = item.uhid ? { uhid: item.uhid } : { staffId: item.staffId };
    await User.updateOne(query, { $setOnInsert: item }, { upsert: true });
  }
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  connectDb(process.env.MONGODB_URI)
    .then(() => seedDemoUsers())
    .then(() => {
      console.log('Seeded 4 demo users (Patient, Doctor, Nurse, Admin) with password: Demo@1234');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
