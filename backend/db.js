import mongoose from 'mongoose';
import Account from './models/Account.js';

// Vercel runs the API as small "serverless functions", so the database connection is cached and reused.
const cache = (globalThis.__a4mongo ??= { conn: null, promise: null });

async function seed() {
  if (await Account.countDocuments()) return;
  await Account.insertMany([
    { name: 'Kotak Bank', kind: 'bank' },
    { name: 'KVB Bank', kind: 'bank' },
    { name: 'Indian Bank', kind: 'bank' },
    { name: 'Airtel Payments Bank', kind: 'bank' },
    { name: 'Raja Tech Multicharge', kind: 'platform' },
    { name: 'PAN Platform', kind: 'platform' },
  ]);
  console.log('Default bank accounts and platforms created');
}

export async function connectDB() {
  if (cache.conn) return cache.conn;
  const missing = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_SETUP_KEY'].filter((k) => !process.env[k]);
  if (missing.length) throw new Error('Missing environment variable: ' + missing.join(', '));
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5, bufferCommands: false })
      .then(async (m) => { await seed(); return m; })
      .catch((e) => { cache.promise = null; throw e; });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
