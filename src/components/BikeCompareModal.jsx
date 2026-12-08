import React, { useMemo } from 'react';
import { BIKES_DATA } from '../data/rydoData';

export default function BikeCompareModal({ bikeIds, onClose, onBook }) {
  const bikes = useMemo(() => BIKES_DATA.filter(b => bikeIds.includes(b.id)), [bikeIds]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog compare-modal-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="modal-header">
          <div className="modal-badge">SPECIFICATION MATRIX</div>
          <h2>Compare Motorcycles</h2>
          <p>Side-by-side performance, mileage, and tariff comparison</p>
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
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Displacement</td>
                {bikes.map(b => <td key={b.id}>{b.cc}</td>)}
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
