import React from 'react';

/**
 * Standardized Button component supporting primary, secondary, and danger variants.
 */
export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const variantClass = `btn btn-${variant}`;
  return (
    <button
      type={type}
      className={`${variantClass}${className ? ` ${className}` : ''}`}
      {...props}
    >
      {children}
    </button>
  );
}
