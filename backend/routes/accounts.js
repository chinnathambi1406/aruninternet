import { Router } from 'express';
import requireAdmin from '../middleware/auth.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';
import { computeBalances } from '../utils/balances.js';

const r = Router();
r.use(requireAdmin);

r.get('/', async (_, res) => {
  const [accounts, txs] = await Promise.all([Account.find().lean(), Transaction.find().lean()]);
  res.json(computeBalances(accounts, txs));
});
r.post('/', async (req, res) => {
  const { name, kind, opening } = req.body;
  res.json(await Account.create({ name, kind, opening: Number(opening) || 0 }));
});
r.patch('/:id', async (req, res) => {
  const { name, opening } = req.body;
  res.json(await Account.findByIdAndUpdate(req.params.id, { name, opening: Number(opening) || 0 }, { new: true }));
});
r.delete('/:id', async (req, res) => {
  if (await Transaction.exists({ $or: [{ account: req.params.id }, { toAccount: req.params.id }] }))
    return res.status(400).json({ error: 'This account has entries, so it cannot be deleted' });
  await Account.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
export default r;
