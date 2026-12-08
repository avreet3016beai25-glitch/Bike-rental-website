import React, { useState } from 'react';
import {
  BIKES_DATA,
  MATCHER_QUESTIONS,
  MATCH_MATRIX,
  MATCH_DESCRIPTIONS
} from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';

export default function SmartRideMatcher({ onClose }) {
  const { setFleetFilter, showToast } = useRydo();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [matchedBike, setMatchedBike] = useState(null);

  const currentQ = MATCHER_QUESTIONS[step];

  function selectOption(key, val) {
    const updated = { ...answers, [key]: val };
    setAnswers(updated);
    if (step < MATCHER_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      const matrixKey = `${updated.purpose}-${updated.skill}-${updated.budget}`;
      let bikeId = MATCH_MATRIX[matrixKey];
      if (!bikeId) {
        bikeId =
          Object.entries(MATCH_MATRIX).find(([k]) => k.startsWith(updated.purpose || ''))?.[1] ||
          BIKES_DATA[0].id;
      }
      const bike = BIKES_DATA.find(b => b.id === bikeId) || BIKES_DATA[0];
      setMatchedBike(bike);
    }
  }

  function handleBookMatched() {
    setFleetFilter(prev => ({ ...prev, search: matchedBike.name }));
    onClose();
    const fleetEl = document.getElementById('bikes');
    if (fleetEl) fleetEl.scrollIntoView({ behavior: 'smooth' });
    showToast(`Showing ${matchedBike.name} in the fleet!`);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog ride-matcher-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>

        {!matchedBike ? (
          <>
            <div className="modal-header">
              <div className="modal-badge">AI SMART MATCHER</div>
              <h2>Find Your Perfect Ride</h2>
              <p className="matcher-desc">
                Answer 3 quick questions and our algorithm matches you to the ideal bike.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '20px' }}>
              {MATCHER_QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: '4px',
                    borderRadius: '999px',
                    background: i <= step ? 'var(--primary)' : 'rgba(148,163,184,0.2)',
                    transition: 'background 0.3s'
                  }}
                />
              ))}
            </div>

            <div className="matcher-question">
              <label>{currentQ.label}</label>
              <div className="matcher-options">
                {currentQ.options.map(opt => (
                  <button
                    key={opt.val}
                    type="button"
                    className={`matcher-opt-btn${answers[currentQ.key] === opt.val ? ' is-selected' : ''}`}
                    onClick={() => selectOption(currentQ.key, opt.val)}
                  >
                    <i className={`fa-solid ${opt.icon}`} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="modal-header">
              <div className="match-score-badge">
                <i className="fa-solid fa-check-circle" style={{ marginRight: '6px' }} />
                98% Match Found!
              </div>
              <h2>Your Perfect Rydo Bike</h2>
            </div>

            <div className="matched-bike-card">
              <img
                className="matched-bike-img"
                src={matchedBike.image}
                alt={matchedBike.name}
                onError={e => {
                  e.target.style.display = 'none';
                }}
              />
              <div className="matched-bike-details">
                <div className="matched-tag">{matchedBike.tag || matchedBike.category}</div>
                <h4>{matchedBike.name}</h4>
                <p className="matched-desc">
                  {MATCH_DESCRIPTIONS[matchedBike.id] ||
                    `The ${matchedBike.name} is a perfect match for your riding profile.`}
                </p>
                <div className="matched-specs-row">
                  <span>
                    <i className="fa-solid fa-bolt" style={{ marginRight: '4px' }} />
                    {matchedBike.power}
                  </span>
                  <span>
                    <i className="fa-solid fa-gauge" style={{ marginRight: '4px' }} />
                    {matchedBike.mileage}
                  </span>
                  <span>
                    <i className="fa-solid fa-road" style={{ marginRight: '4px' }} />
                    {matchedBike.topSpeed}
                  </span>
                </div>
                <div className="matched-price">
                  {`₹${matchedBike.price}`}
                  <span> /day</span>
                </div>
                <div className="matched-actions">
                  <button type="button" className="btn-primary" onClick={handleBookMatched}>
                    <i className="fa-solid fa-motorcycle" style={{ marginRight: '6px' }} />
                    Book This Bike
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{
                      background: 'rgba(148,163,184,0.12)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)'
                    }}
                    onClick={() => {
                      setStep(0);
                      setAnswers({});
                      setMatchedBike(null);
                    }}
                  >
                    <i className="fa-solid fa-rotate-right" style={{ marginRight: '6px' }} />
                    Retake Quiz
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
