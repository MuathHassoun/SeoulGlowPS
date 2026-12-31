'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import CatalogFiltersManager from './CatalogFiltersManager';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function AdminCategoryWorkspace({ children }: { children: ReactNode }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Keep the panel mounted after the first open, so typed values aren't lost
  const [hasOpened, setHasOpened] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setFiltersOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const toggle = () => {
    setHasOpened(true);
    setFiltersOpen((open) => !open);
  };

  useEffect(() => {
    if (!filtersOpen) return;

    const phone = window.matchMedia('(max-width: 639px)');
    const previousOverflow = document.body.style.overflow;
    // Lock page scroll only while the panel is a bottom sheet
    const syncScrollLock = () => {
      document.body.style.overflow = phone.matches ? 'hidden' : previousOverflow;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setFiltersOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    syncScrollLock();
    closeRef.current?.focus({ preventScroll: true });
    phone.addEventListener('change', syncScrollLock);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      phone.removeEventListener('change', syncScrollLock);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen, close]);

  return (
    <div className="space-y-4">
      <div ref={containerRef} className="relative flex justify-end">
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={filtersOpen}
          aria-controls={hasOpened ? 'admin-catalog-filters' : undefined}
          onClick={toggle}
          className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold shadow-sm transition hover:border-primary/40 hover:text-primary sm:w-auto ${focusRing} ${
            filtersOpen ? 'border-primary bg-rose-blush/40 text-primary' : 'border-divider bg-surface text-text'
          }`}
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Catalog filters
        </button>

        {hasOpened && (
          <div className={filtersOpen ? '' : 'hidden'}>
            {/* Dimmed background, phones only */}
            <div className="fixed inset-0 z-110 bg-text/45 backdrop-blur-sm sm:hidden" onClick={close} aria-hidden="true" />

            <aside
              id="admin-catalog-filters"
              role="dialog"
              aria-labelledby="admin-catalog-filters-title"
              className="fixed inset-x-0 bottom-0 z-[120] flex max-h-[85dvh] flex-col overflow-hidden rounded-t-3xl border border-divider bg-surface text-left shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-[min(76dvh,48rem)] sm:w-104 sm:max-w-[calc(100vw-2rem)] sm:rounded-2xl lg:z-[70] lg:w-lg"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-4 py-3 sm:px-6">
                <p id="admin-catalog-filters-title" className="font-semibold text-text">Catalog filters</p>
                <button ref={closeRef} type="button" onClick={close} aria-label="Close catalog filters" className={`grid size-10 cursor-pointer place-items-center rounded-full hover:bg-beige ${focusRing}`}>
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <div className="min-h-0 overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
                <CatalogFiltersManager />
              </div>
            </aside>
          </div>
        )}
      </div>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
