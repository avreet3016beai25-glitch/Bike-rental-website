import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { fetchBikeById } from '../services/api';
import { useRealtimeFleet } from '../hooks/useRealtimeFleet';
import { addToCart } from '../store/cartSlice';
import { setSelectedBikeId, updateBookingDetails, setBookingStep } from '../store/bookingFlowSlice';
import { getLocalDateString, calculateRentalDuration } from '../utils/dateUtils';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Breadcrumbs from '../components/common/Breadcrumbs';
import BikeCard from '../components/home/BikeCard';

export default function BikeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    bikes,
    favorites,
    toggleFavorite,
    addRecentlyViewed,
    maintenance,
    reviews,
    addReview,
    getBikeAverageRating,
    user,
    showToast
  } = useRydo();
  const { availabilityMap } = useRealtimeFleet();

  const [bike, setBike] = useState(() => bikes.find(b => b.id === id) || null);
  const [loading, setLoading] = useState(!bike);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedCity, setSelectedCity] = useState(() => bike?.cities?.[0] || 'bengaluru');
  const [pickup, setPickup] = useState(() => getLocalDateString(new Date()));
  const [pickupTime, setPickupTime] = useState('09:00');
  const [dropoff, setDropoff] = useState(() => getLocalDateString(new Date(Date.now() + 86400000)));
  const [dropoffTime, setDropoffTime] = useState('18:00');
  const [specsModalOpen, setSpecsModalOpen] = useState(false);

  // Inline review submission state
  const [revName, setRevName] = useState(user?.name || '');
  const [revCity, setRevCity] = useState('Bengaluru');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  const today = getLocalDateString(new Date());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImgIdx(0);
    fetchBikeById(id).then(({ data }) => {
      if (!active) return;
      const resolved = data || bikes.find(b => b.id === id) || null;
      setBike(resolved);
      if (resolved) {
        addRecentlyViewed(resolved.id);
        if (resolved.cities?.length) {
          setSelectedCity(prev => (resolved.cities.includes(prev) ? prev : resolved.cities[0]));
        }
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id, bikes, addRecentlyViewed]);

  useEffect(() => {
    document.title = bike ? `${bike.name} | Rydo` : 'Bike Details | Rydo';
  }, [bike]);

  const galleryImages = useMemo(() => {
    if (!bike) return [];
    if (Array.isArray(bike.gallery) && bike.gallery.length) return bike.gallery;
    return [bike.image];
  }, [bike]);

  const availableCities = useMemo(
    () => (bike ? CITIES_DATA.filter(c => bike.cities.includes(c.id)) : []),
    [bike]
  );

  const bikeReviews = useMemo(
    () => (bike ? reviews.filter(r => r.bikeId === bike.id || r.bike === bike.name) : []),
    [bike, reviews]
  );

  const similarBikes = useMemo(() => {
    if (!bike) return [];
    return bikes
      .filter(b => b.id !== bike.id && (b.category === bike.category || Math.abs(b.price - bike.price) <= 300))
      .slice(0, 3);
  }, [bike, bikes]);

  if (loading) {
    return (
      <main className="page-shell rydo-feature-page">
        <section className="section">
          <div className="bike-details-layout" aria-label="Loading motorcycle details">
            <div className="skeleton-box" style={{ height: '380px', borderRadius: '22px' }} />
            <div className="bike-details-booking-panel">
              <div className="skeleton-box skeleton-title" />
              <div className="skeleton-box skeleton-specs" />
              <div className="skeleton-box" style={{ height: '180px', marginTop: '18px' }} />
            </div>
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
  const isMaintenance = maintInfo.status === 'In Maintenance' || bike.available === false;
  const duration = calculateRentalDuration(pickup, pickupTime, dropoff, dropoffTime);
  const estimatedBase = bike.price * duration.billableDays;
  const avgRating = getBikeAverageRating(bike);

  function handleAddToCart() {
    if (!duration.isValid) {
      showToast('Drop-off date and time must be after pickup.', 'error');
      return;
    }
    dispatch(addToCart({
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      price: bike.price,
      cc: bike.cc,
      mileage: bike.mileage,
      city: selectedCity,
      pickup,
      pickupTime,
      dropoff,
      dropoffTime,
      addons: { helmet: true, insurance: true, jacket: false }
    }));
    showToast(`${bike.name} added to Booking Cart!`);
  }

  function handleBookNow() {
    if (!duration.isValid) {
      showToast('Drop-off date and time must be after pickup.', 'error');
      return;
    }
    dispatch(setSelectedBikeId(bike.id));
    dispatch(updateBookingDetails({
      selectedBikeId: bike.id,
      city: selectedCity,
      pickup,
      pickupTime,
      dropoff,
      dropoffTime
    }));
    dispatch(setBookingStep(1));
    navigate(`/booking?bikeId=${encodeURIComponent(bike.id)}`);
  }

  function handleReviewSubmit(e) {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) {
      showToast('Please enter your name and review comments.', 'error');
      return;
    }
    addReview({
      id: Date.now(),
      bikeId: bike.id,
      bike: bike.name,
      name: revName.trim(),
      city: revCity,
      rating: revRating,
      date: 'Just now',
      comment: revComment.trim()
    });
    setRevComment('');
    showToast('Review submitted and saved!');
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/home' },
            { label: 'Browse Bikes', to: '/bikes' },
            { label: bike.name }
          ]}
        />

        <div className="bike-details-layout">
          <div className="bike-details-media">
            <img
              src={galleryImages[activeImgIdx] || bike.image}
              alt={`${bike.name} view ${activeImgIdx + 1}`}
              className="bike-details-hero-img"
            />

            {galleryImages.length > 1 && (
              <div className="bike-gallery-thumbs">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${bike.id}-thumb-${idx}`}
                    type="button"
                    className={`gallery-thumb-btn${activeImgIdx === idx ? ' is-active' : ''}`}
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={imgUrl} alt={`${bike.name} thumbnail ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="bike-details-badges">
              <span className="badge-pill">{bike.tag}</span>
              {bike.badge && <span className="badge-pill">{bike.badge}</span>}
              <span className="ws-status-tag">
                <span className="pulse-dot" />
                {liveInfo ? `${liveInfo.availableUnits} units live · ${liveInfo.activeViewers} viewing` : 'Live Hub Ready'}
              </span>
              <span className={`maint-pill maint-${maintInfo.status.toLowerCase().replace(/\s+/g, '-')}`}>
                <i className="fa-solid fa-wrench" /> {bike.available === false ? 'Paused by Hub' : maintInfo.status}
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
                <span>Fuel Type</span>
                <strong>{bike.fuelType || 'Petrol'}</strong>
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
                  <i className="fa-solid fa-star" style={{ color: '#f59e0b' }} /> {avgRating} ({bike.reviews + bikeReviews.length} reviews) · Top speed {bike.topSpeed || '115 km/h'}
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
                  <input type="date" min={today} value={pickup} onChange={e => setPickup(e.target.value)} />
                </label>
                <label>
                  Pickup Time
                  <input type="time" value={pickupTime} onChange={e => setPickupTime(e.target.value)} />
                </label>
                <label>
                  Drop-off Date
                  <input type="date" min={pickup || today} value={dropoff} onChange={e => setDropoff(e.target.value)} />
                </label>
                <label>
                  Drop-off Time
                  <input type="time" value={dropoffTime} onChange={e => setDropoffTime(e.target.value)} />
                </label>
              </div>

              <div className="details-estimate-row">
                <span>
                  Rental Estimate ({duration.days}d {duration.extraHours}h · {duration.billableDays} billable day{duration.billableDays > 1 ? 's' : ''})
                </span>
                <strong>₹{estimatedBase.toLocaleString('en-IN')}</strong>
              </div>

              {!duration.isValid && (
                <p className="booking-conflict-note">Drop-off date and time must be after pickup.</p>
              )}

              <div className="details-cta-stack">
                <Button variant="primary" onClick={handleBookNow} disabled={isMaintenance || !duration.isValid}>
                  <i className="fa-solid fa-bolt" /> {isMaintenance ? 'Currently Unavailable' : 'Proceed to Step-by-Step Booking'}
                </Button>
                <Button variant="secondary" onClick={handleAddToCart} disabled={isMaintenance || !duration.isValid}>
                  <i className="fa-solid fa-cart-plus" /> Add to Booking Cart
                </Button>
              </div>
            </div>

            <div className="details-included-list">
              <span><i className="fa-solid fa-check" /> 2x ISI Sanitized Helmets Included</span>
              <span><i className="fa-solid fa-check" /> Unlimited Kilometers &amp; All-India Permit</span>
              <span><i className="fa-solid fa-check" /> 24/7 Pan-India Roadside SOS</span>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Inline Review Submission */}
        <section className="details-reviews-section">
          <div className="details-reviews-layout">
            <div>
              <h2>Customer Ratings &amp; Feedback ({bikeReviews.length})</h2>
              <p className="details-subtitle">Average rating: <strong>{avgRating} ★</strong> across verified riders.</p>

              {bikeReviews.length ? (
                <div className="details-reviews-grid" style={{ gridTemplateColumns: '1fr' }}>
                  {bikeReviews.map(rev => (
                    <article key={rev.id} className="details-review-card">
                      <div className="review-top">
                        <strong>{rev.name}</strong>
                        <span style={{ color: '#f59e0b', fontWeight: 800 }}>{'★'.repeat(rev.rating)} ({rev.rating}/5)</span>
                      </div>
                      <p>{rev.comment}</p>
                      <small>{rev.city} · {rev.date}</small>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="dashboard-empty-copy" style={{ marginTop: '14px' }}>
                  No written reviews yet for this model. Be the first to review it!
                </p>
              )}
            </div>

            <form className="admin-form-section" style={{ margin: 0 }} onSubmit={handleReviewSubmit}>
              <h3>Write a Review for {bike.name}</h3>
              <div className="modal-field" style={{ marginBottom: '12px' }}>
                <label>Your Name</label>
                <input
                  type="text"
                  value={revName}
                  onChange={e => setRevName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  required
                />
              </div>
              <div className="modal-form-grid" style={{ marginBottom: '12px' }}>
                <label className="modal-field">
                  City
                  <select value={revCity} onChange={e => setRevCity(e.target.value)}>
                    {CITIES_DATA.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </label>
                <label className="modal-field">
                  Rating
                  <select value={revRating} onChange={e => setRevRating(Number(e.target.value))}>
                    {[5, 4, 3, 2, 1].map(num => (
                      <option key={num} value={num}>{num} Stars</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="modal-field" style={{ marginBottom: '14px' }}>
                <label>Review Comment</label>
                <textarea
                  rows={3}
                  className="review-textarea"
                  value={revComment}
                  onChange={e => setRevComment(e.target.value)}
                  placeholder="Share comfort, mileage, pickup speed..."
                  required
                />
              </div>
              <Button type="submit" variant="primary" style={{ width: '100%' }}>
                Submit Rating &amp; Review
              </Button>
            </form>
          </div>
        </section>

        {/* Similar Bike Recommendations */}
        {similarBikes.length > 0 && (
          <section className="details-reviews-section">
            <div className="section-header" style={{ marginBottom: '18px' }}>
              <div>
                <h2>Similar Bike Recommendations</h2>
                <p>Alternatives in a similar category or daily tariff.</p>
              </div>
            </div>
            <div className="fleet-grid">
              {similarBikes.map(sim => (
                <BikeCard
                  key={sim.id}
                  bike={sim}
                  isFavorite={favorites.includes(sim.id)}
                  isCompared={false}
                  showCompare={false}
                  availabilityLabel={`Available in ${sim.cities.length} cities`}
                  onToggleFavorite={toggleFavorite}
                  onSelect={b => navigate(`/bikes/${b.id}`)}
                  onBook={() => navigate(`/booking?bikeId=${encodeURIComponent(sim.id)}`)}
                />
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
