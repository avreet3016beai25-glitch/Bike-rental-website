import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HOME_OFFERS_DATA, HOME_CITY_CARDS } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import BookingSearchForm from '../components/home/BookingSearchForm';
import SmartRideMatcher from '../components/home/SmartRideMatcher';
import FleetCatalog from '../components/home/FleetCatalog';
import RentalCalculator from '../components/home/RentalCalculator';
import FuelEstimator from '../components/home/FuelEstimator';
import StationRadarHub from '../components/home/StationRadarHub';
import CockpitSimulator from '../components/home/CockpitSimulator';
import ReviewsSection from '../components/home/ReviewsSection';
import LiveBookingTicker from '../components/home/LiveBookingTicker';

const FEATURES = [
  {
    icon: 'fa-shield-halved',
    title: 'Comp Insurance',
    desc: 'All rides include full zero-dep insurance for complete peace of mind.'
  },
  {
    icon: 'fa-helmet-safety',
    title: 'Free Helmets',
    desc: 'Two ISI certified sanitized helmets are included with every rental.'
  },
  {
    icon: 'fa-wrench',
    title: '24/7 Roadside Assist',
    desc: 'Broke down in Ladakh or Goa? Our pan-India network has you covered 24/7.'
  },
  {
    icon: 'fa-coins',
    title: 'Zero Deposit Options',
    desc: 'Complete simple KYC via Aadhaar & DL for zero security deposit rides.'
  }
];

export default function HomePage() {
  const { setFleetFilter, showToast } = useRydo();
  const [matcherOpen, setMatcherOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Rydo | Premium Bike Rentals in India';
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location.hash]);

  function handleCopyOffer(code) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code);
    }
    showToast(`Coupon ${code} copied to clipboard!`);
  }

  function handleCityCardClick(cityCard) {
    if (cityCard.isAll) {
      setFleetFilter(prev => ({ ...prev, city: '' }));
      const fleetElem = document.getElementById('bikes');
      if (fleetElem) fleetElem.scrollIntoView({ behavior: 'smooth' });
      showToast('Showing bikes for all Indian cities');
      return;
    }

    if (cityCard.id) {
      setFleetFilter(prev => ({ ...prev, city: cityCard.id }));
      const fleetElem = document.getElementById('bikes');
      if (fleetElem) fleetElem.scrollIntoView({ behavior: 'smooth' });
      showToast(`Filtering fleet for ${cityCard.name}`);
    } else {
      navigate('/cities');
    }
  }

  return (
    <div className="page-shell">
      {/* HERO SECTION */}
      <section className="hero">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          poster={`${import.meta.env.BASE_URL}bike.jpeg`}
          aria-label="Motorcycle ride video"
        >
          <source src={`${import.meta.env.BASE_URL}realistic_motorbike_in_mountai.mp4`} type="video/mp4" />
        </video>

        <div className="hero-main">
          <div className="hero-copy">
            <div className="badge-pill">
              <i className="fa-solid fa-bolt" /> Zero Security Deposit on Select Bikes
            </div>
            <h1>Explore India on Two Wheels with Total Freedom</h1>
            <p>
              Rent high-end cruisers, sports bikes, and EV scooters starting at just ₹399/day. Unlimited kilometers with complimentary helmets.
            </p>

            <BookingSearchForm />

            <div style={{ marginTop: '12px' }}>
              <button
                type="button"
                className="btn-smart-matcher-trigger"
                onClick={() => setMatcherOpen(true)}
                title="AI Smart Ride Matcher"
              >
                <i className="fa-solid fa-wand-magic-sparkles" /> Match My Ride
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRd8Xv93xwMrtW4UPEZifGS3cA3poHvpn3zbYWQj4CzNGVAWF_U6s-wD22g&s=10"
              alt="Rider on a motorcycle in a scenic route"
            />
          </div>
        </div>

        <div className="trust-banner">
          <div className="metric-item">
            <h3>50,000+</h3>
            <p>Happy Riders</p>
          </div>
          <div className="metric-item">
            <h3>25+</h3>
            <p>Indian Cities</p>
          </div>
          <div className="metric-item">
            <h3>4.8★</h3>
            <p>Google Rating</p>
          </div>
          <div className="metric-item">
            <h3>100%</h3>
            <p>Sanitized Bikes</p>
          </div>
        </div>
      </section>

      {/* FLEET SECTION */}
      <section className="section" id="bikes">
        <div className="section-header">
          <div>
            <h2>Popular Rental Fleet</h2>
            <p>
              Filter, search, and book premium motorcycles with instant price breakdown &amp; zero security deposit.
            </p>
          </div>
        </div>
        <FleetCatalog />
      </section>

      {/* RENTAL DURATION & FARE CALCULATOR */}
      <RentalCalculator />

      {/* TRIP COST & FUEL ESTIMATOR */}
      <FuelEstimator />

      {/* PAN-INDIA LIVE STATION TELEMETRY RADAR */}
      <StationRadarHub />

      {/* INTERACTIVE DIGITAL COCKPIT & ENGINE THROTTLE SIMULATOR */}
      <CockpitSimulator />

      {/* DEALS SECTION */}
      <section className="section" id="offers">
        <div className="section-header">
          <div>
            <h2>Exclusive Deals</h2>
            <p>Make your next ride go further for less.</p>
          </div>
        </div>
        <div className="demo-offers">
          {HOME_OFFERS_DATA.map(offer => (
            <article
              key={offer.code}
              className="demo-offer"
              style={offer.gradient ? { background: offer.gradient } : undefined}
            >
              <i className={`fa-solid ${offer.icon}`} />
              <h3>{offer.title}</h3>
              <p>{offer.desc}</p>
              <button
                type="button"
                className="coupon-code"
                title="Click to copy coupon code"
                onClick={() => handleCopyOffer(offer.code)}
              >
                {offer.code}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* CITIES SECTION */}
      <section className="section" id="locations">
        <div
          className="section-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}
        >
          <div>
            <h2>Ride Across India</h2>
            <p>Choose a pickup location for your next journey.</p>
          </div>
          <Link to="/cities" className="btn-primary">
            <i className="fa-solid fa-map-location-dot" /> View All Cities &amp; Hubs{' '}
            <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>

        <div className="demo-cities">
          {HOME_CITY_CARDS.map(cityCard => (
            <article
              key={cityCard.name}
              className="demo-city"
              title="Click to view bikes in this city"
              onClick={() => handleCityCardClick(cityCard)}
              style={
                cityCard.isAll
                  ? {
                      background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(236, 72, 153, 0.12))',
                      border: '2px dashed var(--primary)'
                    }
                  : undefined
              }
            >
              <i
                className={`city-icon fa-solid ${cityCard.icon}`}
                style={cityCard.isAll ? { color: 'var(--primary)' } : undefined}
              />
              <h3>{cityCard.name}</h3>
              <p>{cityCard.sub}</p>
            </article>
          ))}
        </div>
      </section>

      {/* VERIFIED REVIEWS & RATING SUBMISSION */}
      <ReviewsSection />

      {/* FEATURES SECTION */}
      <section className="section" style={{ background: 'rgba(255, 255, 255, 0.01)' }}>
        <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div>
            <h2>Why Ride With Rydo?</h2>
            <p>We take care of your journey so you can focus on the road.</p>
          </div>
        </div>

        <div className="features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">
                <i className={`fa-solid ${f.icon}`} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <LiveBookingTicker />

      {matcherOpen && <SmartRideMatcher onClose={() => setMatcherOpen(false)} />}
    </div>
  );
}
