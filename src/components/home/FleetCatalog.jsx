import React, { useState, useMemo } from 'react';
import { BIKES_DATA } from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';
import BikeCompareModal from '../BikeCompareModal';
import BookingModal from '../BookingModal';

export default function FleetCatalog() {
  const { favorites, toggleFavorite, fleetFilter, setFleetFilter, showToast } = useRydo();

  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [bookingBike, setBookingBike] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const search = fleetFilter.search || '';
  const cityFilter = fleetFilter.city || '';
  const selectedDates = fleetFilter.dates || null;

  function setSearch(val) {
    setFleetFilter(prev => ({ ...prev, search: val }));
  }

  function clearCityFilter() {
    setFleetFilter(prev => ({ ...prev, city: '' }));
    showToast('Filter cleared. Showing all cities.');
  }

  function handleToggleFavorite(bikeId, e) {
    e.stopPropagation();
    const wasFav = favorites.includes(bikeId);
    toggleFavorite(bikeId);
    const bike = BIKES_DATA.find(b => b.id === bikeId);
    if (!wasFav) {
      showToast(`Added ${bike ? bike.name : 'bike'} to favorites ♥`);
    } else {
      showToast(`Removed ${bike ? bike.name : 'bike'} from favorites`);
    }
  }

  function toggleCompareBike(bikeId, e) {
    e.stopPropagation();
    if (compareIds.includes(bikeId)) {
      setCompareIds(compareIds.filter(id => id !== bikeId));
    } else {
      if (compareIds.length >= 3) {
        showToast('You can compare maximum 3 bikes at once.', 'error');
        return;
      }
      setCompareIds([...compareIds, bikeId]);
      showToast('Added to comparison matrix');
    }
  }

  const categories = [
    { id: 'all', label: 'All Bikes', count: BIKES_DATA.length },
    { id: 'favorites', label: 'Favorites ♥', count: favorites.length },
    { id: 'cruiser', label: 'Cruisers', count: BIKES_DATA.filter(b => b.category === 'cruiser').length },
    { id: 'sports', label: 'Sports', count: BIKES_DATA.filter(b => b.category === 'sports').length },
    { id: 'adventure', label: 'Adventure', count: BIKES_DATA.filter(b => b.category === 'adventure').length },
    { id: 'electric', label: 'Electric', count: BIKES_DATA.filter(b => b.category === 'electric').length },
    { id: 'commuter', label: 'Commuter', count: BIKES_DATA.filter(b => b.category === 'commuter').length }
  ];

  const filteredBikes = useMemo(() => {
    return BIKES_DATA.filter(bike => {
      const matchesSearch =
        bike.name.toLowerCase().includes(search.toLowerCase()) ||
        bike.tag.toLowerCase().includes(search.toLowerCase()) ||
        bike.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === 'all'
          ? true
          : activeCategory === 'favorites'
          ? favorites.includes(bike.id)
          : bike.category === activeCategory;

      const matchesCity = !cityFilter || bike.cities.includes(cityFilter);

      return matchesSearch && matchesCategory && matchesCity;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [search, activeCategory, sortBy, cityFilter, favorites]);

  return (
    <div className="fleet-interactive-container">
      <div className="fleet-controls">
        <div className="search-input-wrapper">
          <i className="fa-solid fa-magnifying-glass search-icon" />
          <input
            type="text"
            placeholder="Search bikes by model (e.g. Royal Enfield, Duke, Ather)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="fleet-search-input"
          />
          {search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearch('')}
              title="Clear search"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>

        <div className="fleet-sort-wrapper">
          <label htmlFor="fleet-sort">
            <i className="fa-solid fa-arrow-down-wide-short" /> Sort:
          </label>
          <select
            id="fleet-sort"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="fleet-sort-select"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="category-pills" role="tablist" aria-label="Bike categories">
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            className={`category-pill${activeCategory === cat.id ? ' is-active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
            role="tab"
            aria-selected={activeCategory === cat.id}
          >
            {cat.label}
            <span className="cat-count">{cat.count}</span>
          </button>
        ))}
      </div>

      {cityFilter && (
        <div className="active-city-filter-bar">
          <span>
            <i className="fa-solid fa-location-dot" />{' '}
            {`Filtering for: ${cityFilter.toUpperCase()}`}
          </span>
          <button type="button" onClick={clearCityFilter} className="clear-city-btn">
            Show all cities ×
          </button>
        </div>
      )}

      {filteredBikes.length > 0 ? (
        <div className="fleet-grid">
          {filteredBikes.map(bike => {
            const isFav = favorites.includes(bike.id);
            const isCompared = compareIds.includes(bike.id);
            return (
              <div key={bike.id} className="bike-card">
                <span className="bike-tag">{bike.tag}</span>
                <button
                  type="button"
                  className={`wishlist-btn${isFav ? ' is-fav' : ''}`}
                  onClick={e => handleToggleFavorite(bike.id, e)}
                  title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <i className={`fa-${isFav ? 'solid' : 'regular'} fa-heart`} />
                </button>
                <img src={bike.image} alt={bike.name} className="bike-image" loading="lazy" />

                <div className="bike-details">
                  <div className="bike-header-row">
                    <h3 className="bike-title">{bike.name}</h3>
                    <div className="bike-rating-badge">
                      <i className="fa-solid fa-star" />
                      {` ${bike.rating}`}
                    </div>
                  </div>

                  <div className="bike-specs">
                    <span>
                      <i className="fa-solid fa-gauge-high" /> {bike.cc}
                    </span>
                    <span>
                      <i className="fa-solid fa-gas-pump" /> {bike.mileage}
                    </span>
                    <span>
                      <i className="fa-solid fa-gears" /> {bike.transmission}
                    </span>
                  </div>

                  <div className="compare-quick-toggle">
                    <button
                      type="button"
                      className={`btn-compare-pill${isCompared ? ' is-compared' : ''}`}
                      onClick={e => toggleCompareBike(bike.id, e)}
                    >
                      <i className={`fa-solid ${isCompared ? 'fa-check' : 'fa-scale-balanced'}`} />
                      {isCompared ? ' In Comparison' : ' Compare'}
                    </button>
                    <span className="live-avail-pulse">
                      <span className="pulse-dot" />
                      Instant Key Handover
                    </span>
                  </div>

                  <div className="price-row">
                    <div className="price-box">
                      <span className="amount">{`₹${bike.price}`}</span>
                      <span className="unit">per day · 0 deposit</span>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary book-trigger-btn"
                      onClick={() => setBookingBike(bike)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="fleet-empty-state">
          <i className="fa-solid fa-motorcycle-slash" />
          <h3>No matching motorcycles found</h3>
          <p>Try adjusting your search query, selecting &quot;All Bikes&quot;, or removing the city filter.</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setActiveCategory('all');
              setFleetFilter(prev => ({ ...prev, search: '', city: '' }));
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {compareIds.length > 0 && (
        <div className="compare-floating-dock">
          <div className="dock-content">
            <i className="fa-solid fa-scale-balanced" />
            <span>{`${compareIds.length} Bike${compareIds.length > 1 ? 's' : ''} Selected to Compare`}</span>
            <button
              type="button"
              className="btn-primary compare-now-btn"
              onClick={() => setShowCompareModal(true)}
            >
              Compare Specs Matrix →
            </button>
            <button
              type="button"
              className="clear-compare-btn"
              onClick={() => setCompareIds([])}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {showCompareModal && (
        <BikeCompareModal
          bikeIds={compareIds}
          onClose={() => setShowCompareModal(false)}
          onBook={bike => {
            setShowCompareModal(false);
            setBookingBike(bike);
          }}
        />
      )}

      {bookingBike && (
        <BookingModal
          bike={bookingBike}
          initialCity={cityFilter}
          initialDates={selectedDates}
          onClose={() => setBookingBike(null)}
        />
      )}
    </div>
  );
}
