import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { samplePictures } from '../constants';
import { Picture } from '../types';

// Automatically bundle all curated local images from /media/images (project root)
const localImageModules = import.meta.glob(
  [
    '../media/images/**/*.{webp,WEBP,jpg,JPG,jpeg,JPEG,png,PNG,avif,AVIF}',
    '../../media/images/**/*.{webp,WEBP,jpg,JPG,jpeg,JPEG,png,PNG,avif,AVIF}',
  ],
  { eager: true, import: 'default' }
) as Record<string, string>;

const buildLocalPictures = (): Picture[] => {
  const entries = Object.entries(localImageModules).sort(([pathA], [pathB]) =>
    pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: 'base' })
  );

  return entries.map(([filePath, url], index) => {
    const fileName = filePath.split('/').pop() || `picture-${index + 1}`;
    const cleanAlt = fileName
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .trim();

    return {
      id: filePath,
      title: cleanAlt || `Photograph ${index + 1}`,
      imageUrl: url,
    };
  });
};

const PicturesPage: React.FC = () => {
  const pictures = useMemo(() => {
    const localPictures = buildLocalPictures();
    return localPictures.length > 0 ? localPictures : samplePictures;
  }, []);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const activePicture = activeIndex !== null ? pictures[activeIndex] ?? null : null;

  const handleClose = useCallback(() => setActiveIndex(null), []);
  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + pictures.length) % pictures.length
    );
  }, [pictures.length]);
  const handleNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % pictures.length
    );
  }, [pictures.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, handleClose, handlePrev, handleNext]);

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-160px)] px-6 md:px-8 pt-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="pb-10 mb-12 border-b border-zinc-200">
            <h1 className="text-4xl sm:text-5xl font-normal text-zinc-900 mb-3 [text-wrap:balance]">
              Clicked <span className="text-primary italic">Pictures</span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-500 max-w-2xl">
              Frames, quiet streets, and passing light captured along the way.
            </p>
          </div>

          {pictures.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {pictures.map((pic, idx) => {
                const hasFailed = failedImages[pic.id];

                return (
                  <div
                    key={pic.id}
                    className="break-inside-avoid group relative overflow-hidden bg-zinc-100 border border-zinc-200/80 transition-all duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={`View photograph: ${pic.title}`}
                    >
                      {!hasFailed ? (
                        <img
                          src={pic.imageUrl}
                          alt={pic.title}
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [pic.id]: true }))
                          }
                          className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="aspect-[4/3] w-full bg-gradient-to-br from-zinc-100 to-zinc-200 flex items-center justify-center p-6">
                          <span className="material-symbols-outlined text-3xl text-zinc-400">
                            photo_camera
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-14 text-center text-zinc-500 italic text-xl">
              No photographs available yet.
            </p>
          )}
        </div>
      </main>

      {/* Fullscreen Lightbox */}
      {activePicture && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label={activePicture.title}
        >
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Close lightbox"
          >
            <span className="material-symbols-outlined text-3xl">close</span>
          </button>

          {pictures.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                aria-label="Previous photograph"
              >
                <span className="material-symbols-outlined text-3xl">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                aria-label="Next photograph"
              >
                <span className="material-symbols-outlined text-3xl">chevron_right</span>
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePicture.imageUrl}
              alt={activePicture.title}
              className="max-h-[82vh] w-auto max-w-full object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default PicturesPage;
