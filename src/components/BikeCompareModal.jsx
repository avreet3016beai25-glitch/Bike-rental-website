import React, { useMemo } from 'react';
import { useRydo } from '../context/RydoContext';

export default function BikeCompareModal({ bikeIds, onClose, onBook }) {
  const { bikes: fleet } = useRydo();
  const bikes = useMemo(() => fleet.filter(b => bikeIds.includes(b.id)), [fleet, bikeIds]);
  const valueScore = bike => bike.price > 0 ? bike.rating / bike.price : 0;
  const bestValueBike = bikes.reduce((best, bike) => (
    !best || valueScore(bike) > valueScore(best) ? bike : best
  ), null);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog compare-modal-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="modal-header">
          <div className="modal-badge">SPECIFICATION MATRIX</div>
          <h2>Compare Motorcycles</h2>
          <p>Compare specs and daily rental; best value favors a stronger rider rating at a lower price.</p>
        </div>

        <div className="compare-table-wrapper">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Specification</th>
                {bikes.map(b => (
                  <th key={b.id}>
                    <img src={b.image} alt={b.name} className="compare-th-img" />
                    <div className="compare-th-title">{b.name}</div>
                    <div className="compare-th-price">{`₹${b.price}/day`}</div>
                    {b.id === bestValueBike?.id && (
                      <span className="compare-best-value">Best rating for price</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Engine / Battery</td>
                {bikes.map(b => <td key={b.id}>{b.cc}</td>)}
              </tr>
              <tr>
                <td>Fuel Type</td>
                {bikes.map(b => (
                  <td key={b.id}>{b.fuelType || (b.category === 'electric' ? 'Electric' : 'Petrol')}</td>
                ))}
              </tr>
              <tr>
                <td>Peak Power</td>
                {bikes.map(b => <td key={b.id}>{b.power || '18 bhp'}</td>)}
              </tr>
              <tr>
                <td>Peak Torque</td>
                {bikes.map(b => <td key={b.id}>{b.torque || '20 Nm'}</td>)}
              </tr>
              <tr>
                <td>Fuel Mileage / Range</td>
                {bikes.map(b => <td key={b.id}>{b.mileage}</td>)}
              </tr>
              <tr>
                <td>Top Speed</td>
                {bikes.map(b => <td key={b.id}>{b.topSpeed || '120 km/h'}</td>)}
              </tr>
              <tr>
                <td>Transmission</td>
                {bikes.map(b => <td key={b.id}>{b.transmission}</td>)}
              </tr>
              <tr>
                <td>Rider Rating</td>
                {bikes.map(b => <td key={b.id}>{`★ ${b.rating} (${b.reviews})`}</td>)}
              </tr>
              <tr>
                <td>Daily Rental</td>
                {bikes.map(b => (
                  <td key={b.id} className={b.id === bestValueBike?.id ? 'best-value-cell' : ''}>
                    {`₹${b.price}/day`}
                    {b.id === bestValueBike?.id && <strong> Best value</strong>}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Action</td>
                {bikes.map(b => (
                  <td key={b.id}>
                    <button
                      type="button"
                      className="btn-primary compare-book-btn"
                      onClick={() => onBook(b)}
                    >
                      Reserve
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
