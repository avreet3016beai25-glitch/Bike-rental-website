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
    pickupTime,
    setPickupTime,
    dropoff,
    setDropoff,
    dropoffTime,
    setDropoffTime,
    duration,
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
    gstAmount,
    securityDeposit,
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
                <p>{`Rate: ₹${bike.price}/day · ${securityDeposit === 0 ? 'Zero Security Deposit' : `₹${securityDeposit} Refundable Deposit`}`}</p>
              </div>

              <div className="modal-bike-preview">
                <img src={bike.image} alt={bike.name} className="preview-thumb" />
                <div className="preview-meta">
                  <span><i className="fa-solid fa-gauge-high" /> {bike.cc}</span>
                  <span><i className="fa-solid fa-gas-pump" /> {bike.mileage}</span>
                  <span><i className="fa-solid fa-gears" /> {bike.transmission}</span>
                </div>
              </div>

              <div className="modal-form-grid">
                <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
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
                </div>

                <div className="modal-field">
                  <label><i className="fa-regular fa-calendar-check" /> Pickup Date</label>
                  <input type="date" min={today} value={pickup} onChange={e => setPickup(e.target.value)} required />
                </div>

                <div className="modal-field">
                  <label><i className="fa-regular fa-clock" /> Pickup Time</label>
                  <input type="time" value={pickupTime} onChange={e => setPickupTime(e.target.value)} required />
                </div>

                <div className="modal-field">
                  <label><i className="fa-regular fa-calendar-xmark" /> Drop-off Date</label>
                  <input type="date" min={pickup || today} value={dropoff} onChange={e => setDropoff(e.target.value)} required />
                </div>

                <div className="modal-field">
                  <label><i className="fa-regular fa-clock" /> Drop-off Time</label>
                  <input type="time" value={dropoffTime} onChange={e => setDropoffTime(e.target.value)} required />
                </div>
              </div>

              {!duration.isValid && (
                <p className="booking-conflict-note" role="alert">
                  Drop-off date and time must be after pickup.
                </p>
              )}

              {bookingConflict && (
                <p className="booking-conflict-note" role="alert">
                  This bike is already reserved in this city from {bookingConflict.pickup} to {bookingConflict.dropoff}. Choose different dates.
                </p>
              )}

              <div className="addons-box">
                <h4>Optional Safety Gear &amp; Insurance</h4>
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
                <label className="addon-check-row">
                  <input
                    type="checkbox"
                    checked={Boolean(addons.gloves)}
                    onChange={e => setAddons({ ...addons, gloves: e.target.checked })}
                  />
                  <span>Armoured Riding Gloves</span>
                  <strong>{`+₹${49 * days} (₹49/day)`}</strong>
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
                  <span>{`Rental Charges (${days} day${days > 1 ? 's' : ''} × ₹${bike.price})`}</span>
                  <strong>{`₹${baseCost}`}</strong>
                </div>
                {addonsTotal > 0 && (
                  <div className="summary-line">
                    <span>Add-ons &amp; Insurance</span>
                    <strong>{`+₹${addonsTotal}`}</strong>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="summary-line discount-line">
                    <span>{`Promo Discount (${appliedDeal ? appliedDeal.code : ''})`}</span>
                    <strong>{`-₹${discountAmount}`}</strong>
                  </div>
                )}
                <div className="summary-line">
                  <span>Taxes (18% GST)</span>
                  <strong>{`+₹${gstAmount}`}</strong>
                </div>
                <div className="summary-line">
                  <span>Security Deposit (Refundable)</span>
                  <strong>{securityDeposit === 0 ? '₹0 (KYC Verified)' : `₹${securityDeposit}`}</strong>
                </div>
                <div className="summary-line grand-total">
                  <span>Total Payable (incl. GST)</span>
                  <strong>{`₹${grandTotal}`}</strong>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary modal-confirm-btn"
                disabled={Boolean(bookingConflict) || !duration.isValid}
              >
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
                  <span>Pickup / Drop-off:</span>
                  <strong>
                    {`${confirmedBooking.pickup} (${confirmedBooking.pickupTime || '09:00'}) → ${confirmedBooking.dropoff} (${confirmedBooking.dropoffTime || '18:00'})`}
                  </strong>
                </div>
                <div className="ticket-row">
                  <span>Total Amount (incl. GST):</span>
                  <strong>{`₹${confirmedBooking.total}`}</strong>
                </div>
                <div className="ticket-row">
                  <span>Security Deposit:</span>
                  <strong style={{ color: '#22c55e' }}>
                    {confirmedBooking.securityDeposit ? `₹${confirmedBooking.securityDeposit} at hub` : '₹0 (Zero Deposit)'}
                  </strong>
                </div>
              </div>
              <div className="success-actions-row">
                <button
                  type="button"
                  className="btn-secondary print-invoice-btn"
                  onClick={() => setShowInvoice(true)}
                >
                  <i className="fa-solid fa-print" /> View / Download Invoice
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
