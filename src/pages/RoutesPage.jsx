import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EXPEDITION_ROUTES } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';

export default function RoutesPage() {
  const { setFleetFilter, showToast } = useRydo();
  const navigate = useNavigate();
  const [selectedRouteId, setSelectedRouteId] = useState(EXPEDITION_ROUTES[0].id);

  useEffect(() => {
    document.title = 'Motorcycle Route Planner & Elevation Guide | Rydo';
  }, []);

  const route = useMemo(
    () => EXPEDITION_ROUTES.find(r => r.id === selectedRouteId) || EXPEDITION_ROUTES[0],
    [selectedRouteId]
  );

  const svgWidth = 700;
  const svgHeight = 200;
  const maxAlt = 5600;
  const maxKm = route.elevationPoints[route.elevationPoints.length - 1].km || 500;

  const xForKm = km => Math.round((km / maxKm) * (svgWidth - 60)) + 30;
  const yForAltitude = alt => Math.round(svgHeight - 30 - (alt / maxAlt) * (svgHeight - 60));

  const chartPoints = route.elevationPoints.map(pt => ({
    ...pt,
    x: xForKm(pt.km),
    y: yForAltitude(pt.alt)
  }));
  const pointsString = chartPoints.map(({ x, y }) => `${x},${y}`).join(' ');

  function handleBookForRoute() {
    setFleetFilter(prev => ({ ...prev, search: route.recommendedBikeName }));
    showToast(`Pre-selected ${route.recommendedBikeName} for your ${route.title} trip!`);
    navigate('/home#bikes');
  }

  return (
    <main className="routes-page-container">
      <header className="page-heading centered">
        <div className="eyebrow">
          <i className="fa-solid fa-compass" /> ICONIC INDIAN EXPEDITIONS
        </div>
        <h1>Motorcycle Route Planner &amp; Elevation Guide</h1>
        <p>
          Plan high-altitude mountain runs, coastal cruises, and heritage expressways with waypoint telemetry, packing checklists, and recommended bikes.
        </p>
      </header>

      <div className="category-pills centered" role="tablist">
        {EXPEDITION_ROUTES.map(r => (
          <button
            key={r.id}
            type="button"
            className={`category-pill${selectedRouteId === r.id ? ' is-active' : ''}`}
            onClick={() => setSelectedRouteId(r.id)}
          >
            <i className="fa-solid fa-route" style={{ marginRight: '6px' }} />
            {`${r.title.split(' ')[0]} ${r.title.split(' ')[2] || ''}`}
          </button>
        ))}
      </div>

      <div className="route-hero-card">
        <div className="route-header-row">
          <div>
            <div className="route-badge-kicker">{route.tagline}</div>
            <h2 className="route-main-title">{route.title}</h2>
            <p className="route-terrain-desc">
              <i className="fa-solid fa-mountain-sun" /> {`Terrain: ${route.terrain}`}
            </p>
          </div>
          <button type="button" className="btn-primary route-cta-btn" onClick={handleBookForRoute}>
            <i className="fa-solid fa-motorcycle" />
            {` Rent ${route.recommendedBikeName}`}
          </button>
        </div>

        <div className="route-metrics-bar">
          <div className="route-metric-pill">
            <span>Distance</span>
            <strong>{route.distance}</strong>
          </div>
          <div className="route-metric-pill">
            <span>Duration</span>
            <strong>{route.duration}</strong>
          </div>
          <div className="route-metric-pill">
            <span>Peak Altitude</span>
            <strong>{route.maxAltitude}</strong>
          </div>
          <div className="route-metric-pill">
            <span>Best Season</span>
            <strong>{route.bestSeason}</strong>
          </div>
          <div className="route-metric-pill">
            <span>Difficulty</span>
            <strong style={{ color: route.difficultyColor }}>{route.difficulty}</strong>
          </div>
        </div>

        <div className="elevation-chart-container">
          <div className="elevation-header">
            <h3>
              <i className="fa-solid fa-chart-area" /> Elevation &amp; Altitude Profile (Meters above Sea Level)
            </h3>
            <span className="elevation-legend">Altitude vs Distance (km)</span>
          </div>

          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="elevation-svg">
            <defs>
              <linearGradient id="altGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {[1000, 2500, 5000].map(alt => {
              const y = yForAltitude(alt);
              return (
                <g key={alt}>
                  <line
                    x1="30"
                    y1={y}
                    x2={svgWidth - 30}
                    y2={y}
                    stroke="rgba(148,163,184,0.18)"
                    strokeDasharray="4 4"
                  />
                  <text x="35" y={y - 4} fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">
                    {`${alt}m`}
                  </text>
                </g>
              );
            })}

            <polygon
              points={`30,${svgHeight - 30} ${pointsString} ${svgWidth - 30},${svgHeight - 30}`}
              fill="url(#altGrad)"
            />

            <polyline
              points={pointsString}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {chartPoints.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  fill="#ffffff"
                  stroke="var(--secondary)"
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={pt.y > 50 ? pt.y - 10 : pt.y + 16}
                  fill="var(--text-main)"
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {`${pt.label} (${pt.alt}m)`}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="route-details-grid">
          <div className="route-waypoints-box">
            <h3 className="box-title">
              <i className="fa-solid fa-location-crosshairs" /> Waypoint &amp; Checkpoint Itinerary
            </h3>
            <div className="waypoints-timeline">
              {route.waypoints.map((wp, i) => (
                <div key={i} className="waypoint-item">
                  <div className="waypoint-icon-badge">
                    <i className={`fa-solid ${wp.icon}`} />
                  </div>
                  <div className="waypoint-content">
                    <div className="waypoint-title-row">
                      <strong>{wp.name}</strong>
                      <span className="waypoint-tag">{wp.type}</span>
                    </div>
                    <p>{wp.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="route-sidebar-col">
            <div className="pack-list-card">
              <h3 className="box-title">
                <i className="fa-solid fa-suitcase-rolling" /> Essential Gear Pack List
              </h3>
              <ul className="pack-items-list">
                {route.packList.map((item, idx) => (
                  <li key={idx}>
                    <i className="fa-solid fa-circle-check" style={{ color: '#10b981' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="recommended-bike-banner">
              <div className="rec-badge">OPTIMAL RIDE MATCH</div>
              <h4>{route.recommendedBikeName}</h4>
              <p>{`Tuned gear ratios and torque curve tested for ${route.title}.`}</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleBookForRoute}
                style={{ width: '100%', marginTop: '12px' }}
              >
                Reserve This Bike Now <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
