import React from 'react';
import { useRydo } from '../context/RydoContext';

export default function ToastContainer() {
  const { toasts } = useRydo();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map(t => (
        <div key={t.id} className={`toast-pill toast-${t.type}`}>
          <i className={`fa-solid ${t.type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check'}`} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
