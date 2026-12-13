import React, { useMemo, useState } from 'react';
import { MATCH_DESCRIPTIONS } from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';

const CATEGORY_LABELS = {
  cruiser: 'Cruiser',
  sports: 'Sports',
  adventure: 'Adventure',
  electric: 'Electric',
  commuter: 'Commuter'
};

const BUDGET_OPTIONS = [
  { value: '600', label: 'Up to ₹600/day' },
  { value: '900', label: 'Up to ₹900/day' },
  { value: '1500', label: 'Up to ₹1,500/day' },
  { value: 'unlimited', label: 'Any budget' }
];

export default function SmartRideMatcher({ onClose }) {
  const { bikes, preferences, setPreferences, setFleetFilter, showToast } = useRydo();
  const [category, setCategory] = useState(preferences?.category || 'all');
  const [budget, setBudget] = useState(String(preferences?.budget || '900'));
  const [hasSearched, setHasSearched] = useState(false);

  const categories = useMemo(
    () => [...new Set(bikes.map(bike => bike.category))].filter(Boolean),
    [bikes]
  );
  const recommendations = useMemo(
    () => bikes
      .filter(bike =>
        (category === 'all' || bike.category === category) &&
        (budget === 'unlimited' || bike.price <= Number(budget))
      )
      .sort((a, b) => b.rating - a.rating || a.price - b.price)
      .slice(0, 3),
    [bikes, category, budget]
  );

  function handleSubmit(e) {
    e.preventDefault();
    setPreferences(prev => ({
      ...prev,
      category,
      budget: budget === 'unlimited' ? 2500 : Number(budget)
    }));
    setHasSearched(true);
    showToast('Riding preferences saved for personalised recommendations!');
  }

  function handleBookMatched(bike) {
    setFleetFilter(prev => ({ ...prev, search: bike.name }));
    onClose();
    const fleetEl = document.getElementById('bikes');
    if (fleetEl) fleetEl.scrollIntoView({ behavior: 'smooth' });
    showToast(`Showing ${bike.name} in the fleet!`);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog ride-matcher-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close recommendations">
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="modal-header">
          <div className="modal-badge">SMART RIDE MATCHER</div>
          <h2>Find Your Perfect Ride</h2>
          <p className="matcher-desc">
            Choose a category and daily budget for recommendations from the current fleet.
          </p>
        </div>

        <form className="matcher-preferences" onSubmit={handleSubmit}>
          <div className="modal-field">
            <label htmlFor="matcher-category">Preferred bike category</label>
            <select
              id="matcher-category"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="all">Any category</option>
              {categories.map(value => (
                <option key={value} value={value}>{CATEGORY_LABELS[value] || value}</option>
              ))}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="matcher-budget">Daily rental budget</label>
            <select id="matcher-budget" value={budget} onChange={e => setBudget(e.target.value)}>
              {BUDGET_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            <i className="fa-solid fa-wand-magic-sparkles" /> Find My Bikes
          </button>
        </form>

        {hasSearched && (
          recommendations.length ? (
            <div className="recommendation-results" aria-live="polite">
              <h3>{recommendations.length === 1 ? 'Recommended bike' : 'Recommended bikes'}</h3>
              <div className="recommendation-grid">
                {recommendations.map(bike => (
                  <article key={bike.id} className="recommendation-card">
                    <img src={bike.image} alt={bike.name} />
                    <div className="recommendation-card-body">
                      <span className="bike-tag">{CATEGORY_LABELS[bike.category] || bike.category}</span>
                      <h4>{bike.name}</h4>
                      <p>{MATCH_DESCRIPTIONS[bike.id] || `${bike.mileage} · ${bike.transmission}`}</p>
                      <div className="recommendation-card-meta">
                        <strong>{`₹${bike.price}/day`}</strong>
                        <span><i className="fa-solid fa-star" /> {bike.rating}</span>
                      </div>
                      <button type="button" className="btn-primary" onClick={() => handleBookMatched(bike)}>
                        View &amp; Book
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <p className="matcher-empty-state" role="status">
              No bikes match both preferences. Try a higher budget or another category.
            </p>
          )
        )}
      </div>
    </div>
  );
}
