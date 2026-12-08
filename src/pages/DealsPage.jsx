import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DEALS_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';

const FILTER_TABS = [
  { id: 'all', label: 'All Deals' },
  { id: 'discounts', label: 'Ride Discounts' },
  { id: 'ev', label: 'EV Offers' },
  { id: 'long-ride', label: 'Touring & Long Rides' }
];

export default function DealsPage() {
  const { showToast } = useRydo();
  const [filter, setFilter] = useState('all');
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    document.title = 'Deals & Offers | Rydo Bike Rentals';
  }, []);

  const filteredDeals = useMemo(() => {
    if (filter === 'all') return DEALS_DATA;
    return DEALS_DATA.filter(d => d.category === filter);
  }, [filter]);

  function copyPromo(code) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        setCopiedCode(code);
        showToast(`Coupon code ${code} copied to clipboard!`);
        setTimeout(() => setCopiedCode(''), 3000);
      });
    } else {
      setCopiedCode(code);
      showToast(`Coupon code: ${code}`);
    }
  }

  return (
    <main className="deals-container">
      <header className="page-heading">
        <div className="eyebrow">Ride more. Spend less.</div>
        <h1>Exclusive Deals for Your Next Journey</h1>
        <p>Save on weekend escapes and explore India with verified promotional discounts.</p>
      </header>

      <div className="category-pills" role="tablist">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`category-pill${filter === tab.id ? ' is-active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="deal-grid" aria-label="Available deals">
        {filteredDeals.map(deal => (
          <article key={deal.code} className="deal-card" style={{ background: deal.color }}>
            <div>
              <div className="deal-icon">
                <i className={`fa-solid ${deal.icon}`} />
              </div>
              <h2>{deal.title}</h2>
              <p>{deal.desc}</p>
            </div>

            <div className="deal-footer">
              <button
                type="button"
                className="coupon-copy-btn"
                onClick={() => copyPromo(deal.code)}
                title="Click to copy coupon code"
              >
                <i className={`fa-solid ${copiedCode === deal.code ? 'fa-check' : 'fa-copy'}`} />{' '}
                {deal.code}
                {copiedCode === deal.code ? ' (Copied!)' : ''}
              </button>
              <Link className="claim" to="/home#bikes">
                Book Now <i className="fa-solid fa-arrow-right" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
