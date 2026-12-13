import React from 'react';

/**
 * Presentational SearchBar component reusable across pages.
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search bikes by model (e.g. Royal Enfield, Duke, Ather)...',
  className = ''
}) {
  return (
    <div className={`search-input-wrapper${className ? ` ${className}` : ''}`}>
      <i className="fa-solid fa-magnifying-glass search-icon" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="fleet-search-input"
        aria-label="Search bikes"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={() => onChange('')}
          title="Clear search"
          aria-label="Clear search"
        >
          <i className="fa-solid fa-xmark" />
        </button>
      )}
    </div>
  );
}
