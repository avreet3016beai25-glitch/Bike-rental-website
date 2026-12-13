import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable Breadcrumbs navigation component.
 */
export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav className="details-breadcrumb" aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
