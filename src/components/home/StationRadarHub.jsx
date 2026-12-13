import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { STATIONS_DATA } from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';
import PickupMapHub from '../PickupMapHub';

export default function StationRadarHub() {
  const { setFleetFilter, showToast } = useRydo();
  const [activeId, setActiveId] = useState('bengaluru');
  const station = STATIONS_DATA.find(s => s.id === activeId) || STATIONS_DATA[0];
  const availPct = Math.round((station.available / station.bikes) * 100);

  function handleFilterFleet() {
    setFleetFilter(prev => ({ ...prev, city: activeId }));
    const fleetEl = document.getElementById('bikes');
    if (fleetEl) fleetEl.scrollIntoView({ behavior: 'smooth' });
    showToast(`Showing bikes available in ${station.name}`);
  }

  return (
    <section className="station-radar-section section" id="station-radar">
      <div className="station-radar-wrap">
        <div className="section-header" style={{ marginBottom: '28px' }}>
          <div>
            <div className="radar-kicker">
              <i className="fa-solid fa-tower-broadcast" /> Live Hub Telemetry
            </div>
            <h2>Pan-India Station Radar</h2>
            <p>Real-time hub availability, fleet status &amp; weather across all Rydo cities.</p>
          </div>
        </div>

        <div className="radar-city-tabs">
          {STATIONS_DATA.map(s => (
            <button
              key={s.id}
              type="button"
              className={`radar-city-tab${activeId === s.id ? ' is-active' : ''}`}
              onClick={() => setActiveId(s.id)}
            >
              <span className="tab-pulse-dot" />
              <i className={`fa-solid ${s.icon}`} />
              {s.name}
              <span className="tab-bikes-badge">{s.bikes}</span>
            </button>
          ))}
        </div>

        <div className="radar-station-card">
          <div className="station-card-header">
            <div>
              <div className="station-status-pill">
                <i className="fa-solid fa-circle" />
                {station.status}
              </div>
              <div className="station-hub-name">
                <i
                  className={`fa-solid ${station.icon}`}
                  style={{ marginRight: '10px', color: 'var(--primary)' }}
                />
                {station.hubName}
              </div>
              <div className="station-address">
                <i className="fa-solid fa-map-pin" style={{ marginRight: '6px', opacity: 0.6 }} />
                {station.address}
              </div>
            </div>

            <div className="station-contact-box">
              <div className="coord-tag">
                <i className="fa-solid fa-crosshairs" style={{ marginRight: '4px' }} />
                {station.coords}
              </div>
              <a href={`tel:${station.phone}`} className="station-phone-link">
                <i className="fa-solid fa-phone" />
                {station.phone}
              </a>
            </div>
          </div>

          <div className="station-metrics-grid">
            <div className="radar-metric-box">
              <span className="metric-label">Fleet Available</span>
              <span className="metric-value">{`${station.available} / ${station.bikes}`}</span>
              <div
                style={{
                  height: '6px',
                  background: 'rgba(148,163,184,0.15)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  marginTop: '6px'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${availPct}%`,
                    background:
                      availPct > 60 ? '#10b981' : availPct > 30 ? '#f59e0b' : '#ef4444',
                    borderRadius: '999px',
                    transition: 'width 0.4s'
                  }}
                />
              </div>
              <span className="metric-sub">{`${availPct}% availability`}</span>
            </div>

            <div className="radar-metric-box">
              <span className="metric-label">Weather Now</span>
              <span className="metric-value weather-val">
                <i className={`fa-solid ${station.weatherIcon}`} style={{ marginRight: '8px' }} />
                {station.weatherLabel.split(' ')[0]}
              </span>
              <span className="metric-sub">
                {station.weatherLabel.split(' ').slice(1).join(' ')}
              </span>
            </div>

            <div className="radar-metric-box">
              <span className="metric-label">Hub Hours</span>
              <span className="metric-value" style={{ fontSize: '16px' }}>
                {station.openHours}
              </span>
              <span className="metric-sub">Local IST • All days</span>
            </div>

            <div className="radar-metric-box">
              <span className="metric-label">Hub Rating</span>
              <span className="metric-value">
                <i
                  className="fa-solid fa-star"
                  style={{ color: '#f59e0b', marginRight: '6px', fontSize: '18px' }}
                />
                {station.avgRating}
              </span>
              <span className="metric-sub">Verified rider reviews</span>
            </div>

            <div className="radar-metric-box">
              <span className="metric-label">Scenic Route</span>
              <span className="metric-value" style={{ fontSize: '13px', lineHeight: 1.4 }}>
                {station.scenic}
              </span>
            </div>

            <div className="radar-metric-box">
              <span className="metric-label">Fleet Breakdown</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '6px' }}>
                {Object.entries(station.categories).map(([cat, cnt]) =>
                  cnt > 0 ? (
                    <div
                      key={cat}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        fontWeight: 700
                      }}
                    >
                      <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                      <span style={{ color: 'var(--text-main)' }}>{cnt}</span>
                    </div>
                  ) : null
                )}
              </div>
            </div>
          </div>

          <div className="station-card-actions">
            <button
              type="button"
              className="btn-primary radar-filter-btn"
              onClick={handleFilterFleet}
            >
              <i className="fa-solid fa-motorcycle" />
              {`Show Bikes in ${station.name}`}
            </button>
            <Link to={`/cities?city=${activeId}`} className="radar-guide-btn">
              <i className="fa-solid fa-map" />
              City Ride Guide
            </Link>
          </div>
        </div>

        <div style={{ marginTop: '28px' }}>
          <PickupMapHub compact />
        </div>
      </div>
    </section>
  );
}
