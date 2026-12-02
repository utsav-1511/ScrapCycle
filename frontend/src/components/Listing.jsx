import React, { useState } from 'react';
import { api } from '../utils/api.js';

export default function Listing({ item, refresh }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState(null);
  const [open, setOpen] = useState(false);
  const threadPath = '/listings/' + item.id + '/messages';
  const threadReadPath = threadPath + '?reservationId=' + encodeURIComponent(item.reservationId || '');
  async function run(action) {
    setBusy(true);
    setError('');
    try { await action(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function change(action) {
    try {
      await api('/listings/' + item.id + '/' + action, 'POST', { reservationId: item.reservationId });
    } catch (err) {
      await refresh().catch(() => {});
      throw err;
    }
    setOpen(false);
    setMessages(null);
    await refresh();
  }
  const canMessage = item.status === 'reserved' && (item.mine || item.reservedByMe);
  return <article className="listing">
    <div className="photo">{item.photo ? <img src={item.photo} alt={item.title} loading="lazy" /> : <span>{item.category}</span>}</div>
    <div className="listing-body">
      <div className="meta"><span>{item.category} · {item.condition}</span><span>{item.status}</span></div>
      <h3>{item.title}</h3><strong className="price">{item.price ? '₹' + item.price.toLocaleString('en-IN') : 'Free'}</strong>
      <p>{item.description}</p>
      <div className="actions">
        {!item.mine && item.status === 'available' && <button disabled={busy} className="primary" onClick={() => run(() => change('reserve'))}>Reserve for 24 hours</button>}
        {(item.reservedByMe || canMessage && item.mine) && <button disabled={busy} onClick={() => run(() => change('cancel'))}>Release reservation</button>}
        {item.mine && item.status !== 'sold' && <button disabled={busy} onClick={() => run(() => change('sell'))}>Mark sold</button>}
        {canMessage && <button disabled={busy} onClick={() => run(async () => {
          if (!open) setMessages((await api(threadReadPath)).messages);
          setOpen(!open);
        })}>{open ? 'Hide messages' : 'Pickup messages'}</button>}
      </div>
      {open && canMessage && <div className="thread">
        {messages?.length ? messages.map(message => <p key={message.id}><strong>{message.mine ? 'You' : 'Other student'}</strong> {message.text}</p>) : <p>Agree on a pickup spot on campus.</p>}
        <form onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          run(async () => {
            setMessages((await api(threadPath, 'POST', { text: new FormData(form).get('text'), reservationId: item.reservationId })).messages);
            form.reset();
          });
        }}>
          <label>Message<input name="text" maxLength={500} required /></label>
          <div className="actions"><button disabled={busy}>Send</button><button type="button" disabled={busy} onClick={() => run(async () => setMessages((await api(threadReadPath)).messages))}>Refresh messages</button></div>
        </form>
      </div>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  </article>;
}
