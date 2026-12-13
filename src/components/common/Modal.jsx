import React, { useEffect } from 'react';

/**
 * Reusable Modal dialog for bike details, booking confirmations, and form overlays.
 */
export default function Modal({
  isOpen = true,
  onClose,
  title,
  badge,
  subtitle,
  dialogClassName = '',
  children
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`modal-dialog${dialogClassName ? ` ${dialogClassName}` : ''}`}
        onClick={e => e.stopPropagation()}
      >
        {onClose && (
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        )}

        {(badge || title || subtitle) && (
          <div className="modal-header">
            {badge && <div className="modal-badge">{badge}</div>}
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
