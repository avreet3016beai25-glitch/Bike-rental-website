import React from 'react';

const JOURNEY_STEPS = [
  { key: 'selected', label: 'Bike & Hub', icon: 'fa-motorcycle' },
  { key: 'schedule', label: 'Schedule & Gear', icon: 'fa-calendar-check' },
  { key: 'payment', label: 'Payment & GST', icon: 'fa-lock' },
  { key: 'ready', label: 'Ready at Hub', icon: 'fa-key' },
  { key: 'ride', label: 'Active Ride', icon: 'fa-route' },
  { key: 'completed', label: 'Completed', icon: 'fa-flag-checkered' }
];

function resolveActiveIndex(status, flowStep) {
  if (status === 'Cancelled') return -1;
  if (status === 'Completed') return 5;
  if (status === 'Confirmed') return 3;
  if (flowStep === 1) return 0;
  if (flowStep === 2) return 1;
  if (flowStep === 3) return 2;
  if (flowStep === 4) return 3;
  return 0;
}

/**
 * Visual Booking Timeline showing end-to-end reservation progress and status tracking.
 */
export default function BookingTimeline({
  status = null,
  flowStep = 1,
  bookingId = null,
  station = null,
  bookedAt = null
}) {
  const isCancelled = status === 'Cancelled';
  const activeIdx = resolveActiveIndex(status, flowStep);

  return (
    <div className="booking-timeline-card" aria-label="Booking journey timeline">
      <div className="timeline-header-row">
        <div>
          <span className="timeline-kicker">BOOKING STATUS TIMELINE</span>
          {bookingId && <strong className="timeline-ref">Ref: {bookingId}</strong>}
        </div>
        <span className={`booking-status-chip ${isCancelled ? 'cancelled' : status === 'Completed' ? 'completed' : 'confirmed'}`}>
          {status || `Step ${flowStep} of 4`}
        </span>
      </div>

      {isCancelled ? (
        <div className="timeline-cancelled-banner">
          <i className="fa-solid fa-ban" />
          <div>
            <strong>Reservation Cancelled</strong>
            <span>Full refund processed to original payment method (demo).</span>
          </div>
        </div>
      ) : (
        <div className="timeline-track-grid">
          {JOURNEY_STEPS.map((step, index) => {
            const isDone = index < activeIdx;
            const isCurrent = index === activeIdx;
            return (
              <div
                key={step.key}
                className={`timeline-node${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
              >
                <div className="timeline-node-dot">
                  <i className={`fa-solid ${isDone ? 'fa-check' : step.icon}`} />
                </div>
                <span className="timeline-node-label">{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {(station || bookedAt) && (
        <div className="timeline-meta-footer">
          {station && <span><i className="fa-solid fa-map-pin" /> Station: {station}</span>}
          {bookedAt && <span><i className="fa-regular fa-clock" /> Booked: {new Date(bookedAt).toLocaleString()}</span>}
        </div>
      )}
    </div>
  );
}
