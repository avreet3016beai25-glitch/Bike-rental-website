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

/**
 * Container component that owns fleet fetching via Axios, filter state,
 * real-time WebSocket availability, and unidirectional data flow to presentational components.
 */
export default function BikeListContainer({
  syncWithContextFilter = true,
  initialType = 'all'
}) {
  const {
    bikes: contextBikes,
    bookings,
    favorites,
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

        return matchesSearch && matchesCategory && matchesCity && matchesPrice;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-low') return a.price - b.price;
        if (filters.sortBy === 'price-high') return b.price - a.price;
        if (filters.sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [bikes, filters, favorites]);

  return (
    <div className="fleet-interactive-container">
      <div className="fleet-telemetry-strip">
        <span className="ws-status-tag">
          <span className="pulse-dot" />
          {connected ? 'Live WebSocket Availability Synced' : 'Connecting Live Telemetry...'}
        </span>
        <span className="api-source-tag">
          <i className="fa-solid fa-plug" /> Axios Data Source: {apiSource === 'api' ? 'REST API' : 'Local Fleet Cache'}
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
        <div className="fleet-loading-state" role="status">
          <i className="fa-solid fa-spinner fa-spin" />
          <p>Fetching live motorcycle inventory via Axios...</p>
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
          <p>Try adjusting your search query, price range, or removing the city filter.</p>
          <Button variant="primary" onClick={handleResetFilters}>
            Reset Filters
          </Button>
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
