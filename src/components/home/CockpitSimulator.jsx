import React, { useState, useEffect, useRef, useCallback } from 'react';
import { COCKPIT_BIKES } from '../../data/rydoData';

export default function CockpitSimulator() {
  const [activeBikeId, setActiveBikeId] = useState(COCKPIT_BIKES[0].id);
  const [rpm, setRpm] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [gear, setGear] = useState(0);
  const [throttle, setThrottle] = useState(0);
  const [isThrottling, setIsThrottling] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isRedline, setIsRedline] = useState(false);

  const audioCtxRef = useRef(null);
  const engineNodesRef = useRef({});
  const animFrameRef = useRef(null);
  const throttleHeldRef = useRef(false);
  const stateRef = useRef({ rpm: 0, speed: 0, gear: 0, throttle: 0 });

  const bike = COCKPIT_BIKES.find(b => b.id === activeBikeId) || COCKPIT_BIKES[0];
  const redlineRpm = Math.round(bike.maxRpm * 0.85);

  function getAudioCtx() {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  }

  const stopEngineSound = useCallback(() => {
    try {
      const nodes = engineNodesRef.current;
      if (nodes.oscs) nodes.oscs.forEach(n => { try { n.osc.stop(); } catch { /* ignore */ } });
      if (nodes.rumble) { try { nodes.rumble.stop(); } catch { /* ignore */ } }
      if (nodes.masterGain) { try { nodes.masterGain.disconnect(); } catch { /* ignore */ } }
    } catch { /* ignore */ }
    engineNodesRef.current = {};
  }, []);

  const startEngineSound = useCallback(
    (targetRpm) => {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioCtx();
        stopEngineSound();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.18, ctx.currentTime);
        masterGain.connect(ctx.destination);

        const freq = 40 + (targetRpm / bike.maxRpm) * 220;
        const harmonics = [1, 2, 3, 4, 6];
        const oscs = harmonics.map((hMult, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i === 0 ? 'sawtooth' : 'square';
          osc.frequency.setValueAtTime(freq * hMult, ctx.currentTime);
          gain.gain.setValueAtTime(0.3 / (i + 1), ctx.currentTime);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start();
          return { osc, gain };
        });

        const rumble = ctx.createOscillator();
        const rumbleGain = ctx.createGain();
        rumble.type = 'triangle';
        rumble.frequency.setValueAtTime(freq * 0.5, ctx.currentTime);
        rumbleGain.gain.setValueAtTime(0.12, ctx.currentTime);
        rumble.connect(rumbleGain);
        rumbleGain.connect(masterGain);
        rumble.start();

        engineNodesRef.current = { masterGain, oscs, rumble, rumbleGain };
      } catch {
        /* AudioContext not available */
      }
    },
    [soundEnabled, bike.maxRpm, stopEngineSound]
  );

  function getGearForRpm(currentRpm, maxRpm) {
    const pct = currentRpm / maxRpm;
    if (pct < 0.01) return 0;
    if (pct < 0.18) return 1;
    if (pct < 0.36) return 2;
    if (pct < 0.54) return 3;
    if (pct < 0.72) return 4;
    return 5;
  }

  const animateEngine = useCallback(() => {
    const s = stateRef.current;
    if (throttleHeldRef.current) {
      s.rpm = Math.min(s.rpm + bike.maxRpm * 0.028, bike.maxRpm);
      s.throttle = Math.min(s.throttle + 8, 100);
    } else {
      s.rpm = Math.max(s.rpm - bike.maxRpm * 0.018, 0);
      s.throttle = Math.max(s.throttle - 5, 0);
    }
    s.speed = Math.round((s.rpm / bike.maxRpm) * bike.topSpeed);
    s.gear = getGearForRpm(s.rpm, bike.maxRpm);
    const redl = s.rpm >= redlineRpm;
    setRpm(Math.round(s.rpm));
    setSpeed(s.speed);
    setGear(s.gear);
    setThrottle(Math.round(s.throttle));
    setIsRedline(redl);
    if (throttleHeldRef.current || s.rpm > 10) {
      animFrameRef.current = requestAnimationFrame(animateEngine);
    }
  }, [bike.maxRpm, bike.topSpeed, redlineRpm]);

  const startThrottle = useCallback(() => {
    if (throttleHeldRef.current) return;
    throttleHeldRef.current = true;
    setIsThrottling(true);
    startEngineSound(stateRef.current.rpm);
    animFrameRef.current = requestAnimationFrame(animateEngine);
  }, [startEngineSound, animateEngine]);

  const releaseThrottle = useCallback(() => {
    throttleHeldRef.current = false;
    setIsThrottling(false);
    stopEngineSound();
    animFrameRef.current = requestAnimationFrame(animateEngine);
  }, [stopEngineSound, animateEngine]);

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        startThrottle();
      }
    }
    function onKeyUp(e) {
      if (e.code === 'Space') releaseThrottle();
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stopEngineSound();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [startThrottle, releaseThrottle, stopEngineSound]);

  function handleBikeChange(id) {
    setActiveBikeId(id);
    throttleHeldRef.current = false;
    stateRef.current = { rpm: 0, speed: 0, gear: 0, throttle: 0 };
    setRpm(0);
    setSpeed(0);
    setGear(0);
    setThrottle(0);
    setIsRedline(false);
    stopEngineSound();
  }

  // SVG Tachometer math
  const CX = 110;
  const CY = 110;
  const R = 90;
  const startAngle = -220;
  const endAngle = 40;
  const totalArc = endAngle - startAngle;
  const rpmPct = rpm / bike.maxRpm;
  const activeArcAngle = totalArc * rpmPct;
  const redlinePct = redlineRpm / bike.maxRpm;
  const redlineArcStart = startAngle + totalArc * redlinePct;

  function polarToXY(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function arcPath(cx, cy, r, a1, a2) {
    const p1 = polarToXY(cx, cy, r, a1);
    const p2 = polarToXY(cx, cy, r, a2);
    const large = a2 - a1 > 180 ? 1 : 0;
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y}`;
  }

  const needleAngle = startAngle + totalArc * rpmPct;
  const needleInner = polarToXY(CX, CY, 18, needleAngle);
  const needleTip = polarToXY(CX, CY, R - 8, needleAngle);

  const tickCount = 10;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const a = startAngle + (totalArc / tickCount) * i;
    const outer = polarToXY(CX, CY, R - 4, a);
    const inner = polarToXY(CX, CY, R - 18, a);
    const isRed = i / tickCount >= redlinePct;
    return { outer, inner, isRed };
  });

  const diagnostics = [
    { name: 'ENGINE LOAD', val: `${throttle}%` },
    { name: 'TEMP', val: throttle > 50 ? `${70 + Math.round(throttle * 0.6)}°C` : '70°C' },
    { name: 'FUEL LEVEL', val: '87%' },
    { name: 'BATTERY', val: '13.8 V' },
    { name: 'OIL PRESS', val: rpm > 0 ? 'NORMAL' : 'OFF' },
    { name: 'TOP SPEED', val: `${bike.topSpeed} km/h` },
    { name: 'ENGINE', val: bike.cc },
    { name: 'STATUS', val: isRedline ? 'REDLINE' : rpm > 0 ? 'RUNNING' : 'IDLE' }
  ];

  return (
    <section className="cockpit-section section" id="cockpit-simulator">
      <div className="cockpit-container">
        <div className="section-header" style={{ marginBottom: '28px' }}>
          <div>
            <div className="radar-kicker" style={{ color: '#ef4444' }}>
              <i className="fa-solid fa-gauge-high" /> Interactive Simulator
            </div>
            <h2 style={{ color: '#fff' }}>Digital Cockpit &amp; Engine Throttle</h2>
            <p style={{ color: '#94a3b8' }}>
              Hold the button (or press Spacebar) to rev the engine. Web Audio API synthesizes the live engine roar.
            </p>
          </div>
        </div>

        <div className="cockpit-bike-selector">
          {COCKPIT_BIKES.map(b => (
            <button
              key={b.id}
              type="button"
              className={`sim-bike-pill${activeBikeId === b.id ? ' is-active' : ''}`}
              onClick={() => handleBikeChange(b.id)}
            >
              <i className="fa-solid fa-motorcycle" />
              {b.name}
              <span style={{ fontSize: '11px', opacity: 0.75 }}>{`(${b.cc})`}</span>
            </button>
          ))}
        </div>

        <div className={`cockpit-cluster${isRedline ? ' is-redline-warning' : ''}`}>
          <div className="tachometer-gauge-box">
            <svg className="tacho-svg" viewBox="0 0 220 220">
              <path className="tacho-track" d={arcPath(CX, CY, R, startAngle, endAngle)} />
              {rpm > 0 && (
                <path
                  className="tacho-active-arc"
                  fill="none"
                  stroke={isRedline ? '#ef4444' : '#2563eb'}
                  strokeWidth={10}
                  strokeLinecap="round"
                  filter={isRedline ? 'drop-shadow(0 0 8px #ef4444)' : 'drop-shadow(0 0 6px #2563eb)'}
                  d={arcPath(CX, CY, R, startAngle, startAngle + activeArcAngle)}
                />
              )}
              <path
                fill="none"
                stroke="rgba(239,68,68,0.25)"
                strokeWidth={10}
                strokeLinecap="round"
                d={arcPath(CX, CY, R, redlineArcStart, endAngle)}
              />
              {ticks.map((t, i) => (
                <line
                  key={i}
                  x1={t.outer.x}
                  y1={t.outer.y}
                  x2={t.inner.x}
                  y2={t.inner.y}
                  stroke={t.isRed ? '#ef4444' : 'rgba(255,255,255,0.35)'}
                  strokeWidth={i % 5 === 0 ? 2.5 : 1.2}
                />
              ))}
              <line
                className="tacho-needle"
                x1={needleInner.x}
                y1={needleInner.y}
                x2={needleTip.x}
                y2={needleTip.y}
                stroke={isRedline ? '#ef4444' : '#f97316'}
                strokeWidth={3}
                strokeLinecap="round"
                filter={`drop-shadow(0 0 6px ${isRedline ? '#ef4444' : '#f97316'})`}
              />
              <circle
                className="needle-cap"
                cx={CX}
                cy={CY}
                r={10}
                fill="#1e293b"
                stroke="#ef4444"
                strokeWidth={2}
              />
              <text
                x={CX}
                y={CY + 38}
                style={{ fill: '#94a3b8', fontSize: '11px', fontWeight: 700, textAnchor: 'middle' }}
              >
                RPM ×1000
              </text>
              <text
                x={CX}
                y={CY + 54}
                style={{
                  fill: isRedline ? '#ef4444' : '#fff',
                  fontSize: '15px',
                  fontWeight: 900,
                  textAnchor: 'middle',
                  fontFamily: 'JetBrains Mono, monospace'
                }}
              >
                {`${(rpm / 1000).toFixed(1)}k`}
              </text>
            </svg>
          </div>

          <div className="hud-center-display">
            <div className="gear-indicator-pill">
              <span className="gear-label">GEAR</span>
              <span className={`gear-num${gear === 0 ? ' gear-neutral' : ''}`}>
                {gear === 0 ? 'N' : gear}
              </span>
            </div>

            <div className="speedometer-digits">
              <span className="speed-number">{speed}</span>
              <span className="speed-unit">km/h</span>
            </div>

            <div className="throttle-bar-wrap">
              <div className="throttle-bar-fill" style={{ width: `${throttle}%` }} />
            </div>

            <div className="hud-bike-spec">
              <span>{bike.power}</span>
              <span>•</span>
              <span>{bike.torque}</span>
              <span>•</span>
              <span>{`${bike.topSpeed} km/h`}</span>
            </div>

            {isRedline && (
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: '#ef4444',
                  letterSpacing: '0.1em',
                  animation: 'blinkRedline 0.3s infinite alternate'
                }}
              >
                <i className="fa-solid fa-triangle-exclamation" /> REDLINE — SHIFT UP!
              </div>
            )}
          </div>

          <div className="cockpit-diagnostics">
            <div
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#94a3b8',
                letterSpacing: '0.1em',
                marginBottom: '6px'
              }}
            >
              LIVE DIAGNOSTICS
            </div>
            {diagnostics.map(row => (
              <div key={row.name} className="diag-row">
                <span className="diag-name">{row.name}</span>
                <span
                  className={`diag-val${row.name === 'STATUS' && isRedline ? ' redline-blink' : ''}`}
                >
                  {row.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="cockpit-controls">
          <button
            type="button"
            className={`btn-rev-throttle${isThrottling ? ' is-throttling' : ''}`}
            onMouseDown={startThrottle}
            onMouseUp={releaseThrottle}
            onMouseLeave={releaseThrottle}
            onTouchStart={e => {
              e.preventDefault();
              startThrottle();
            }}
            onTouchEnd={e => {
              e.preventDefault();
              releaseThrottle();
            }}
          >
            <i className={`fa-solid ${isThrottling ? 'fa-fire' : 'fa-hand-pointer'}`} />
            {isThrottling ? ' HOLD TO REV...' : ' HOLD THROTTLE (or Spacebar)'}
          </button>

          <button
            type="button"
            className={`btn-sound-toggle${soundEnabled ? ' is-on' : ''}`}
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (!next) stopEngineSound();
            }}
          >
            <i className={`fa-solid ${soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}`} />
            {soundEnabled ? ' Sound ON' : ' Sound OFF'}
          </button>
        </div>
      </div>
    </section>
  );
}
