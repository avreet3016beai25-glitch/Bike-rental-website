import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const STATUS_STEPS = [
  'Igniting Rydo engine...',
  'Connecting Pan-India telemetry...',
  'Loading verified bike fleet...',
  'Checking zero-deposit availability...',
  'Calibrating GPS hubs...',
  'Ready to ride! Opening Home Page...'
];

export default function LoadingPage() {
  const [progress, setProgress] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const videoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Loading Rydo | Live Bike Wallpaper';
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          /* Autoplay prevented by browser policy; poster remains visible */
        });
      }
    }
  }, []);

  useEffect(() => {
    let current = 0;
    let redirectTimer;
    let navTimer;

    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 4) + 2;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(interval);
        redirectTimer = setTimeout(() => {
          setIsRedirecting(true);
          navTimer = setTimeout(() => {
            navigate('/home');
          }, 400);
        }, 500);
      } else {
        setProgress(current);
      }
    }, 60);

    return () => {
      clearInterval(interval);
      clearTimeout(redirectTimer);
      clearTimeout(navTimer);
    };
  }, [navigate]);

  const stepIndex = Math.min(
    Math.floor((progress / 100) * STATUS_STEPS.length),
    STATUS_STEPS.length - 1
  );

  return (
    <div className="loading-page-root">
      <div className="video-wallpaper-container">
        <video
          ref={videoRef}
          className="live-bike-wallpaper"
          autoPlay
          muted
          loop
          playsInline
          poster={`${import.meta.env.BASE_URL}bike.jpeg`}
        >
          <source src={`${import.meta.env.BASE_URL}realistic_motorbike_in_mountai.mp4`} type="video/mp4" />
        </video>
        <div className="wallpaper-overlay" />
      </div>

      <div className="loading-screen-wrap">
        <div className={`loading-box${isRedirecting ? ' is-redirecting' : ''}`}>
          <div className="brand-header">
            <div className="brand-icon-badge">
              <i className="fa-solid fa-motorcycle" />
            </div>
            <div className="brand-title">Rydo</div>
          </div>

          <div className="spinner-container">
            <div className="spinner-outer-ring" />
            <div className="spinner-inner-ring" />
            <div className="spinner-bike-icon">
              <i className="fa-solid fa-motorcycle" />
            </div>
          </div>

          <div className="progress-percentage">{`${progress}%`}</div>

          <div className="loading-status-text">
            {progress >= 100 ? (
              <>
                <i className="fa-solid fa-check" style={{ color: '#22c55e' }} /> Ready! Opening Rydo Home...
              </>
            ) : (
              STATUS_STEPS[stepIndex]
            )}
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>

          <div className="loading-actions">
            <Link to="/home" className="btn-open-home">
              Open Home Page <i className="fa-solid fa-arrow-right" />
            </Link>
            <Link to="/login" className="btn-open-login">
              <i className="fa-solid fa-user-lock" /> Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
