import React, { useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import PickupMapHub from '../components/PickupMapHub';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function CitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setFleetFilter } = useRydo();

  const selectedCity = searchParams.get('city') || 'all';

  useEffect(() => {
    document.title = 'Pickup Hubs & Cities | Rydo Bike Rentals';
  }, []);

  const activeCities = useMemo(() => {
    if (selectedCity === 'all') return CITIES_DATA;
    return CITIES_DATA.filter(c => c.id === selectedCity);
  }, [selectedCity]);

  function handleCitySelect(cityId) {
    if (!cityId || cityId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ city: cityId });
    }
  }

  function handleViewBikes(cityId) {
    setFleetFilter(prev => ({ ...prev, city: cityId }));
    navigate('/home#bikes');
  }

  return (
    <main className="cities-container">
      <Breadcrumbs items={[{ label: 'Home', to: '/home' }, { label: 'Pickup Hubs & Map' }]} />
      <header className="page-heading">
        <div className="eyebrow">PAN-INDIA EXPEDITIONS</div>
        <h1>Find Your Starting Point</h1>
        <p>Click any hub pin on the interactive map to choose a pickup station and view available motorcycles.</p>
      </header>

      <PickupMapHub onCityPicked={(cityId) => handleViewBikes(cityId)} />

      <div className="category-pills" role="tablist">
        <button
          type="button"
          className={`category-pill${!selectedCity || selectedCity === 'all' ? ' is-active' : ''}`}
          onClick={() => handleCitySelect('all')}
        >
          <i className="fa-solid fa-earth-asia" style={{ marginRight: '6px' }} />
          All Cities
        </button>
        {CITIES_DATA.map(c => (
          <button
            key={c.id}
            type="button"
            className={`category-pill${selectedCity === c.id ? ' is-active' : ''}`}
            onClick={() => handleCitySelect(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="city-grid" aria-label="City pickup locations">
        {activeCities.map(city => (
          <article key={city.id} className="city-card expanded">
            <div className="city-card-header">
              <div className="city-icon">
                <i className={`fa-solid ${city.icon}`} />
              </div>
              {city.popularBadge && <span className="city-popular-badge">{city.popularBadge}</span>}
            </div>

            <h2>{city.name}</h2>
            <p className="city-hub-address">
              <i className="fa-solid fa-map-pin" /> {city.hub}
            </p>
            <p className="city-tagline">{city.tagline}</p>

            <div className="city-details-box">
              <div>
                <span>Fleet Size:</span>
                <strong>{`${city.bikesCount} Bikes`}</strong>
              </div>
              <div>
                <span>Operating Hours:</span>
                <strong>{city.hours}</strong>
              </div>
            </div>

            <div className="city-route-box">
              <span className="route-label">
                <i className="fa-solid fa-route" /> Recommended Route:
              </span>
              <p>{city.scenicRoute}</p>
            </div>

            <button
              type="button"
              className="city-book-link btn-secondary"
              onClick={() => handleViewBikes(city.id)}
            >
              {`View Bikes in ${city.name} `}
              <i className="fa-solid fa-arrow-right" />
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}
