import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { api, token } from '../api.js';

export default function AdminLogin() {
  const nav = useNavigate();
  const [mode, setMode] = useState('login'); // login | setup | reset
  const [f, setF] = useState({ username: '', password: '', setupKey: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (token.get()) return nav('/admin/dashboard', { replace: true });
    api('/auth/status').then((s) => setMode(s.setupDone ? 'login' : 'setup')).catch(() => setErr('Cannot reach the server. Start the backend first.'));
  }, [nav]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr(''); setOk(''); setBusy(true);
    try {
      if (mode === 'reset') {
        await api('/auth/reset-password', { method: 'POST', body: { setupKey: f.setupKey, username: f.username, newPassword: f.password } });
        setOk('Password changed. Login with the new password.'); setMode('login'); setF({ ...f, password: '', setupKey: '' });
      } else {
        const d = await api(mode === 'setup' ? '/auth/setup' : '/auth/login', { method: 'POST', body: f });
        token.set(d.token); nav('/admin/dashboard');
      }
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }

  const title = { login: 'Admin login', setup: 'Create admin (first time)', reset: 'Reset password' }[mode];
  return (
    <div className="login-wrap">
      <span className="orb o1" /><span className="orb o2" />
      <motion.form className="login-card" onSubmit={submit} initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120 }}>
        <div className="login-icon"><ShieldCheck size={34} /></div>
        <h1>{title}</h1>
        <p className="muted">A4 Internet shop control panel</p>
        {(mode === 'setup' || mode === 'reset') && (
          <label>Admin setup key<input type="password" value={f.setupKey} onChange={set('setupKey')} required autoComplete="off" /></label>
        )}
        <label>Username<input value={f.username} onChange={set('username')} required autoComplete="username" /></label>
        <label>{mode === 'reset' ? 'New password' : 'Password'}<input type="password" value={f.password} onChange={set('password')} required minLength={mode === 'login' ? 1 : 8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
        {err && <p className="msg bad">{err}</p>}
        {ok && <p className="msg good">{ok}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Login' : mode === 'setup' ? 'Create admin' : 'Change password'}</button>
        <div className="login-links">
          {mode === 'login' && <button type="button" className="link" onClick={() => { setMode('reset'); setErr(''); }}>Forgot password?</button>}
          {mode === 'reset' && <button type="button" className="link" onClick={() => { setMode('login'); setErr(''); }}>Back to login</button>}
          <Link to="/">Back to website</Link>
        </div>
      </motion.form>
    </div>
  );
}
