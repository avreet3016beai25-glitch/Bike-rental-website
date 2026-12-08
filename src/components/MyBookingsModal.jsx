import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';
import InvoiceModal from './InvoiceModal';
import { getLocalDateString } from '../utils/dateUtils';

export default function MyBookingsModal({ onClose }) {
  const { bookings, cancelBooking } = useRydo();
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState(null);
  const today = getLocalDateString(new Date());

  function handleCancel(id) {
    if (window.confirm('Are you sure you want to cancel this reservation? Full refund applies.')) {
      cancelBooking(id);
    }
  }

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-dialog my-bookings-dialog" onClick={e => e.stopPropagation()}>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>

          <div className="modal-header">
            <div className="modal-badge">RESERVATIONS</div>
            <h2>My Rydo Rides</h2>
            <p>Manage active bike rentals and access digital invoices.</p>
            <Link to="/dashboard" className="btn-secondary dashboard-from-rides" onClick={onClose}>
              Open full dashboard
            </Link>
          </div>

          {bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(b => (
                <div key={b.id} className="booking-item-card">
                  <img src={b.bikeImage} alt={b.bikeName} className="booking-item-thumb" />
                  <div className="booking-item-info">
                    <div className="booking-id-tag">
                      <span>{b.id}</span>
                      <span className="city-tag">{b.city.toUpperCase()}</span>
                      <span className={`booking-status-chip ${(b.dropoff < today ? 'completed' : 'confirmed')}`}>
                        {b.dropoff < today ? 'Completed' : b.status || 'Confirmed'}
                      </span>
                    </div>
                    <h3>{b.bikeName}</h3>
                    <p>
                      <i className="fa-regular fa-calendar" />{' '}
                      {`${b.pickup} → ${b.dropoff} (${b.days} day${b.days > 1 ? 's' : ''})`}
                    </p>
                    <div className="booking-total-row">
                      <span>Total Paid: </span>
                      <strong>{`₹${b.total}`}</strong>
                    </div>
                  </div>
                  <div className="booking-item-actions">
                    <button
                      type="button"
                      className="btn-item-invoice"
                      onClick={() => setSelectedInvoiceBooking(b)}
                      title="View / Print Tax Invoice"
                    >
                      <i className="fa-solid fa-receipt" />
                    </button>
                    <button
                      type="button"
                      className="cancel-booking-btn"
                      onClick={() => handleCancel(b.id)}
                      title="Cancel Reservation"
                    >
                      <i className="fa-solid fa-trash-can" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bookings-empty-state">
              <i className="fa-solid fa-calendar-xmark" />
              <h3>No Rides Booked Yet</h3>
              <p>Choose any bike from our fleet and reserve your ride with zero security deposit.</p>
              <Link
                to="/home#bikes"
                className="btn-primary"
                onClick={onClose}
                style={{ display: 'inline-flex', marginTop: '14px' }}
              >
                Browse Fleet
              </Link>
            </div>
          )}
        </div>
      </div>

      {selectedInvoiceBooking && (
        <InvoiceModal
          booking={selectedInvoiceBooking}
          onClose={() => setSelectedInvoiceBooking(null)}
        />
      )}
    </>
  );
}
