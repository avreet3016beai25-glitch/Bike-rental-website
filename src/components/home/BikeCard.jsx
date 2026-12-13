import React from 'react';
import { Link } from 'react-router-dom';
import { useRydo } from '../../context/RydoContext';

function resolveDiscoveryBadge(bike) {
  if (bike.badge) return bike.badge;
  if (bike.price <= 699) return 'Budget Friendly';
  if (bike.rating >= 4.8) return 'Best Seller';
  return 'Popular';
}

/**
 * Presentational BikeCard component customized entirely through props.
 * Supports both existing FleetCatalog callbacks and PPT props (onSelect, onWishlist, onCompare).
 */
export default function BikeCard({
  bike,
  isFavorite,
  isCompared,
  availabilityLabel,
  availabilityAvailable = true,
  liveUnits,
  maintenanceStatus = 'Operational',
  onToggleFavorite,
  onWishlist,
  onToggleCompare,
  onCompare,
  onSelect,
  onBook,
  onAddToCart,
  showCompare = true
}) {
  const { getBikeAverageRating } = useRydo();
  const handleFavorite = onWishlist || onToggleFavorite;
  const handleCompare = onCompare || onToggleCompare;
  const isMaintenance = maintenanceStatus === 'In Maintenance';
  const isAdminPaused = bike.available === false;
  const effectiveAvailable = availabilityAvailable && !isMaintenance && !isAdminPaused;
  const displayRating = getBikeAverageRating(bike);
  const discoveryBadge = resolveDiscoveryBadge(bike);

  return (
    <article className="bike-card">
      <div className="bike-card-badge-stack">
        <span className="bike-tag">{bike.tag}</span>
        <span className={`discovery-badge badge-${discoveryBadge.toLowerCase().replace(/\s+/g, '-')}`}>
          {discoveryBadge}
        </span>
      </div>

      {typeof liveUnits === 'number' && !isMaintenance && !isAdminPaused && (
        <span className="bike-live-units-badge" title="Live WebSocket hub inventory">
          <span className="pulse-dot" /> {liveUnits} live
        </span>
      )}
      {(isMaintenance || isAdminPaused) && (
        <span className="bike-maintenance-badge">
          <i className="fa-solid fa-wrench" /> {isMaintenance ? 'Maintenance' : 'Unavailable'}
        </span>
      )}

      <button
        type="button"
        className={`wishlist-btn${isFavorite ? ' is-fav' : ''}`}
        onClick={() => handleFavorite && handleFavorite(bike.id)}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        aria-label={isFavorite ? `Remove ${bike.name} from favorites` : `Add ${bike.name} to favorites`}
      >
        <i className={`fa-${isFavorite ? 'solid' : 'regular'} fa-heart`} />
      </button>

      <Link
        to={`/bikes/${bike.id}`}
        className="bike-image-link"
        onClick={() => onSelect && onSelect(bike)}
        aria-label={`View details for ${bike.name}`}
      >
        <img src={bike.image} alt={bike.name} className="bike-image" loading="lazy" />
      </Link>

      <div className="bike-details">
        <div className="bike-header-row">
          <h3 className="bike-title">
            <Link to={`/bikes/${bike.id}`} className="bike-title-link" onClick={() => onSelect && onSelect(bike)}>
              {bike.name}
            </Link>
          </h3>
          <div className="bike-rating-badge" title="Average customer rating">
            <i className="fa-solid fa-star" />
            {` ${displayRating}`}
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
              onClick={() => handleCompare && handleCompare(bike.id)}
            >
              <i className={`fa-solid ${isCompared ? 'fa-check' : 'fa-scale-balanced'}`} />
              {isCompared ? ' In Comparison' : ' Compare'}
            </button>
          )}
          <span className={`live-avail-pulse${effectiveAvailable ? '' : ' is-unavailable'}`}>
            <span className="pulse-dot" />
            {isMaintenance ? 'Under Maintenance' : isAdminPaused ? 'Paused by Hub' : availabilityLabel}
          </span>
        </div>

        <div className="price-row">
          <div className="price-box">
            <span className="amount">{`₹${bike.price}`}</span>
            <span className="unit">per day · 0 deposit</span>
          </div>
          <div className="bike-card-cta-group">
            {onAddToCart && (
              <button
                type="button"
                className="btn-cart-icon"
                onClick={() => onAddToCart(bike)}
                disabled={!effectiveAvailable}
                title="Add to Booking Cart"
                aria-label={`Add ${bike.name} to booking cart`}
              >
                <i className="fa-solid fa-cart-plus" />
              </button>
            )}
            <Link to={`/bikes/${bike.id}`} className="btn-details-link" title="View full specs">
              Details
            </Link>
            <button
              type="button"
              className="btn-secondary book-trigger-btn"
              onClick={() => onBook(bike)}
              disabled={!effectiveAvailable}
            >
              {isMaintenance ? 'In Service' : isAdminPaused ? 'Unavailable' : 'Book Now'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
