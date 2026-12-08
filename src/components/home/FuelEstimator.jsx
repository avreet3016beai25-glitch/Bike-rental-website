import React, { useState, useMemo } from 'react';
import { useRydo } from '../../context/RydoContext';

export default function FuelEstimator() {
  const { bikes, setFleetFilter } = useRydo();
  const [distance, setDistance] = useState(200);
  const [bikeId, setBikeId] = useState('re-classic-350');
  const fuelRate = 102;

  const selectedBike = useMemo(
    () => bikes.find(b => b.id === bikeId) || bikes[0] || null,
    [bikes, bikeId]
  );

  if (!selectedBike) return null;

  const isElectric = selectedBike.category === 'electric';
  const litersNeeded = isElectric ? 0 : Math.round((distance / selectedBike.mileageNum) * 10) / 10;
  const fuelCost = isElectric ? Math.round(distance * 0.4) : Math.round(litersNeeded * fuelRate);
  const rentalDays = Math.ceil(distance / 250) || 1;
  const rentalCost = selectedBike.price * rentalDays;
  const totalRydoTrip = fuelCost + rentalCost;

  const taxiCost = distance * 22;
  const savings = Math.max(0, taxiCost - totalRydoTrip);

  return (
    <section className="section fuel-calculator-section" id="fuel-calculator">
      <div className="section-header" style={{ textAlign: 'center', justifyContent: 'center' }}>
        <div>
          <div className="badge-pill" style={{ margin: '0 auto 12px' }}>
            <i className="fa-solid fa-calculator" /> TRIP ECONOMY ENGINE
          </div>
          <h2>Calculate Trip Cost &amp; Savings</h2>
          <p>Compare self-drive motorcycle rentals against cab and taxi fares across India.</p>
        </div>
      </div>

      <div className="calculator-container">
        <div className="calculator-inputs-card">
          <div className="calc-field">
            <div className="calc-field-header">
              <label>
                <i className="fa-solid fa-road" /> Planned Trip Distance:
              </label>
              <strong>{`${distance} km`}</strong>
            </div>
            <input
              type="range"
              min={20}
              max={1000}
              step={10}
              value={distance}
              onChange={e => setDistance(Number(e.target.value))}
              className="distance-range"
            />
          </div>

          <div className="calc-field">
            <label>
              <i className="fa-solid fa-motorcycle" /> Select Motorcycle:
            </label>
            <select
              value={selectedBike.id}
              onChange={e => setBikeId(e.target.value)}
              className="calc-select"
            >
              {bikes.map(b => (
                <option key={b.id} value={b.id}>
                  {`${b.name} (${b.mileage}) - ₹${b.price}/day`}
                </option>
              ))}
            </select>
          </div>

          <div className="calc-bike-specs-strip">
            <span>
              <i className="fa-solid fa-gauge" /> {selectedBike.cc}
            </span>
            <span>
              <i className="fa-solid fa-gas-pump" /> {selectedBike.mileage}
            </span>
            <span>
              <i className="fa-solid fa-clock" /> {`Est. ${rentalDays} Day${rentalDays > 1 ? 's' : ''}`}
            </span>
          </div>
        </div>

        <div className="calculator-results-card">
          <div className="cost-comparison-row">
            <div className="cost-box rydo-cost">
              <span>Rydo Bike + Fuel</span>
              <h3>{`₹${totalRydoTrip}`}</h3>
              <small>{`Rent ₹${rentalCost} + Fuel ₹${fuelCost}`}</small>
            </div>
            <div className="cost-box cab-cost">
              <span>Standard Outstation Cab</span>
              <h3>{`₹${taxiCost}`}</h3>
              <small>₹22/km taxi rate</small>
            </div>
          </div>

          <div className="savings-highlight-badge">
            <i className="fa-solid fa-piggy-bank" />
            <span>{`You Save Flat ₹${savings} with Rydo!`}</span>
          </div>

          <a
            href="#bikes"
            className="btn-primary calc-book-now-btn"
            onClick={() => {
              setFleetFilter(prev => ({ ...prev, search: selectedBike.name }));
            }}
          >
            {`Book ${selectedBike.name} Now `}
            <i className="fa-solid fa-arrow-right" />
          </a>
        </div>
      </div>
    </section>
  );
}
