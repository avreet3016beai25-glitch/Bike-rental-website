import React from 'react';
import { useRydo } from '../context/RydoContext';

export default function InvoiceModal({ booking, onClose }) {
  const { bikes } = useRydo();
  const bike = bikes.find(b => b.id === booking.bikeId);
  const pricePerDay = booking.pricePerDay ?? bike?.price ?? 899;
  const gst = Math.round(booking.total * 0.18);
  const netAmount = booking.total - gst;

  return (
    <div className="modal-backdrop invoice-backdrop" onClick={onClose}>
      <div className="modal-dialog invoice-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn no-print" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="invoice-print-area" id="printable-invoice">
          <div className="invoice-header">
            <div>
              <h1 className="invoice-brand">RYDO TECHNOLOGIES PVT LTD</h1>
              <p className="invoice-sub">Self-Drive Two-Wheeler Rental Aggregator</p>
              <p>GSTIN: 29AABCR1234F1Z8 · PAN: AABCR1234F</p>
              <p>Indiranagar Hub, 100ft Road, Bengaluru - 560038</p>
            </div>
            <div className="invoice-meta-right">
              <div className="invoice-badge">TAX INVOICE</div>
              <p>
                <strong>Invoice No: </strong>
                {`INV-${booking.id}`}
              </p>
              <p>
                <strong>Date: </strong>
                {new Date(booking.bookedAt).toLocaleDateString()}
              </p>
              <p>
                <strong>Place of Supply: </strong>
                {booking.city.toUpperCase()}
              </p>
              {booking.paymentIntentId && (
                <p>
                  <strong>Stripe Payment ID: </strong>
                  {booking.paymentIntentId}
                </p>
              )}
            </div>
          </div>

          <div className="invoice-divider" />

          <div className="invoice-customer-grid">
            <div>
              <span>Billed To (Rider):</span>
              <strong>{booking.userName}</strong>
              <p>{booking.userEmail || 'Aadhaar Verified Rider'}</p>
            </div>
            <div>
              <span>Pickup Station:</span>
              <strong>{`${booking.city.toUpperCase()} Central Hub`}</strong>
              <p>Operating 7:00 AM - 10:00 PM</p>
            </div>
          </div>

          <table className="invoice-items-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>SAC Code</th>
                <th>Rate/Day</th>
                <th>Duration</th>
                <th>Total (INR)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{`${booking.bikeName} (Self-Drive Rental)`}</td>
                <td>997311</td>
                <td>{`₹${pricePerDay}`}</td>
                <td>{`${booking.days} Days`}</td>
                <td>{`₹${pricePerDay * booking.days}`}</td>
              </tr>
              {booking.addons && booking.addons.insurance && (
                <tr>
                  <td>Comprehensive Zero-Depreciation Insurance</td>
                  <td>997133</td>
                  <td>₹149</td>
                  <td>{`${booking.days} Days`}</td>
                  <td>{`₹${149 * booking.days}`}</td>
                </tr>
              )}
              {booking.addons && booking.addons.jacket && (
                <tr>
                  <td>All-Weather Touring Riding Jacket</td>
                  <td>997311</td>
                  <td>₹99</td>
                  <td>{`${booking.days} Days`}</td>
                  <td>{`₹${99 * booking.days}`}</td>
                </tr>
              )}
              {booking.discount > 0 && (
                <tr style={{ color: '#059669' }}>
                  <td>{`Promotional Discount Voucher (${booking.coupon})`}</td>
                  <td>-</td>
                  <td>-</td>
                  <td>-</td>
                  <td>{`-₹${booking.discount}`}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="invoice-totals-box">
            <div className="totals-row">
              <span>Net Taxable Value:</span>
              <strong>{`₹${netAmount}`}</strong>
            </div>
            <div className="totals-row">
              <span>CGST (9%) + SGST (9%):</span>
              <strong>{`₹${gst}`}</strong>
            </div>
            <div className="totals-row total-paid-row">
              <span>Grand Total Paid:</span>
              <strong>{`₹${booking.total}`}</strong>
            </div>
          </div>

          <div className="invoice-footer-security">
            <div className="qr-placeholder">
              <i className="fa-solid fa-qrcode" /> RYDO-VERIFIED
            </div>
            <div className="terms-note">
              <p>1. Security Deposit: ₹0 (Zero Deposit Waived against digital KYC).</p>
              <p>2. 2x ISI Certified helmets provided in sanitized condition.</p>
              <p>3. Computer-generated tax invoice. No physical signature required.</p>
            </div>
          </div>
        </div>

        <div className="invoice-modal-actions no-print">
          <button type="button" className="btn-primary" onClick={() => window.print()}>
            <i className="fa-solid fa-print" /> Print / Save PDF
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
