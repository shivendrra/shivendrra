import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_PAGES } from '../constants';

const Footer: React.FC = () => {
  return (
    <footer className="py-16 px-6 md:px-8 border-t border-zinc-100">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-2xl font-normal italic mb-4 text-zinc-800">
          portfolio <span className="text-primary">@shivendrra</span>
        </h2>
        <p className="text-lg text-zinc-500 italic max-w-xl mx-auto mb-8">
          "good design is as little design as possible" - some German motherfucker
        </p>

        <nav
          className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-base italic text-zinc-400"
          aria-label="Footer navigation"
        >
          <Link to="/" className="hover:text-zinc-800 transition-colors">
            home
          </Link>
          {SITE_PAGES.map((page) => (
            <React.Fragment key={page.id}>
              <span aria-hidden="true" className="text-zinc-300">
                /
              </span>
              <Link to={page.path} className="hover:text-zinc-800 transition-colors">
                {page.navLabel}
              </Link>
            </React.Fragment>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;