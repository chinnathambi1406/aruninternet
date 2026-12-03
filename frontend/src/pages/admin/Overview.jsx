import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Landmark, Send, TrendingUp, TrendingDown, HandCoins, Banknote } from 'lucide-react';
import { api } from '../../api.js';
import CountUp from '../../components/CountUp.jsx';
import { money } from '../../utils.js';

const Stat = ({ icon: I, label, value, tone = '', k = 0 }) => (
  <motion.div className={'stat ' + tone} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.05 }} whileHover={{ y: -4 }}>
    <div className="stat-ic"><I size={20} /></div>
    <p>{label}</p>
    <strong><CountUp value={value} /></strong>
  </motion.div>
);

export default function Overview({ day, tick }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/reports/overview?day=' + day).then(setD).catch((e) => setErr(e.message)); }, [day, tick]);
  if (err) return <p className="msg bad">{err}</p>;
  if (!d) return <p className="muted">Loading...</p>;
  const banks = d.accounts.filter((a) => a.kind === 'bank');
  const plats = d.accounts.filter((a) => a.kind === 'platform');
  const bankTotal = banks.reduce((s, a) => s + a.balance, 0);
  const platTotal = plats.reduce((s, a) => s + a.balance, 0);
  const t = d.today;
  return (
    <>
      <h3 className="sec">Money right now</h3>
      <div className="stats">
        <Stat k={0} icon={Banknote} label="Cash in hand" value={d.cash} tone="amber" />
        <Stat k={1} icon={Landmark} label="All banks" value={bankTotal} tone="violet" />
        <Stat k={2} icon={Wallet} label="All platforms" value={platTotal} tone="teal" />
        <Stat k={3} icon={HandCoins} label="Borrowers pending" value={d.borrowPending} tone="coral" />
      </div>
      <p className="muted small">Total shop money (cash + banks + platforms): <b>{money(d.cash + bankTotal + platTotal)}</b></p>

      <h3 className="sec">Today ({day})</h3>
      <div className="stats">
        <Stat k={0} icon={Banknote} label="Cash received" value={t.cashIn} />
        <Stat k={1} icon={Landmark} label="Deposited to banks" value={t.deposited} />
        <Stat k={2} icon={Send} label="Sent to platforms" value={t.transferred} />
        <Stat k={3} icon={TrendingUp} label="Income" value={t.income} tone="teal" />
        <Stat k={4} icon={TrendingDown} label="Expense" value={t.expense} tone="coral" />
        <Stat k={5} icon={TrendingUp} label="Profit" value={t.profit} tone={t.profit >= 0 ? 'teal' : 'coral'} />
      </div>

      <div className="two">
        <div className="panel">
          <h3>Bank balances</h3>
          {banks.map((a) => <div className="row" key={a._id}><span>{a.name}</span><b><CountUp value={a.balance} /></b></div>)}
        </div>
        <div className="panel">
          <h3>Platform balances</h3>
          {plats.length ? plats.map((a) => <div className="row" key={a._id}><span>{a.name}</span><b><CountUp value={a.balance} /></b></div>) : <p className="muted">No platforms yet</p>}
        </div>
      </div>
    </>
  );
}
