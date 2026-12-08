import React, { useEffect, useMemo, useState } from 'react';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';

const CATEGORIES = ['cruiser', 'sports', 'adventure', 'electric', 'commuter'];

const EMPTY_BIKE = {
  name: '',
  category: 'commuter',
  fuelType: 'Petrol',
  price: '',
  cc: '',
  mileage: '',
  mileageNum: '',
  power: '',
  torque: '',
  topSpeed: '',
  transmission: 'Manual',
  tag: 'New Listing',
  image: '',
  cities: ['bengaluru']
};

function createBikeId(name) {
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${slug || 'bike'}-${Date.now().toString(36)}`;
}

export default function AdminPage() {
  const { bikes, bookings, addBike, updateBike, deleteBike, showToast } = useRydo();
  const [form, setForm] = useState(EMPTY_BIKE);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const estimatedRevenue = useMemo(
    () => bookings.reduce((total, booking) => total + Number(booking.total || 0), 0),
    [bookings]
  );

  useEffect(() => {
    document.title = 'Fleet Admin | Rydo';
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setFormError('');
  }

  function toggleCity(cityId) {
    setForm(current => ({
      ...current,
      cities: current.cities.includes(cityId)
        ? current.cities.filter(id => id !== cityId)
        : [...current.cities, cityId]
    }));
    setFormError('');
  }

  function resetForm() {
    setForm(EMPTY_BIKE);
    setEditingId(null);
    setFormError('');
  }

  function handleEdit(bike) {
    setEditingId(bike.id);
    setForm({
      ...EMPTY_BIKE,
      ...bike,
      fuelType: bike.fuelType || (bike.category === 'electric' ? 'Electric' : 'Petrol'),
      mileageNum: bike.mileageNum ?? '',
      cities: bike.cities || []
    });
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const mileageNum = Number(form.mileageNum);
    if (!name || !form.cc.trim() || !form.mileage.trim() || !form.image.trim()) {
      setFormError('Complete the required bike details before saving.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Daily rental price must be greater than zero.');
      return;
    }
    if (!form.cities.length) {
      setFormError('Select at least one pickup city.');
      return;
    }

    const bikeData = {
      ...form,
      name,
      price,
      mileageNum: Number.isFinite(mileageNum) && mileageNum > 0 ? mileageNum : 1,
      tag: form.tag.trim() || 'New Listing',
      cities: [...form.cities]
    };

    if (editingId) {
      updateBike(editingId, bikeData);
      showToast(`${name} listing updated.`);
    } else {
      addBike({
        ...bikeData,
        id: createBikeId(name),
        rating: 5,
        reviews: 0
      });
      showToast(`${name} added to the fleet.`);
    }
    resetForm();
  }

  function handleDelete(bike) {
    if (window.confirm(`Delete ${bike.name} from the fleet?`)) {
      deleteBike(bike.id);
      if (editingId === bike.id) resetForm();
      showToast(`${bike.name} removed from the fleet.`);
    }
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <div className="section-header">
          <div>
            <div className="badge-pill"><i className="fa-solid fa-screwdriver-wrench" /> FLEET MANAGEMENT</div>
            <h1>Admin Dashboard</h1>
            <p>Manage bike listings and review local booking totals.</p>
          </div>
        </div>

        <div className="admin-demo-notice">
          <i className="fa-solid fa-circle-info" />
          Admin changes are saved in this browser only. This demo does not use a server or admin authentication.
        </div>

        <div className="dashboard-stats-grid admin-stats-grid">
          <article><span>Total bikes</span><strong>{bikes.length}</strong></article>
          <article><span>Total bookings</span><strong>{bookings.length}</strong></article>
          <article><span>Estimated revenue</span><strong>₹{estimatedRevenue.toLocaleString('en-IN')}</strong></article>
        </div>

        <section className="admin-form-section">
          <h2>{editingId ? 'Edit bike listing' : 'Add a bike'}</h2>
          <form className="admin-bike-form" onSubmit={handleSubmit}>
            <label>
              Bike name
              <input name="name" value={form.name} onChange={updateField} required />
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={updateField}>
                {CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <label>
              Fuel type
              <select name="fuelType" value={form.fuelType} onChange={updateField}>
                <option>Petrol</option>
                <option>Electric</option>
              </select>
            </label>
            <label>
              Daily rental (₹)
              <input name="price" type="number" min="1" step="1" value={form.price} onChange={updateField} required />
            </label>
            <label>
              Engine / battery
              <input name="cc" value={form.cc} onChange={updateField} placeholder="e.g. 349 cc" required />
            </label>
            <label>
              Mileage / range
              <input name="mileage" value={form.mileage} onChange={updateField} placeholder="e.g. 35 km/l" required />
            </label>
            <label>
              Mileage value for estimator
              <input name="mileageNum" type="number" min="1" step="1" value={form.mileageNum} onChange={updateField} />
            </label>
            <label>
              Transmission
              <select name="transmission" value={form.transmission} onChange={updateField}>
                <option>Manual</option>
                <option>Automatic</option>
              </select>
            </label>
            <label>
              Power
              <input name="power" value={form.power} onChange={updateField} placeholder="e.g. 20 bhp" />
            </label>
            <label>
              Torque
              <input name="torque" value={form.torque} onChange={updateField} placeholder="e.g. 27 Nm" />
            </label>
            <label>
              Top speed
              <input name="topSpeed" value={form.topSpeed} onChange={updateField} placeholder="e.g. 115 km/h" />
            </label>
            <label>
              Listing tag
              <input name="tag" value={form.tag} onChange={updateField} />
            </label>
            <label className="admin-image-field">
              Image URL
              <input name="image" type="url" value={form.image} onChange={updateField} placeholder="https://…" required />
            </label>
            <fieldset className="admin-city-field">
              <legend>Pickup cities</legend>
              <div className="admin-city-options">
                {CITIES_DATA.map(city => (
                  <label key={city.id}>
                    <input
                      type="checkbox"
                      checked={form.cities.includes(city.id)}
                      onChange={() => toggleCity(city.id)}
                    />
                    {city.name}
                  </label>
                ))}
              </div>
            </fieldset>

            {formError && <p className="admin-form-error" role="alert">{formError}</p>}
            <div className="admin-form-actions">
              <button type="submit" className="btn-primary">
                <i className={`fa-solid ${editingId ? 'fa-floppy-disk' : 'fa-plus'}`} />
                {editingId ? 'Save changes' : 'Add bike'}
              </button>
              {editingId && <button type="button" className="btn-secondary" onClick={resetForm}>Cancel edit</button>}
            </div>
          </form>
        </section>

        <section className="admin-fleet-section">
          <div className="section-header">
            <div><h2>Current fleet</h2><p>{bikes.length} listing{bikes.length === 1 ? '' : 's'}</p></div>
          </div>
          {bikes.length ? (
            <div className="admin-bike-list">
              {bikes.map(bike => (
                <article key={bike.id} className="admin-bike-row">
                  <img src={bike.image} alt={bike.name} />
                  <div className="admin-bike-info">
                    <strong>{bike.name}</strong>
                    <span>{bike.category} · {bike.fuelType || 'Petrol'} · {bike.cc}</span>
                  </div>
                  <strong className="admin-bike-price">₹{bike.price}/day</strong>
                  <div className="admin-bike-actions">
                    <button type="button" className="btn-secondary" onClick={() => handleEdit(bike)}>Edit</button>
                    <button type="button" className="cancel-booking-btn" onClick={() => handleDelete(bike)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="dashboard-empty-copy">No bike listings. Add one above.</p>}
        </section>
      </section>
    </main>
  );
}
