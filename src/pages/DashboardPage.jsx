import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { getLocalDateString } from '../utils/dateUtils';
import InvoiceModal from '../components/InvoiceModal';
import PickupTracker from '../components/PickupTracker';
import BikeCard from '../components/home/BikeCard';
import BookingModal from '../components/BookingModal';
import Button from '../components/common/Button';

function BookingCard({ booking, isPast, onCancel, onInvoice }) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <article className="dashboard-booking-card">
      <img src={booking.bikeImage} alt={booking.bikeName} />
      <div className="dashboard-booking-main">
        <div className="dashboard-booking-heading">
          <div>
            <strong>{booking.bikeName}</strong>
            <span>{booking.id} · {booking.city}</span>
          </div>
          <span className={`booking-status-chip ${isPast ? 'completed' : 'confirmed'}`}>
            {isPast ? 'Completed' : booking.status || 'Confirmed'}
          </span>
        </div>
        <p>{booking.pickup} → {booking.dropoff} · {booking.days} day{booking.days === 1 ? '' : 's'}</p>
        <strong className="dashboard-booking-total">₹{booking.total}</strong>
        <div className="dashboard-booking-actions">
          <button type="button" className="btn-secondary" onClick={() => setDetailsOpen(value => !value)}>
            {detailsOpen ? 'Hide details' : 'View details'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => onInvoice(booking)}>
            Invoice
          </button>
          {!isPast && (
            <button type="button" className="cancel-booking-btn" onClick={() => onCancel(booking.id)}>
              Cancel booking
            </button>
          )}
        </div>
        {detailsOpen && (
          <dl className="dashboard-booking-details">
            <div><dt>Pickup city</dt><dd>{booking.city}</dd></div>
            <div><dt>Rental dates</dt><dd>{booking.pickup} to {booking.dropoff}</dd></div>
            <div><dt>Daily rate</dt><dd>₹{booking.pricePerDay || '—'}</dd></div>
            <div><dt>Coupon</dt><dd>{booking.coupon || 'None'}</dd></div>
            {booking.paymentIntentId && (
              <div><dt>Stripe Payment</dt><dd>{booking.paymentIntentId}</dd></div>
            )}
          </dl>
        )}
      </div>
    </article>
  );
}

/**
 * Nested Child Route: /dashboard/bookings (and /dashboard index)
 */
export function DashboardBookings() {
  const { bookings, cancelBooking } = useRydo();
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const today = getLocalDateString(new Date());

  const upcoming = useMemo(
    () => bookings
      .filter(booking => booking.dropoff >= today)
      .sort((a, b) => a.pickup.localeCompare(b.pickup)),
    [bookings, today]
  );
  const previous = useMemo(
    () => bookings
      .filter(booking => booking.dropoff < today)
      .sort((a, b) => b.dropoff.localeCompare(a.dropoff)),
    [bookings, today]
  );

  function handleCancel(bookingId) {
    if (window.confirm('Cancel this reservation?')) cancelBooking(bookingId);
  }

  return (
    <>
      {upcoming.length > 0 && (
        <section className="dashboard-section">
          <h2>Live Pickup Tracking</h2>
          <PickupTracker booking={upcoming[0]} />
        </section>
      )}

      <section className="dashboard-section">
        <h2>Upcoming bookings</h2>
        {upcoming.length ? (
          <div className="dashboard-booking-list">
            {upcoming.map(booking => (
              <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} onInvoice={setInvoiceBooking} />
            ))}
          </div>
        ) : (
          <p className="dashboard-empty-copy">
            No upcoming rides. <Link to="/bikes">Browse bikes</Link> to plan your next trip.
          </p>
        )}
      </section>

      <section className="dashboard-section">
        <h2>Previous bookings</h2>
        {previous.length ? (
          <div className="dashboard-booking-list">
            {previous.map(booking => (
              <BookingCard key={booking.id} booking={booking} isPast onCancel={handleCancel} onInvoice={setInvoiceBooking} />
            ))}
          </div>
        ) : (
          <p className="dashboard-empty-copy">Completed rides will appear here.</p>
        )}
      </section>

      {invoiceBooking && <InvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />}
    </>
  );
}

/**
 * Nested Child Route: /dashboard/profile
 */
export function DashboardProfile() {
  const { user, kyc, loyalty, updateUserProfile, showToast } = useRydo();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [preferredCity, setPreferredCity] = useState(user?.preferredCity || 'bengaluru');

  function handleSaveProfile(e) {
    e.preventDefault();
    if (!name.trim()) return;
    updateUserProfile({ name: name.trim(), phone: phone.trim(), preferredCity });
    showToast('Rider profile updated!');
  }

  return (
    <section className="dashboard-section">
      <div className="profile-grid">
        <form className="admin-form-section profile-card" onSubmit={handleSaveProfile}>
          <h2>Rider Profile Settings</h2>
          <div className="profile-role-row">
            <span className="badge-pill">
              <i className="fa-solid fa-user-shield" /> Role: {(user?.role || 'rider').toUpperCase()}
            </span>
            <span className={`maint-pill ${kyc.verified ? 'maint-operational' : 'maint-due-soon'}`}>
              {kyc.verified ? 'Zero-Deposit KYC Verified' : 'KYC Pending'}
            </span>
          </div>

          <div className="modal-form-grid">
            <label className="modal-field">
              Full Name
              <input value={name} onChange={e => setName(e.target.value)} required />
            </label>
            <label className="modal-field">
              Email Address
              <input value={user?.email || ''} disabled />
            </label>
            <label className="modal-field">
              Phone Number
              <input value={phone} onChange={e => setPhone(e.target.value)} />
            </label>
            <label className="modal-field">
              Preferred Pickup Hub
              <select value={preferredCity} onChange={e => setPreferredCity(e.target.value)}>
                {CITIES_DATA.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ marginTop: '18px' }}>
            <Button type="submit" variant="primary">
              <i className="fa-solid fa-floppy-disk" /> Save Profile
            </Button>
          </div>
        </form>

        <div className="admin-form-section profile-loyalty-card">
          <h2>Rydo Miles &amp; Verification</h2>
          <div className="ocr-data-card">
            <div className="ocr-row"><span>Loyalty Tier</span><strong>{loyalty.tier}</strong></div>
            <div className="ocr-row"><span>Available XP</span><strong>{loyalty.xp} XP</strong></div>
            <div className="ocr-row"><span>Distance Ridden</span><strong>{loyalty.kmsRidden} km</strong></div>
            <div className="ocr-row"><span>Driving License</span><strong>{kyc.verified ? kyc.dlNumber : 'Not submitted'}</strong></div>
          </div>
          <div className="profile-quick-links">
            <Link to="/kyc" className="btn-secondary">Manage KYC</Link>
            <Link to="/loyalty" className="btn-secondary">Redeem XP</Link>
            {(user?.role === 'admin' || user?.role === 'fleet_manager') && (
              <Link to="/admin" className="btn-primary">Open Fleet Admin</Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Nested Child Route: /dashboard/wishlist
 */
export function DashboardWishlist() {
  const { bikes, favorites, toggleFavorite, showToast } = useRydo();
  const [bookingBike, setBookingBike] = useState(null);
  const navigate = useNavigate();
  const savedBikes = bikes.filter(bike => favorites.includes(bike.id));

  function handleFavoriteToggle(bikeId) {
    toggleFavorite(bikeId);
    showToast('Wishlist updated.');
  }

  return (
    <section className="dashboard-section">
      <div className="section-header">
        <div>
          <h2>Saved bikes</h2>
          <p>Your bookmarked rides synced with browser storage.</p>
        </div>
        <Link to="/bikes" className="btn-secondary">Browse more bikes →</Link>
      </div>

      {savedBikes.length ? (
        <div className="fleet-grid">
          {savedBikes.map(bike => (
            <BikeCard
              key={bike.id}
              bike={bike}
              isFavorite
              isCompared={false}
              showCompare={false}
              availabilityLabel={`Available in ${bike.cities.length} cities`}
              onToggleFavorite={handleFavoriteToggle}
              onToggleCompare={() => {}}
              onSelect={b => navigate(`/bikes/${b.id}`)}
              onBook={setBookingBike}
            />
          ))}
        </div>
      ) : (
        <p className="dashboard-empty-copy">
          Save a bike with the heart button to find it here. <Link to="/bikes">Explore fleet</Link>.
        </p>
      )}

      {bookingBike && <BookingModal bike={bookingBike} onClose={() => setBookingBike(null)} />}
    </section>
  );
}

/**
 * Protected Dashboard Layout Shell with Nested Child Routes (<Outlet />).
 */
export default function DashboardPage() {
  const { user, bookings, bikes, favorites } = useRydo();
  const today = getLocalDateString(new Date());

  const upcomingCount = useMemo(
    () => bookings.filter(b => b.dropoff >= today).length,
    [bookings, today]
  );
  const previousCount = useMemo(
    () => bookings.filter(b => b.dropoff < today).length,
    [bookings, today]
  );
  const savedCount = bikes.filter(b => favorites.includes(b.id)).length;

  useEffect(() => {
    document.title = 'My Dashboard | Rydo';
  }, []);

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header dashboard-welcome">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-gauge-high" /> PROTECTED RIDER DASHBOARD</div>
            <h1>Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ' to My Rydo'}</h1>
            <p>Nested routes for bookings, rider profile, and saved rides.</p>
          </div>
          <Link to="/booking" className="btn-primary">
            <i className="fa-solid fa-plus" /> New Booking
          </Link>
        </div>

        <div className="dashboard-stats-grid">
          <article><span>Upcoming rides</span><strong>{upcomingCount}</strong></article>
          <article><span>Previous rides</span><strong>{previousCount}</strong></article>
          <article><span>Saved bikes</span><strong>{savedCount}</strong></article>
        </div>

        <nav className="dashboard-nested-tabs" aria-label="Dashboard sections">
          <NavLink
            to="/dashboard/bookings"
            className={({ isActive }) => `dashboard-tab-link${isActive ? ' is-active' : ''}`}
          >
            <i className="fa-solid fa-calendar-check" /> Bookings &amp; Tracker
          </NavLink>
          <NavLink
            to="/dashboard/profile"
            className={({ isActive }) => `dashboard-tab-link${isActive ? ' is-active' : ''}`}
          >
            <i className="fa-solid fa-id-badge" /> Profile &amp; KYC
          </NavLink>
          <NavLink
            to="/dashboard/wishlist"
            className={({ isActive }) => `dashboard-tab-link${isActive ? ' is-active' : ''}`}
          >
            <i className="fa-solid fa-heart" /> Wishlist ({savedCount})
          </NavLink>
        </nav>

        <Outlet />
      </section>
    </main>
  );
}
