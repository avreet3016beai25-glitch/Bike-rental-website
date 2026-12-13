import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import { useRealtimeFleet } from '../hooks/useRealtimeFleet';
import Button from '../components/common/Button';
import Breadcrumbs from '../components/common/Breadcrumbs';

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
  const {
    user,
    signInUser,
    bikes,
    bookings,
    maintenance,
    addBike,
    updateBike,
    toggleBikeAvailability,
    deleteBike,
    updateBookingStatus,
    updateMaintenance,
    showToast
  } = useRydo();
  const { connected, availabilityMap } = useRealtimeFleet();

  const [activeTab, setActiveTab] = useState('analytics');
  const [form, setForm] = useState(EMPTY_BIKE);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const isAuthorized = user && (user.role === 'admin' || user.role === 'fleet_manager');
  const isFullAdmin = user?.role === 'admin';

  useEffect(() => {
    document.title = 'Fleet Admin & Analytics | Rydo';
  }, []);

  const analytics = useMemo(() => {
    const activeBookings = bookings.filter(b => b.status !== 'Cancelled');
    const totalRevenue = activeBookings.reduce((sum, b) => sum + Number(b.total || 0), 0);
    const avgRate = bikes.length
      ? Math.round(bikes.reduce((sum, b) => sum + Number(b.price || 0), 0) / bikes.length)
      : 0;
    const operationalCount = bikes.filter(
      b => b.available !== false && (maintenance[b.id]?.status || 'Operational') === 'Operational'
    ).length;
    const maintenanceCount = bikes.filter(
      b => maintenance[b.id]?.status === 'In Maintenance'
    ).length;
    const dueSoonCount = bikes.filter(
      b => maintenance[b.id]?.status === 'Due Soon'
    ).length;

    const categoryStats = CATEGORIES.map(cat => {
      const count = bikes.filter(b => b.category === cat).length;
      const pct = bikes.length ? Math.round((count / bikes.length) * 100) : 0;
      return { category: cat, count, pct };
    });

    const cityStats = CITIES_DATA.map(city => {
      const cityBikes = bikes.filter(b => b.cities.includes(city.id)).length;
      const cityBookings = activeBookings.filter(b => b.city === city.id);
      const cityRevenue = cityBookings.reduce((sum, b) => sum + Number(b.total || 0), 0);
      return { id: city.id, name: city.name, bikes: cityBikes, bookings: cityBookings.length, revenue: cityRevenue };
    });

    const monthlyTrend = [
      { month: 'Jul', count: 14 },
      { month: 'Aug', count: 19 },
      { month: 'Sep', count: 24 },
      { month: 'Oct', count: 31 },
      { month: 'Nov', count: 28 },
      { month: 'Dec', count: 22 + activeBookings.length }
    ];
    const maxMonthly = Math.max(...monthlyTrend.map(m => m.count), 1);

    const popularBikes = [...bikes]
      .map(bike => {
        const bookedCount = activeBookings.filter(b => b.bikeId === bike.id).length;
        return {
          id: bike.id,
          name: bike.name,
          score: bookedCount * 200 + (bike.reviews || 0),
          bookedCount,
          rating: bike.rating
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    const maxPopular = Math.max(...popularBikes.map(p => p.score), 1);

    const totalLiveUnits = Object.values(availabilityMap).reduce(
      (sum, item) => sum + Number(item.availableUnits || 0),
      0
    );

    return {
      totalRevenue,
      avgRate,
      operationalCount,
      maintenanceCount,
      dueSoonCount,
      utilizationPct: bikes.length ? Math.round((operationalCount / bikes.length) * 100) : 100,
      categoryStats,
      cityStats,
      monthlyTrend,
      maxMonthly,
      popularBikes,
      maxPopular,
      totalLiveUnits
    };
  }, [bikes, bookings, maintenance, availabilityMap]);

  function handleSwitchToDemoRole(role) {
    signInUser({
      name: role === 'admin' ? 'Rydo Fleet Admin' : 'Rydo Hub Manager',
      email: role === 'admin' ? 'admin@rydo.in' : 'manager@rydo.in',
      role,
      token: `rydo_${role}_demo_token`
    });
    showToast(`RBAC role switched to ${role.toUpperCase()}`);
  }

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
    setActiveTab('fleet');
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
    if (!isFullAdmin) {
      showToast('Only full Admins can add or modify bike listings.', 'error');
      return;
    }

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
        available: true,
        rating: 5,
        reviews: 0
      });
      showToast(`${name} added to the fleet.`);
    }
    resetForm();
  }

  function handleDelete(bike) {
    if (!isFullAdmin) {
      showToast('Fleet Manager role is read-only for deletions. Switch to Admin.', 'error');
      return;
    }
    if (window.confirm(`Delete ${bike.name} from the fleet?`)) {
      deleteBike(bike.id);
      if (editingId === bike.id) resetForm();
      showToast(`${bike.name} removed from the fleet.`);
    }
  }

  function handleMaintenanceStatusChange(bikeId, status) {
    updateMaintenance(bikeId, {
      status,
      lastServiceDate: status === 'Operational' ? new Date().toISOString().slice(0, 10) : (maintenance[bikeId]?.lastServiceDate || '2026-11-18')
    });
    showToast(`Maintenance status updated to ${status}`);
  }

  if (!isAuthorized) {
    return (
      <main className="page-shell rydo-feature-page">
        <section className="section">
          <Breadcrumbs items={[{ label: 'Home', to: '/home' }, { label: 'Admin Dashboard' }]} />
          <div className="rbac-gate-card">
            <div className="rbac-gate-icon">
              <i className="fa-solid fa-user-shield" />
            </div>
            <div className="badge-pill">DEMO ROLE-BASED ACCESS CONTROL</div>
            <h1>Admin Authorization Required</h1>
            <p>
              Current role: <strong>{user ? (user.role || 'rider').toUpperCase() : 'GUEST'}</strong>.
              This frontend demo simulates role-based permissions in browser <code>localStorage</code> without a backend authentication server.
            </p>
            <div className="rbac-role-matrix">
              <div className="rbac-role-item">
                <strong>Rider</strong>
                <span>Browse, book, wishlist, dashboard</span>
              </div>
              <div className="rbac-role-item">
                <strong>Fleet Manager</strong>
                <span>View analytics, bookings &amp; maintenance</span>
              </div>
              <div className="rbac-role-item">
                <strong>Admin</strong>
                <span>Full CRUD + Availability + Analytics</span>
              </div>
            </div>
            <div className="rbac-gate-actions">
              <Button variant="primary" onClick={() => handleSwitchToDemoRole('admin')}>
                <i className="fa-solid fa-key" /> Sign In as Demo Admin
              </Button>
              <Button variant="secondary" onClick={() => handleSwitchToDemoRole('fleet_manager')}>
                <i className="fa-solid fa-clipboard-check" /> Sign In as Fleet Manager
              </Button>
              <Link to="/login" className="btn-secondary">
                Go to Login Page
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell rydo-feature-page">
      <section className="section">
        <Breadcrumbs items={[{ label: 'Home', to: '/home' }, { label: 'Admin Dashboard' }]} />

        <div className="section-header browse-header-row">
          <div>
            <div className="badge-pill">
              <i className="fa-solid fa-screwdriver-wrench" /> FLEET OPERATIONS · ROLE: {user.role.toUpperCase()}
            </div>
            <h1>Admin Dashboard</h1>
            <p>Fleet analytics, booking management, availability toggles, and maintenance schedules.</p>
          </div>
          <div className="admin-role-switcher">
            <span className="ws-status-tag">
              <span className="pulse-dot" />
              {connected ? `${analytics.totalLiveUnits} Live Units Online` : 'Syncing...'}
            </span>
            {user.role !== 'admin' && (
              <Button variant="secondary" onClick={() => handleSwitchToDemoRole('admin')}>
                Elevate to Admin
              </Button>
            )}
          </div>
        </div>

        <div className="admin-demo-notice">
          <i className="fa-solid fa-circle-info" />
          <span>
            <strong>Demo-Only Authentication Notice:</strong> Admin edits, bookings, and availability changes are stored in browser <code>localStorage</code> only. There is no server-side authentication or backend database.
          </span>
        </div>

        <div className="dashboard-stats-grid dashboard-stats-four admin-stats-grid">
          <article><span>Total Bikes</span><strong>{bikes.length}</strong></article>
          <article><span>Fleet Readiness</span><strong>{analytics.utilizationPct}% ({analytics.operationalCount} ready)</strong></article>
          <article><span>Total Bookings</span><strong>{bookings.length}</strong></article>
          <article><span>Estimated Revenue</span><strong>₹{analytics.totalRevenue.toLocaleString('en-IN')}</strong></article>
        </div>

        <div className="dashboard-nested-tabs" role="tablist">
          <button
            type="button"
            className={`dashboard-tab-link${activeTab === 'analytics' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <i className="fa-solid fa-chart-line" /> Analytics &amp; Charts
          </button>
          <button
            type="button"
            className={`dashboard-tab-link${activeTab === 'bookings' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <i className="fa-solid fa-calendar-check" /> Manage Bookings ({bookings.length})
          </button>
          <button
            type="button"
            className={`dashboard-tab-link${activeTab === 'maintenance' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('maintenance')}
          >
            <i className="fa-solid fa-wrench" /> Maintenance ({analytics.maintenanceCount + analytics.dueSoonCount} alerts)
          </button>
          <button
            type="button"
            className={`dashboard-tab-link${activeTab === 'fleet' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('fleet')}
          >
            <i className="fa-solid fa-motorcycle" /> Fleet &amp; Availability ({bikes.length})
          </button>
        </div>

        {activeTab === 'analytics' && (
          <div className="admin-analytics-grid">
            <section className="admin-form-section">
              <h2>Monthly Bookings Trend</h2>
              <p className="step-sub">Demo monthly booking volume across pan-India hubs.</p>
              <div className="monthly-chart-bars">
                {analytics.monthlyTrend.map(item => (
                  <div key={item.month} className="monthly-bar-col">
                    <span className="monthly-bar-val">{item.count}</span>
                    <div className="monthly-bar-track">
                      <div
                        className="monthly-bar-fill"
                        style={{ height: `${Math.round((item.count / analytics.maxMonthly) * 100)}%` }}
                      />
                    </div>
                    <span className="monthly-bar-label">{item.month}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-form-section">
              <h2>Most Popular Bikes</h2>
              <p className="step-sub">Ranked by rider reviews &amp; active demo reservations.</p>
              <div className="analytics-bars-list">
                {analytics.popularBikes.map(item => (
                  <div key={item.id} className="analytics-bar-row">
                    <div className="analytics-bar-label">
                      <span>{item.name}</span>
                      <strong>★ {item.rating} ({item.bookedCount} booked)</strong>
                    </div>
                    <div className="analytics-bar-track">
                      <div
                        className="analytics-bar-fill"
                        style={{ width: `${Math.round((item.score / analytics.maxPopular) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-form-section">
              <h2>Fleet Mix by Category</h2>
              <p className="step-sub">Average daily tariff: <strong>₹{analytics.avgRate}/day</strong></p>
              <div className="analytics-bars-list">
                {analytics.categoryStats.map(item => (
                  <div key={item.category} className="analytics-bar-row">
                    <div className="analytics-bar-label">
                      <span style={{ textTransform: 'capitalize' }}>{item.category}</span>
                      <strong>{item.count} bikes ({item.pct}%)</strong>
                    </div>
                    <div className="analytics-bar-track">
                      <div className="analytics-bar-fill" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-form-section">
              <h2>Hub Coverage &amp; Revenue</h2>
              <p className="step-sub">Distribution across Indian pickup stations.</p>
              <div className="analytics-bars-list">
                {analytics.cityStats.map(city => (
                  <div key={city.id} className="analytics-city-row">
                    <div>
                      <strong>{city.name}</strong>
                      <span>{city.bikes} models available</span>
                    </div>
                    <div className="analytics-city-metrics">
                      <span>{city.bookings} rides</span>
                      <strong>₹{city.revenue.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'bookings' && (
          <section className="admin-fleet-section">
            <div className="section-header">
              <div>
                <h2>Manage Demo Bookings</h2>
                <p>Update reservation status across Confirmed, Completed, and Cancelled.</p>
              </div>
            </div>
            {bookings.length ? (
              <div className="admin-bike-list">
                {bookings.map(bk => (
                  <article key={bk.id} className="admin-bike-row">
                    <img src={bk.bikeImage} alt={bk.bikeName} />
                    <div className="admin-bike-info">
                      <strong>{bk.bikeName} · {bk.id}</strong>
                      <span>
                        {bk.userName || 'Rider'} · {bk.city.toUpperCase()} · {bk.pickup} → {bk.dropoff}
                      </span>
                    </div>
                    <strong className="admin-bike-price">₹{bk.total}</strong>
                    <div className="admin-bike-actions">
                      <select
                        value={bk.status || 'Confirmed'}
                        aria-label={`Booking status for ${bk.id}`}
                        className="maint-select"
                        onChange={e => {
                          updateBookingStatus(bk.id, e.target.value);
                          showToast(`Booking ${bk.id} marked ${e.target.value}`);
                        }}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="dashboard-empty-copy">No demo bookings placed yet.</p>
            )}
          </section>
        )}

        {activeTab === 'maintenance' && (
          <section className="admin-fleet-section">
            <div className="section-header">
              <div>
                <h2>Maintenance &amp; Service Schedules</h2>
                <p>Bikes marked &quot;In Maintenance&quot; are automatically locked from rider booking.</p>
              </div>
            </div>
            <div className="admin-bike-list">
              {bikes.map(bike => {
                const record = maintenance[bike.id] || {
                  status: 'Operational',
                  odometerKm: 4200,
                  nextServiceKm: 7000,
                  lastServiceDate: '2026-11-18',
                  assignedTechnician: 'Hub Tech Team',
                  notes: 'Standard check'
                };
                return (
                  <article key={bike.id} className="admin-bike-row maintenance-row">
                    <img src={bike.image} alt={bike.name} />
                    <div className="admin-bike-info">
                      <strong>{bike.name}</strong>
                      <span>
                        Odo: {record.odometerKm} km · Next Service: {record.nextServiceKm} km · Last: {record.lastServiceDate}
                      </span>
                      <span className="maint-tech-note">
                        Tech: {record.assignedTechnician} — {record.notes}
                      </span>
                    </div>
                    <div className="maintenance-controls">
                      <select
                        value={record.status}
                        aria-label={`Maintenance status for ${bike.name}`}
                        onChange={e => handleMaintenanceStatusChange(bike.id, e.target.value)}
                        className={`maint-select maint-${record.status.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <option value="Operational">Operational</option>
                        <option value="Due Soon">Due Soon</option>
                        <option value="In Maintenance">In Maintenance</option>
                      </select>
                      <Button
                        variant="secondary"
                        onClick={() =>
                          updateMaintenance(bike.id, {
                            status: 'Operational',
                            lastServiceDate: new Date().toISOString().slice(0, 10),
                            nextServiceKm: Number(record.odometerKm || 4000) + 3000,
                            notes: 'Service completed & safety certified'
                          })
                        }
                      >
                        Mark Serviced
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'fleet' && (
          <>
            {!isFullAdmin && (
              <div className="admin-demo-notice">
                <i className="fa-solid fa-lock" />
                Fleet Manager role has read-only access to Fleet CRUD. Switch to Admin to add, edit, or delete bikes.
              </div>
            )}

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
                  <Button type="submit" variant="primary" disabled={!isFullAdmin}>
                    <i className={`fa-solid ${editingId ? 'fa-floppy-disk' : 'fa-plus'}`} />
                    {editingId ? 'Save changes' : 'Add bike'}
                  </Button>
                  {editingId && <Button variant="secondary" onClick={resetForm}>Cancel edit</Button>}
                </div>
              </form>
            </section>

            <section className="admin-fleet-section">
              <div className="section-header">
                <div><h2>Current fleet &amp; availability</h2><p>{bikes.length} listing{bikes.length === 1 ? '' : 's'}</p></div>
              </div>
              {bikes.length ? (
                <div className="admin-bike-list">
                  {bikes.map(bike => {
                    const isAvail = bike.available !== false;
                    return (
                      <article key={bike.id} className="admin-bike-row">
                        <img src={bike.image} alt={bike.name} />
                        <div className="admin-bike-info">
                          <strong>{bike.name}</strong>
                          <span>{bike.category} · {bike.fuelType || 'Petrol'} · {bike.cc}</span>
                        </div>
                        <strong className="admin-bike-price">₹{bike.price}/day</strong>
                        <div className="admin-bike-actions">
                          <Button
                            variant="secondary"
                            onClick={() => {
                              toggleBikeAvailability(bike.id);
                              showToast(`${bike.name} marked ${isAvail ? 'Unavailable' : 'Available'}`);
                            }}
                          >
                            {isAvail ? 'Available ✓' : 'Paused'}
                          </Button>
                          <Button variant="secondary" onClick={() => handleEdit(bike)}>Edit</Button>
                          <Button variant="danger" onClick={() => handleDelete(bike)}>Delete</Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : <p className="dashboard-empty-copy">No bike listings. Add one above.</p>}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
