import express from 'express';
import bcrypt from 'bcryptjs';
import User, { toSafeUser } from '../models/User.js';
import { createToken, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateUniqueUhid() {
  for (let i = 0; i < 10; i += 1) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const uhid = `UHID-2026-${num}`;
    const exists = await User.findOne({ uhid }).lean();
    if (!exists) return uhid;
  }
  return `UHID-2026-${Date.now().toString().slice(-6)}`;
}

// 1. Patient Registration
router.post('/register', async (req, res) => {
  const { fullName, mobile, email, password } = req.body || {};

  if (!fullName || String(fullName).trim().length < 3) {
    return res.status(400).json({ message: 'Please enter your full name (at least 3 letters).' });
  }
  if (!mobile || !/^\d{10}$/.test(String(mobile).trim())) {
    return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const cleanMobile = String(mobile).trim();
  const cleanEmail = email ? String(email).trim().toLowerCase() : '';

  const existingMobile = await User.findOne({ mobile: cleanMobile }).lean();
  if (existingMobile) {
    return res.status(409).json({ message: 'An account with this mobile number already exists.' });
  }

  if (cleanEmail) {
    const existingEmail = await User.findOne({ email: cleanEmail }).lean();
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
  }

  const uhid = await generateUniqueUhid();
  const passwordHash = await bcrypt.hash(String(password), 10);

  const user = await User.create({
    role: 'PATIENT',
    fullName: String(fullName).trim(),
    mobile: cleanMobile,
    ...(cleanEmail ? { email: cleanEmail } : {}),
    uhid,
    passwordHash,
  });

  const token = createToken(user);
  return res.status(201).json({ token, user: toSafeUser(user) });
});

// 2. Login for Patient, Doctor, Nurse, and Admin
router.post('/login', async (req, res) => {
  const { role, identifier, password } = req.body || {};
  const allowedRoles = ['PATIENT', 'DOCTOR', 'NURSE', 'ADMIN'];

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid login role.' });
  }
  if (!identifier || !String(identifier).trim()) {
    return res.status(400).json({ message: 'Please enter your ID, mobile number, or email.' });
  }
  if (!password) {
    return res.status(400).json({ message: 'Please enter your password.' });
  }

  const cleanId = String(identifier).trim();
  const exactCi = new RegExp(`^${escapeRegex(cleanId)}$`, 'i');

  const user = await User.findOne({
    $or: [
      { mobile: cleanId },
      { email: cleanId.toLowerCase() },
      { uhid: exactCi },
      { staffId: exactCi },
    ],
  });

  if (!user || user.role !== role) {
    return res.status(401).json({ message: 'Invalid login details for this portal.' });
  }

  const matches = await bcrypt.compare(String(password), user.passwordHash);
  if (!matches) {
    return res.status(401).json({ message: 'Invalid login details for this portal.' });
  }

  const token = createToken(user);
  return res.status(200).json({ token, user: toSafeUser(user) });
});

// 3. Get Current Logged-In User
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ message: 'User account not found.' });
  }
  return res.status(200).json({ user: toSafeUser(user) });
});

// 4. Admin: View Staff Directory
router.get('/staff', requireAuth, requireRole('ADMIN'), async (_req, res) => {
  const staff = await User.find({ role: { $in: ['DOCTOR', 'NURSE', 'ADMIN'] } }).sort({
    createdAt: 1,
  });
  return res.status(200).json({ staff: staff.map(toSafeUser) });
});

// 5. Admin: Create Doctor / Nurse / Admin
router.post('/staff', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { role, fullName, staffId, department, email, password } = req.body || {};

  if (!['DOCTOR', 'NURSE', 'ADMIN'].includes(role)) {
    return res.status(400).json({ message: 'Role must be DOCTOR, NURSE, or ADMIN.' });
  }
  if (!fullName || String(fullName).trim().length < 3) {
    return res.status(400).json({ message: 'Please enter the staff member’s full name.' });
  }
  if (!staffId || !String(staffId).trim()) {
    return res.status(400).json({ message: 'Please enter a Staff ID.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const cleanStaffId = String(staffId).trim();
  const cleanEmail = email ? String(email).trim().toLowerCase() : '';

  const exists = await User.findOne({
    $or: [
      { staffId: new RegExp(`^${escapeRegex(cleanStaffId)}$`, 'i') },
      ...(cleanEmail ? [{ email: cleanEmail }] : []),
    ],
  }).lean();

  if (exists) {
    return res.status(409).json({ message: 'Staff ID or email already exists.' });
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const created = await User.create({
    role,
    fullName: String(fullName).trim(),
    staffId: cleanStaffId,
    department: department ? String(department).trim() : '',
    ...(cleanEmail ? { email: cleanEmail } : {}),
    passwordHash,
  });

  return res.status(201).json({ user: toSafeUser(created) });
});

export default router;
