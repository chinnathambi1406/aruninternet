import { Router } from 'express';
import requireAdmin from '../middleware/auth.js';
import Transaction, { TYPES } from '../models/Transaction.js';

const r = Router();
r.use(requireAdmin);

r.get('/', async (req, res) => {
  const q = {};
  if (req.query.day) q.day = req.query.day;
  res.json(await Transaction.find(q).populate('account toAccount', 'name kind').sort({ createdAt: -1 }).lean());
});

r.post('/', async (req, res) => {
  const { type, day, amount, account, toAccount, category, note } = req.body;
  if (!TYPES.includes(type)) return res.status(400).json({ error: 'Wrong entry type' });
  if (['deposit', 'withdraw', 'platform_use'].includes(type) && !account) return res.status(400).json({ error: 'Select an account' });
  if (type === 'transfer' && (!account || !toAccount)) return res.status(400).json({ error: 'Select bank and platform' });
  const tx = await Transaction.create({ type, day, amount: Number(amount), account: account || undefined, toAccount: toAccount || undefined, category, note });
  res.json(tx);
});

r.delete('/:id', async (req, res) => {
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
export default r;
