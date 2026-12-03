import { Router } from 'express';
import requireAdmin from '../middleware/auth.js';
import Borrower from '../models/Borrower.js';

const r = Router();
r.use(requireAdmin);

r.get('/', async (_, res) => {
  const list = await Borrower.find().sort({ createdAt: -1 }).lean();
  res.json(list.map((b) => {
    const paid = (b.payments || []).reduce((s, p) => s + p.amount, 0);
    return { ...b, paid, pending: b.amount - paid };
  }));
});
r.post('/', async (req, res) => {
  const { name, phone, amount, day, note } = req.body;
  res.json(await Borrower.create({ name, phone, amount: Number(amount), day, note }));
});
r.patch('/:id', async (req, res) => {
  const { name, phone, amount, note } = req.body;
  const b = await Borrower.findByIdAndUpdate(req.params.id, { name, phone, amount: Number(amount), note }, { new: true, runValidators: true });
  if (!b) return res.status(404).json({ error: 'Not found' });
  res.json(b);
});
r.delete('/:id/pay/:payId', async (req, res) => {
  const b = await Borrower.findById(req.params.id);
  if (!b) return res.status(404).json({ error: 'Not found' });
  b.payments.pull({ _id: req.params.payId });
  await b.save();
  res.json(b);
});
r.post('/:id/pay', async (req, res) => {
  const b = await Borrower.findById(req.params.id);
  if (!b) return res.status(404).json({ error: 'Not found' });
  b.payments.push({ amount: Number(req.body.amount), day: req.body.day, note: req.body.note || '' });
  await b.save();
  res.json(b);
});
r.delete('/:id', async (req, res) => {
  await Borrower.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
export default r;
