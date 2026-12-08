import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';

export default function KycPage() {
  const { kyc, setKyc, showToast } = useRydo();
  const [step, setStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [otp, setOtp] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(30);

  const [formData, setFormData] = useState({
    name: 'Rahul Sharma',
    dlNumber: 'DL-04-2023-0098412',
    state: 'Delhi (NCT)',
    aadhaarLast4: '4829',
    dob: '1998-07-15'
  });

  useEffect(() => {
    document.title = 'Instant Digital KYC & Zero-Deposit Portal | Rydo';
  }, []);

  useEffect(() => {
    let t;
    if (step === 3 && otpCountdown > 0) {
      t = setInterval(() => setOtpCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(t);
  }, [step, otpCountdown]);

  function startScanning(e) {
    e.preventDefault();
    setIsScanning(true);
    setScanProgress(0);

    const intv = setInterval(() => {
      setScanProgress(p => {
        if (p >= 100) {
          clearInterval(intv);
          setIsScanning(false);
          setStep(2);
          showToast('Driving License OCR scan completed successfully!');
          return 100;
        }
        return p + 20;
      });
    }, 200);
  }

  function proceedToOtp() {
    setStep(3);
    setOtpCountdown(30);
    showToast('Simulated Aadhaar OTP sent: 4829');
  }

  function handleVerifyOtp(e) {
    e.preventDefault();
    if (otp !== '4829' && otp !== '1234') {
      showToast('Invalid OTP code. Please enter 4829 for demo verification.', 'error');
      return;
    }

    const verifiedKyc = {
      verified: true,
      name: formData.name,
      dlNumber: formData.dlNumber,
      aadhaarLast4: formData.aadhaarLast4,
      verifiedDate: '2026-10-25',
      id: `RYDO-VIP-2026-${Math.floor(1000 + Math.random() * 9000)}`
    };

    setKyc(verifiedKyc);
    setStep(4);
    showToast('🎉 Verification Complete! Zero-Security Deposit VIP status granted.');
  }

  function handleResetKyc() {
    const emptyKyc = { verified: false, dlNumber: '', name: '', aadhaarLast4: '', verifiedDate: null };
    setKyc(emptyKyc);
    setStep(1);
    setOtp('');
    showToast('KYC profile reset for demo testing.');
  }

  return (
    <main className="kyc-page-container">
      <header className="page-heading centered">
        <div className="eyebrow">
          <i className="fa-solid fa-id-card" /> 100% PAPERLESS VERIFICATION
        </div>
        <h1>Instant Digital KYC &amp; Zero-Deposit Portal</h1>
        <p>
          Verify your Indian Driving License and Aadhaar in 60 seconds to unlock Zero Security Deposit rides across all Indian cities.
        </p>
      </header>

      {kyc && kyc.verified ? (
        <div className="kyc-verified-vip-wrapper">
          <div className="vip-card-glow" id="printable-vip-card">
            <div className="vip-card-header">
              <div className="vip-brand">
                <i
                  className="fa-solid fa-motorcycle"
                  style={{ marginRight: '8px', color: '#60a5fa' }}
                />
                RYDO VIP RIDER ID
              </div>
              <span className="vip-security-badge">
                <i className="fa-solid fa-circle-check" /> ZERO-DEP VERIFIED
              </span>
            </div>

            <div className="vip-card-body">
              <div className="vip-avatar-box">
                <span>{kyc.name ? kyc.name.charAt(0) : 'R'}</span>
              </div>
              <div className="vip-rider-info">
                <h3>{kyc.name}</h3>
                <p>{`DL No: ${kyc.dlNumber}`}</p>
                <p>{`Aadhaar Linked: **** **** ${kyc.aadhaarLast4}`}</p>
                <span className="vip-cert-date">{`Verified on ${kyc.verifiedDate || '2026-10-25'}`}</span>
              </div>
              <div className="vip-qr-box">
                <i className="fa-solid fa-qrcode" style={{ fontSize: '48px', color: '#1e293b' }} />
                <small>{kyc.id || 'RYDO-VIP-2026'}</small>
              </div>
            </div>

            <div className="vip-card-footer">
              <span>Eligible for: Zero Deposit · Express 60-Sec Handover · All-India Highway Permit</span>
            </div>
          </div>

          <div className="vip-actions-row">
            <button type="button" className="btn-primary" onClick={() => window.print()}>
              <i className="fa-solid fa-print" /> Print / Save VIP Pass
            </button>
            <Link to="/home#bikes" className="btn-secondary">
              Book Zero-Deposit Bikes <i className="fa-solid fa-arrow-right" />
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleResetKyc}
              title="Reset for testing"
            >
              <i className="fa-solid fa-rotate-left" /> Reset Demo KYC
            </button>
          </div>
        </div>
      ) : (
        <div className="kyc-wizard-card">
          <div className="kyc-steps-indicator">
            {[
              { num: 1, label: 'Document Details' },
              { num: 2, label: 'OCR Validation' },
              { num: 3, label: 'Aadhaar OTP' }
            ].map(s => (
              <div
                key={s.num}
                className={`kyc-step-pill${step === s.num ? ' is-active' : step > s.num ? ' is-done' : ''}`}
              >
                <span className="step-circle">
                  {step > s.num ? <i className="fa-solid fa-check" /> : s.num}
                </span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          {step === 1 && (
            <form onSubmit={startScanning} className="kyc-form">
              <h3>Step 1: Enter Driving License Information</h3>
              <p className="step-sub">
                We cross-verify with Ministry of Road Transport &amp; Highways (MoRTH) Parivahan database.
              </p>

              <div className="modal-field">
                <label>Rider Full Name (as per DL)</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="modal-form-grid">
                <div className="modal-field">
                  <label>Driving License Number</label>
                  <input
                    type="text"
                    value={formData.dlNumber}
                    onChange={e => setFormData({ ...formData, dlNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="modal-field">
                  <label>Issue State / RTO</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={e => setFormData({ ...formData, state: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="modal-form-grid">
                <div className="modal-field">
                  <label>Aadhaar Number (Last 4 Digits)</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={formData.aadhaarLast4}
                    onChange={e => setFormData({ ...formData, aadhaarLast4: e.target.value })}
                    required
                  />
                </div>
                <div className="modal-field">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    required
                  />
                </div>
              </div>

              {isScanning ? (
                <div className="scanning-progress-box">
                  <div className="scanner-line" />
                  <p>{`Simulating High-Res OCR & DigiLocker Fetch (${scanProgress}%)...`}</p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${scanProgress}%` }} />
                  </div>
                </div>
              ) : (
                <button type="submit" className="btn-primary submit-kyc-btn">
                  <i className="fa-solid fa-camera" /> Scan &amp; Verify Driving License
                </button>
              )}
            </form>
          )}

          {step === 2 && (
            <div className="ocr-results-box">
              <div className="ocr-badge">
                <i className="fa-solid fa-check" /> OCR MATCH CONFIRMED
              </div>
              <h3>Step 2: MoRTH Parivahan Database Verified</h3>
              <p>Details matched with National Register of Driving Licenses.</p>
              <div className="ocr-data-card">
                <div className="ocr-row">
                  <span>License Holder:</span>
                  <strong>{formData.name}</strong>
                </div>
                <div className="ocr-row">
                  <span>Vehicle Class:</span>
                  <strong>MCWG (Motorcycle With Gear)</strong>
                </div>
                <div className="ocr-row">
                  <span>DL Number:</span>
                  <strong>{formData.dlNumber}</strong>
                </div>
                <div className="ocr-row">
                  <span>Status:</span>
                  <span style={{ color: '#10b981', fontWeight: 800 }}>● ACTIVE &amp; VALID</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={proceedToOtp}
                style={{ width: '100%', marginTop: '16px' }}
              >
                Send Aadhaar OTP for Instant Zero-Deposit Clearance{' '}
                <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleVerifyOtp} className="otp-verification-box">
              <div className="otp-icon">
                <i className="fa-solid fa-mobile-screen-button" />
              </div>
              <h3>Step 3: Enter 4-Digit Aadhaar OTP</h3>
              <p>Enter OTP sent to your Aadhaar-linked mobile (Demo OTP is 4829).</p>
              <input
                type="text"
                maxLength={4}
                className="otp-digit-input"
                placeholder="4829"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                required
                autoFocus
              />
              <div className="otp-timer">
                {otpCountdown > 0
                  ? `Resend OTP in 00:${otpCountdown < 10 ? '0' : ''}${otpCountdown}`
                  : 'OTP Expired'}
              </div>
              <button type="submit" className="btn-primary verify-btn" style={{ width: '100%' }}>
                <i className="fa-solid fa-circle-check" /> Complete KYC &amp; Unlock Zero Deposit
              </button>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
