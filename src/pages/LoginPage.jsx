import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';

export default function LoginPage() {
  const { signInUser, showToast } = useRydo();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/home';
  const redirectReason = location.state?.reason || '';

  const [mode, setMode] = useState('signin');
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'rider',
    acceptedTerms: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const isSignUp = mode === 'signup';

  useEffect(() => {
    document.title = 'Sign in or create an account | Rydo';
  }, []);

  function validate() {
    const errors = {};
    const email = values.email.trim();

    if (isSignUp && !values.name.trim()) errors.name = 'Please enter your full name.';
    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!values.password) {
      errors.password = 'Please enter your password.';
    } else if (values.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (isSignUp && values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (isSignUp && !values.acceptedTerms) {
      errors.acceptedTerms = 'You must accept the terms of service.';
    }
    return errors;
  }

  const errors = validate();

  function handleDemoLogin(role) {
    const demoUser =
      role === 'admin'
        ? {
            name: 'Rydo Fleet Admin',
            email: 'admin@rydo.in',
            role: 'admin',
            token: 'rydo_admin_demo_token'
          }
        : {
            name: 'Aarav Rider',
            email: 'rider@rydo.in',
            role: 'rider',
            token: 'rydo_rider_demo_token'
          };
    signInUser(demoUser);
    showToast(`Signed in as ${demoUser.name} (${demoUser.role.toUpperCase()})`);
    navigate(role === 'admin' && redirectTo === '/home' ? '/admin' : redirectTo, { replace: true });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) return;

    if (isSignUp) {
      const user = {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        role: values.role,
        token: `rydo_${Date.now().toString(36)}`
      };
      signInUser(user);
      setAuthMessage('Account created successfully! Redirecting you...');
      showToast(`Welcome to Rydo, ${user.name}!`);
      setTimeout(() => navigate(redirectTo, { replace: true }), 800);
      return;
    }

    const emailClean = values.email.trim().toLowerCase();
    const inferredRole = emailClean.includes('admin') ? 'admin' : values.role;
    const user = {
      name: values.name ? values.name.trim() : emailClean.split('@')[0],
      email: emailClean,
      role: inferredRole,
      token: `rydo_${Date.now().toString(36)}`
    };
    signInUser(user);
    setAuthMessage('Sign in successful! Redirecting you...');
    showToast(`Welcome back, ${user.name}!`);
    setTimeout(() => navigate(redirectTo, { replace: true }), 700);
  }

  return (
    <main className="auth-layout">
      <section className="auth-story" aria-label="Ride with Rydo">
        <video autoPlay muted loop playsInline poster={`${import.meta.env.BASE_URL}bike.jpeg`}>
          <source src={`${import.meta.env.BASE_URL}make_another_video_of_a_hilly.mp4`} type="video/mp4" />
        </video>

        <Link to="/home" className="auth-brand">
          <span className="brand-mark">
            <i className="fa-solid fa-motorcycle" />
          </span>
          Rydo
        </Link>

        <div className="story-content">
          <div className="story-kicker">
            <i className="fa-solid fa-route" /> YOUR NEXT RIDE STARTS HERE
          </div>
          <h1>Take the scenic route.</h1>
          <p>Explore India on two wheels, on your own terms with zero security deposit.</p>
          <div className="story-proof">
            <span className="proof-stars">★★★★★</span>
            <span>Rated 4.8/5 by 50,000+ happy riders</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <Link to="/home" className="mobile-brand">
            <span className="brand-mark">
              <i className="fa-solid fa-motorcycle" />
            </span>
            Rydo
          </Link>

          <p className="auth-eyebrow">{isSignUp ? 'Join the journey' : 'Welcome back'}</p>
          <h2>{isSignUp ? 'Create your account' : 'Sign in to Rydo'}</h2>
          <p className="auth-intro">
            {isSignUp
              ? 'Create a free account to reserve rides and view booking history.'
              : 'Enter your credentials to access your protected dashboard and bookings.'}
          </p>

          {redirectReason && (
            <div className="admin-demo-notice" style={{ marginTop: 0 }}>
              <i className="fa-solid fa-lock" />
              <span>{redirectReason}</span>
            </div>
          )}

          {authMessage && <div className="auth-success">{authMessage}</div>}

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab${!isSignUp ? ' is-active' : ''}`}
              onClick={() => {
                setMode('signin');
                setSubmitted(false);
                setAuthMessage('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab${isSignUp ? ' is-active' : ''}`}
              onClick={() => {
                setMode('signup');
                setSubmitted(false);
                setAuthMessage('');
              }}
            >
              Sign Up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignUp && (
              <div className="auth-field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={values.name}
                  onChange={e => setValues({ ...values, name: e.target.value })}
                  required
                />
                {submitted && errors.name && <span className="auth-error">{errors.name}</span>}
              </div>
            )}

            <div className="auth-field">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={e => setValues({ ...values, email: e.target.value })}
                required
              />
              {submitted && errors.email && <span className="auth-error">{errors.email}</span>}
            </div>

            <div className="auth-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={values.password}
                onChange={e => setValues({ ...values, password: e.target.value })}
                required
              />
              {submitted && errors.password && <span className="auth-error">{errors.password}</span>}
            </div>

            <div className="auth-field">
              <label>Account Role (RBAC)</label>
              <select
                value={values.role}
                onChange={e => setValues({ ...values, role: e.target.value })}
              >
                <option value="rider">Rider (Bookings &amp; Dashboard)</option>
                <option value="fleet_manager">Fleet Manager (Analytics &amp; Maintenance)</option>
                <option value="admin">Admin (Full RBAC Control)</option>
              </select>
            </div>

            {isSignUp && (
              <div className="auth-field">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={values.confirmPassword}
                  onChange={e => setValues({ ...values, confirmPassword: e.target.value })}
                  required
                />
                {submitted && errors.confirmPassword && (
                  <span className="auth-error">{errors.confirmPassword}</span>
                )}
              </div>
            )}

            {isSignUp && (
              <div className="auth-field check-field">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={values.acceptedTerms}
                    onChange={e => setValues({ ...values, acceptedTerms: e.target.checked })}
                  />
                  <span> I agree to the rental terms and privacy policy.</span>
                </label>
                {submitted && errors.acceptedTerms && (
                  <span className="auth-error">{errors.acceptedTerms}</span>
                )}
              </div>
            )}

            <button type="submit" className="auth-submit">
              {isSignUp ? 'Create Rydo Account ' : 'Sign In to Rydo '}
              <i className="fa-solid fa-arrow-right" />
            </button>
          </form>

          <div className="auth-demo-quick-row">
            <button type="button" className="btn-secondary" onClick={() => handleDemoLogin('rider')}>
              <i className="fa-solid fa-motorcycle" /> Quick Demo Rider
            </button>
            <button type="button" className="btn-secondary" onClick={() => handleDemoLogin('admin')}>
              <i className="fa-solid fa-user-shield" /> Quick Demo Admin
            </button>
          </div>

          <div className="auth-guest-options">
            <Link to="/home" className="continue-button">
              Continue as Guest (Explore Fleet) <i className="fa-solid fa-arrow-right" />
            </Link>
            <Link to="/loading" className="intro-replay-link">
              <i className="fa-solid fa-play" /> View Starting Loading Page
            </Link>
          </div>

          <div className="auth-divider">FRONT-END ENGINEERING PROJECT</div>
          <p className="demo-note">
            Session and role permissions are preserved via localStorage. Sign in to unlock protected dashboard routes!
          </p>
        </div>
      </section>
    </main>
  );
}
