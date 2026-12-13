import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { getLocalDateString } from '../utils/dateUtils';
import InvoiceModal from '../components/InvoiceModal';
import PickupTracker from '../components/PickupTracker';
import BookingTimeline from '../components/BookingTimeline';
import BikeCard from '../components/home/BikeCard';
import BookingModal from '../components/BookingModal';
import Button from '../components/common/Button';
import Breadcrumbs from '../components/common/Breadcrumbs';

function BookingCard({ booking, badgeLabel, badgeClass, canCancel, onCancel, onInvoice }) {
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
          <span className={`booking-status-chip ${badgeClass}`}>
            {badgeLabel}
          </span>
        </div>
        <p>
          {booking.pickup} ({booking.pickupTime || '09:00'}) → {booking.dropoff} ({booking.dropoffTime || '18:00'}) · {booking.days} day{booking.days === 1 ? '' : 's'}
        </p>
        <strong className="dashboard-booking-total">₹{booking.total}</strong>
        <div className="dashboard-booking-actions">
          <button type="button" className="btn-secondary" onClick={() => setDetailsOpen(value => !value)}>
            {detailsOpen ? 'Hide timeline & details' : 'Timeline & details'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => onInvoice(booking)}>
            Invoice
          </button>
          {canCancel && (
            <button type="button" className="cancel-booking-btn" onClick={() => onCancel(booking.id)}>
              Cancel booking
            </button>
          )}
        </div>
        {detailsOpen && (
          <div style={{ marginTop: '12px' }}>
            <BookingTimeline
              status={badgeLabel}
              bookingId={booking.id}
              station={booking.station || `${booking.city.toUpperCase()} Hub`}
              bookedAt={booking.bookedAt}
            />
            <dl className="dashboard-booking-details">
              <div><dt>Pickup city</dt><dd>{booking.city}</dd></div>
              <div><dt>Schedule</dt><dd>{booking.pickup} to {booking.dropoff}</dd></div>
              <div><dt>Daily rate</dt><dd>₹{booking.pricePerDay || '—'}</dd></div>
              <div><dt>Coupon</dt><dd>{booking.coupon || 'None'}</dd></div>
              <div><dt>Taxes (GST)</dt><dd>₹{booking.gstAmount ?? Math.round(booking.total * 0.18)}</dd></div>
              <div><dt>Security deposit</dt><dd>{booking.securityDeposit ? `₹${booking.securityDeposit}` : '₹0'}</dd></div>
              {booking.cancelledAt && (
                <div><dt>Cancelled on</dt><dd>{new Date(booking.cancelledAt).toLocaleDateString()} · 100% Refunded (Demo)</dd></div>
              )}
              {booking.paymentIntentId && (
                <div><dt>Stripe Payment</dt><dd>{booking.paymentIntentId}</dd></div>
              )}
            </dl>
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * Nested Child Route: /dashboard/bookings (and /dashboard index)
 */
export function DashboardBookings() {
  const { bookings, bikes, favorites, recentlyViewed, loyalty, toggleFavorite, cancelBooking, showToast } = useRydo();
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [bookingBike, setBookingBike] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('all');
  const navigate = useNavigate();
  const today = getLocalDateString(new Date());

  const upcoming = useMemo(
    () => bookings
      .filter(b => b.status !== 'Cancelled' && b.status !== 'Completed' && b.dropoff >= today)
      .sort((a, b) => a.pickup.localeCompare(b.pickup)),
    [bookings, today]
  );

  const previous = useMemo(
    () => bookings
      .filter(b => b.status !== 'Cancelled' && (b.status === 'Completed' || b.dropoff < today))
      .sort((a, b) => b.dropoff.localeCompare(a.dropoff)),
    [bookings, today]
  );

  const cancelled = useMemo(
    () => bookings.filter(b => b.status === 'Cancelled'),
    [bookings]
  );

  const recentBikes = useMemo(
    () => recentlyViewed.map(id => bikes.find(b => b.id === id)).filter(Boolean).slice(0, 3),
    [recentlyViewed, bikes]
  );

  const rideStats = useMemo(() => {
    const active = bookings.filter(b => b.status !== 'Cancelled');
    const totalSpent = active.reduce((sum, b) => sum + Number(b.total || 0), 0);
    const avgTrip = active.length ? Math.round(totalSpent / active.length) : 0;
    const xpTarget = 2500;
    const xpPct = Math.min(100, Math.round(((loyalty?.xp || 0) / xpTarget) * 100));
    return { avgTrip, xpTarget, xpPct };
  }, [bookings, loyalty?.xp]);

  function handleCancel(bookingId) {
    if (window.confirm('Cancel this reservation? It will be moved to Cancelled Bookings.')) {
      cancelBooking(bookingId);
    }
  }

  return (
    <>
      <div className="dashboard-insights-grid">
        <div className="admin-form-section" style={{ margin: 0 }}>
          <div className="timeline-header-row">
            <strong><i className="fa-solid fa-crown" style={{ color: '#f59e0b' }} /> Loyalty Progress</strong>
            <span className="badge-pill" style={{ marginBottom: 0 }}>{loyalty?.tier}</span>
          </div>
          <p className="step-sub" style={{ margin: '8px 0' }}>
            <strong>{loyalty?.xp || 0} / {rideStats.xpTarget} XP</strong> toward Gold Cruiser ({Math.max(0, rideStats.xpTarget - (loyalty?.xp || 0))} XP left)
          </p>
          <div className="analytics-bar-track">
            <div className="analytics-bar-fill" style={{ width: `${rideStats.xpPct}%` }} />
          </div>
          <div className="dashboard-mini-metrics">
            <span>Distance: <strong>{loyalty?.kmsRidden || 0} km</strong></span>
            <span>Avg Trip Cost: <strong>₹{rideStats.avgTrip.toLocaleString('en-IN')}</strong></span>
          </div>
        </div>

        <div className="admin-form-section" style={{ margin: 0 }}>
          <div className="timeline-header-row">
            <strong><i className="fa-solid fa-ban" style={{ color: '#ef4444' }} /> Cancellation Tracking</strong>
            <span className="booking-status-chip cancelled">{cancelled.length} Cancelled</span>
          </div>
          <p className="step-sub" style={{ margin: '8px 0' }}>
            {cancelled.length > 0
              ? `Latest cancelled ref: ${cancelled[0].id} · 100% Free Cancellation Refunded (Demo)`
              : 'Zero cancellations. Free cancellation applies up to 6 hours before pickup.'}
          </p>
          <Link to="/loyalty" className="btn-secondary" style={{ marginTop: '6px' }}>
            View Loyalty Rewards &amp; Vouchers →
          </Link>
        </div>
      </div>

      {upcoming.length > 0 && (
        <section className="dashboard-section">
          <h2>Live Pickup Tracking</h2>
          <PickupTracker booking={upcoming[0]} />
        </section>
      )}

      <div className="dashboard-history-filter-bar" role="tablist" aria-label="Filter booking history">
        {[
          { id: 'all', label: `All (${bookings.length})` },
          { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
          { id: 'completed', label: `Completed (${previous.length})` },
          { id: 'cancelled', label: `Cancelled (${cancelled.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`category-pill${historyFilter === tab.id ? ' is-active' : ''}`}
            onClick={() => setHistoryFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(historyFilter === 'all' || historyFilter === 'upcoming') && (
        <section className="dashboard-section">
          <h2>Upcoming bookings ({upcoming.length})</h2>
          {upcoming.length ? (
            <div className="dashboard-booking-list">
              {upcoming.map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  badgeLabel={booking.status || 'Confirmed'}
                  badgeClass="confirmed"
                  canCancel
                  onCancel={handleCancel}
                  onInvoice={setInvoiceBooking}
                />
              ))}
            </div>
          ) : (
            <p className="dashboard-empty-copy">
              No upcoming rides. <Link to="/bikes">Browse bikes</Link> to plan your next trip.
            </p>
          )}
        </section>
      )}

      {(historyFilter === 'all' || historyFilter === 'completed') && (
        <section className="dashboard-section">
          <h2>Previous Bookings &amp; Trip History ({previous.length})</h2>
          {previous.length ? (
            <div className="dashboard-booking-list">
              {previous.map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  badgeLabel="Completed"
                  badgeClass="completed"
                  canCancel={false}
                  onCancel={handleCancel}
                  onInvoice={setInvoiceBooking}
                />
              ))}
            </div>
          ) : (
            <p className="dashboard-empty-copy">Completed rides and trip history will appear here.</p>
          )}
        </section>
      )}

      {(historyFilter === 'all' || historyFilter === 'cancelled') && (
        <section className="dashboard-section">
          <h2>Cancelled Bookings ({cancelled.length})</h2>
          {cancelled.length ? (
            <div className="dashboard-booking-list">
              {cancelled.map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  badgeLabel="Cancelled"
                  badgeClass="cancelled"
                  canCancel={false}
                  onCancel={handleCancel}
                  onInvoice={setInvoiceBooking}
                />
              ))}
            </div>
          ) : (
            <p className="dashboard-empty-copy">No cancelled bookings.</p>
          )}
        </section>
      )}

      {recentBikes.length > 0 && (
        <section className="dashboard-section">
          <div className="section-header">
            <div><h2>Recently Viewed Bikes</h2><p>Quickly resume browsing models you opened.</p></div>
            <Link to="/bikes">Browse all →</Link>
          </div>
          <div className="fleet-grid">
            {recentBikes.map(bike => (
              <BikeCard
                key={`dash-recent-${bike.id}`}
                bike={bike}
                isFavorite={favorites.includes(bike.id)}
                isCompared={false}
                showCompare={false}
                availabilityLabel={`Available in ${bike.cities.length} cities`}
                onToggleFavorite={id => {
                  toggleFavorite(id);
                  showToast('Wishlist updated.');
                }}
                onSelect={b => navigate(`/bikes/${b.id}`)}
                onBook={setBookingBike}
              />
            ))}
          </div>
        </section>
      )}

      {invoiceBooking && <InvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />}
      {bookingBike && <BookingModal bike={bookingBike} onClose={() => setBookingBike(null)} />}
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
          <h2>Loyalty Points &amp; Rewards</h2>
          <div className="ocr-data-card">
            <div className="ocr-row"><span>Loyalty Tier</span><strong>{loyalty.tier}</strong></div>
            <div className="ocr-row"><span>Available XP Points</span><strong>{loyalty.xp} XP</strong></div>
            <div className="ocr-row"><span>Total Rides Completed</span><strong>{loyalty.ridesCompleted} rides</strong></div>
            <div className="ocr-row"><span>Distance Ridden</span><strong>{loyalty.kmsRidden} km</strong></div>
            <div className="ocr-row"><span>Claimed Vouchers</span><strong>{loyalty.claimedVouchers.length || 0}</strong></div>
            <div className="ocr-row"><span>Driving License</span><strong>{kyc.verified ? kyc.dlNumber : 'Not submitted'}</strong></div>
          </div>
          <div className="profile-quick-links">
            <Link to="/kyc" className="btn-secondary">Manage KYC</Link>
            <Link to="/loyalty" className="btn-secondary">Redeem XP Rewards</Link>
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
  const { bikes, favorites, maintenance, toggleFavorite, showToast } = useRydo();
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
          <p>Your bookmarked rides with live availability and pricing.</p>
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
              maintenanceStatus={maintenance[bike.id]?.status || 'Operational'}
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
  const { user, bookings, bikes, favorites, loyalty } = useRydo();
  const today = getLocalDateString(new Date());

  const upcomingCount = useMemo(
    () => bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'Completed' && b.dropoff >= today).length,
    [bookings, today]
  );
  const completedCount = useMemo(
    () => bookings.filter(b => b.status !== 'Cancelled' && (b.status === 'Completed' || b.dropoff < today)).length,
    [bookings, today]
  );
  const totalSpent = useMemo(
    () => bookings.filter(b => b.status !== 'Cancelled').reduce((sum, b) => sum + Number(b.total || 0), 0),
    [bookings]
  );
  const savedCount = bikes.filter(b => favorites.includes(b.id)).length;

  useEffect(() => {
    document.title = 'My Dashboard | Rydo';
  }, []);

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/home' },
            { label: 'Rider Dashboard' }
          ]}
        />

        <div className="section-header dashboard-welcome">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-gauge-high" /> PROTECTED RIDER DASHBOARD</div>
            <h1>Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ' to My Rydo'}</h1>
            <p>Track bookings, trip history, total spend, loyalty rewards, and cancellations.</p>
          </div>
          <Link to="/booking" className="btn-primary">
            <i className="fa-solid fa-plus" /> New Booking
          </Link>
        </div>

        <div className="dashboard-stats-grid dashboard-stats-four">
          <article><span>Upcoming rides</span><strong>{upcomingCount}</strong></article>
          <article><span>Total rides completed</span><strong>{completedCount + (loyalty?.ridesCompleted || 0)}</strong></article>
          <article><span>Total money spent</span><strong>₹{totalSpent.toLocaleString('en-IN')}</strong></article>
          <article><span>Loyalty XP ({loyalty?.tier})</span><strong>{loyalty?.xp || 0} XP</strong></article>
        </div>

        <nav className="dashboard-nested-tabs" aria-label="Dashboard sections">
          <NavLink
            to="/dashboard/bookings"
            className={({ isActive }) => `dashboard-tab-link${isActive ? ' is-active' : ''}`}
          >
            <i className="fa-solid fa-calendar-check" /> Bookings &amp; History
          </NavLink>
          <NavLink
            to="/dashboard/profile"
            className={({ isActive }) => `dashboard-tab-link${isActive ? ' is-active' : ''}`}
          >
            <i className="fa-solid fa-id-badge" /> Profile &amp; Rewards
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
