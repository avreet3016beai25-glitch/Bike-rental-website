import React, { useState } from 'react';
import { processStripePayment } from '../services/api';
import Button from './common/Button';

function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

function detectCardBrand(numberDigits) {
  if (numberDigits.startsWith('4')) return 'Visa';
  if (numberDigits.startsWith('5')) return 'Mastercard';
  if (numberDigits.startsWith('6')) return 'RuPay';
  return 'Card';
}

/**
 * End-to-end Stripe-style Payment Elements + UPI checkout component.
 */
export default function PaymentCheckout({
  amount,
  onSuccess,
  onBack,
  defaultName = ''
}) {
  const [method, setMethod] = useState('card');
  const [cardName, setCardName] = useState(defaultName || 'Rydo Explorer');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('08/29');
  const [cvc, setCvc] = useState('424');
  const [upiId, setUpiId] = useState('rider@okaxis');
  const [bank, setBank] = useState('HDFC Bank');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const digits = cardNumber.replace(/\D/g, '');
  const brand = detectCardBrand(digits);

  async function handlePay(e) {
    e.preventDefault();
    setError('');

    if (method === 'card') {
      if (!cardName.trim()) {
        setError('Enter the cardholder name.');
        return;
      }
      if (digits.length < 13) {
        setError('Enter a valid 16-digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        setError('Enter expiry in MM/YY format.');
        return;
      }
      if (cvc.length < 3) {
        setError('Enter a valid 3 or 4 digit CVC.');
        return;
      }
    } else if (method === 'upi') {
      if (!upiId.includes('@')) {
        setError('Enter a valid UPI ID (e.g. name@okaxis).');
        return;
      }
    }

    setProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 650));

    const intent = await processStripePayment({
      amount,
      method,
      last4: method === 'card' ? digits.slice(-4) : null,
      upiId: method === 'upi' ? upiId : null,
      bank: method === 'netbanking' ? bank : null
    });

    setProcessing(false);
    onSuccess(intent);
  }

  return (
    <form className="stripe-checkout-card" onSubmit={handlePay}>
      <div className="stripe-header">
        <div>
          <span className="stripe-badge">
            <i className="fa-brands fa-stripe-s" /> Stripe Elements Checkout
          </span>
          <h3>Complete Secure Payment</h3>
          <p>Instant payment confirmation with automated GST tax invoicing.</p>
        </div>
        <div className="stripe-amount-pill">
          <span>Payable</span>
          <strong>₹{amount.toLocaleString('en-IN')}</strong>
        </div>
      </div>

      <div className="payment-method-tabs" role="tablist">
        <button
          type="button"
          className={`payment-method-tab${method === 'card' ? ' is-active' : ''}`}
          onClick={() => { setMethod('card'); setError(''); }}
        >
          <i className="fa-regular fa-credit-card" /> Card (Stripe)
        </button>
        <button
          type="button"
          className={`payment-method-tab${method === 'upi' ? ' is-active' : ''}`}
          onClick={() => { setMethod('upi'); setError(''); }}
        >
          <i className="fa-solid fa-mobile-screen-button" /> UPI Instant
        </button>
        <button
          type="button"
          className={`payment-method-tab${method === 'netbanking' ? ' is-active' : ''}`}
          onClick={() => { setMethod('netbanking'); setError(''); }}
        >
          <i className="fa-solid fa-building-columns" /> NetBanking
        </button>
      </div>

      {method === 'card' && (
        <div className="stripe-element-fields">
          <label>
            Cardholder Name
            <input
              type="text"
              value={cardName}
              onChange={e => setCardName(e.target.value)}
              placeholder="Name on card"
              required
            />
          </label>
          <label>
            Card Number ({brand})
            <div className="stripe-card-input-wrap">
              <input
                type="text"
                value={cardNumber}
                onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="4242 4242 4242 4242"
                required
              />
              <span className="card-brand-chip">{brand}</span>
            </div>
          </label>
          <div className="stripe-two-col">
            <label>
              Expiry (MM/YY)
              <input
                type="text"
                value={expiry}
                onChange={e => setExpiry(formatExpiry(e.target.value))}
                placeholder="MM/YY"
                maxLength={5}
                required
              />
            </label>
            <label>
              CVC
              <input
                type="password"
                value={cvc}
                onChange={e => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="424"
                maxLength={4}
                required
              />
            </label>
          </div>
        </div>
      )}

      {method === 'upi' && (
        <div className="stripe-element-fields">
          <label>
            UPI ID / VPA
            <input
              type="text"
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
              placeholder="yourname@okaxis"
              required
            />
          </label>
          <p className="stripe-hint">Supports GPay, PhonePe, Paytm, and BHIM UPI.</p>
        </div>
      )}

      {method === 'netbanking' && (
        <div className="stripe-element-fields">
          <label>
            Select Bank
            <select value={bank} onChange={e => setBank(e.target.value)}>
              <option>HDFC Bank</option>
              <option>ICICI Bank</option>
              <option>State Bank of India</option>
              <option>Axis Bank</option>
              <option>Kotak Mahindra Bank</option>
            </select>
          </label>
        </div>
      )}

      {error && (
        <p className="admin-form-error" role="alert">
          <i className="fa-solid fa-triangle-exclamation" /> {error}
        </p>
      )}

      <div className="stripe-checkout-actions">
        {onBack && (
          <Button variant="secondary" onClick={onBack} disabled={processing}>
            <i className="fa-solid fa-arrow-left" /> Back
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={processing}>
          {processing ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" /> Authorizing PaymentIntent...
            </>
          ) : (
            <>
              <i className="fa-solid fa-lock" /> Pay ₹{amount.toLocaleString('en-IN')} &amp; Generate Invoice
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
