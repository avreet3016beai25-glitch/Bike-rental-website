import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CITIES_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';
import MyBookingsModal from './MyBookingsModal';

const PRIMARY_NAV = [
  { label: 'Browse', to: '/bikes', path: '/bikes', icon: 'fa-motorcycle' },
  { label: 'Booking', to: '/booking', path: '/booking', icon: 'fa-cart-shopping', showCart: true },
  { label: 'Routes', to: '/routes', path: '/routes', icon: 'fa-route', badge: 'NEW' },
  { label: 'Deals', to: '/deals', path: '/deals', icon: 'fa-tag' },
  { label: 'Hubs', to: '/cities', path: '/cities', icon: 'fa-location-dot' }
];

const SERVICE_LINKS = [
  { label: 'Rider Dashboard', to: '/dashboard/bookings', icon: 'fa-gauge-high', desc: 'Bookings & live pickup tracker', color: '#2563eb' },
  { label: 'Rider Profile', to: '/dashboard/profile', icon: 'fa-id-badge', desc: 'Account, KYC & role settings', color: '#06b6d4' },
  { label: 'Saved Wishlist', to: '/dashboard/wishlist', icon: 'fa-heart', desc: 'Your favorite bikes', color: '#ec4899' },
  { label: 'Fleet Admin', to: '/admin', icon: 'fa-screwdriver-wrench', desc: 'Analytics, maintenance & RBAC', color: '#64748b' },
  { label: 'Loyalty Club', to: '/loyalty', icon: 'fa-crown', desc: 'Rydo Miles XP & Badges', color: '#f59e0b' },
  { label: 'Safety & SOS', to: '/safety', icon: 'fa-shield-halved', desc: 'Zero-Dep & 24/7 Roadside Beacon', color: '#10b981' },
  { label: 'Zero-Deposit KYC', to: '/kyc', icon: 'fa-id-card', desc: 'Instant DL & Aadhaar Clearance', color: '#3b82f6' },
  { label: 'Help & Tickets', to: '/contact', icon: 'fa-headset', desc: '24/7 Support Desk & FAQs', color: '#8b5cf6' }
];

export default function Navbar() {
  const {
    theme,
    toggleTheme,
    user,
    signOutUser,
    kyc,
    bookings,
    showBookingsModal,
    setShowBookingsModal,
    fleetFilter,
    setFleetFilter,
    showToast
  } = useRydo();

  const cartCount = useSelector(state => state.cart.items.length);

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 20);
    }
    function onDocClick(e) {
      if (!e.target.closest('.nav-dropdown-wrapper')) {
        setDropdownOpen(false);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  function handleCityChange(e) {
    const city = e.target.value;
    setFleetFilter(prev => ({ ...prev, city }));

    if (location.pathname === '/home' || location.pathname === '/bikes') {
      const fleetElem = document.getElementById('bikes');
      if (fleetElem) fleetElem.scrollIntoView({ behavior: 'smooth' });
      if (city) {
        const cityObj = CITIES_DATA.find(c => c.id === city);
        showToast(`Filtering fleet for ${cityObj ? cityObj.name : city}`);
      } else {
        showToast('Showing bikes for all Indian cities');
      }
    } else {
      navigate(city ? `/cities?city=${encodeURIComponent(city)}` : '/cities');
    }
  }

  function handlePrimaryClick() {
    setMenuOpen(false);
  }

  const isServicesActive =
    location.pathname.startsWith('/dashboard') ||
    SERVICE_LINKS.some(s => s.to === location.pathname);

  return (
    <>
      <nav className={`navbar${isScrolled ? ' is-scrolled' : ''}`} aria-label="Main navigation">
        <div className="navbar-inner">
          <Link to="/home" className="logo" aria-label="Rydo Home">
            <span className="logo-icon" aria-hidden="true">
              <i className="fa-solid fa-motorcycle" />
            </span>
            <div className="logo-text-group">
              <span className="logo-title">Rydo</span>
              <span className="logo-kicker">SELF-DRIVE INDIA</span>
            </div>
          </Link>

          <ul className="nav-links" id="primary-navigation">
            {PRIMARY_NAV.map(item => {
              const isActive = item.path === location.pathname;
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className={isActive ? 'active' : ''}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={handlePrimaryClick}
                  >
                    <i
                      className={`fa-solid ${item.icon}`}
                      style={{ fontSize: '12px', marginRight: '5px' }}
                    />
                    {item.label}
                    {item.badge && <span className="nav-item-badge">{item.badge}</span>}
                    {item.showCart && cartCount > 0 && (
                      <span className="nav-item-badge">{cartCount}</span>
                    )}
                  </Link>
                </li>
              );
            })}

            <li className="nav-dropdown-wrapper">
              <button
                type="button"
                className={`nav-dropdown-btn${isServicesActive || dropdownOpen ? ' is-active' : ''}`}
                onClick={() => setDropdownOpen(prev => !prev)}
                aria-expanded={dropdownOpen}
              >
                <span>Services</span>
                <i className={`fa-solid fa-chevron-down${dropdownOpen ? ' rotate-chevron' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="nav-dropdown-menu">
                  {SERVICE_LINKS.map(s => {
                    const isItemActive = s.to === location.pathname;
                    return (
                      <Link
                        key={s.label}
                        to={s.to}
                        className={`dropdown-item-card${isItemActive ? ' active' : ''}`}
                        onClick={() => setDropdownOpen(false)}
                      >
                        <div
                          className="dropdown-item-icon"
                          style={{ color: s.color, background: `${s.color}18` }}
                        >
                          <i className={`fa-solid ${s.icon}`} />
                        </div>
                        <div className="dropdown-item-content">
                          <div className="dropdown-item-title">{s.label}</div>
                          <div className="dropdown-item-desc">{s.desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </li>
          </ul>

          <div className="navbar-actions">
            <div className="nav-city-wrapper">
              <i className="fa-solid fa-location-dot city-pin-icon" />
              <select
                className="city-select"
                aria-label="Choose pickup city"
                value={fleetFilter.city}
                onChange={handleCityChange}
              >
                <option value="">All Cities</option>
                {CITIES_DATA.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/safety#sos"
              className="nav-sos-quick-btn"
              title="24/7 Roadside Assistance & SOS"
            >
              <span className="sos-pulse-dot" />
              <span className="sos-btn-text">SOS</span>
            </Link>

            <button
              type="button"
              className="bookings-badge-btn"
              onClick={() => setShowBookingsModal(true)}
              title="View reserved rides"
            >
              <i className="fa-solid fa-calendar-check" />
              <span className="bookings-text">My Rides</span>
              {bookings.length > 0 && <span className="count-pill">{bookings.length}</span>}
            </button>

            <button
              type="button"
              className="theme-switch-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
              aria-label="Toggle theme"
            >
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
            </button>

            {user ? (
              <div className="user-profile-badge">
                <Link
                  to="/dashboard/profile"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'inherit' }}
                  title="Open Rider Dashboard Profile"
                >
                  <span className="user-avatar">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </span>
                  <span className="user-name">
                    {user.name ? user.name.split(' ')[0] : 'Rider'}
                  </span>
                </Link>
                {(user.role === 'admin' || user.role === 'fleet_manager') && (
                  <Link to="/admin" className="vip-chip-badge" title="Admin Access">
                    {user.role === 'admin' ? 'ADMIN' : 'MGR'}
                  </Link>
                )}
                {kyc && kyc.verified && (
                  <span className="vip-chip-badge" title="Zero-Deposit Verified">
                    VIP
                  </span>
                )}
                <button
                  type="button"
                  className="signout-btn"
                  onClick={signOutUser}
                  title="Sign out"
                >
                  <i className="fa-solid fa-arrow-right-from-bracket" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary nav-signin-btn">
                <i className="fa-solid fa-user" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMenuOpen(prev => !prev)}
            >
              <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="nav-mobile-drawer">
            <div className="mobile-drawer-section-title">PRIMARY EXPLORATION</div>
            <div className="mobile-drawer-links">
              {PRIMARY_NAV.map(item => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="mobile-nav-link"
                  onClick={handlePrimaryClick}
                >
                  <i className={`fa-solid ${item.icon}`} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <div className="mobile-drawer-section-title">RIDER SERVICES & SUPPORT</div>
            <div className="mobile-drawer-links">
              {SERVICE_LINKS.map(s => (
                <Link
                  key={s.label}
                  to={s.to}
                  className="mobile-nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className={`fa-solid ${s.icon}`} style={{ color: s.color }} />
                  <span>{s.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {showBookingsModal && (
        <MyBookingsModal onClose={() => setShowBookingsModal(false)} />
      )}
    </>
  );
}
