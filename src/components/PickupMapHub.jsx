import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import Button from './common/Button';

/**
 * Interactive India Pickup Location Map & Sub-Hub Selector.
 * Lets riders click city pins on an interactive SVG map, choose a pickup station,
 * inspect hub coordinates/hours/fleet count, and filter the bike fleet directly.
 */
export default function PickupMapHub({ onCityPicked, compact = false }) {
  const { selectedHub, setSelectedHub, setFleetFilter, showToast, bikes } = useRydo();
  const navigate = useNavigate();

  const [activeCityId, setActiveCityId] = useState(selectedHub?.cityId || 'bengaluru');
  const [zoomLevel, setZoomLevel] = useState(1);

  const activeCity = useMemo(
    () => CITIES_DATA.find(c => c.id === activeCityId) || CITIES_DATA[0],
    [activeCityId]
  );

  const activeSubHub =
    selectedHub?.cityId === activeCity.id && activeCity.subHubs?.includes(selectedHub.station)
      ? selectedHub.station
      : activeCity.subHubs?.[0] || activeCity.hub;

  const cityBikesCount = useMemo(
    () => bikes.filter(b => b.cities.includes(activeCity.id)).length,
    [bikes, activeCity.id]
  );

  function handleSelectPin(city) {
    setActiveCityId(city.id);
    const defaultStation = city.subHubs?.[0] || city.hub;
    setSelectedHub({ cityId: city.id, station: defaultStation });
  }

  function handleSelectStation(station) {
    setSelectedHub({ cityId: activeCity.id, station });
    showToast(`Pickup station set to ${station}`);
  }

  function handleApplyPickup() {
    setFleetFilter(prev => ({ ...prev, city: activeCity.id }));
    setSelectedHub({ cityId: activeCity.id, station: activeSubHub });
    showToast(`Pickup hub selected: ${activeCity.name} — ${activeSubHub}`);
    if (onCityPicked) {
      onCityPicked(activeCity.id, activeSubHub);
      return;
    }
    const fleetEl = document.getElementById('bikes');
    if (fleetEl) {
      fleetEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/bikes');
    }
  }

  return (
    <div className={`pickup-map-hub${compact ? ' is-compact' : ''}`}>
      <div className="pickup-map-canvas-panel">
        <div className="map-toolbar">
          <div className="map-toolbar-title">
            <span className="pulse-dot" />
            <span>Interactive Pan-India Pickup Map</span>
          </div>
          <div className="map-zoom-controls">
            <button
              type="button"
              onClick={() => setZoomLevel(z => Math.max(0.9, Number((z - 0.1).toFixed(1))))}
              aria-label="Zoom out map"
            >
              <i className="fa-solid fa-minus" />
            </button>
            <span>{Math.round(zoomLevel * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoomLevel(z => Math.min(1.25, Number((z + 0.1).toFixed(1))))}
              aria-label="Zoom in map"
            >
              <i className="fa-solid fa-plus" />
            </button>
          </div>
        </div>

        <div className="india-svg-stage">
          <svg
            viewBox="0 0 100 100"
            className="india-map-svg"
            style={{ transform: `scale(${zoomLevel})` }}
            role="img"
            aria-label="Interactive map of India showing Rydo pickup cities"
          >
            {/* Stylized clean India geographic silhouette */}
            <defs>
              <linearGradient id="rydoMapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(37,99,235,0.22)" />
                <stop offset="100%" stopColor="rgba(236,72,153,0.16)" />
              </linearGradient>
            </defs>

            {/* Subtle grid lines */}
            <g stroke="rgba(148,163,184,0.15)" strokeWidth="0.3">
              <line x1="0" y1="25" x2="100" y2="25" />
              <line x1="0" y1="50" x2="100" y2="50" />
              <line x1="0" y1="75" x2="100" y2="75" />
              <line x1="25" y1="0" x2="25" y2="100" />
              <line x1="50" y1="0" x2="50" y2="100" />
              <line x1="75" y1="0" x2="75" y2="100" />
            </g>

            <path
              d="M41,7 L48,10 L51,16 L47,22 L53,27 L62,31 L74,30 L80,35 L76,43 L68,43 L64,51 L57,57 L52,67 L46,78 L42,88 L37,82 L33,70 L28,58 L25,47 L19,43 L23,35 L30,30 L34,21 L36,12 Z"
              fill="url(#rydoMapGrad)"
              stroke="rgba(37,99,235,0.55)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />

            {/* Route network connectors between hubs */}
            <g stroke="rgba(37,99,235,0.35)" strokeWidth="0.6" strokeDasharray="1.6 1.4">
              <line x1="42" y1="14" x2="41" y2="29" />
              <line x1="41" y1="29" x2="29" y2="55" />
              <line x1="29" y1="55" x2="31" y2="66" />
              <line x1="31" y1="66" x2="42" y2="74" />
              <line x1="41" y1="29" x2="42" y2="74" />
            </g>
          </svg>

          {/* Interactive HTML City Pins overlaid accurately */}
          <div className="map-pins-layer" style={{ transform: `scale(${zoomLevel})` }}>
            {CITIES_DATA.map(city => {
              const isSelected = city.id === activeCity.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  className={`map-city-pin${isSelected ? ' is-selected' : ''}`}
                  style={{ left: `${city.mapPos.x}%`, top: `${city.mapPos.y}%` }}
                  onClick={() => handleSelectPin(city)}
                  aria-pressed={isSelected}
                  title={`Select ${city.name}`}
                >
                  <span className="pin-beacon" />
                  <span className="pin-label">{city.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="map-quick-city-bar">
          {CITIES_DATA.map(city => (
            <button
              key={`pill-${city.id}`}
              type="button"
              className={`map-city-chip${city.id === activeCity.id ? ' is-active' : ''}`}
              onClick={() => handleSelectPin(city)}
            >
              <i className={`fa-solid ${city.icon}`} /> {city.name}
            </button>
          ))}
        </div>
      </div>

      <div className="pickup-map-details-panel">
        <div className="hub-panel-top">
          <span className="badge-pill" style={{ marginBottom: '8px' }}>
            <i className="fa-solid fa-location-crosshairs" /> SELECTED HUB
          </span>
          <h3>{activeCity.name}</h3>
          <p className="hub-tagline">{activeCity.tagline}</p>
        </div>

        <div className="hub-meta-grid">
          <div className="hub-meta-cell">
            <span>Models Available</span>
            <strong>{cityBikesCount} Models ({activeCity.bikesCount} Bikes)</strong>
          </div>
          <div className="hub-meta-cell">
            <span>Hub Hours</span>
            <strong>{activeCity.hours}</strong>
          </div>
          <div className="hub-meta-cell">
            <span>GPS Coordinates</span>
            <strong>{activeCity.coords.lat.toFixed(4)}° N, {activeCity.coords.lng.toFixed(4)}° E</strong>
          </div>
          <div className="hub-meta-cell">
            <span>Scenic Highlight</span>
            <strong>{activeCity.scenicRoute}</strong>
          </div>
        </div>

        <div className="subhub-selector">
          <label>Choose Pickup Station in {activeCity.name}:</label>
          <div className="subhub-chips">
            {(activeCity.subHubs || [activeCity.hub]).map(station => (
              <button
                key={station}
                type="button"
                className={`subhub-chip${activeSubHub === station ? ' is-active' : ''}`}
                onClick={() => handleSelectStation(station)}
              >
                <i className="fa-solid fa-map-pin" /> {station}
              </button>
            ))}
          </div>
        </div>

        <div className="hub-panel-actions">
          <Button variant="primary" onClick={handleApplyPickup}>
            <i className="fa-solid fa-motorcycle" /> Browse Bikes at {activeCity.name} Hub
          </Button>
        </div>
      </div>
    </div>
  );
}
