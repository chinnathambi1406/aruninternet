import { Router } from 'express';
import requireAdmin from '../middleware/auth.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';
import Borrower from '../models/Borrower.js';
import { computeBalances } from '../utils/balances.js';

const r = Router();
r.use(requireAdmin);

const sum = (txs, type) => txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);

// Daily check: balances + today's totals
r.get('/overview', async (req, res) => {
  const day = req.query.day;
  const [accounts, all, borrowers] = await Promise.all([Account.find().lean(), Transaction.find().lean(), Borrower.find().lean()]);
  const today = all.filter((t) => t.day === day);
  const income = sum(today, 'income'), expense = sum(today, 'expense');
  const pending = borrowers.reduce((s, b) => s + b.amount - (b.payments || []).reduce((x, p) => x + p.amount, 0), 0);
  res.json({
    ...computeBalances(accounts, all),
    today: { cashIn: sum(today, 'cash_in'), deposited: sum(today, 'deposit'), transferred: sum(today, 'transfer'), income, expense, profit: income - expense },
    borrowPending: pending,
  });
});

// Monthly report
r.get('/monthly', async (req, res) => {
  const m = req.query.month;
  if (!/^\d{4}-\d{2}$/.test(m || '')) return res.status(400).json({ error: 'month must be YYYY-MM' });
  const txs = await Transaction.find({ day: { $regex: '^' + m } }).lean();
  const days = {};
  const byCat = { income: {}, expense: {} };
  for (const t of txs) {
    const d = (days[t.day] ??= { day: t.day, cashIn: 0, deposited: 0, transferred: 0, income: 0, expense: 0 });
    if (t.type === 'cash_in') d.cashIn += t.amount;
    if (t.type === 'deposit') d.deposited += t.amount;
    if (t.type === 'transfer') d.transferred += t.amount;
    if (t.type === 'income' || t.type === 'expense') {
      d[t.type] += t.amount;
      const c = t.category || 'Other';
      byCat[t.type][c] = (byCat[t.type][c] || 0) + t.amount;
    }
  }
  const rows = Object.values(days).sort((a, b) => a.day.localeCompare(b.day)).map((d) => ({ ...d, profit: d.income - d.expense }));
  const totals = rows.reduce((s, d) => {
    for (const k of ['cashIn', 'deposited', 'transferred', 'income', 'expense', 'profit']) s[k] += d[k];
    return s;
  }, { cashIn: 0, deposited: 0, transferred: 0, income: 0, expense: 0, profit: 0 });
  const list = (o) => Object.entries(o).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  res.json({ month: m, rows, totals, incomeByCategory: list(byCat.income), expenseByCategory: list(byCat.expense) });
});
export default r;
