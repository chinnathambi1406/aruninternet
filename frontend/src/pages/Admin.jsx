import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, ReceiptText, Landmark, Users, BarChart3, LogOut } from 'lucide-react';
import { token } from '../api.js';
import { todayStr } from '../utils.js';
import Overview from './admin/Overview.jsx';
import Entries from './admin/Entries.jsx';
import Accounts from './admin/Accounts.jsx';
import Borrowers from './admin/Borrowers.jsx';
import Reports from './admin/Reports.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, C: Overview },
  { id: 'entries', label: 'Daily entries', icon: ReceiptText, C: Entries },
  { id: 'accounts', label: 'Banks and platforms', icon: Landmark, C: Accounts },
  { id: 'borrowers', label: 'Borrowers', icon: Users, C: Borrowers },
  { id: 'reports', label: 'Reports', icon: BarChart3, C: Reports },
];

export default function Admin() {
  const nav = useNavigate();
  const [tab, setTab] = useState('overview');
  const [day, setDay] = useState(todayStr());
  const [tick, setTick] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => { if (!token.get()) nav('/admin', { replace: true }); }, [nav]);

  const notify = (m, bad) => { setToast({ m, bad }); setTimeout(() => setToast(null), 2600); };
  const props = { day, tick, refresh: () => setTick((t) => t + 1), notify };
  const Active = TABS.find((t) => t.id === tab).C;

  return (
    <div className="shell">
      <aside className="side">
        <div className="logo"><b>A4</b> Internet</div>
        {TABS.map((t) => {
          const I = t.icon;
          return (
            <button key={t.id} className={'side-btn' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>
              {tab === t.id && <motion.span layoutId="pill" className="pill" />}
              <I size={19} /> <span>{t.label}</span>
            </button>
          );
        })}
        <button className="side-btn out" onClick={() => { token.clear(); nav('/admin'); }}><LogOut size={19} /> <span>Logout</span></button>
      </aside>
      <section className="content">
        <div className="topbar">
          <h1>{TABS.find((t) => t.id === tab).label}</h1>
          {(tab === 'overview' || tab === 'entries') && (
            <label className="daypick">Date <input type="date" value={day} onChange={(e) => setDay(e.target.value || todayStr())} /></label>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <Active {...props} />
          </motion.div>
        </AnimatePresence>
      </section>
      <AnimatePresence>
        {toast && <motion.div className={'toast' + (toast.bad ? ' bad' : '')} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>{toast.m}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
