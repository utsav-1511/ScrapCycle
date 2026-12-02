import React, { useState } from 'react';
import { api } from '../utils/api.js';
import { categories } from '../utils/listingCategories.js';

export default function ListingForm({ onCreate }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (fields.photo.size) {
      const image = fields.photo;
      if (image.size > 1_000_000) throw new Error('Choose a photo under 1 MB.');
      fields.photo = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('The photo could not be read.'));
        reader.readAsDataURL(image);
      });
    } else {
      delete fields.photo;
    }
    await api('/listings', 'POST', fields);
    await onCreate();
  }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <form className="panel listing-form" onSubmit={async event => {
    setBusy(true);
    setError('');
    try { await submit(event); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }}>
    <h2>List an item</h2>
    <label>Item name<input name="title" required maxLength={100} /></label>
    <div className="form-row">
      <label>Category<select name="category">{categories.map(category => <option key={category}>{category}</option>)}</select></label>
      <label>Price (₹)<input name="price" type="number" min="0" max="1000000" step="1" required /></label>
    </div>
    <label>Condition<select name="condition"><option>Like new</option><option>Good</option><option>Used</option></select></label>
    <label>Description<textarea name="description" required maxLength={1000} rows={4} /></label>
    <label>Photo (optional, up to 1 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="primary" disabled={busy}>{busy ? 'Posting…' : 'Post listing'}</button>
  </form>;
}
