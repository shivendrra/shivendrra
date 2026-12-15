import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_PAGES } from '../constants';

const PageDirectory: React.FC = () => {
  return (
    <section className="py-16 px-6 md:px-8 border-t border-zinc-100">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="text-3xl sm:text-4xl font-normal italic text-zinc-800">
            more...
          </h2>
        </div>

        <div className="border-t border-zinc-200">
          {SITE_PAGES.map((page) => (
            <Link
              key={page.id}
              to={page.path}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-7 border-b border-zinc-200 transition-colors duration-200 hover:bg-zinc-50/70 px-2 sm:px-3"
            >
              <div className="flex items-baseline gap-4 sm:gap-6">
                <span className="text-sm font-instrument-sans tabular-nums text-zinc-400 group-hover:text-primary transition-colors">
                  {page.indexNumber}.
                </span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-normal text-zinc-800 group-hover:text-primary transition-colors">
                    {page.label}
                  </h3>
                  <p className="text-base sm:text-lg text-zinc-500 mt-1">
                    {page.subtitle}
                  </p>
                </div>
              </div>

              <span className="text-xl italic text-zinc-400 group-hover:text-primary group-hover:translate-x-1 transition-all duration-200 self-end sm:self-center whitespace-nowrap shrink-0">
                open &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PageDirectory;
