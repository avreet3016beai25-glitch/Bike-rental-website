import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';
import BikeCard from '../components/home/BikeCard';
import BookingModal from '../components/BookingModal';

export default function WishlistPage() {
  const { bikes, favorites, toggleFavorite, showToast } = useRydo();
  const [bookingBike, setBookingBike] = useState(null);
  const savedBikes = bikes.filter(bike => favorites.includes(bike.id));

  useEffect(() => {
    document.title = 'Wishlist | Rydo';
  }, []);

  function removeFavorite(bikeId) {
    toggleFavorite(bikeId);
    showToast('Bike removed from your wishlist.');
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-heart" /> YOUR SAVED FLEET</div>
            <h1>Wishlist</h1>
            <p>Your favorite rides stay saved on this device.</p>
          </div>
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
                onToggleFavorite={removeFavorite}
                onToggleCompare={() => {}}
                onBook={setBookingBike}
              />
            ))}
          </div>
        ) : (
          <div className="feature-empty-state">
            <i className="fa-regular fa-heart" />
            <h2>No saved bikes yet</h2>
            <p>Tap the heart on a bike card to keep it here for later.</p>
            <Link to="/home#bikes" className="btn-primary">Explore the fleet</Link>
          </div>
        )}
      </section>

      {bookingBike && (
        <BookingModal bike={bookingBike} onClose={() => setBookingBike(null)} />
      )}
    </main>
  );
}
