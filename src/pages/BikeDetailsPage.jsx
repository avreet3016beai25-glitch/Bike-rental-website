import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { fetchBikeById } from '../services/api';
import { useRealtimeFleet } from '../hooks/useRealtimeFleet';
import { addToCart } from '../store/cartSlice';
import { setSelectedBikeId, updateBookingDetails, setBookingStep } from '../store/bookingFlowSlice';
import { getLocalDateString, calculateDaysDifference } from '../utils/dateUtils';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';

export default function BikeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { bikes, favorites, toggleFavorite, maintenance, reviews, showToast } = useRydo();
  const { availabilityMap } = useRealtimeFleet();

  const [bike, setBike] = useState(() => bikes.find(b => b.id === id) || null);
  const [loading, setLoading] = useState(!bike);
  const [selectedCity, setSelectedCity] = useState(() => bike?.cities?.[0] || 'bengaluru');
  const [pickup, setPickup] = useState(() => getLocalDateString(new Date()));
  const [dropoff, setDropoff] = useState(() => getLocalDateString(new Date(Date.now() + 86400000)));
  const [specsModalOpen, setSpecsModalOpen] = useState(false);

  const today = getLocalDateString(new Date());

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchBikeById(id).then(({ data }) => {
      if (!active) return;
      const resolved = data || bikes.find(b => b.id === id) || null;
      setBike(resolved);
      if (resolved?.cities?.length) {
        setSelectedCity(prev => (resolved.cities.includes(prev) ? prev : resolved.cities[0]));
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id, bikes]);

  useEffect(() => {
    document.title = bike ? `${bike.name} | Rydo` : 'Bike Details | Rydo';
  }, [bike]);

  const availableCities = useMemo(
    () => (bike ? CITIES_DATA.filter(c => bike.cities.includes(c.id)) : []),
    [bike]
  );

  const bikeReviews = useMemo(
    () => (bike ? reviews.filter(r => r.bike === bike.name).slice(0, 3) : []),
    [bike, reviews]
  );

  if (loading) {
    return (
      <main className="page-shell rydo-feature-page">
        <section className="section">
          <div className="fleet-loading-state">
            <i className="fa-solid fa-spinner fa-spin" />
            <p>Loading motorcycle details...</p>
          </div>
        </section>
      </main>
    );
  }

  if (!bike) {
    return (
      <main className="page-shell rydo-feature-page">
        <section className="section">
          <div className="feature-empty-state">
            <i className="fa-solid fa-motorcycle" />
            <h2>Bike not found</h2>
            <p>The motorcycle you requested is not currently listed in our fleet.</p>
            <Link to="/bikes" className="btn-primary">Browse All Bikes</Link>
          </div>
        </section>
      </main>
    );
  }

  const isFav = favorites.includes(bike.id);
  const liveInfo = availabilityMap[bike.id];
  const maintInfo = maintenance[bike.id] || { status: 'Operational', lastServiceDate: '2026-11-18' };
  const isMaintenance = maintInfo.status === 'In Maintenance';
  const days = calculateDaysDifference(pickup, dropoff);
  const estimatedBase = bike.price * days;

  function handleAddToCart() {
    dispatch(addToCart({
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      price: bike.price,
      cc: bike.cc,
      mileage: bike.mileage,
      city: selectedCity,
      pickup,
      dropoff,
      addons: { helmet: true, insurance: true, jacket: false }
    }));
    showToast(`${bike.name} added to Booking Cart!`);
  }

  function handleBookNow() {
    dispatch(setSelectedBikeId(bike.id));
    dispatch(updateBookingDetails({
      selectedBikeId: bike.id,
      city: selectedCity,
      pickup,
      dropoff
    }));
    dispatch(setBookingStep(1));
    navigate(`/booking?bikeId=${encodeURIComponent(bike.id)}`);
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="details-breadcrumb">
          <Link to="/home">Home</Link>
          <span>/</span>
          <Link to="/bikes">Browse Bikes</Link>
          <span>/</span>
          <span>{bike.name}</span>
        </div>

        <div className="bike-details-layout">
          <div className="bike-details-media">
            <img src={bike.image} alt={bike.name} className="bike-details-hero-img" />
            <div className="bike-details-badges">
              <span className="badge-pill">{bike.tag}</span>
              <span className="ws-status-tag">
                <span className="pulse-dot" />
                {liveInfo ? `${liveInfo.availableUnits} units live · ${liveInfo.activeViewers} viewing` : 'Live Hub Ready'}
              </span>
              <span className={`maint-pill maint-${maintInfo.status.toLowerCase().replace(/\s+/g, '-')}`}>
                <i className="fa-solid fa-wrench" /> {maintInfo.status}
              </span>
            </div>

            <div className="bike-specs-cards">
              <div className="spec-tile">
                <span>Engine / Battery</span>
                <strong>{bike.cc}</strong>
              </div>
              <div className="spec-tile">
                <span>Mileage / Range</span>
                <strong>{bike.mileage}</strong>
              </div>
              <div className="spec-tile">
                <span>Power</span>
                <strong>{bike.power || 'Standard'}</strong>
              </div>
              <div className="spec-tile">
                <span>Torque</span>
                <strong>{bike.torque || 'Standard'}</strong>
              </div>
              <div className="spec-tile">
                <span>Top Speed</span>
                <strong>{bike.topSpeed || '110 km/h'}</strong>
              </div>
              <div className="spec-tile">
                <span>Transmission</span>
                <strong>{bike.transmission}</strong>
              </div>
            </div>
          </div>

          <div className="bike-details-booking-panel">
            <div className="details-title-row">
              <div>
                <h1>{bike.name}</h1>
                <p className="details-subtitle">
                  <i className="fa-solid fa-star" style={{ color: '#f59e0b' }} /> {bike.rating} ({bike.reviews} verified rides) · {bike.fuelType || 'Petrol'}
                </p>
              </div>
              <button
                type="button"
                className={`wishlist-inline-btn${isFav ? ' is-fav' : ''}`}
                onClick={() => {
                  toggleFavorite(bike.id);
                  showToast(isFav ? 'Removed from wishlist' : 'Saved to wishlist ♥');
                }}
              >
                <i className={`fa-${isFav ? 'solid' : 'regular'} fa-heart`} />
              </button>
            </div>

            <div className="details-price-banner">
              <div>
                <span className="amount">₹{bike.price}</span>
                <span className="unit"> / day · Zero Security Deposit</span>
              </div>
              <Button variant="secondary" onClick={() => setSpecsModalOpen(true)}>
                <i className="fa-solid fa-shield-halved" /> Inspection Log
              </Button>
            </div>

            <div className="details-form-box">
              <label>
                Pickup City Hub
                <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}>
                  {availableCities.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.hub}
                    </option>
                  ))}
                </select>
              </label>

              <div className="details-dates-row">
                <label>
                  Pickup Date
                  <input
                    type="date"
                    min={today}
                    value={pickup}
                    onChange={e => setPickup(e.target.value)}
                  />
                </label>
                <label>
                  Drop-off Date
                  <input
                    type="date"
                    min={pickup || today}
                    value={dropoff}
                    onChange={e => setDropoff(e.target.value)}
                  />
                </label>
              </div>

              <div className="details-estimate-row">
                <span>Estimated Rental ({days} day{days > 1 ? 's' : ''})</span>
                <strong>₹{estimatedBase.toLocaleString('en-IN')}</strong>
              </div>

              <div className="details-cta-stack">
                <Button variant="primary" onClick={handleBookNow} disabled={isMaintenance}>
                  <i className="fa-solid fa-bolt" /> {isMaintenance ? 'Currently In Maintenance' : 'Proceed to Multi-Step Booking'}
                </Button>
                <Button variant="secondary" onClick={handleAddToCart} disabled={isMaintenance}>
                  <i className="fa-solid fa-cart-plus" /> Add to Redux Booking Cart
                </Button>
              </div>
            </div>

            <div className="details-included-list">
              <span><i className="fa-solid fa-check" /> 2x ISI Sanitized Helmets Included</span>
              <span><i className="fa-solid fa-check" /> Unlimited Kilometers</span>
              <span><i className="fa-solid fa-check" /> 24/7 Pan-India Roadside SOS</span>
            </div>
          </div>
        </div>

        {bikeReviews.length > 0 && (
          <section className="details-reviews-section">
            <h2>Recent Rider Reviews</h2>
            <div className="details-reviews-grid">
              {bikeReviews.map(rev => (
                <article key={rev.id} className="details-review-card">
                  <div className="review-top">
                    <strong>{rev.name}</strong>
                    <span>★ {rev.rating}</span>
                  </div>
                  <p>{rev.comment}</p>
                  <small>{rev.city} · {rev.date}</small>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>

      <Modal
        isOpen={specsModalOpen}
        onClose={() => setSpecsModalOpen(false)}
        badge="FLEET TELEMETRY & SAFETY"
        title={`${bike.name} — Inspection Report`}
        subtitle="Real-time maintenance log from Rydo Hub Operations."
      >
        <div className="ocr-data-card">
          <div className="ocr-row"><span>Service Status</span><strong>{maintInfo.status}</strong></div>
          <div className="ocr-row"><span>Last Service Date</span><strong>{maintInfo.lastServiceDate || '2026-11-18'}</strong></div>
          <div className="ocr-row"><span>Odometer Reading</span><strong>{maintInfo.odometerKm || 4200} km</strong></div>
          <div className="ocr-row"><span>Technician Notes</span><strong>{maintInfo.notes || '21-point safety check passed'}</strong></div>
        </div>
      </Modal>
    </main>
  );
}
