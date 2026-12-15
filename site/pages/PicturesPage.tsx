import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { samplePictures } from '../constants';
import { Picture } from '../types';

// Automatically bundle all curated local images from /media/images (project root)
const localImageModules = import.meta.glob(
  [
    '/media/images/**/*.{webp,WEBP,jpg,JPG,jpeg,JPEG,png,PNG,avif,AVIF}',
    '/root/media/images/**/*.{webp,WEBP,jpg,JPG,jpeg,JPEG,png,PNG,avif,AVIF}',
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

type SpreadType = 'diptych' | 'diptych-reversed' | 'triptych' | 'spotlight';

interface GallerySpread {
  type: SpreadType;
  items: { pic: Picture; globalIndex: number }[];
}

const buildEditorialSpreads = (pictures: Picture[]): GallerySpread[] => {
  const indexed = pictures.map((pic, globalIndex) => ({ pic, globalIndex }));
  const spreads: GallerySpread[] = [];
  let cursor = 0;
  let diptychCount = 0;

  while (cursor < indexed.length) {
    const remaining = indexed.length - cursor;

    if (remaining === 1) {
      spreads.push({ type: 'spotlight', items: indexed.slice(cursor, cursor + 1) });
      cursor += 1;
    } else if (remaining === 2 || remaining === 4) {
      spreads.push({
        type: diptychCount % 2 === 0 ? 'diptych' : 'diptych-reversed',
        items: indexed.slice(cursor, cursor + 2),
      });
      diptychCount += 1;
      cursor += 2;
    } else if (remaining === 3) {
      spreads.push({ type: 'triptych', items: indexed.slice(cursor, cursor + 3) });
      cursor += 3;
    } else if (remaining === 6) {
      spreads.push({
        type: diptychCount % 2 === 0 ? 'diptych' : 'diptych-reversed',
        items: indexed.slice(cursor, cursor + 2),
      });
      diptychCount += 1;
      cursor += 2;
      spreads.push({ type: 'spotlight', items: indexed.slice(cursor, cursor + 1) });
      cursor += 1;
    } else {
      spreads.push({
        type: diptychCount % 2 === 0 ? 'diptych' : 'diptych-reversed',
        items: indexed.slice(cursor, cursor + 2),
      });
      diptychCount += 1;
      cursor += 2;

      if (indexed.length - cursor >= 3) {
        spreads.push({ type: 'triptych', items: indexed.slice(cursor, cursor + 3) });
        cursor += 3;
      }
    }
  }

  return spreads;
};

type ViewMode = 'exhibition' | 'masonry';

const formatFrameNumber = (index: number) => String(index + 1).padStart(2, '0');

const PicturesPage: React.FC = () => {
  const pictures = useMemo(() => {
    const localPictures = buildLocalPictures();
    return localPictures.length > 0 ? localPictures : samplePictures;
  }, []);

  const spreads = useMemo(() => buildEditorialSpreads(pictures), [pictures]);

  const [viewMode, setViewMode] = useState<ViewMode>('exhibition');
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

  const renderFrame = (
    pic: Picture,
    globalIndex: number,
    aspectClass: string,
    wrapperClass = ''
  ) => {
    const hasFailed = failedImages[pic.id];

    return (
      <figure key={pic.id} className={`group ${wrapperClass}`}>
        <button
          type="button"
          onClick={() => setActiveIndex(globalIndex)}
          className="block w-full overflow-hidden bg-zinc-100 border border-zinc-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={`View frame ${formatFrameNumber(globalIndex)}`}
        >
          {!hasFailed ? (
            <img
              src={pic.imageUrl}
              alt={pic.title}
              loading="lazy"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [pic.id]: true }))
              }
              className={`w-full ${aspectClass} block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]`}
            />
          ) : (
            <div className={`w-full ${aspectClass} bg-zinc-100 flex items-center justify-center p-6`}>
              <span className="material-symbols-outlined text-3xl text-zinc-400">
                photo_camera
              </span>
            </div>
          )}
        </button>
        <figcaption className="mt-2 flex items-center justify-between text-[11px] font-instrument-sans tabular-nums text-zinc-400">
          <span>{formatFrameNumber(globalIndex)}</span>
        </figcaption>
      </figure>
    );
  };

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-160px)] px-6 md:px-8 pt-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 mb-14 border-b border-zinc-200">
            <div>
              <h1 className="text-4xl sm:text-5xl font-normal text-zinc-900 mb-3 [text-wrap:balance]">
                Clicked <span className="text-primary italic">Pictures</span>
              </h1>
              <p className="text-lg sm:text-xl text-zinc-500 max-w-2xl">
                Frames, quiet streets, and passing light captured along the way.
              </p>
            </div>

            {pictures.length > 0 && (
              <div className="flex items-center gap-1 p-1 bg-zinc-100 w-fit shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('exhibition')}
                  className={`px-3 py-1.5 text-xs font-instrument-sans font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'exhibition'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Exhibition
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('masonry')}
                  className={`px-3 py-1.5 text-xs font-instrument-sans font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'masonry'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Contact Sheet
                </button>
              </div>
            )}
          </div>

          {pictures.length === 0 ? (
            <p className="py-14 text-center text-zinc-500 italic text-xl">
              No photographs available yet.
            </p>
          ) : viewMode === 'exhibition' ? (
            <div className="space-y-16 sm:space-y-24">
              {spreads.map((spread, spreadIdx) => {
                if (spread.type === 'diptych') {
                  const [primary, secondary] = spread.items;
                  return (
                    <div
                      key={`spread-${spreadIdx}`}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-end"
                    >
                      {renderFrame(
                        primary.pic,
                        primary.globalIndex,
                        'aspect-[4/3] md:aspect-[16/11]',
                        'md:col-span-7'
                      )}
                      {renderFrame(
                        secondary.pic,
                        secondary.globalIndex,
                        'aspect-[3/4]',
                        'md:col-span-5 md:pl-4'
                      )}
                    </div>
                  );
                }

                if (spread.type === 'diptych-reversed') {
                  const [secondary, primary] = spread.items;
                  return (
                    <div
                      key={`spread-${spreadIdx}`}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
                    >
                      {renderFrame(
                        secondary.pic,
                        secondary.globalIndex,
                        'aspect-square',
                        'md:col-span-5 md:pr-4 md:mt-12'
                      )}
                      {renderFrame(
                        primary.pic,
                        primary.globalIndex,
                        'aspect-[4/3] md:aspect-[16/11]',
                        'md:col-span-7'
                      )}
                    </div>
                  );
                }

                if (spread.type === 'triptych') {
                  const [first, second, third] = spread.items;
                  return (
                    <div
                      key={`spread-${spreadIdx}`}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start"
                    >
                      {renderFrame(
                        first.pic,
                        first.globalIndex,
                        'aspect-[4/5]',
                        'md:col-span-4'
                      )}
                      {renderFrame(
                        second.pic,
                        second.globalIndex,
                        'aspect-[4/3]',
                        'md:col-span-4 md:mt-14'
                      )}
                      {renderFrame(
                        third.pic,
                        third.globalIndex,
                        'aspect-[4/5]',
                        'md:col-span-4 md:mt-5'
                      )}
                    </div>
                  );
                }

                // Spotlight single wide centerpiece
                const [solo] = spread.items;
                return (
                  <div key={`spread-${spreadIdx}`} className="py-2">
                    {renderFrame(
                      solo.pic,
                      solo.globalIndex,
                      'aspect-[16/9]',
                      'w-full'
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {pictures.map((pic, idx) => (
                <div key={pic.id} className="break-inside-avoid">
                  {renderFrame(pic, idx, 'h-auto')}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fullscreen Lightbox */}
      {activePicture && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Frame ${formatFrameNumber(activeIndex)}`}
        >
          <div className="absolute top-5 left-5 sm:top-7 sm:left-8 text-xs font-instrument-sans tabular-nums text-zinc-400">
            {formatFrameNumber(activeIndex)} / {formatFrameNumber(pictures.length - 1)}
          </div>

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
            className="max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePicture.imageUrl}
              alt={activePicture.title}
              className="max-h-[84vh] w-auto max-w-full object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default PicturesPage;
