import React, { useState } from 'react';
import { getLocalDateString } from '../utils/dateUtils';
import useBikeBooking from '../hooks/useBikeBooking';
import InvoiceModal from './InvoiceModal';

export default function BookingModal({ bike, initialCity, initialDates, onClose }) {
  const today = getLocalDateString(new Date());
  const {
    availableCities,
    city,
    setCity,
    pickup,
    setPickup,
    dropoff,
    setDropoff,
    addons,
    setAddons,
    coupon,
    setCoupon,
    appliedDeal,
    couponError,
    isSuccess,
    confirmedBooking,
    bookingConflict,
    days,
    baseCost,
    addonsTotal,
    discountAmount,
    grandTotal,
    handleApplyCoupon,
    handleConfirmBooking
  } = useBikeBooking({ bike, initialCity, initialDates });
  const [showInvoice, setShowInvoice] = useState(false);

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-dialog booking-modal-dialog" onClick={e => e.stopPropagation()}>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>

          {!isSuccess ? (
            <form onSubmit={handleConfirmBooking}>
              <div className="modal-header">
                <div className="modal-badge">CONFIRM RESERVATION</div>
                <h2>{bike.name}</h2>
                <p>{`Rate: ₹${bike.price}/day · Zero Security Deposit`}</p>
              </div>

              <div className="modal-bike-preview">
                <img src={bike.image} alt={bike.name} className="preview-thumb" />
                <div className="preview-meta">
                  <span>
                    <i className="fa-solid fa-gauge-high" /> {bike.cc}
                  </span>
                  <span>
                    <i className="fa-solid fa-gas-pump" /> {bike.mileage}
                  </span>
                  <span>
                    <i className="fa-solid fa-gears" /> {bike.transmission}
                  </span>
                </div>
              </div>

              <div className="modal-form-grid">
                <div className="modal-field">
                  <label>
                    <i className="fa-solid fa-location-dot" /> Pickup City Hub
                  </label>
                  <select value={city} onChange={e => setCity(e.target.value)} required>
                    {availableCities.map(c => (
                      <option key={c.id} value={c.id}>
                        {`${c.name} · ${c.hub.split(',')[0]}`}
                      </option>
                    ))}
                  </select>
                  <small className="booking-availability-note">
                    Available in {availableCities.length} pickup {availableCities.length === 1 ? 'city' : 'cities'}.
                  </small>
                </div>

                <div className="modal-field">
                  <label>
                    <i className="fa-regular fa-calendar-check" /> Pickup Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={pickup}
                    onChange={e => setPickup(e.target.value)}
                    required
                  />
                </div>

                <div className="modal-field">
                  <label>
                    <i className="fa-regular fa-calendar-xmark" /> Drop-off Date
                  </label>
                  <input
                    type="date"
                    min={pickup || today}
                    value={dropoff}
                    onChange={e => setDropoff(e.target.value)}
                    required
                  />
                </div>
              </div>

              {bookingConflict && (
                <p className="booking-conflict-note" role="alert">
                  This bike is already reserved in this city from {bookingConflict.pickup} to {bookingConflict.dropoff}. Choose different dates.
                </p>
              )}

              <div className="addons-box">
                <h4>Recommended Trip Add-ons</h4>
                <label className="addon-check-row">
                  <input
                    type="checkbox"
                    checked={addons.helmet}
                    onChange={e => setAddons({ ...addons, helmet: e.target.checked })}
                  />
                  <span>2x ISI Certified Sanitized Helmets</span>
                  <strong>FREE</strong>
                </label>
                <label className="addon-check-row">
                  <input
                    type="checkbox"
                    checked={addons.insurance}
                    onChange={e => setAddons({ ...addons, insurance: e.target.checked })}
                  />
                  <span>Comprehensive Zero-Depreciation Insurance</span>
                  <strong>{`+₹${149 * days} (₹149/day)`}</strong>
                </label>
                <label className="addon-check-row">
                  <input
                    type="checkbox"
                    checked={addons.jacket}
                    onChange={e => setAddons({ ...addons, jacket: e.target.checked })}
                  />
                  <span>All-Weather Touring Riding Jacket</span>
                  <strong>{`+₹${99 * days} (₹99/day)`}</strong>
                </label>
              </div>

              <div className="coupon-input-wrapper">
                <input
                  type="text"
                  placeholder="Enter promo coupon (e.g. WEEKEND20)"
                  value={coupon}
                  onChange={e => setCoupon(e.target.value.toUpperCase())}
                  className="coupon-input"
                />
                <button
                  type="button"
                  className="btn-secondary apply-coupon-btn"
                  onClick={handleApplyCoupon}
                >
                  {appliedDeal ? 'Applied ✓' : 'Apply'}
                </button>
              </div>

              {couponError && <p className="coupon-error">{couponError}</p>}
              {appliedDeal && (
                <p className="coupon-success">
                  <i className="fa-solid fa-circle-check" />{' '}
                  {`${appliedDeal.title} applied (-₹${discountAmount})`}
                </p>
              )}

              <div className="cost-summary">
                <div className="summary-line">
                  <span>{`Base Rental (${days} day${days > 1 ? 's' : ''} × ₹${bike.price})`}</span>
                  <strong>{`₹${baseCost}`}</strong>
                </div>
                {addonsTotal > 0 && (
                  <div className="summary-line">
                    <span>Trip Add-ons</span>
                    <strong>{`+₹${addonsTotal}`}</strong>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="summary-line discount-line">
                    <span>{`Promo Discount (${appliedDeal ? appliedDeal.code : ''})`}</span>
                    <strong>{`-₹${discountAmount}`}</strong>
                  </div>
                )}
                <div className="summary-line grand-total">
                  <span>Total Estimated Amount</span>
                  <strong>{`₹${grandTotal}`}</strong>
                </div>
              </div>

              <button type="submit" className="btn-primary modal-confirm-btn" disabled={Boolean(bookingConflict)}>
                <i className="fa-solid fa-lock" /> Confirm Reservation
              </button>
            </form>
          ) : (
            <div className="booking-success-view">
              <div className="success-icon-circle">
                <i className="fa-solid fa-check" />
              </div>
              <h2>Ride Booked Successfully!</h2>
              <p>
                {`Your ${confirmedBooking.bikeName} is reserved for pickup in ${confirmedBooking.city.toUpperCase()}.`}
              </p>
              <div className="ticket-card">
                <div className="ticket-row">
                  <span>Booking Reference:</span>
                  <strong>{confirmedBooking.id}</strong>
                </div>
                <div className="ticket-row">
                  <span>Dates:</span>
                  <strong>
                    {`${confirmedBooking.pickup} to ${confirmedBooking.dropoff} (${confirmedBooking.days} days)`}
                  </strong>
                </div>
                <div className="ticket-row">
                  <span>Total Amount:</span>
                  <strong>{`₹${confirmedBooking.total}`}</strong>
                </div>
                <div className="ticket-row">
                  <span>Security Deposit:</span>
                  <strong style={{ color: '#22c55e' }}>₹0 (Zero Deposit)</strong>
                </div>
              </div>
              <div className="success-actions-row">
                <button
                  type="button"
                  className="btn-secondary print-invoice-btn"
                  onClick={() => setShowInvoice(true)}
                >
                  <i className="fa-solid fa-print" /> Print Tax Invoice
                </button>
                <button type="button" className="btn-primary" onClick={onClose}>
                  Done &amp; Return
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showInvoice && confirmedBooking && (
        <InvoiceModal booking={confirmedBooking} onClose={() => setShowInvoice(false)} />
      )}
    </>
  );
}
