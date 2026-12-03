import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

const r = Router();
const sign = (a) => jwt.sign({ id: a._id, username: a.username }, process.env.JWT_SECRET, { expiresIn: '12h' });
const keyOk = (k) => k && process.env.ADMIN_SETUP_KEY && k === process.env.ADMIN_SETUP_KEY;

r.get('/status', async (_, res) => res.json({ setupDone: (await Admin.countDocuments()) > 0 }));

// First time only: create the admin with the setup key
r.post('/setup', async (req, res) => {
  const { setupKey, username, password } = req.body;
  if (await Admin.countDocuments()) return res.status(403).json({ error: 'Admin already created' });
  if (!keyOk(setupKey)) return res.status(403).json({ error: 'Wrong setup key' });
  if (!username || !password || password.length < 8) return res.status(400).json({ error: 'Username and password (min 8 characters) needed' });
  const admin = await Admin.create({ username, passwordHash: await bcrypt.hash(password, 12) });
  res.json({ token: sign(admin), username: admin.username });
});

r.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username: (username || '').toLowerCase().trim() });
  if (!admin || !(await bcrypt.compare(password || '', admin.passwordHash))) return res.status(401).json({ error: 'Wrong username or password' });
  res.json({ token: sign(admin), username: admin.username });
});

// Forgot password: reset using the setup key
r.post('/reset-password', async (req, res) => {
  const { setupKey, username, newPassword } = req.body;
  if (!keyOk(setupKey)) return res.status(403).json({ error: 'Wrong setup key' });
  if (!newPassword || newPassword.length < 8) return res.status(400).json({ error: 'Password needs 8+ characters' });
  const admin = await Admin.findOne({ username: (username || '').toLowerCase().trim() });
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();
  res.json({ ok: true });
});

export default r;
