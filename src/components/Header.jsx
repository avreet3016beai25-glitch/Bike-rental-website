import React from 'react';
import Navbar from './Navbar';

/**
 * Shared Header layout shell wrapping the responsive Navbar.
 */
export default function Header() {
  return (
    <header className="site-header">
      <Navbar />
    </header>
  );
}
