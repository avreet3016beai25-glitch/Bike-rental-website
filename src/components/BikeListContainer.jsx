import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { fetchBikes } from '../services/api';
import { useRealtimeFleet } from '../hooks/useRealtimeFleet';
import { findBookingConflict } from '../utils/bookingUtils';
import { getLocalDateString } from '../utils/dateUtils';
import { addToCart } from '../store/cartSlice';
import SearchBar from './common/SearchBar';
import FilterPanel from './common/FilterPanel';
import BikeCard from './home/BikeCard';
import BikeCompareModal from './BikeCompareModal';
import BookingModal from './BookingModal';
import Button from './common/Button';

function BikeCardSkeleton() {
  return (
    <div className="bike-card bike-card-skeleton" aria-hidden="true">
      <div className="skeleton-box skeleton-image" />
      <div className="bike-details">
        <div className="skeleton-box skeleton-title" />
        <div className="skeleton-box skeleton-specs" />
        <div className="skeleton-row">
          <div className="skeleton-box skeleton-price" />
          <div className="skeleton-box skeleton-btn" />
        </div>
      </div>
    </div>
  );
}

/**
 * Container component that owns fleet fetching via Axios, advanced filter state,
 * recently viewed & personalised recommendations, and real-time availability.
 */
export default function BikeListContainer({
  syncWithContextFilter = true,
  initialType = 'all',
  showDiscoveryShelves = true
}) {
  const {
    bikes: contextBikes,
    bookings,
    favorites,
    recentlyViewed,
    preferences,
    setPreferences,
    maintenance,
    toggleFavorite,
    fleetFilter,
    setFleetFilter,
    showToast
  } = useRydo();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { connected, availabilityMap } = useRealtimeFleet();

  const [bikes, setBikes] = useState(contextBikes);
  const [loading, setLoading] = useState(true);
  const [apiSource, setApiSource] = useState('local');
  const [filters, setFilters] = useState({
    type: initialType,
    price: 2500,
    location: syncWithContextFilter ? (fleetFilter.city || '') : '',
    fuelType: 'all',
    transmission: 'all',
    availability: 'all',
    search: syncWithContextFilter ? (fleetFilter.search || '') : '',
    sortBy: 'featured'
  });

  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [bookingBike, setBookingBike] = useState(null);

  const selectedDates = syncWithContextFilter ? (fleetFilter.dates || null) : null;

  useEffect(() => {
    if (!syncWithContextFilter) return;
    setFilters(prev => {
      const nextLocation = fleetFilter.city || '';
      const nextSearch = fleetFilter.search || '';
      if (prev.location === nextLocation && prev.search === nextSearch) return prev;
      return { ...prev, location: nextLocation, search: nextSearch };
    });
  }, [syncWithContextFilter, fleetFilter.city, fleetFilter.search]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchBikes()
      .then(({ data, source }) => {
        if (!active) return;
        const merged = source === 'api' && Array.isArray(data) && data.length ? data : contextBikes;
        setBikes(merged);
        setApiSource(source);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setBikes(contextBikes);
        setApiSource('local');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contextBikes]);

  const handleSearchChange = useCallback(val => {
    setFilters(prev => ({ ...prev, search: val }));
    if (syncWithContextFilter) {
      setFleetFilter(prev => ({ ...prev, search: val }));
    }
  }, [syncWithContextFilter, setFleetFilter]);

  const handleFilterChange = useCallback((key, val) => {
    setFilters(prev => ({ ...prev, [key]: val }));
    if (syncWithContextFilter && key === 'location') {
      setFleetFilter(prev => ({ ...prev, city: val }));
    }
  }, [syncWithContextFilter, setFleetFilter]);

  const handleResetFilters = useCallback(() => {
    setFilters({
      type: 'all',
      price: 2500,
      location: '',
      fuelType: 'all',
      transmission: 'all',
      availability: 'all',
      search: '',
      sortBy: 'featured'
    });
    if (syncWithContextFilter) {
      setFleetFilter(prev => ({ ...prev, search: '', city: '' }));
    }
    showToast('Filters reset. Showing complete fleet.');
  }, [syncWithContextFilter, setFleetFilter, showToast]);

  const handleToggleFavorite = useCallback(bikeId => {
    const wasFav = favorites.includes(bikeId);
    toggleFavorite(bikeId);
    const bike = bikes.find(b => b.id === bikeId);
    showToast(
      wasFav
        ? `Removed ${bike ? bike.name : 'bike'} from favorites`
        : `Added ${bike ? bike.name : 'bike'} to favorites ♥`
    );
  }, [favorites, toggleFavorite, bikes, showToast]);

  const handleToggleCompare = useCallback(bikeId => {
    setCompareIds(prev => {
      if (prev.includes(bikeId)) {
        return prev.filter(id => id !== bikeId);
      }
      if (prev.length >= 3) {
        showToast('You can compare maximum 3 bikes at once.', 'error');
        return prev;
      }
      showToast('Added to comparison matrix');
      return [...prev, bikeId];
    });
  }, [showToast]);

  const handleAddToCart = useCallback(bike => {
    const city = filters.location || bike.cities[0] || 'bengaluru';
    const pickup = selectedDates?.pickup || getLocalDateString(new Date());
    const dropoff = selectedDates?.dropoff || getLocalDateString(new Date(Date.now() + 86400000));
    dispatch(addToCart({
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      price: bike.price,
      cc: bike.cc,
      mileage: bike.mileage,
      city,
      pickup,
      dropoff,
      addons: { helmet: true, insurance: true, jacket: false }
    }));
    showToast(`${bike.name} added to your Booking Cart!`);
  }, [dispatch, filters.location, selectedDates, showToast]);

  const handleSelectBike = useCallback(bike => {
    navigate(`/bikes/${bike.id}`);
  }, [navigate]);

  const categories = useMemo(() => [
    { id: 'all', label: 'All Bikes', count: bikes.length },
    { id: 'favorites', label: 'Favorites ♥', count: bikes.filter(b => favorites.includes(b.id)).length },
    { id: 'cruiser', label: 'Cruisers', count: bikes.filter(b => b.category === 'cruiser').length },
    { id: 'sports', label: 'Sports', count: bikes.filter(b => b.category === 'sports').length },
    { id: 'adventure', label: 'Adventure', count: bikes.filter(b => b.category === 'adventure').length },
    { id: 'electric', label: 'Electric', count: bikes.filter(b => b.category === 'electric').length },
    { id: 'commuter', label: 'Commuter', count: bikes.filter(b => b.category === 'commuter').length }
  ], [bikes, favorites]);

  const isBikeAvailableNow = useCallback((bike) => {
    const isMaint = maintenance[bike.id]?.status === 'In Maintenance';
    const isPaused = bike.available === false;
    const hasConflict = Boolean(
      selectedDates &&
      findBookingConflict(bookings, {
        bikeId: bike.id,
        city: filters.location,
        pickup: selectedDates.pickup,
        dropoff: selectedDates.dropoff
      })
    );
    return !isMaint && !isPaused && !hasConflict;
  }, [maintenance, selectedDates, bookings, filters.location]);

  const filteredBikes = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return bikes
      .filter(bike => {
        const matchesSearch =
          !query ||
          bike.name.toLowerCase().includes(query) ||
          (bike.tag || '').toLowerCase().includes(query) ||
          bike.category.toLowerCase().includes(query);

        const matchesCategory =
          filters.type === 'all'
            ? true
            : filters.type === 'favorites'
            ? favorites.includes(bike.id)
            : bike.category === filters.type;

        const matchesCity = !filters.location || bike.cities.includes(filters.location);
        const matchesPrice = filters.price >= 2500 || bike.price <= filters.price;
        const matchesFuel =
          filters.fuelType === 'all' ||
          (bike.fuelType || 'Petrol') === filters.fuelType;
        const matchesTransmission =
          filters.transmission === 'all' ||
          bike.transmission === filters.transmission;
        const matchesAvailability =
          filters.availability === 'all' || isBikeAvailableNow(bike);

        return (
          matchesSearch &&
          matchesCategory &&
          matchesCity &&
          matchesPrice &&
          matchesFuel &&
          matchesTransmission &&
          matchesAvailability
        );
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-low') return a.price - b.price;
        if (filters.sortBy === 'price-high') return b.price - a.price;
        if (filters.sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [bikes, filters, favorites, isBikeAvailableNow]);

  const recentlyViewedBikes = useMemo(
    () => recentlyViewed.map(id => bikes.find(b => b.id === id)).filter(Boolean).slice(0, 3),
    [recentlyViewed, bikes]
  );

  const popularBikes = useMemo(() => {
    return [...bikes]
      .sort((a, b) => {
        const aBookings = bookings.filter(bk => bk.bikeId === a.id && bk.status !== 'Cancelled').length;
        const bBookings = bookings.filter(bk => bk.bikeId === b.id && bk.status !== 'Cancelled').length;
        const aScore = aBookings * 300 + (a.reviews || 0) + a.rating * 100;
        const bScore = bBookings * 300 + (b.reviews || 0) + b.rating * 100;
        return bScore - aScore;
      })
      .slice(0, 3);
  }, [bikes, bookings]);

  const recommendedBikes = useMemo(() => {
    const prefBudget = Number(preferences?.budget || 1500);
    const prefCategory = preferences?.category || 'all';
    const prefStyle = preferences?.ridingStyle || 'all';

    const styleToCategories = {
      all: [],
      commute: ['commuter', 'electric'],
      touring: ['cruiser', 'adventure'],
      adventure: ['adventure', 'cruiser'],
      sport: ['sports'],
      eco: ['electric']
    };
    const styleCats = styleToCategories[prefStyle] || [];

    const preferredFromActivity = new Set(
      [...favorites, ...recentlyViewed]
        .map(id => bikes.find(b => b.id === id)?.category)
        .filter(Boolean)
    );

    return bikes
      .filter(b => isBikeAvailableNow(b))
      .map(bike => {
        let score = bike.rating * 10;
        const reasons = [];

        if (bike.price <= prefBudget) {
          score += 25;
          reasons.push(`Within ₹${prefBudget}/day`);
        } else {
          score -= 15;
        }
        if (prefCategory !== 'all' && bike.category === prefCategory) {
          score += 30;
          reasons.push(`Matches ${prefCategory}`);
        }
        if (styleCats.length && styleCats.includes(bike.category)) {
          score += 22;
          reasons.push(`Fits ${prefStyle} style`);
        }
        if (preferredFromActivity.has(bike.category)) {
          score += 12;
          reasons.push('Similar to your saved rides');
        }
        return { bike, score, reason: reasons[0] || 'Top-rated match' };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [bikes, favorites, recentlyViewed, preferences, isBikeAvailableNow]);

  return (
    <div className="fleet-interactive-container">
      <div className="fleet-telemetry-strip">
        <span className="ws-status-tag">
          <span className="pulse-dot" />
          {connected ? 'Live Hub Availability Synced' : 'Syncing Hub Telemetry...'}
        </span>
        <span className="api-source-tag">
          <i className="fa-solid fa-layer-group" /> {filteredBikes.length} of {bikes.length} bikes · {apiSource === 'api' ? 'REST API' : 'Local Fleet'}
        </span>
      </div>

      <div className="fleet-controls">
        <SearchBar value={filters.search} onChange={handleSearchChange} />
      </div>

      <FilterPanel
        filters={filters}
        categories={categories}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {filters.location && (
        <div className="active-city-filter-bar">
          <span>
            <i className="fa-solid fa-location-dot" />{' '}
            {`Filtering for: ${filters.location.toUpperCase()}`}
          </span>
          <button
            type="button"
            onClick={() => handleFilterChange('location', '')}
            className="clear-city-btn"
          >
            Show all cities ×
          </button>
        </div>
      )}

      {loading ? (
        <div className="fleet-grid" aria-label="Loading fleet">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <BikeCardSkeleton key={n} />
          ))}
        </div>
      ) : filteredBikes.length > 0 ? (
        <div className="fleet-grid">
          {filteredBikes.map(bike => {
            const isUnavailable = Boolean(
              selectedDates &&
              findBookingConflict(bookings, {
                bikeId: bike.id,
                city: filters.location,
                pickup: selectedDates.pickup,
                dropoff: selectedDates.dropoff
              })
            );
            const liveInfo = availabilityMap[bike.id];
            const maintInfo = maintenance[bike.id];
            const cityName = CITIES_DATA.find(c => c.id === filters.location)?.name || filters.location;

            return (
              <BikeCard
                key={bike.id}
                bike={bike}
                isFavorite={favorites.includes(bike.id)}
                isCompared={compareIds.includes(bike.id)}
                liveUnits={liveInfo?.availableUnits}
                maintenanceStatus={maintInfo?.status || 'Operational'}
                availabilityAvailable={!isUnavailable}
                availabilityLabel={
                  isUnavailable
                    ? 'Unavailable for dates'
                    : filters.location
                    ? `Available in ${cityName}`
                    : `Available in ${bike.cities.length} cities`
                }
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onSelect={handleSelectBike}
                onAddToCart={handleAddToCart}
                onBook={setBookingBike}
              />
            );
          })}
        </div>
      ) : (
        <div className="fleet-empty-state">
          <i className="fa-solid fa-motorcycle-slash" />
          <h3>No matching motorcycles found</h3>
          <p>Try adjusting your search query, fuel/transmission filter, price range, or city.</p>
          <Button variant="primary" onClick={handleResetFilters}>
            Reset Filters
          </Button>
        </div>
      )}

      {showDiscoveryShelves && (
        <div className="discovery-shelves-wrap">
          {recommendedBikes.length > 0 && (
            <section className="discovery-shelf">
              <div className="section-header browse-header-row" style={{ marginBottom: '16px' }}>
                <div>
                  <div className="badge-pill"><i className="fa-solid fa-wand-magic-sparkles" /> PERSONALISED FOR YOU</div>
                  <h3>Recommended Bikes</h3>
                  <p>Tailored to your budget, category, and riding style preferences.</p>
                </div>
              </div>

              <div className="pref-tuner-bar" aria-label="Personalise recommendations">
                <label>
                  Max Budget
                  <select
                    value={preferences?.budget || 1500}
                    onChange={e => setPreferences(prev => ({ ...prev, budget: Number(e.target.value) }))}
                  >
                    <option value={600}>Up to ₹600/day</option>
                    <option value={900}>Up to ₹900/day</option>
                    <option value={1500}>Up to ₹1,500/day</option>
                    <option value={2500}>Any budget</option>
                  </select>
                </label>
                <label>
                  Preferred Category
                  <select
                    value={preferences?.category || 'all'}
                    onChange={e => setPreferences(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="all">All Categories</option>
                    <option value="cruiser">Cruiser</option>
                    <option value="sports">Sports</option>
                    <option value="adventure">Adventure</option>
                    <option value="electric">Electric</option>
                    <option value="commuter">Commuter</option>
                  </select>
                </label>
                <label>
                  Riding Style
                  <select
                    value={preferences?.ridingStyle || 'touring'}
                    onChange={e => setPreferences(prev => ({ ...prev, ridingStyle: e.target.value }))}
                  >
                    <option value="all">Any Style</option>
                    <option value="commute">Daily City Commute</option>
                    <option value="touring">Highway Touring</option>
                    <option value="adventure">Mountain &amp; Off-Road</option>
                    <option value="sport">Sport &amp; Track</option>
                    <option value="eco">Eco Electric</option>
                  </select>
                </label>
              </div>

              <div className="fleet-grid">
                {recommendedBikes.map(({ bike, reason }) => (
                  <div key={`rec-${bike.id}`} className="recommended-card-wrap">
                    <div className="match-reason-strip">
                      <i className="fa-solid fa-bullseye" /> {reason}
                    </div>
                    <BikeCard
                      bike={bike}
                      isFavorite={favorites.includes(bike.id)}
                      isCompared={compareIds.includes(bike.id)}
                      liveUnits={availabilityMap[bike.id]?.availableUnits}
                      maintenanceStatus={maintenance[bike.id]?.status || 'Operational'}
                      availabilityLabel={`Available in ${bike.cities.length} cities`}
                      onToggleFavorite={handleToggleFavorite}
                      onToggleCompare={handleToggleCompare}
                      onSelect={handleSelectBike}
                      onAddToCart={handleAddToCart}
                      onBook={setBookingBike}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {popularBikes.length > 0 && (
            <section className="discovery-shelf">
              <div className="section-header" style={{ marginBottom: '18px' }}>
                <div>
                  <div className="badge-pill"><i className="fa-solid fa-fire" /> MOST BOOKED</div>
                  <h3>Popular Bikes</h3>
                  <p>Rider-favorite motorcycles across Bengaluru, Goa, Mumbai, Delhi, and Ladakh.</p>
                </div>
              </div>
              <div className="fleet-grid">
                {popularBikes.map(bike => (
                  <BikeCard
                    key={`pop-${bike.id}`}
                    bike={bike}
                    isFavorite={favorites.includes(bike.id)}
                    isCompared={compareIds.includes(bike.id)}
                    liveUnits={availabilityMap[bike.id]?.availableUnits}
                    maintenanceStatus={maintenance[bike.id]?.status || 'Operational'}
                    availabilityLabel={`Available in ${bike.cities.length} cities`}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCompare={handleToggleCompare}
                    onSelect={handleSelectBike}
                    onAddToCart={handleAddToCart}
                    onBook={setBookingBike}
                  />
                ))}
              </div>
            </section>
          )}

          {recentlyViewedBikes.length > 0 && (
            <section className="discovery-shelf">
              <div className="section-header" style={{ marginBottom: '18px' }}>
                <div>
                  <div className="badge-pill"><i className="fa-solid fa-clock-rotate-left" /> RECENTLY VIEWED</div>
                  <h3>Continue Exploring</h3>
                  <p>Bikes you checked recently, saved in your browser.</p>
                </div>
              </div>
              <div className="fleet-grid">
                {recentlyViewedBikes.map(bike => (
                  <BikeCard
                    key={`recent-${bike.id}`}
                    bike={bike}
                    isFavorite={favorites.includes(bike.id)}
                    isCompared={compareIds.includes(bike.id)}
                    liveUnits={availabilityMap[bike.id]?.availableUnits}
                    maintenanceStatus={maintenance[bike.id]?.status || 'Operational'}
                    availabilityLabel={`Available in ${bike.cities.length} cities`}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCompare={handleToggleCompare}
                    onSelect={handleSelectBike}
                    onAddToCart={handleAddToCart}
                    onBook={setBookingBike}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {compareIds.length > 0 && (
        <div className="compare-floating-dock">
          <div className="dock-content">
            <i className="fa-solid fa-scale-balanced" />
            <span>{`${compareIds.length} Bike${compareIds.length > 1 ? 's' : ''} Selected to Compare`}</span>
            <Button
              variant="primary"
              className="compare-now-btn"
              onClick={() => setShowCompareModal(true)}
            >
              Compare Specs Matrix →
            </Button>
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
          initialCity={filters.location}
          initialDates={selectedDates}
          onClose={() => setBookingBike(null)}
        />
      )}
    </div>
  );
}
