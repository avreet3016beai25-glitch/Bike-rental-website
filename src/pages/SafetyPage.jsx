import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';

const CHECKLIST_ITEMS = [
  {
    title: 'Tire Pressure & Tread',
    desc: 'Ensure front 28-32 PSI and rear 32-36 PSI. Inspect tire groove depth for adequate wet grip.',
    icon: 'fa-circle-notch'
  },
  {
    title: 'Front & Rear Brakes',
    desc: 'Squeeze levers firmly. Check bite point and brake fluid reservoir window for transparent fluid level.',
    icon: 'fa-hand'
  },
  {
    title: 'Headlight & Tail Lamps',
    desc: 'Verify high beam, low beam, and rear brake activation light for mountain pass riding.',
    icon: 'fa-lightbulb'
  },
  {
    title: 'Drive Chain Tension',
    desc: 'Check 20-30mm slack and proper lubrication before high-mileage highway runs.',
    icon: 'fa-link'
  }
];

const HOTLINES = [
  { label: 'Rydo 24/7 Control Room', number: '1800-RYDO-BIKE', desc: 'Direct technical support & tow dispatch' },
  { label: 'National Highway Patrol', number: '1033', desc: 'Accident relief on all NH Expressways' },
  { label: 'Ambulance Emergency', number: '108 / 112', desc: 'All-India medical emergency support' },
  { label: 'Police Emergency', number: '100', desc: 'Immediate local police assistance' }
];

export default function SafetyPage() {
  const { showToast } = useRydo();
  const location = useLocation();
  const [sosActive, setSosActive] = useState(false);
  const [sosEta, setSosEta] = useState(18);
  const [sosStatus, setSosStatus] = useState('Dispatching');
  const [coords] = useState({ lat: 12.9784, lng: 77.6408, label: 'Indiranagar Hub, Bengaluru' });
  const [copiedDistress, setCopiedDistress] = useState(false);

  useEffect(() => {
    document.title = 'Rider Safety, Insurance & 24/7 Roadside SOS | Rydo';
    if (location.hash === '#sos') {
      const el = document.getElementById('sos');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [location.hash]);

  useEffect(() => {
    let timer;
    if (sosActive && sosEta > 2) {
      timer = setInterval(() => {
        setSosEta(prev => {
          if (prev <= 3) {
            setSosStatus('Arriving at your location');
            return 2;
          }
          return prev - 1;
        });
      }, 4000);
    }
    return () => clearInterval(timer);
  }, [sosActive, sosEta]);

  function triggerSos() {
    setSosActive(true);
    setSosEta(18);
    setSosStatus('Recovery Unit #14 Dispatched');
    showToast('EMERGENCY SOS BEACON ACTIVATED! Help is en route.', 'error');
  }

  function cancelSos() {
    setSosActive(false);
    showToast('SOS Beacon deactivated.');
  }

  function handleCopyDistress() {
    const text = `🚨 RYDO EMERGENCY DISTRESS ALERT: Rider requires roadside assistance at Coordinates [${coords.lat}, ${coords.lng}] near ${coords.label}. Rydo 24/7 Hotline: 1800-RYDO-BIKE.`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    }
    setCopiedDistress(true);
    showToast('Emergency distress SMS text copied to clipboard!');
    setTimeout(() => setCopiedDistress(false), 3000);
  }

  return (
    <main className="safety-page-container">
      <header className="page-heading centered">
        <div className="eyebrow">
          <i className="fa-solid fa-shield-halved" /> 100% PEACE OF MIND GUARANTEED
        </div>
        <h1>Rider Safety, Insurance &amp; 24/7 SOS Hub</h1>
        <p>
          Zero security deposit with full zero-dep insurance coverage. Equipped with nationwide roadside breakdown telemetry and emergency response dispatch.
        </p>
      </header>

      <div className="safety-pillars-grid">
        <div className="safety-pillar-card">
          <div className="pillar-icon">
            <i className="fa-solid fa-file-shield" />
          </div>
          <h3>Zero-Dep Comprehensive Insurance</h3>
          <p>
            Every rental includes comprehensive zero-dep insurance. Minor scratches and standard road wear are 100% waived off. Third-party liability cover up to ₹15 Lakhs.
          </p>
        </div>

        <div className="safety-pillar-card">
          <div className="pillar-icon">
            <i className="fa-solid fa-helmet-safety" />
          </div>
          <h3>ISI Certified Helmets &amp; Sanitization</h3>
          <p>
            Two ISI-marked DOT helmets are sanitized with hospital-grade antimicrobial spray before every handover. Disposable hygienic head liners included free.
          </p>
        </div>

        <div className="safety-pillar-card">
          <div className="pillar-icon">
            <i className="fa-solid fa-wrench" />
          </div>
          <h3>24/7 Pan-India Roadside Assist</h3>
          <p>
            Punctures, battery drainage, or mechanical stall on mountain highways? Over 350+ certified mechanic partner hubs across India deploy within 30 minutes.
          </p>
        </div>
      </div>

      <section className="sos-radar-section" id="sos">
        <div className={`sos-radar-console${sosActive ? ' is-active' : ''}`}>
          <div className="sos-console-header">
            <div>
              <span className="sos-alert-badge">
                {sosActive ? '🚨 SOS BEACON BROADCASTING LIVE' : '24/7 HIGHWAY SOS DISPATCH'}
              </span>
              <h2>{sosActive ? 'Emergency Recovery Unit En Route' : 'Roadside Breakdown or Emergency?'}</h2>
              <p>
                Activate immediate satellite telemetry to dispatch the nearest Rydo emergency tow vehicle or certified mechanic.
              </p>
            </div>
            <div className="sos-action-btns">
              {!sosActive ? (
                <button type="button" className="btn-trigger-sos" onClick={triggerSos}>
                  <i className="fa-solid fa-triangle-exclamation" /> Activate Emergency SOS
                </button>
              ) : (
                <button type="button" className="btn-cancel-sos" onClick={cancelSos}>
                  <i className="fa-solid fa-xmark" /> Cancel SOS
                </button>
              )}
            </div>
          </div>

          {sosActive ? (
            <div className="sos-active-panel">
              <div className="sos-radar-animation-box">
                <div className="radar-circle circle-1" />
                <div className="radar-circle circle-2" />
                <div className="radar-circle circle-3" />
                <div className="radar-center-bike">
                  <i className="fa-solid fa-motorcycle" />
                </div>
                <div className="radar-blip-tow">
                  <i className="fa-solid fa-truck-pickup" />
                </div>
              </div>

              <div className="sos-details-card">
                <div className="dispatch-status-pill">
                  <span className="beacon-dot" />
                  {sosStatus}
                </div>
                <h3>{`Estimated Arrival: ~${sosEta} Minutes`}</h3>
                <p>Mechanic: Suresh Kumar (Rydo Mobile Recovery Unit #14)</p>
                <div className="sos-coords-strip">
                  <span>
                    <i className="fa-solid fa-location-dot" />{' '}
                    {`GPS: ${coords.lat}° N, ${coords.lng}° E (${coords.label})`}
                  </span>
                </div>
                <div className="sos-panel-actions">
                  <a href="tel:1800-RYDO-BIKE" className="btn-primary">
                    <i className="fa-solid fa-phone" /> Call Recovery Unit
                  </a>
                  <button type="button" className="btn-secondary" onClick={handleCopyDistress}>
                    <i className={`fa-solid ${copiedDistress ? 'fa-check' : 'fa-copy'}`} />
                    {copiedDistress ? ' Text Copied!' : ' Copy Distress SMS'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="sos-idle-telemetry">
              <div className="idle-item">
                <i className="fa-solid fa-satellite" />
                <div>
                  <strong>Nearest Hub:</strong>
                  <p>{coords.label}</p>
                </div>
              </div>
              <div className="idle-item">
                <i className="fa-solid fa-clock" />
                <div>
                  <strong>Average Highway Response:</strong>
                  <p>22 Minutes nationwide</p>
                </div>
              </div>
              <div className="idle-item">
                <i className="fa-solid fa-phone-volume" />
                <div>
                  <strong>Toll-Free Control Room:</strong>
                  <p>1800-RYDO-BIKE (24x7)</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pre-ride-checklist-section">
        <div className="section-header">
          <div>
            <h3>
              <i className="fa-solid fa-list-check" /> 60-Second Pre-Ride Safety Checklist
            </h3>
            <p>Perform this quick safety check before riding out from any Rydo pickup station.</p>
          </div>
        </div>

        <div className="checklist-grid">
          {CHECKLIST_ITEMS.map((item, i) => (
            <div key={i} className="checklist-card">
              <div className="checklist-card-icon">
                <i className={`fa-solid ${item.icon}`} />
              </div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="emergency-hotlines-box">
        <h3>
          <i className="fa-solid fa-phone-flip" /> Pan-India Emergency Speed Dial Directory
        </h3>
        <div className="hotlines-grid">
          {HOTLINES.map((hLine, idx) => (
            <div key={idx} className="hotline-card">
              <span className="hotline-label">{hLine.label}</span>
              <a href={`tel:${hLine.number}`} className="hotline-number">
                {hLine.number}
              </a>
              <p>{hLine.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
