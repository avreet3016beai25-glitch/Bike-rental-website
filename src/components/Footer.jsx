import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div className="footer-col">
          <Link to="/home" className="logo" style={{ marginBottom: '16px', color: '#ffffff' }}>
            <i className="fa-solid fa-motorcycle" /> Rydo
          </Link>
          <p style={{ color: '#e2e8f0', fontSize: '14px' }}>
            India&apos;s most trusted self-drive bike rental platform. Ride anywhere with ultimate freedom.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore Rydo</h4>
          <ul>
            <li>
              <Link to="/bikes">
                <i className="fa-solid fa-motorcycle" /> Browse Complete Fleet
              </Link>
            </li>
            <li>
              <Link to="/booking">
                <i className="fa-solid fa-cart-shopping" /> Multi-Step Booking Cart
              </Link>
            </li>
            <li>
              <Link to="/routes">
                <i className="fa-solid fa-route" /> Route Planner &amp; Elevation
              </Link>
            </li>
            <li>
              <Link to="/loyalty">
                <i className="fa-solid fa-crown" /> Rydo Miles Loyalty Club
              </Link>
            </li>
            <li>
              <Link to="/safety">
                <i className="fa-solid fa-shield-halved" /> Safety &amp; 24/7 Roadside SOS
              </Link>
            </li>
            <li>
              <Link to="/kyc">
                <i className="fa-solid fa-id-card" /> Zero-Deposit KYC Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Top Pickup Hubs</h4>
          <ul>
            <li>
              <Link to="/cities?city=goa">Bike Rental in Goa</Link>
            </li>
            <li>
              <Link to="/cities?city=bengaluru">Bike Rental in Bengaluru</Link>
            </li>
            <li>
              <Link to="/cities?city=leh">Bike Rental in Leh Ladakh</Link>
            </li>
            <li>
              <Link to="/cities?city=mumbai">Bike Rental in Mumbai</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Help &amp; Support</h4>
          <ul>
            <li>
              <Link to="/contact">
                <i className="fa-solid fa-headset" /> 24/7 Support &amp; Tickets
              </Link>
            </li>
            <li>
              <Link to="/deals">
                <i className="fa-solid fa-tag" /> Exclusive Deals &amp; Coupons
              </Link>
            </li>
            <li>
              <Link to="/safety#sos">
                <i className="fa-solid fa-phone" /> Emergency Roadside SOS
              </Link>
            </li>
            <li>
              <Link to="/loading">
                <i className="fa-solid fa-play" /> Intro Animation
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="copyright">
        © 2026 Rydo Technologies Pvt Ltd. Made with ❤️ for Indian Bikers.
      </div>
    </footer>
  );
}
