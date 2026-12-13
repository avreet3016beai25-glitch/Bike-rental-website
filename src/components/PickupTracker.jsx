import React, { useEffect, useState } from 'react';
import { PICKUP_STAGES } from '../services/realtimeSocket';
import { useRydo } from '../context/RydoContext';
import Button from './common/Button';

/**
 * Live WebSocket-backed Pickup Tracking widget for active reservations.
 */
export default function PickupTracker({ booking }) {
  const { advancePickupStage, showToast } = useRydo();
  const [etaMinutes, setEtaMinutes] = useState(12);
  const currentStage = Number.isInteger(booking.pickupStage) ? booking.pickupStage : 2;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEtaMinutes(prev => (prev > 2 ? prev - 1 : 2));
    }, 8000);
    return () => window.clearInterval(timer);
  }, []);

  function handleAdvanceStage() {
    const next = Math.min(PICKUP_STAGES.length - 1, currentStage + 1);
    advancePickupStage(booking.id, next);
    showToast(`Pickup status updated: ${PICKUP_STAGES[next].label}`);
  }

  return (
    <div className="pickup-tracker-card">
      <div className="pickup-tracker-head">
        <div>
          <span className="ws-live-pill">
            <span className="pulse-dot" /> LIVE WEBSOCKET PICKUP TRACKER
          </span>
          <h3>{booking.bikeName}</h3>
          <p>
            Ref <strong>{booking.id}</strong> · Hub: <strong>{booking.city.toUpperCase()}</strong> · Unlock PIN:{' '}
            <strong className="pickup-pin-code">{booking.pickupPin || '4829'}</strong>
          </p>
        </div>
        <div className="pickup-eta-box">
          <span>Hub Prep ETA</span>
          <strong>{currentStage >= 3 ? 'Ready Now' : `${etaMinutes} mins`}</strong>
        </div>
      </div>

      <div className="pickup-stages-grid">
        {PICKUP_STAGES.map(stage => {
          const isDone = stage.step < currentStage;
          const isActive = stage.step === currentStage;
          return (
            <div
              key={stage.step}
              className={`pickup-stage-step${isDone ? ' is-done' : ''}${isActive ? ' is-active' : ''}`}
            >
              <div className="pickup-step-dot">
                <i className={`fa-solid ${isDone ? 'fa-check' : isActive ? 'fa-location-crosshairs' : 'fa-circle'}`} />
              </div>
              <strong>{stage.label}</strong>
              <span>{stage.detail}</span>
            </div>
          );
        })}
      </div>

      {currentStage < PICKUP_STAGES.length - 1 && (
        <div className="pickup-tracker-actions">
          <Button variant="secondary" onClick={handleAdvanceStage}>
            <i className="fa-solid fa-bolt" /> Simulate Next Telemetry Stage
          </Button>
        </div>
      )}
    </div>
  );
}
