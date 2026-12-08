import React, { useState, useMemo } from 'react';
import { CITIES_DATA, DEALS_DATA } from '../data/rydoData';
import { getLocalDateString, calculateDaysDifference } from '../utils/dateUtils';
import { useRydo } from '../context/RydoContext';
import InvoiceModal from './InvoiceModal';

export default function BookingModal({ bike, initialCity, initialDates, onClose }) {
  const { user, addBooking, showToast } = useRydo();
  const today = getLocalDateString(new Date());
  const tomorrow = getLocalDateString(new Date(Date.now() + 86400000));

  const [city, setCity] = useState(initialCity || 'bengaluru');
  const [pickup, setPickup] = useState(initialDates ? initialDates.pickup : today);
  const [dropoff, setDropoff] = useState(initialDates ? initialDates.dropoff : tomorrow);
  const [addons, setAddons] = useState({ helmet: true, insurance: true, jacket: false });
  const [coupon, setCoupon] = useState('');
  const [appliedDeal, setAppliedDeal] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const days = useMemo(() => calculateDaysDifference(pickup, dropoff), [pickup, dropoff]);

  const baseCost = bike.price * days;
  const addonInsuranceCost = addons.insurance ? 149 * days : 0;
  const addonJacketCost = addons.jacket ? 99 * days : 0;
  const addonsTotal = addonInsuranceCost + addonJacketCost;

  const discountAmount = useMemo(() => {
    if (!appliedDeal) return 0;
    if (appliedDeal.discountPercent) {
      return Math.round((baseCost * appliedDeal.discountPercent) / 100);
    }
    if (appliedDeal.fixedDiscount) {
      return Math.min(appliedDeal.fixedDiscount, baseCost);
    }
    return 0;
  }, [appliedDeal, baseCost]);

  const grandTotal = Math.max(0, baseCost + addonsTotal - discountAmount);

  function handleApplyCoupon(e) {
    if (e) e.preventDefault();
    setCouponError('');
    const clean = coupon.trim().toUpperCase();
    if (!clean) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    const found = DEALS_DATA.find(d => d.code === clean);
    if (!found) {
      setCouponError('Invalid coupon code. Try WEEKEND20, ZERODEP, or FIRSTRIDE.');
      return;
    }

    if (found.minDays && days < found.minDays) {
      setCouponError(`This coupon requires a minimum rental of ${found.minDays} days.`);
      return;
    }

    setAppliedDeal(found);
    showToast(`Coupon ${clean} applied successfully!`);
  }

  function handleConfirmBooking(e) {
    e.preventDefault();

    const bookingRecord = {
      id: `RYDO-${Math.floor(100000 + Math.random() * 900000)}`,
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      city,
      pickup,
      dropoff,
      days,
      addons,
      discount: discountAmount,
      coupon: appliedDeal ? appliedDeal.code : null,
      total: grandTotal,
      bookedAt: new Date().toISOString(),
      userName: user ? user.name : 'Rydo Explorer',
      userEmail: user ? user.email : 'guest@rydo.in'
    };

    addBooking(bookingRecord);
    setConfirmedBooking(bookingRecord);
    setIsSuccess(true);
    showToast(`Reservation confirmed for ${bike.name}!`);
  }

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
                    {CITIES_DATA.map(c => (
                      <option key={c.id} value={c.id}>
                        {`${c.name} · ${c.hub.split(',')[0]}`}
                      </option>
                    ))}
                  </select>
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

              <button type="submit" className="btn-primary modal-confirm-btn">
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
