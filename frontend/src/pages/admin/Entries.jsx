import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../api.js';
import { money } from '../../utils.js';

const TYPES = [
  { v: 'cash_in', l: 'Cash received', hint: 'Bulk cash that came to the shop today' },
  { v: 'deposit', l: 'Cash to Bank', hint: 'Cash deposited into a bank account' },
  { v: 'withdraw', l: 'Bank to Cash', hint: 'Cash taken out of a bank account' },
  { v: 'transfer', l: 'Bank to Platform', hint: 'Money sent from a bank to Raja Tech, PAN platform, etc.' },
  { v: 'platform_use', l: 'Platform used', hint: 'Platform balance used for customer work' },
  { v: 'income', l: 'Income / profit', hint: 'Commission or service charge earned' },
  { v: 'expense', l: 'Expense', hint: 'Shop cost: rent, current bill, salary, etc.' },
];
const LABEL = Object.fromEntries(TYPES.map((t) => [t.v, t.l]));
const INCOME_CATS = ['Aadhar service', 'PAN service', 'Money transfer commission', 'Recharge', 'Print and Xerox', 'Other'];
const EXPENSE_CATS = ['Rent', 'Electricity', 'Internet', 'Salary', 'Food and tea', 'Maintenance', 'Other'];
const blank = { type: 'cash_in', amount: '', account: '', toAccount: '', category: '', note: '' };

export default function Entries({ day, tick, refresh, notify }) {
  const [f, setF] = useState(blank);
  const [accts, setAccts] = useState([]);
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api('/accounts').then((d) => setAccts(d.accounts)); }, [tick]);
  useEffect(() => { api('/transactions?day=' + day).then(setList); }, [day, tick]);

  const banks = accts.filter((a) => a.kind === 'bank');
  const plats = accts.filter((a) => a.kind === 'platform');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const type = f.type;
  const need = {
    account: ['deposit', 'withdraw', 'transfer', 'platform_use', 'income', 'expense'].includes(type),
    to: type === 'transfer',
    cat: ['income', 'expense'].includes(type),
  };
  const accountOptions = type === 'platform_use' ? plats : type === 'income' || type === 'expense' ? accts : banks;
  const optional = type === 'income' || type === 'expense';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/transactions', { method: 'POST', body: { ...f, day } });
      setF({ ...blank, type: f.type, account: f.account, toAccount: f.toAccount });
      notify('Entry saved');
      refresh();
    } catch (er) { notify(er.message, true); }
    setBusy(false);
  }
  async function remove(id) {
    if (!confirm('Delete this entry?')) return;
    await api('/transactions/' + id, { method: 'DELETE' });
    notify('Entry deleted'); refresh();
  }

  return (
    <>
      <div className="chips">
        {TYPES.map((t) => <button key={t.v} className={'chip' + (type === t.v ? ' on' : '')} onClick={() => setF({ ...blank, type: t.v })}>{t.l}</button>)}
      </div>
      <form className="panel form" onSubmit={submit}>
        <p className="muted small">{TYPES.find((t) => t.v === type).hint}</p>
        <div className="fields">
          <label>Amount (₹)<input type="number" min="0.01" step="0.01" required value={f.amount} onChange={set('amount')} autoFocus /></label>
          {need.account && (
            <label>{type === 'transfer' ? 'From bank' : type === 'platform_use' ? 'Platform' : optional ? 'Account (empty = cash)' : 'Bank'}
              <select value={f.account} onChange={set('account')} required={!optional}>
                <option value="">{optional ? 'Cash in hand' : 'Select'}</option>
                {accountOptions.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </label>
          )}
          {need.to && (
            <label>To platform
              <select value={f.toAccount} onChange={set('toAccount')} required>
                <option value="">Select</option>
                {plats.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </label>
          )}
          {need.cat && (
            <label>Category
              <input list="cats" value={f.category} onChange={set('category')} placeholder="Choose or type" />
              <datalist id="cats">{(type === 'income' ? INCOME_CATS : EXPENSE_CATS).map((c) => <option key={c} value={c} />)}</datalist>
            </label>
          )}
          <label className="grow">Note<input value={f.note} onChange={set('note')} placeholder="Optional" /></label>
        </div>
        <button className="btn btn-primary" disabled={busy}><Plus size={18} /> Save entry</button>
      </form>

      <h3 className="sec">Entries on {day}</h3>
      <div className="panel">
        {list.length === 0 && <p className="muted">No entries for this day yet.</p>}
        <AnimatePresence>
          {list.map((t) => (
            <motion.div key={t._id} layout className="row entry" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}>
              <span className={'tag ' + t.type}>{LABEL[t.type]}</span>
              <span className="grow">
                {t.account && t.type !== 'transfer' && t.account.name}
                {t.type === 'transfer' && `${t.account?.name} to ${t.toAccount?.name}`}
                {t.category && <em> {t.category}</em>}
                {t.note && <small> {t.note}</small>}
              </span>
              <b>{money(t.amount)}</b>
              <button className="icon-btn" aria-label="Delete entry" onClick={() => remove(t._id)}><Trash2 size={16} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
