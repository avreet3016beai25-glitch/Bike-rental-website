import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import BikeListContainer from '../components/BikeListContainer';

export default function BrowseBikesPage() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'all';
  const cartCount = useSelector(state => state.cart.items.length);

  useEffect(() => {
    document.title = 'Browse Bikes | Rydo';
  }, []);

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header browse-header-row">
          <div>
            <div className="badge-pill">
              <i className="fa-solid fa-motorcycle" /> BROWSE COMPLETE FLEET
            </div>
            <h1>Explore All Rydo Motorcycles</h1>
            <p>
              Filter by category, max daily rate, and pickup city — synced with real-time WebSocket hub inventory.
            </p>
          </div>
          <Link to="/booking" className="btn-primary">
            <i className="fa-solid fa-cart-shopping" /> Booking Cart ({cartCount})
          </Link>
        </div>

        <BikeListContainer syncWithContextFilter initialType={initialType} />
      </section>
    </main>
  );
}
