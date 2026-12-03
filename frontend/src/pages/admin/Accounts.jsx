import { useEffect, useState } from 'react';
import { Trash2, Pencil } from 'lucide-react';
import { api } from '../../api.js';
import CountUp from '../../components/CountUp.jsx';

export default function Accounts({ tick, refresh, notify }) {
  const [d, setD] = useState(null);
  const [f, setF] = useState({ name: '', kind: 'bank', opening: '' });
  useEffect(() => { api('/accounts').then(setD); }, [tick]);

  async function add(e) {
    e.preventDefault();
    try { await api('/accounts', { method: 'POST', body: f }); setF({ name: '', kind: 'bank', opening: '' }); notify('Account added'); refresh(); }
    catch (er) { notify(er.message, true); }
  }
  async function editOpening(a) {
    const v = prompt(`Opening balance for ${a.name} (₹)`, a.opening || 0);
    if (v === null) return;
    await api('/accounts/' + a._id, { method: 'PATCH', body: { name: a.name, opening: v } });
    notify('Updated'); refresh();
  }
  async function remove(a) {
    if (!confirm('Delete ' + a.name + '?')) return;
    try { await api('/accounts/' + a._id, { method: 'DELETE' }); notify('Deleted'); refresh(); }
    catch (er) { notify(er.message, true); }
  }
  if (!d) return <p className="muted">Loading...</p>;
  const Block = ({ title, kind }) => (
    <div className="panel">
      <h3>{title}</h3>
      {d.accounts.filter((a) => a.kind === kind).map((a) => (
        <div className="row" key={a._id}>
          <span className="grow">{a.name}<small> opening {a.opening || 0}</small></span>
          <b><CountUp value={a.balance} /></b>
          <button className="icon-btn" aria-label="Edit opening balance" onClick={() => editOpening(a)}><Pencil size={16} /></button>
          <button className="icon-btn" aria-label="Delete account" onClick={() => remove(a)}><Trash2 size={16} /></button>
        </div>
      ))}
    </div>
  );
  return (
    <>
      <div className="two">
        <Block title="Bank accounts" kind="bank" />
        <Block title="Platforms" kind="platform" />
      </div>
      <form className="panel form" onSubmit={add}>
        <h3>Add bank or platform</h3>
        <div className="fields">
          <label>Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Type
            <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
              <option value="bank">Bank</option><option value="platform">Platform</option>
            </select>
          </label>
          <label>Opening balance (₹)<input type="number" step="0.01" value={f.opening} onChange={(e) => setF({ ...f, opening: e.target.value })} /></label>
        </div>
        <button className="btn btn-primary">Add</button>
      </form>
    </>
  );
}
