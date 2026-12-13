import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEALS_DATA } from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';
import { calculateRentalDuration, getLocalDateString } from '../../utils/dateUtils';
import Button from '../common/Button';

/**
 * Interactive Rental Duration & Price Breakdown Calculator.
 */
export default function RentalCalculator() {
  const { bikes, kyc } = useRydo();
  const navigate = useNavigate();

  const [bikeId, setBikeId] = useState(() => bikes[0]?.id || '');
  const [pickupDate, setPickupDate] = useState(() => getLocalDateString(new Date()));
  const [pickupTime, setPickupTime] = useState('09:00');
  const [dropoffDate, setDropoffDate] = useState(() => getLocalDateString(new Date(Date.now() + 86400000 * 2)));
  const [dropoffTime, setDropoffTime] = useState('18:00');
  const [gear, setGear] = useState({ helmet: true, gloves: false, jacket: false, insurance: true });
  const [couponCode, setCouponCode] = useState('WEEKEND20');

  const today = getLocalDateString(new Date());
  const selectedBike = useMemo(() => bikes.find(b => b.id === bikeId) || bikes[0], [bikes, bikeId]);

  const duration = useMemo(
    () => calculateRentalDuration(pickupDate, pickupTime, dropoffDate, dropoffTime),
    [pickupDate, pickupTime, dropoffDate, dropoffTime]
  );

  const breakdown = useMemo(() => {
    if (!selectedBike) {
      return { rentalCharges: 0, addonsCost: 0, discount: 0, gst: 0, deposit: 0, total: 0 };
    }
    const days = duration.billableDays;
    const rentalCharges = selectedBike.price * days;
    const addonsCost =
      (gear.insurance ? 149 * days : 0) +
      (gear.jacket ? 99 * days : 0) +
      (gear.gloves ? 49 * days : 0);

    const deal = DEALS_DATA.find(d => d.code === couponCode.trim().toUpperCase());
    let discount = 0;
    if (deal && (!deal.minDays || days >= deal.minDays)) {
      discount = deal.discountPercent
        ? Math.round((rentalCharges * deal.discountPercent) / 100)
        : Math.min(deal.fixedDiscount || 0, rentalCharges);
    }

    const taxable = Math.max(0, rentalCharges + addonsCost - discount);
    const gst = Math.round(taxable * 0.18);
    const deposit = kyc.verified ? 0 : 1500;
    const total = taxable + gst;

    return { rentalCharges, addonsCost, discount, gst, deposit, total };
  }, [selectedBike, duration.billableDays, gear, couponCode, kyc.verified]);

  return (
    <section className="section" id="rental-calculator">
      <div className="section-header">
        <div>
          <div className="badge-pill">
            <i className="fa-solid fa-calculator" /> RENTAL DURATION CALCULATOR
          </div>
          <h2>Plan Your Rental Duration &amp; Exact Fare</h2>
          <p>Calculate hourly &amp; multi-day rental charges, optional safety gear, taxes, and promo savings.</p>
        </div>
      </div>

      <div className="rental-calc-grid">
        <div className="admin-form-section" style={{ margin: 0 }}>
          <div className="modal-form-grid">
            <label className="modal-field">
              Select Motorcycle
              <select value={bikeId} onChange={e => setBikeId(e.target.value)}>
                {bikes.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} (₹{b.price}/day)
                  </option>
                ))}
              </select>
            </label>
            <label className="modal-field">
              Promo Code
              <input
                type="text"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="WEEKEND20 / FIRSTRIDE"
              />
            </label>
            <label className="modal-field">
              Pickup Date
              <input type="date" min={today} value={pickupDate} onChange={e => setPickupDate(e.target.value)} />
            </label>
            <label className="modal-field">
              Pickup Time
              <input type="time" value={pickupTime} onChange={e => setPickupTime(e.target.value)} />
            </label>
            <label className="modal-field">
              Drop-off Date
              <input type="date" min={pickupDate || today} value={dropoffDate} onChange={e => setDropoffDate(e.target.value)} />
            </label>
            <label className="modal-field">
              Drop-off Time
              <input type="time" value={dropoffTime} onChange={e => setDropoffTime(e.target.value)} />
            </label>
          </div>

          <div className="addons-box" style={{ marginTop: '16px' }}>
            <h4>Optional Safety Gear &amp; Insurance</h4>
            <label className="addon-check-row">
              <input type="checkbox" checked={gear.helmet} onChange={e => setGear({ ...gear, helmet: e.target.checked })} />
              <span>2x ISI Certified Sanitized Helmets</span>
              <strong>FREE</strong>
            </label>
            <label className="addon-check-row">
              <input type="checkbox" checked={gear.insurance} onChange={e => setGear({ ...gear, insurance: e.target.checked })} />
              <span>Zero-Depreciation Insurance (₹149/day)</span>
              <strong>+₹{149 * duration.billableDays}</strong>
            </label>
            <label className="addon-check-row">
              <input type="checkbox" checked={gear.jacket} onChange={e => setGear({ ...gear, jacket: e.target.checked })} />
              <span>Touring Riding Jacket (₹99/day)</span>
              <strong>+₹{99 * duration.billableDays}</strong>
            </label>
            <label className="addon-check-row">
              <input type="checkbox" checked={gear.gloves} onChange={e => setGear({ ...gear, gloves: e.target.checked })} />
              <span>Armoured Riding Gloves (₹49/day)</span>
              <strong>+₹{49 * duration.billableDays}</strong>
            </label>
          </div>
        </div>

        <div className="cost-summary" style={{ margin: 0 }}>
          <h3>Duration &amp; Fare Breakdown</h3>
          {!duration.isValid ? (
            <p className="booking-conflict-note">Drop-off date &amp; time must be after pickup.</p>
          ) : (
            <>
              <div className="summary-line">
                <span>Calculated Duration</span>
                <strong>{duration.days}d {duration.extraHours}h ({duration.billableDays} billable day{duration.billableDays > 1 ? 's' : ''})</strong>
              </div>
              <div className="summary-line">
                <span>Rental Charges</span>
                <strong>₹{breakdown.rentalCharges.toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-line">
                <span>Safety Gear &amp; Insurance</span>
                <strong>+₹{breakdown.addonsCost.toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-line discount-line">
                <span>Promo Discount</span>
                <strong>-₹{breakdown.discount.toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-line">
                <span>GST (18%)</span>
                <strong>+₹{breakdown.gst.toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-line">
                <span>Refundable Security Deposit</span>
                <strong>{breakdown.deposit === 0 ? '₹0 (KYC Verified)' : `₹${breakdown.deposit}`}</strong>
              </div>
              <div className="summary-line grand-total">
                <span>Estimated Total (incl. GST)</span>
                <strong>₹{breakdown.total.toLocaleString('en-IN')}</strong>
              </div>
            </>
          )}

          {selectedBike && (
            <Button
              variant="primary"
              style={{ width: '100%', marginTop: '14px' }}
              disabled={!duration.isValid}
              onClick={() => navigate(`/booking?bikeId=${encodeURIComponent(selectedBike.id)}`)}
            >
              Reserve {selectedBike.name} <i className="fa-solid fa-arrow-right" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
