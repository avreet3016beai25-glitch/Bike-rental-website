import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';
import { getLocalDateString } from '../utils/dateUtils';
import InvoiceModal from '../components/InvoiceModal';
import BikeCard from '../components/home/BikeCard';
import BookingModal from '../components/BookingModal';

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
          </dl>
        )}
      </div>
    </article>
  );
}

export default function DashboardPage() {
  const { user, bookings, bikes, favorites, cancelBooking, toggleFavorite, showToast } = useRydo();
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [bookingBike, setBookingBike] = useState(null);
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
  const savedBikes = bikes.filter(bike => favorites.includes(bike.id));

  useEffect(() => {
    document.title = 'My Dashboard | Rydo';
  }, []);

  function handleCancel(bookingId) {
    if (window.confirm('Cancel this reservation?')) cancelBooking(bookingId);
  }

  function handleFavoriteToggle(bikeId) {
    toggleFavorite(bikeId);
    showToast('Wishlist updated.');
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header dashboard-welcome">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-gauge-high" /> RIDER DASHBOARD</div>
            <h1>Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ' to My Rydo'}</h1>
            <p>Bookings and saved rides stored in this browser.</p>
          </div>
          <Link to="/wishlist" className="btn-secondary">
            <i className="fa-solid fa-heart" /> Wishlist ({savedBikes.length})
          </Link>
        </div>

        <div className="dashboard-stats-grid">
          <article><span>Upcoming rides</span><strong>{upcoming.length}</strong></article>
          <article><span>Previous rides</span><strong>{previous.length}</strong></article>
          <article><span>Saved bikes</span><strong>{savedBikes.length}</strong></article>
        </div>

        <section className="dashboard-section">
          <h2>Upcoming bookings</h2>
          {upcoming.length ? (
            <div className="dashboard-booking-list">
              {upcoming.map(booking => (
                <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} onInvoice={setInvoiceBooking} />
              ))}
            </div>
          ) : <p className="dashboard-empty-copy">No upcoming rides. <Link to="/home#bikes">Find a bike</Link> to plan your next trip.</p>}
        </section>

        <section className="dashboard-section">
          <h2>Previous bookings</h2>
          {previous.length ? (
            <div className="dashboard-booking-list">
              {previous.map(booking => (
                <BookingCard key={booking.id} booking={booking} isPast onCancel={handleCancel} onInvoice={setInvoiceBooking} />
              ))}
            </div>
          ) : <p className="dashboard-empty-copy">Completed rides will appear here.</p>}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <div><h2>Saved bikes</h2><p>Your bookmarked rides.</p></div>
            {savedBikes.length > 0 && <Link to="/wishlist">View wishlist →</Link>}
          </div>
          {savedBikes.length ? (
            <div className="fleet-grid">
              {savedBikes.slice(0, 3).map(bike => (
                <BikeCard
                  key={bike.id}
                  bike={bike}
                  isFavorite
                  isCompared={false}
                  showCompare={false}
                  availabilityLabel={`Available in ${bike.cities.length} cities`}
                  onToggleFavorite={handleFavoriteToggle}
                  onToggleCompare={() => {}}
                  onBook={setBookingBike}
                />
              ))}
            </div>
          ) : <p className="dashboard-empty-copy">Save a bike with the heart button to find it here.</p>}
        </section>
      </section>

      {invoiceBooking && <InvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />}
      {bookingBike && <BookingModal bike={bookingBike} onClose={() => setBookingBike(null)} />}
    </main>
  );
}
