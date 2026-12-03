import 'dotenv/config';
import 'express-async-errors'; // errors inside async routes return a proper error instead of hanging
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import auth from './routes/auth.js';
import accounts from './routes/accounts.js';
import transactions from './routes/transactions.js';
import borrowers from './routes/borrowers.js';
import reports from './routes/reports.js';
import { connectDB } from './db.js';

const app = express();
app.set('trust proxy', 1); // Vercel sits behind a proxy (needed for the login rate limit)
app.use(helmet());

// CLIENT_URL = your website address (comma separated if more than one), no slash at the end
const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : false }));
app.use(express.json({ limit: '200kb' }));

// health check works even before the database is connected
app.get('/api/health', (_, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

// connect to MongoDB (cached) before every other API call
app.use('/api', async (_req, _res, next) => { await connectDB(); next(); });

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 40, message: { error: 'Too many tries. Wait 15 minutes.' } }));
app.use('/api/auth', auth);
app.use('/api/accounts', accounts);
app.use('/api/transactions', transactions);
app.use('/api/borrowers', borrowers);
app.use('/api/reports', reports);
app.use('/api', (_, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  const bad = err.name === 'ValidationError' || err.name === 'CastError';
  res.status(err.status || (bad ? 400 : 500)).json({ error: bad ? 'Invalid data' : err.message || 'Server error' });
});

export default app;
