import React, { useState } from 'react';
import { CITIES_DATA } from '../../data/rydoData';
import { getLocalDateString, calculateDaysDifference } from '../../utils/dateUtils';
import { useRydo } from '../../context/RydoContext';

export default function BookingSearchForm() {
  const { setFleetFilter, showToast } = useRydo();
  const today = getLocalDateString(new Date());
  const tomorrow = getLocalDateString(new Date(Date.now() + 86400000));

  const [values, setValues] = useState({ city: '', pickup: today, dropoff: tomorrow });
  const [feedback, setFeedback] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!values.city) {
      showToast('Please select a pickup city.', 'error');
      return;
    }
    if (values.dropoff <= values.pickup) {
      showToast('Drop-off date must be after pickup date.', 'error');
      return;
    }

    const cityObj = CITIES_DATA.find(c => c.id === values.city);
    const cityName = cityObj ? cityObj.name : 'your selected city';
    const days = calculateDaysDifference(values.pickup, values.dropoff);

    setFeedback(`Filtering ${cityName} for ${days} day(s) trip! Choose your ride below.`);
    showToast(`Showing available rides in ${cityName} for ${days} day(s)`);

    setFleetFilter(prev => ({
      ...prev,
      city: values.city,
      dates: { pickup: values.pickup, dropoff: values.dropoff, days }
    }));

    const fleetElem = document.getElementById('bikes');
    if (fleetElem) {
      fleetElem.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <form className="search-card" onSubmit={handleSubmit} aria-label="Search rental bikes">
      <div className="input-group">
        <label htmlFor="hero-city">
          <i className="fa-solid fa-location-dot" /> PICKUP CITY
        </label>
        <select
          id="hero-city"
          value={values.city}
          onChange={e => {
            setValues({ ...values, city: e.target.value });
            setFeedback('');
          }}
          required
        >
          <option value="">Select pickup city</option>
          {CITIES_DATA.map(c => (
            <option key={c.id} value={c.id}>
              {`${c.name} · ${c.hub.split(',')[0]}`}
            </option>
          ))}
        </select>
      </div>

      <div className="input-group">
        <label htmlFor="hero-pickup">
          <i className="fa-regular fa-calendar-check" /> PICKUP DATE
        </label>
        <input
          id="hero-pickup"
          type="date"
          min={today}
          value={values.pickup}
          onChange={e => setValues({ ...values, pickup: e.target.value })}
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="hero-dropoff">
          <i className="fa-regular fa-calendar-xmark" /> DROP-OFF DATE
        </label>
        <input
          id="hero-dropoff"
          type="date"
          min={values.pickup || today}
          value={values.dropoff}
          onChange={e => setValues({ ...values, dropoff: e.target.value })}
          required
        />
      </div>

      <button type="submit" className="btn-primary search-submit-btn">
        <i className="fa-solid fa-magnifying-glass" /> Find Bikes
      </button>

      {feedback && (
        <div className="search-feedback">
          <i className="fa-solid fa-circle-info" /> {feedback}
          <a href="#bikes">View Results ↓</a>
        </div>
      )}
    </form>
  );
}
