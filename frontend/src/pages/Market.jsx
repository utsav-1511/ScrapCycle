import React, { useEffect, useState } from 'react';
import { api } from '../utils/api.js';
import { categories } from '../utils/listingCategories.js';
import Listing from '../components/Listing.jsx';
import ListingForm from '../components/ListingForm.jsx';

export default function Market({ user }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [mine, setMine] = useState(false);
  const [nextPage, setNextPage] = useState(null);
  const [paging, setPaging] = useState(false);

  async function refresh(cursor) {
    const { listings, next } = await api('/listings' + (cursor ? '?before=' + cursor : ''));
    setItems(previous => cursor ? [...previous, ...listings] : listings);
    setNextPage(next);
    setError('');
  }

  useEffect(() => {
    refresh().catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const visible = items.filter(item => (!mine || item.mine || item.reservedByMe) &&
    (!category || category === item.category) &&
    (item.title + ' ' + item.description).toLowerCase().includes(query.trim().toLowerCase()));

  return <main className="market">
    <section className="market-hero">
      <div><span className="eyebrow">{user.campus}</span><h1>Find your next campus essential.</h1></div>
      <button className="primary" onClick={() => setPosting(!posting)}>{posting ? 'Close form' : 'List an item'}</button>
    </section>
    {posting && <ListingForm onCreate={async () => {
      setPosting(false); setCategory(''); setQuery(''); setMine(false);
      try { await refresh(); } catch (err) { setError(err.message); }
    }} />}
    <section aria-label="Listings">
      <div className="filters">
        <label>Search<input type="search" placeholder="Try calculus textbook" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={mine} onChange={e => setMine(e.target.checked)} /> My activity</label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p role="status">Loading listings…</p> : visible.length ? <div className="grid">{visible.map(item => <Listing key={item.id + ':' + (item.reservationId || '')} item={item} refresh={refresh} />)}</div> :
        !error && <div className="panel empty"><h2>{items.length ? 'No matches in loaded listings' : 'The market is quiet.'}</h2><p>{items.length ? 'Try another search or category.' : 'Have something to pass on? Post the first listing.'}</p></div>}
      <div className="market-controls actions">
        <button disabled={loading || paging} onClick={async () => {
          setPaging(true);
          try { await refresh(); } catch (err) { setError(err.message); } finally { setPaging(false); }
        }}>Refresh listings</button>
        {nextPage && <button disabled={paging} onClick={async () => {
          setPaging(true);
          try { await refresh(nextPage); } catch (err) { setError(err.message); } finally { setPaging(false); }
        }}>Load more listings</button>}
      </div>
    </section>
  </main>;
}
