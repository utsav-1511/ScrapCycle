import React, { useEffect, useState } from 'react';
import { api } from './utils/api.js';
import Market from './pages/Market.jsx';
import SignIn from './pages/SignIn.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/auth/session').then(data => setUser(data.user)).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  return <>
    <header><span className="brand"><span aria-hidden="true">↻</span> Campus Loop</span>
      {user ? <button onClick={async () => {
        try { await api('/auth/signout', 'POST'); setUser(null); setError(''); } catch (err) { setError(err.message); }
      }}>Sign out</button> : <span className="header-note">Student-to-student resale</span>}
    </header>
    {error && <p className="global-error error" role="alert">{error}</p>}
    {loading ? <main className="global-error" role="status">Checking your session…</main> : user ? <Market user={user} /> : <SignIn onSignedIn={value => { setUser(value); setError(''); }} />}
    <footer>Campus Loop <span>Buy and sell within your college.</span></footer>
  </>;
}
