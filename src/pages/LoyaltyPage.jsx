import React, { useState, useMemo, useEffect } from 'react';
import { LOYALTY_TIERS, ACHIEVEMENT_BADGES, REWARDS_VOUCHERS } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';

export default function LoyaltyPage() {
  const { loyalty, claimLoyaltyVoucher, showToast } = useRydo();
  const [copiedReferral, setCopiedReferral] = useState(false);

  useEffect(() => {
    document.title = 'Rydo Miles Loyalty Club & Biker Rewards | Rydo';
  }, []);

  const currentTier = useMemo(() => {
    return (
      LOYALTY_TIERS.find(t => loyalty.xp >= t.minXp && loyalty.xp <= t.maxXp) ||
      LOYALTY_TIERS[1]
    );
  }, [loyalty.xp]);

  const nextTier = useMemo(() => {
    const idx = LOYALTY_TIERS.findIndex(t => t.name === currentTier.name);
    return LOYALTY_TIERS[idx + 1] || null;
  }, [currentTier]);

  const progressPercent = useMemo(() => {
    if (!nextTier) return 100;
    const tierSpan = nextTier.minXp - currentTier.minXp;
    const gained = loyalty.xp - currentTier.minXp;
    return Math.min(100, Math.round((gained / tierSpan) * 100));
  }, [currentTier, nextTier, loyalty.xp]);

  function handleClaimVoucher(voucher) {
    const res = claimLoyaltyVoucher(voucher.code, voucher.costXp);
    if (res.success) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(voucher.code);
      }
      showToast(`${voucher.title} claimed & copied! ${res.message}`);
    } else {
      showToast(res.message, 'error');
    }
  }

  function handleCopyReferral() {
    const referralCode = 'RYDO-EXPLORER-9982';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(`https://rydo.in/join?ref=${referralCode}`);
    }
    setCopiedReferral(true);
    showToast('Referral link copied! Share with friends to earn 300 XP + ₹300 cash credit.');
    setTimeout(() => setCopiedReferral(false), 3000);
  }

  return (
    <main className="loyalty-page-container">
      <header className="page-heading centered">
        <div className="eyebrow">
          <i className="fa-solid fa-crown" /> RYDO MILES REWARDS CLUB
        </div>
        <h1>Your Biker XP &amp; Loyalty Rewards</h1>
        <p>
          Every kilometer on two wheels earns XP points. Level up your tier, unlock exclusive rider badges, and redeem fuel &amp; gear vouchers.
        </p>
      </header>

      <div className="loyalty-status-card">
        <div className="loyalty-card-top">
          <div className="tier-badge-group">
            <div className="tier-emblem" style={{ borderColor: currentTier.color }}>
              <i className="fa-solid fa-trophy" style={{ color: currentTier.color }} />
            </div>
            <div>
              <span className="current-tier-label">CURRENT RIDER STATUS</span>
              <h2 className="tier-name-title">{currentTier.name}</h2>
              <p className="tier-perk-text">{currentTier.perk}</p>
            </div>
          </div>

          <div className="xp-score-box">
            <span>AVAILABLE BALANCE</span>
            <div className="xp-digits">
              {`${loyalty.xp} `}
              <small>XP</small>
            </div>
            <span className="kms-counter">
              <i className="fa-solid fa-road" /> {`${loyalty.kmsRidden} km logged`}
            </span>
          </div>
        </div>

        <div className="tier-progress-track-wrap">
          <div className="progress-labels-row">
            <span>{`Tier Progress: ${progressPercent}%`}</span>
            <span>
              {nextTier
                ? `Next Tier: ${nextTier.name} at ${nextTier.minXp} XP`
                : 'Max Tier Achieved!'}
            </span>
          </div>
          <div className="tier-bar-bg">
            <div
              className="tier-bar-fill"
              style={{
                width: `${progressPercent}%`,
                background: `linear-gradient(90deg, ${currentTier.color}, var(--primary))`
              }}
            />
          </div>
        </div>
      </div>

      <div className="tiers-comparison-grid">
        {LOYALTY_TIERS.map(t => (
          <div
            key={t.name}
            className={`tier-card-col${t.name === currentTier.name ? ' is-current-tier' : ''}`}
          >
            <div className="tier-col-icon" style={{ color: t.color }}>
              <i className="fa-solid fa-medal" />
            </div>
            <h4>{t.name}</h4>
            <span className="tier-xp-range">{`${t.minXp} - ${t.maxXp} XP`}</span>
            <p>{t.perk}</p>
            {t.name === currentTier.name && <span className="active-tier-tag">ACTIVE STATUS</span>}
          </div>
        ))}
      </div>

      <section className="badges-section">
        <div className="section-header">
          <div>
            <h3>
              <i className="fa-solid fa-award" /> Biker Hall of Fame Badges
            </h3>
            <p>Complete touring milestones across India to unlock badges on your digital profile.</p>
          </div>
        </div>

        <div className="badges-grid">
          {ACHIEVEMENT_BADGES.map(badge => {
            const isUnlocked = loyalty.badges.includes(badge.id) || badge.unlocked;
            return (
              <div
                key={badge.id}
                className={`badge-card${isUnlocked ? ' is-unlocked' : ' is-locked'}`}
              >
                <div className="badge-icon-wrap">
                  <i className={`fa-solid ${badge.icon}`} />
                </div>
                <h4>{badge.title}</h4>
                <p>{badge.desc}</p>
                <span className={`badge-status-pill${isUnlocked ? ' unlocked' : ' locked'}`}>
                  {isUnlocked ? (
                    <span>
                      <i className="fa-solid fa-check" /> Unlocked
                    </span>
                  ) : (
                    <span>
                      <i className="fa-solid fa-lock" /> Locked
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="vouchers-section">
        <div className="section-header">
          <div>
            <h3>
              <i className="fa-solid fa-ticket" /> Redeem XP for Free Vouchers &amp; Fuel
            </h3>
            <p>Convert your riding kilometers into instant savings on future road trips.</p>
          </div>
        </div>

        <div className="vouchers-grid">
          {REWARDS_VOUCHERS.map(v => {
            const isClaimed = loyalty.claimedVouchers.includes(v.code);
            const canAfford = loyalty.xp >= v.costXp;
            return (
              <div key={v.code} className="reward-voucher-card">
                <div className="voucher-cost-tag">{`${v.costXp} XP`}</div>
                <h4>{v.title}</h4>
                <p>{v.desc}</p>
                <button
                  type="button"
                  className={`btn-primary claim-voucher-btn${isClaimed ? ' is-claimed' : ''}`}
                  disabled={isClaimed || !canAfford}
                  onClick={() => handleClaimVoucher(v)}
                >
                  {isClaimed ? (
                    <span>
                      <i className="fa-solid fa-check" /> {`Claimed (${v.code})`}
                    </span>
                  ) : canAfford ? (
                    <span>
                      <i className="fa-solid fa-unlock" /> {`Redeem (${v.costXp} XP)`}
                    </span>
                  ) : (
                    <span>{`Need ${v.costXp - loyalty.xp} more XP`}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="referral-box-card">
        <div className="referral-icon-badge">
          <i className="fa-solid fa-handshake-angle" />
        </div>
        <div className="referral-copy">
          <h3>Invite Fellow Riders &amp; Earn 300 XP + ₹300 Credit</h3>
          <p>
            Give friends ₹250 off their first motorcycle trip. When they complete their booking, 300 XP is credited to your Rydo Club wallet.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary copy-referral-btn"
          onClick={handleCopyReferral}
        >
          <i className={`fa-solid ${copiedReferral ? 'fa-check' : 'fa-share-nodes'}`} />
          {copiedReferral ? ' Link Copied!' : ' Copy Invite Link'}
        </button>
      </div>
    </main>
  );
}
