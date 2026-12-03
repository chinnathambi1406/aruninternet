import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../../api.js';
import { money, todayStr, niceDay } from '../../utils.js';
import CountUp from '../../components/CountUp.jsx';

export default function Reports() {
  const [month, setMonth] = useState(todayStr().slice(0, 7));
  const [d, setD] = useState(null);
  useEffect(() => { api('/reports/monthly?month=' + month).then(setD); }, [month]);
  const T = d?.totals;
  return (
    <div className="report">
      <div className="topbar no-print">
        <label className="daypick">Month <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></label>
        <button className="btn btn-sm" onClick={() => window.print()}><Printer size={16} /> Print or save PDF</button>
      </div>
      <h2 className="print-only">A4 Internet, Alathur: report for {month}</h2>
      {!d ? <p className="muted">Loading...</p> : (
        <>
          <div className="stats">
            <div className="stat"><p>Cash received</p><strong><CountUp value={T.cashIn} /></strong></div>
            <div className="stat"><p>Sent to platforms</p><strong><CountUp value={T.transferred} /></strong></div>
            <div className="stat teal"><p>Income</p><strong><CountUp value={T.income} /></strong></div>
            <div className="stat coral"><p>Expense</p><strong><CountUp value={T.expense} /></strong></div>
            <div className={'stat ' + (T.profit >= 0 ? 'teal' : 'coral')}><p>Profit</p><strong><CountUp value={T.profit} /></strong></div>
          </div>
          <div className="panel">
            <h3>Income and expense by day</h3>
            <div style={{ height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={d.rows.map((r) => ({ ...r, day: r.day.slice(8) }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" /><YAxis /><Tooltip formatter={(v) => money(v)} /><Legend />
                  <Bar dataKey="income" name="Income" fill="#0fb9a8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ff5a6e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="two">
            <div className="panel"><h3>Income by category</h3>{d.incomeByCategory.map((c) => <div className="row" key={c.name}><span>{c.name}</span><b>{money(c.value)}</b></div>)}{!d.incomeByCategory.length && <p className="muted">None</p>}</div>
            <div className="panel"><h3>Expense by category</h3>{d.expenseByCategory.map((c) => <div className="row" key={c.name}><span>{c.name}</span><b>{money(c.value)}</b></div>)}{!d.expenseByCategory.length && <p className="muted">None</p>}</div>
          </div>
          <div className="panel scroll">
            <h3>Day by day</h3>
            <table>
              <thead><tr><th>Date</th><th>Cash in</th><th>To bank</th><th>To platform</th><th>Income</th><th>Expense</th><th>Profit</th></tr></thead>
              <tbody>
                {d.rows.map((r) => <tr key={r.day}><td>{niceDay(r.day)}</td><td>{money(r.cashIn)}</td><td>{money(r.deposited)}</td><td>{money(r.transferred)}</td><td>{money(r.income)}</td><td>{money(r.expense)}</td><td className={r.profit >= 0 ? 'pos' : 'neg'}>{money(r.profit)}</td></tr>)}
                <tr className="total"><td>Total</td><td>{money(T.cashIn)}</td><td>{money(T.deposited)}</td><td>{money(T.transferred)}</td><td>{money(T.income)}</td><td>{money(T.expense)}</td><td>{money(T.profit)}</td></tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
