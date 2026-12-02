import React, { useState } from 'react';
import { api } from '../utils/api.js';

export default function SignIn({ onSignedIn }) {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState('email');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      if (step === 'email') {
        await api('/auth/code', 'POST', { email });
        setStep('code');
      } else {
        const { user } = await api('/auth/verify', 'POST', { email, code: form.get('code') });
        onSignedIn(user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="entry">
    <section className="cover">
      <div><span className="eyebrow">THE CAMPUS MARKETPLACE</span>
        <h1>Good things<br />get a second<br /><em>semester.</em></h1>
        <p>Pass on what you’ve outgrown. Pick up what you need from someone on campus.</p>
      </div>
      <div className="sticker" aria-hidden="true">↻</div>
      <div className="tags"><span>Textbooks</span><span>Lab gear</span><span>Hostel finds</span></div>
    </section>
    <section className="access">
      <span className="eyebrow">COLLEGE MEMBERS ONLY</span>
      <h2>{step === 'email' ? 'Join the loop.' : 'Check your inbox.'}</h2>
      <p>{step === 'email' ? 'Verify your college email to browse, reserve, or sell on your campus.' : <>Enter the six-digit code sent to <strong>{email}</strong>.</>}</p>
      <form onSubmit={submit}>
        {step === 'email' ? <label>College email<input type="email" autoComplete="email" placeholder="you@yourcollege.edu" required value={email} onChange={e => setEmail(e.target.value)} /></label> :
          <label>Verification code<input key="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required placeholder="000000" /></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : step === 'email' ? 'Send verification code' : 'Verify and sign in'}</button>
        {step === 'code' && <button className="link" type="button" disabled={busy} onClick={() => { setStep('email'); setError(''); }}>Change email or request a new code</button>}
      </form>
    </section>
  </main>;
}
