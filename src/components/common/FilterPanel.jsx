import React from 'react';
import { CITIES_DATA } from '../../data/rydoData';
import Button from './Button';

/**
 * Presentational FilterPanel component rendering category, price, fuelType,
 * transmission, availability, location, and sort filters.
 */
export default function FilterPanel({
  filters,
  categories = [],
  onFilterChange,
  onReset,
  maxPriceLimit = 2500
}) {
  return (
    <div className="filter-panel">
      {categories.length > 0 && (
        <div className="category-pills" role="tablist" aria-label="Bike categories">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              className={`category-pill${filters.type === cat.id ? ' is-active' : ''}`}
              onClick={() => onFilterChange('type', cat.id)}
              role="tab"
              aria-selected={filters.type === cat.id}
            >
              {cat.label}
              <span className="cat-count">{cat.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="filter-panel-controls">
        <div className="filter-control-item">
          <label htmlFor="filter-location">
            <i className="fa-solid fa-location-dot" /> Location
          </label>
          <select
            id="filter-location"
            value={filters.location}
            onChange={e => onFilterChange('location', e.target.value)}
            className="fleet-sort-select"
          >
            <option value="">All Cities</option>
            {CITIES_DATA.map(city => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-control-item">
          <label htmlFor="filter-fuel">
            <i className="fa-solid fa-gas-pump" /> Fuel Type
          </label>
          <select
            id="filter-fuel"
            value={filters.fuelType || 'all'}
            onChange={e => onFilterChange('fuelType', e.target.value)}
            className="fleet-sort-select"
          >
            <option value="all">All Fuel Types</option>
            <option value="Petrol">Petrol</option>
            <option value="Electric">Electric (EV)</option>
          </select>
        </div>

        <div className="filter-control-item">
          <label htmlFor="filter-transmission">
            <i className="fa-solid fa-gears" /> Transmission
          </label>
          <select
            id="filter-transmission"
            value={filters.transmission || 'all'}
            onChange={e => onFilterChange('transmission', e.target.value)}
            className="fleet-sort-select"
          >
            <option value="all">All Transmissions</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
        </div>

        <div className="filter-control-item">
          <label htmlFor="filter-availability">
            <i className="fa-solid fa-circle-check" /> Availability
          </label>
          <select
            id="filter-availability"
            value={filters.availability || 'all'}
            onChange={e => onFilterChange('availability', e.target.value)}
            className="fleet-sort-select"
          >
            <option value="all">All Fleet</option>
            <option value="available">Available Now</option>
          </select>
        </div>

        <div className="filter-control-item filter-price-item">
          <label htmlFor="filter-max-price">
            <i className="fa-solid fa-indian-rupee-sign" /> Max Price:{' '}
            <strong>{filters.price >= maxPriceLimit ? 'Any' : `₹${filters.price}/day`}</strong>
          </label>
          <input
            id="filter-max-price"
            type="range"
            min="400"
            max={maxPriceLimit}
            step="100"
            value={filters.price}
            onChange={e => onFilterChange('price', Number(e.target.value))}
            className="price-range-slider"
          />
        </div>

        <div className="filter-control-item">
          <label htmlFor="fleet-sort">
            <i className="fa-solid fa-arrow-down-wide-short" /> Sort
          </label>
          <select
            id="fleet-sort"
            value={filters.sortBy}
            onChange={e => onFilterChange('sortBy', e.target.value)}
            className="fleet-sort-select"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {onReset && (
          <Button variant="secondary" onClick={onReset} className="filter-reset-btn">
            <i className="fa-solid fa-rotate-left" /> Reset
          </Button>
        )}
      </div>
    </div>
  );
}
