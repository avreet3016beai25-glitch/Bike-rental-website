import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CITIES_DATA, DEALS_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import {
  addToCart,
  removeFromCart,
  setCartCoupon,
  clearCart
} from '../store/cartSlice';
import {
  setBookingStep,
  updateBookingDetails,
  completeCheckoutFlow,
  resetBookingFlow
} from '../store/bookingFlowSlice';
import { calculateDaysDifference, getLocalDateString } from '../utils/dateUtils';
import { findBookingConflict } from '../utils/bookingUtils';
import Button from '../components/common/Button';
import PaymentCheckout from '../components/PaymentCheckout';
import PickupTracker from '../components/PickupTracker';
import InvoiceModal from '../components/InvoiceModal';

const STEPS = [
  { num: 1, title: 'Ride & Dates' },
  { num: 2, title: 'Add-ons & Promo' },
  { num: 3, title: 'Stripe Payment' },
  { num: 4, title: 'Tracker & Invoice' }
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { bikes, bookings, addBooking, user, kyc, showToast } = useRydo();
  const cartItems = useSelector(state => state.cart.items);
  const appliedCoupon = useSelector(state => state.cart.appliedCoupon);
  const flow = useSelector(state => state.bookingFlow);

  const [couponInput, setCouponInput] = useState(flow.couponCode || '');
  const [couponError, setCouponError] = useState('');
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  const today = getLocalDateString(new Date());
  const queryBikeId = searchParams.get('bikeId');

  // If navigated directly with ?bikeId=..., pre-select that bike in Redux flow
  useEffect(() => {
    document.title = 'Booking & Checkout | Rydo';
    if (queryBikeId) {
      const targetBike = bikes.find(b => b.id === queryBikeId);
      if (targetBike) {
        dispatch(updateBookingDetails({
          selectedBikeId: targetBike.id,
          city: targetBike.cities.includes(flow.city) ? flow.city : (targetBike.cities[0] || 'bengaluru')
        }));
      }
    }
  }, [queryBikeId, bikes, dispatch, flow.city]);

  const activeBike = useMemo(() => {
    const id = queryBikeId || flow.selectedBikeId || bikes[0]?.id;
    return bikes.find(b => b.id === id) || bikes[0];
  }, [bikes, queryBikeId, flow.selectedBikeId]);

  const availableCities = useMemo(
    () => (activeBike ? CITIES_DATA.filter(c => activeBike.cities.includes(c.id)) : CITIES_DATA),
    [activeBike]
  );

  // Use Redux cart items if present, otherwise build a single active checkout item from flow state
  const checkoutItems = useMemo(() => {
    if (cartItems.length > 0) {
      return cartItems.map(item => {
        const days = calculateDaysDifference(item.pickup, item.dropoff);
        const base = item.price * days;
        const addons = (flow.addons.insurance ? 149 * days : 0) + (flow.addons.jacket ? 99 * days : 0);
        return { ...item, days, base, addons };
      });
    }
    if (!activeBike) return [];
    const days = calculateDaysDifference(flow.pickup, flow.dropoff);
    const base = activeBike.price * days;
    const addons = (flow.addons.insurance ? 149 * days : 0) + (flow.addons.jacket ? 99 * days : 0);
    return [{
      cartItemId: 'direct-flow',
      bikeId: activeBike.id,
      bikeName: activeBike.name,
      bikeImage: activeBike.image,
      price: activeBike.price,
      cc: activeBike.cc,
      mileage: activeBike.mileage,
      city: availableCities.some(c => c.id === flow.city) ? flow.city : (availableCities[0]?.id || 'bengaluru'),
      pickup: flow.pickup,
      dropoff: flow.dropoff,
      days,
      base,
      addons
    }];
  }, [cartItems, activeBike, availableCities, flow.city, flow.pickup, flow.dropoff, flow.addons]);

  const subtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.base + item.addons, 0),
    [checkoutItems]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const baseTotal = checkoutItems.reduce((sum, item) => sum + item.base, 0);
    if (appliedCoupon.discountPercent) {
      return Math.round((baseTotal * appliedCoupon.discountPercent) / 100);
    }
    if (appliedCoupon.fixedDiscount) {
      return Math.min(appliedCoupon.fixedDiscount, baseTotal);
    }
    return 0;
  }, [appliedCoupon, checkoutItems]);

  const grandTotal = Math.max(0, subtotal - discountAmount);

  const conflicts = useMemo(
    () => checkoutItems.map(item => findBookingConflict(bookings, item)).filter(Boolean),
    [checkoutItems, bookings]
  );

  function handleAddActiveToCart() {
    if (!activeBike) return;
    dispatch(addToCart({
      bikeId: activeBike.id,
      bikeName: activeBike.name,
      bikeImage: activeBike.image,
      price: activeBike.price,
      cc: activeBike.cc,
      mileage: activeBike.mileage,
      city: flow.city,
      pickup: flow.pickup,
      dropoff: flow.dropoff,
      addons: flow.addons
    }));
    showToast(`${activeBike.name} added to Redux Cart!`);
  }

  function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponError('');
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError('Enter a coupon code (e.g. WEEKEND20, FIRSTRIDE).');
      return;
    }
    const deal = DEALS_DATA.find(d => d.code === clean);
    if (!deal) {
      setCouponError('Invalid coupon code. Try WEEKEND20, ZERODEP, or FIRSTRIDE.');
      return;
    }
    const maxDays = Math.max(...checkoutItems.map(i => i.days), 1);
    if (deal.minDays && maxDays < deal.minDays) {
      setCouponError(`This coupon requires at least ${deal.minDays} rental days.`);
      return;
    }
    dispatch(setCartCoupon(deal));
    showToast(`Promo ${clean} applied!`);
  }

  function handlePaymentSuccess(paymentIntent) {
    const createdRecords = [];
    const totalItems = checkoutItems.length || 1;
    const perItemDiscount = Math.round(discountAmount / totalItems);

    checkoutItems.forEach(item => {
      const record = {
        id: `RYDO-${Math.floor(100000 + Math.random() * 900000)}`,
        bikeId: item.bikeId,
        bikeName: item.bikeName,
        bikeImage: item.bikeImage,
        pricePerDay: item.price,
        city: item.city,
        pickup: item.pickup,
        dropoff: item.dropoff,
        days: item.days,
        addons: flow.addons,
        discount: perItemDiscount,
        coupon: appliedCoupon ? appliedCoupon.code : null,
        total: Math.max(0, item.base + item.addons - perItemDiscount),
        status: 'Confirmed',
        paymentIntentId: paymentIntent.id,
        paymentMethod: paymentIntent.method,
        bookedAt: new Date().toISOString(),
        userName: user ? user.name : 'Rydo Explorer',
        userEmail: user ? user.email : 'guest@rydo.in'
      };
      if (addBooking(record)) {
        createdRecords.push(record);
      }
    });

    if (!createdRecords.length) {
      showToast('Booking conflict detected for those dates.', 'error');
      dispatch(setBookingStep(1));
      return;
    }

    dispatch(completeCheckoutFlow(createdRecords));
    dispatch(clearCart());
    showToast(`Payment succeeded (${paymentIntent.id})! Invoice generated.`);
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header browse-header-row">
          <div>
            <div className="badge-pill">
              <i className="fa-solid fa-layer-group" /> REDUX TOOLKIT MULTI-STEP CHECKOUT
            </div>
            <h1>Reserve Your Ride</h1>
            <p>Global cart state, live conflict validation, Stripe Elements payment, and instant pickup tracking.</p>
          </div>
          <Link to="/bikes" className="btn-secondary">
            <i className="fa-solid fa-plus" /> Add More Bikes
          </Link>
        </div>

        <div className="booking-stepper">
          {STEPS.map(s => (
            <button
              key={s.num}
              type="button"
              className={`booking-step-pill${flow.step === s.num ? ' is-active' : ''}${flow.step > s.num ? ' is-done' : ''}`}
              onClick={() => {
                if (flow.step !== 4 && s.num < flow.step) dispatch(setBookingStep(s.num));
              }}
            >
              <span className="step-num">{flow.step > s.num ? '✓' : s.num}</span>
              <span>{s.title}</span>
            </button>
          ))}
        </div>

        <div className="booking-page-grid">
          <div className="booking-main-panel">
            {flow.step === 1 && (
              <div className="booking-step-card">
                <h2>1. Configure Bikes, Hubs &amp; Dates</h2>

                {cartItems.length > 0 ? (
                  <div className="redux-cart-list">
                    <div className="cart-banner-head">
                      <strong>Redux Booking Cart ({cartItems.length} bike{cartItems.length > 1 ? 's' : ''})</strong>
                      <button
                        type="button"
                        className="clear-city-btn"
                        onClick={() => dispatch(clearCart())}
                      >
                        Clear Cart
                      </button>
                    </div>
                    {checkoutItems.map(item => (
                      <div key={item.cartItemId} className="redux-cart-row">
                        <img src={item.bikeImage} alt={item.bikeName} />
                        <div className="redux-cart-info">
                          <strong>{item.bikeName}</strong>
                          <span>{item.city.toUpperCase()} · {item.pickup} → {item.dropoff} ({item.days}d)</span>
                        </div>
                        <strong className="redux-cart-price">₹{item.base}</strong>
                        <button
                          type="button"
                          className="cancel-booking-btn"
                          onClick={() => dispatch(removeFromCart(item.cartItemId))}
                          title="Remove from cart"
                        >
                          <i className="fa-solid fa-trash-can" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  activeBike && (
                    <div className="direct-booking-config">
                      <div className="modal-form-grid">
                        <label className="modal-field">
                          Select Motorcycle
                          <select
                            value={activeBike.id}
                            onChange={e => dispatch(updateBookingDetails({ selectedBikeId: e.target.value }))}
                          >
                            {bikes.map(b => (
                              <option key={b.id} value={b.id}>
                                {b.name} (₹{b.price}/day)
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="modal-field">
                          Pickup Hub
                          <select
                            value={flow.city}
                            onChange={e => dispatch(updateBookingDetails({ city: e.target.value }))}
                          >
                            {availableCities.map(c => (
                              <option key={c.id} value={c.id}>
                                {c.name} · {c.hub.split(',')[0]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="modal-field">
                          Pickup Date
                          <input
                            type="date"
                            min={today}
                            value={flow.pickup}
                            onChange={e => dispatch(updateBookingDetails({ pickup: e.target.value }))}
                          />
                        </label>

                        <label className="modal-field">
                          Drop-off Date
                          <input
                            type="date"
                            min={flow.pickup || today}
                            value={flow.dropoff}
                            onChange={e => dispatch(updateBookingDetails({ dropoff: e.target.value }))}
                          />
                        </label>
                      </div>

                      <div style={{ marginTop: '14px' }}>
                        <Button variant="secondary" onClick={handleAddActiveToCart}>
                          <i className="fa-solid fa-cart-plus" /> Save to Cart &amp; Add Another Bike
                        </Button>
                      </div>
                    </div>
                  )
                )}

                {conflicts.length > 0 && (
                  <p className="booking-conflict-note" role="alert">
                    One or more selected bikes already have a confirmed reservation for those dates. Please adjust dates or remove the conflicting item.
                  </p>
                )}

                <div className="booking-step-actions">
                  <Button
                    variant="primary"
                    disabled={checkoutItems.length === 0 || conflicts.length > 0}
                    onClick={() => dispatch(setBookingStep(2))}
                  >
                    Continue to Add-ons <i className="fa-solid fa-arrow-right" />
                  </Button>
                </div>
              </div>
            )}

            {flow.step === 2 && (
              <div className="booking-step-card">
                <h2>2. Gear Add-ons &amp; Promo Discounts</h2>

                <div className="addons-box">
                  <h4>Recommended Trip Add-ons</h4>
                  <label className="addon-check-row">
                    <input
                      type="checkbox"
                      checked={flow.addons.helmet}
                      onChange={e => dispatch(updateBookingDetails({ addons: { ...flow.addons, helmet: e.target.checked } }))}
                    />
                    <span>2x ISI Certified Sanitized Helmets</span>
                    <strong>FREE</strong>
                  </label>
                  <label className="addon-check-row">
                    <input
                      type="checkbox"
                      checked={flow.addons.insurance}
                      onChange={e => dispatch(updateBookingDetails({ addons: { ...flow.addons, insurance: e.target.checked } }))}
                    />
                    <span>Comprehensive Zero-Depreciation Insurance (₹149/day per bike)</span>
                    <strong>Included</strong>
                  </label>
                  <label className="addon-check-row">
                    <input
                      type="checkbox"
                      checked={flow.addons.jacket}
                      onChange={e => dispatch(updateBookingDetails({ addons: { ...flow.addons, jacket: e.target.checked } }))}
                    />
                    <span>All-Weather Touring Riding Jacket (₹99/day per bike)</span>
                    <strong>Optional</strong>
                  </label>
                </div>

                <form className="coupon-input-wrapper" onSubmit={handleApplyCoupon}>
                  <input
                    type="text"
                    placeholder="Enter promo code (WEEKEND20, FIRSTRIDE, ZERODEP)"
                    value={couponInput}
                    onChange={e => setCouponInput(e.target.value.toUpperCase())}
                    className="coupon-input"
                  />
                  <Button type="submit" variant="secondary">
                    {appliedCoupon ? 'Applied ✓' : 'Apply'}
                  </Button>
                </form>

                {couponError && <p className="coupon-error">{couponError}</p>}
                {appliedCoupon && (
                  <p className="coupon-success">
                    <i className="fa-solid fa-circle-check" /> {appliedCoupon.title} applied (-₹{discountAmount})
                  </p>
                )}

                <div className="kyc-status-strip">
                  <i className={`fa-solid ${kyc.verified ? 'fa-shield-check' : 'fa-id-card'}`} />
                  <span>
                    {kyc.verified
                      ? `Digital KYC Verified (${kyc.dlNumber}) — ₹0 Security Deposit Unlocked`
                      : 'Tip: Verify DL in Zero-Deposit KYC for express 60-second hub pickup.'}
                  </span>
                </div>

                <div className="booking-step-actions">
                  <Button variant="secondary" onClick={() => dispatch(setBookingStep(1))}>
                    <i className="fa-solid fa-arrow-left" /> Back
                  </Button>
                  <Button variant="primary" onClick={() => dispatch(setBookingStep(3))}>
                    Proceed to Stripe Payment <i className="fa-solid fa-lock" />
                  </Button>
                </div>
              </div>
            )}

            {flow.step === 3 && (
              <PaymentCheckout
                amount={grandTotal}
                defaultName={user?.name}
                onBack={() => dispatch(setBookingStep(2))}
                onSuccess={handlePaymentSuccess}
              />
            )}

            {flow.step === 4 && (
              <div className="booking-step-card">
                <div className="booking-success-view" style={{ padding: 0 }}>
                  <div className="success-icon-circle">
                    <i className="fa-solid fa-check" />
                  </div>
                  <h2>Reservation &amp; Payment Confirmed!</h2>
                  <p>
                    Automated GST invoices and live WebSocket pickup telemetry are ready below.
                  </p>
                </div>

                <div className="completed-bookings-stack">
                  {flow.completedBookings.map(bk => (
                    <div key={bk.id} className="completed-booking-block">
                      <PickupTracker booking={bk} />
                      <div className="success-actions-row">
                        <Button variant="secondary" onClick={() => setInvoiceBooking(bk)}>
                          <i className="fa-solid fa-file-invoice" /> View / Print Automated Invoice ({bk.id})
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="booking-step-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      dispatch(resetBookingFlow());
                      navigate('/bikes');
                    }}
                  >
                    Book Another Ride
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      dispatch(resetBookingFlow());
                      navigate('/dashboard/bookings');
                    }}
                  >
                    Open Rider Dashboard <i className="fa-solid fa-arrow-right" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          <aside className="booking-summary-sidebar">
            <div className="cost-summary">
              <h3>Order Summary</h3>
              {checkoutItems.map(item => (
                <div key={item.cartItemId} className="summary-line">
                  <span>{item.bikeName} ({item.days}d)</span>
                  <strong>₹{item.base + item.addons}</strong>
                </div>
              ))}
              {discountAmount > 0 && (
                <div className="summary-line discount-line">
                  <span>Promo ({appliedCoupon?.code})</span>
                  <strong>-₹{discountAmount}</strong>
                </div>
              )}
              <div className="summary-line">
                <span>Security Deposit</span>
                <strong style={{ color: '#10b981' }}>₹0</strong>
              </div>
              <div className="summary-line grand-total">
                <span>Grand Total</span>
                <strong>₹{grandTotal.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {invoiceBooking && (
        <InvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />
      )}
    </main>
  );
}
