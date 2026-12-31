'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import CatalogFiltersManager from './CatalogFiltersManager';

export default function AdminCategoryWorkspace({ children }: { children: ReactNode }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filtersOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !popoverRef.current?.contains(event.target)) setFiltersOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen]);

  return (
    <div className="space-y-4">
      <div ref={popoverRef} className="relative flex justify-end">
        <button
          type="button"
          aria-expanded={filtersOpen}
          aria-controls={filtersOpen ? 'admin-catalog-filters' : undefined}
          onClick={() => setFiltersOpen((open) => !open)}
          className="relative z-71 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-divider bg-surface px-4 text-sm font-semibold text-text shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          {filtersOpen ? 'Close catalog filters' : 'Catalog filters'}
        </button>

        {filtersOpen && (
          <aside
            id="admin-catalog-filters"
            aria-label="Catalog filter settings"
            className="absolute right-0 top-full z-70 mt-2 max-h-[min(76dvh,48rem)] w-[min(90vw,26rem)] overflow-y-auto rounded-2xl border border-divider bg-surface p-5 shadow-2xl sm:p-6 lg:w-[min(34vw,32rem)]"
          >
            <CatalogFiltersManager />
          </aside>
        )}
      </div>
      <div className="min-w-0">
        {children}
      </div>
    </div>
  );
}
