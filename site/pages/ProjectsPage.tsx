import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Projects from '../components/Projects';
import Footer from '../components/Footer';
import { fallbackProjects } from '../constants';

const ProjectsPage: React.FC = () => {
  const [selectedLang, setSelectedLang] = useState<string>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const languages = useMemo(() => {
    const langSet = new Set<string>();
    fallbackProjects.forEach((p) => {
      p.languages.forEach((l) => langSet.add(l.name));
    });
    return ['All', ...Array.from(langSet)];
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedLang === 'All') return fallbackProjects;
    return fallbackProjects.filter((project) =>
      project.languages.some((l) => l.name === selectedLang)
    );
  }, [selectedLang]);

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-160px)] px-6 md:px-8 pt-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-zinc-200">
            <div>
              <h1 className="text-4xl sm:text-5xl font-normal text-zinc-900 mb-3 [text-wrap:balance]">
                Code <span className="text-primary italic">Projects</span>
              </h1>
              <p className="text-lg sm:text-xl text-zinc-500 max-w-2xl">
                Tokenizers, tensor engines, GPU libraries, and web tools built from scratch.
              </p>
            </div>

            {/* Interactive language filter tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 w-fit">
              {languages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLang(lang)}
                  className={`px-3 py-1.5 text-xs font-instrument-sans font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedLang === lang
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            {filteredProjects.length > 0 ? (
              <Projects projects={filteredProjects} />
            ) : (
              <p className="py-12 text-center text-zinc-500 italic text-xl">
                No projects found for {selectedLang}.
              </p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProjectsPage;
