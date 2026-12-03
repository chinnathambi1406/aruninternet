import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Pencil, Plus, Search, History, X } from 'lucide-react';
import { api } from '../../api.js';
import { money, todayStr, niceDay } from '../../utils.js';
import CountUp from '../../components/CountUp.jsx';
import Modal from '../../components/Modal.jsx';

const blank = { name: '', phone: '', amount: '', note: '' };

export default function Borrowers({ tick, refresh, notify }) {
  const [list, setList] = useState([]);
  const [show, setShow] = useState('pending');
  const [q, setQ] = useState('');
  const [pay, setPay] = useState({});
  const [open, setOpen] = useState({});      // payment history open per borrower
  const [form, setForm] = useState(null);    // null | { id?, ...fields }
  const [del, setDel] = useState(null);      // borrower to delete
  const [busy, setBusy] = useState(false);

  useEffect(() => { api('/borrowers').then(setList); }, [tick]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...body } = form;
      if (id) await api('/borrowers/' + id, { method: 'PATCH', body });
      else await api('/borrowers', { method: 'POST', body: { ...body, day: todayStr() } });
      notify(id ? 'Borrower updated' : 'Borrower added');
      setForm(null); refresh();
    } catch (er) { notify(er.message, true); }
    setBusy(false);
  }
  async function confirmDelete() {
    setBusy(true);
    try { await api('/borrowers/' + del._id, { method: 'DELETE' }); notify('Borrower deleted'); setDel(null); refresh(); }
    catch (er) { notify(er.message, true); }
    setBusy(false);
  }
  async function repay(b) {
    const amount = Number(pay[b._id]);
    if (!amount || amount <= 0) return notify('Enter the amount received', true);
    await api(`/borrowers/${b._id}/pay`, { method: 'POST', body: { amount, day: todayStr() } });
    setPay({ ...pay, [b._id]: '' }); notify('Payment saved'); refresh();
  }
  async function removePayment(b, p) {
    await api(`/borrowers/${b._id}/pay/${p._id}`, { method: 'DELETE' });
    notify('Payment removed'); refresh();
  }

  const total = list.reduce((s, b) => s + Math.max(0, b.pending), 0);
  const shown = useMemo(() => list.filter((b) =>
    (show === 'pending' ? b.pending > 0 : show === 'cleared' ? b.pending <= 0 : true) &&
    (b.name + ' ' + (b.phone || '')).toLowerCase().includes(q.toLowerCase())), [list, show, q]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <div className="borrow-top">
        <div className="stat coral"><p>Total pending from borrowers</p><strong><CountUp value={total} /></strong></div>
        <button className="btn btn-primary" onClick={() => setForm({ ...blank })}><Plus size={18} /> Add borrower</button>
      </div>

      <div className="borrow-tools">
        <div className="chips">
          {['pending', 'cleared', 'all'].map((s) => <button key={s} className={'chip' + (show === s ? ' on' : '')} onClick={() => setShow(s)}>{s}</button>)}
        </div>
        <label className="search"><Search size={16} /><input placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>

      <div className="borrow-grid">
        {shown.length === 0 && <p className="muted">Nobody here.</p>}
        <AnimatePresence mode="popLayout">
          {shown.map((b) => (
            <motion.div key={b._id} layout className="panel borrow" initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.85, x: -40 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
              <div className="row">
                <h3 className="grow">{b.name}</h3>
                <button className="icon-btn" aria-label={'Edit ' + b.name} onClick={() => setForm({ id: b._id, name: b.name, phone: b.phone || '', amount: b.amount, note: b.note || '' })}><Pencil size={16} /></button>
                <button className="icon-btn" aria-label={'Delete ' + b.name} onClick={() => setDel(b)}><Trash2 size={16} /></button>
              </div>
              <p className="muted small">{b.phone || 'No phone'} · since {niceDay(b.day)}{b.note ? ' · ' + b.note : ''}</p>
              <div className="meter"><motion.i initial={{ width: 0 }} animate={{ width: Math.min(100, (b.paid / b.amount) * 100) + '%' }} transition={{ duration: 0.7 }} /></div>
              <div className="row"><span>Borrowed {money(b.amount)}</span><span>Paid {money(b.paid)}</span></div>
              <p className={'pending ' + (b.pending <= 0 ? 'done' : '')}>{b.pending <= 0 ? 'Cleared' : 'Pending ' + money(b.pending)}</p>
              {b.pending > 0 && (
                <div className="payrow">
                  <input type="number" min="1" placeholder="Amount received" value={pay[b._id] || ''} onChange={(e) => setPay({ ...pay, [b._id]: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && repay(b)} />
                  <button className="btn btn-sm btn-primary" onClick={() => repay(b)}>Add payment</button>
                </div>
              )}
              {b.payments?.length > 0 && (
                <>
                  <button className="link hist-btn" onClick={() => setOpen({ ...open, [b._id]: !open[b._id] })}><History size={14} /> Payments ({b.payments.length})</button>
                  <AnimatePresence>
                    {open[b._id] && (
                      <motion.div className="hist" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        {b.payments.map((p) => (
                          <div className="row" key={p._id}><span className="grow">{niceDay(p.day)}</span><b>{money(p.amount)}</b>
                            <button className="icon-btn sm" aria-label="Remove payment" onClick={() => removePayment(b, p)}><X size={14} /></button></div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {form && (
          <Modal title={form.id ? 'Update borrower' : 'Add borrower'} onClose={() => setForm(null)}>
            <form className="form" onSubmit={save}>
              <label>Name<input required autoFocus value={form.name} onChange={set('name')} /></label>
              <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
              <label>Amount borrowed (₹)<input required type="number" min="1" value={form.amount} onChange={set('amount')} /></label>
              <label>Note<input value={form.note} onChange={set('note')} placeholder="Optional" /></label>
              <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : form.id ? 'Save changes' : 'Add borrower'}</button>
            </form>
          </Modal>
        )}
        {del && (
          <Modal title="Delete borrower?" onClose={() => setDel(null)}>
            <p>This removes <b>{del.name}</b> and all their payments. You cannot undo this.</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setDel(null)}>Keep</button>
              <button className="btn btn-danger" disabled={busy} onClick={confirmDelete}>Delete borrower</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
