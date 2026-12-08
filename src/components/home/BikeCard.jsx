import React from 'react';

export default function BikeCard({
  bike,
  isFavorite,
  isCompared,
  availabilityLabel,
  availabilityAvailable = true,
  onToggleFavorite,
  onToggleCompare,
  onBook,
  showCompare = true
}) {
  return (
    <article className="bike-card">
      <span className="bike-tag">{bike.tag}</span>
      <button
        type="button"
        className={`wishlist-btn${isFavorite ? ' is-fav' : ''}`}
        onClick={() => onToggleFavorite(bike.id)}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        aria-label={isFavorite ? `Remove ${bike.name} from favorites` : `Add ${bike.name} to favorites`}
      >
        <i className={`fa-${isFavorite ? 'solid' : 'regular'} fa-heart`} />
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
          <span><i className="fa-solid fa-gauge-high" /> {bike.cc}</span>
          <span><i className="fa-solid fa-gas-pump" /> {bike.mileage}</span>
          <span><i className="fa-solid fa-gears" /> {bike.transmission}</span>
        </div>

        <div className="compare-quick-toggle">
          {showCompare && (
            <button
              type="button"
              className={`btn-compare-pill${isCompared ? ' is-compared' : ''}`}
              onClick={() => onToggleCompare(bike.id)}
            >
              <i className={`fa-solid ${isCompared ? 'fa-check' : 'fa-scale-balanced'}`} />
              {isCompared ? ' In Comparison' : ' Compare'}
            </button>
          )}
          <span className={`live-avail-pulse${availabilityAvailable ? '' : ' is-unavailable'}`}>
            <span className="pulse-dot" />
            {availabilityLabel}
          </span>
        </div>

        <div className="price-row">
          <div className="price-box">
            <span className="amount">{`₹${bike.price}`}</span>
            <span className="unit">per day · 0 deposit</span>
          </div>
          <button type="button" className="btn-secondary book-trigger-btn" onClick={() => onBook(bike)}>
            Book Now
          </button>
        </div>
      </div>
    </article>
  );
}
