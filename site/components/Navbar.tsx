import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_PAGES } from '../constants';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Never render the top navbar on the homepage
  if (location.pathname === '/') {
    return null;
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const navLinkClass = (path: string) =>
    `text-lg italic transition-colors duration-200 whitespace-nowrap shrink-0 pb-0.5 ${
      isActive(path)
        ? 'text-primary border-b border-primary'
        : 'text-zinc-500 hover:text-zinc-900'
    }`;

  return (
    <header className="w-full border-b border-zinc-100 bg-white/95 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-6 md:px-8 h-20 flex items-center justify-between gap-8">
        {/* Brand Wordmark on Left */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="text-2xl sm:text-3xl font-instrument-sans font-normal text-zinc-900 hover:text-primary transition-colors whitespace-nowrap shrink-0"
        >
          व्याकुल
        </Link>

        {/* Navigation Items on Right */}
        <div className="flex items-center">
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            <Link to="/" className={navLinkClass('/')}>
              home
            </Link>
            {SITE_PAGES.map((page) => (
              <Link key={page.id} to={page.path} className={navLinkClass(page.path)}>
                {page.navLabel}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-zinc-700 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-zinc-100 bg-white px-6 py-4 space-y-3"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col items-end gap-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-xl italic py-1 ${isActive('/') ? 'text-primary' : 'text-zinc-700'}`}
            >
              home
            </Link>
            {SITE_PAGES.map((page) => (
              <Link
                key={page.id}
                to={page.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-xl italic py-1 ${isActive(page.path) ? 'text-primary' : 'text-zinc-700'}`}
              >
                {page.navLabel}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
