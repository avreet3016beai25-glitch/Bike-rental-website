import React, { useState, useEffect } from 'react';
import { TICKER_EVENTS } from '../../data/rydoData';

export default function LiveBookingTicker() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return undefined;
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIdx(i => (i + 1) % TICKER_EVENTS.length);
        setVisible(true);
      }, 350);
    }, 5000);
    return () => clearInterval(timer);
  }, [dismissed]);

  if (dismissed) return null;

  const evt = TICKER_EVENTS[currentIdx];

  return (
    <div
      className="live-booking-ticker"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.3s ease' }}
    >
      <div className="ticker-pulse-beacon" />
      <div className="ticker-body">
        <div className="ticker-title">
          <span className="ticker-highlight">{evt.rider}</span> just booked a{' '}
        </div>
        <div className="ticker-bike">
          <i
            className="fa-solid fa-motorcycle"
            style={{ marginRight: '5px', color: '#06b6d4' }}
          />
          {evt.bike}
        </div>
        <div className="ticker-meta">
          <span>
            <i className="fa-solid fa-location-dot" style={{ marginRight: '3px' }} />
            {evt.city}
          </span>
          <span>{evt.ago}</span>
        </div>
      </div>
      <button
        type="button"
        className="ticker-close-btn"
        onClick={() => setDismissed(true)}
        title="Dismiss"
      >
        <i className="fa-solid fa-xmark" />
      </button>
    </div>
  );
}
