import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useRydo } from '../context/RydoContext';
import { useRealtimeFleet } from '../hooks/useRealtimeFleet';
import { addToCart } from '../store/cartSlice';
import { getLocalDateString } from '../utils/dateUtils';
import BikeCard from '../components/home/BikeCard';
import BookingModal from '../components/BookingModal';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function WishlistPage() {
  const { bikes, favorites, maintenance, toggleFavorite, showToast } = useRydo();
  const { availabilityMap } = useRealtimeFleet();
  const [bookingBike, setBookingBike] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const savedBikes = bikes.filter(bike => favorites.includes(bike.id));

  useEffect(() => {
    document.title = 'Wishlist | Rydo';
  }, []);

  function removeFavorite(bikeId) {
    toggleFavorite(bikeId);
    showToast('Bike removed from your wishlist.');
  }

  function handleAddToCart(bike) {
    dispatch(addToCart({
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      price: bike.price,
      cc: bike.cc,
      mileage: bike.mileage,
      city: bike.cities[0] || 'bengaluru',
      pickup: getLocalDateString(new Date()),
      dropoff: getLocalDateString(new Date(Date.now() + 86400000)),
      addons: { helmet: true, insurance: true, jacket: false }
    }));
    showToast(`${bike.name} added to Booking Cart!`);
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/home' },
            { label: 'Browse Bikes', to: '/bikes' },
            { label: 'Wishlist' }
          ]}
        />

        <div className="section-header browse-header-row">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-heart" /> YOUR SAVED FLEET</div>
            <h1>Smart Wishlist ({savedBikes.length})</h1>
            <p>Saved bikes persist across refreshes with live availability and daily pricing.</p>
          </div>
          <Link to="/bikes" className="btn-secondary">
            <i className="fa-solid fa-motorcycle" /> Explore More Bikes
          </Link>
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
                liveUnits={availabilityMap[bike.id]?.availableUnits}
                maintenanceStatus={maintenance[bike.id]?.status || 'Operational'}
                availabilityLabel={`Available in ${bike.cities.length} cities`}
                onToggleFavorite={removeFavorite}
                onToggleCompare={() => {}}
                onSelect={b => navigate(`/bikes/${b.id}`)}
                onAddToCart={handleAddToCart}
                onBook={setBookingBike}
              />
            ))}
          </div>
        ) : (
          <div className="feature-empty-state">
            <i className="fa-regular fa-heart" />
            <h2>No saved bikes yet</h2>
            <p>Tap the heart icon on any bike card to save it here for quick booking later.</p>
            <Link to="/bikes" className="btn-primary">Explore the fleet</Link>
          </div>
        )}
      </section>

      {bookingBike && (
        <BookingModal bike={bookingBike} onClose={() => setBookingBike(null)} />
      )}
    </main>
  );
}
