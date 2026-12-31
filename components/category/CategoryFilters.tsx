// components/category/CategoryFilters.tsx
'use client';
import { useCallback, useEffect, useMemo, useOptimistic, useRef, useState, useTransition } from 'react';
import type { SyntheticEvent } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  CLEARED,
  SORT_OPTIONS,
  activeFilterCount,
  parseFilters,
  toSearchParams,
  type CatalogFilters,
  type SortKey,
} from '@/lib/catalog-params';

export interface BrandFacet {
  brand_id: number;
  name: string;
  count: number;
}

export interface PriceBounds {
  min: number;
  max: number;
}

export interface CustomFacet {
  key: string;
  label: string;
  options: { value: string; count: number }[];
}

interface PanelProps {
  brands: BrandFacet[];
  bounds: PriceBounds | null;
  custom: CustomFacet[];
}

const defaultVisibleFilters = { availability: true, brands: true, price: true, sort: true };

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function useCatalogFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const fromUrl = useMemo(
    () => parseFilters(Object.fromEntries(searchParams.entries())),
    [searchParams]
  );
  const [filters, setOptimistic] = useOptimistic(fromUrl);

  const apply = useCallback(
    (patch: Partial<CatalogFilters>) => {
      const next: CatalogFilters = { ...filters, page: 1, ...patch };
      const qs = toSearchParams(next).toString();
      startTransition(() => {
        setOptimistic(next);
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [filters, pathname, router, setOptimistic]
  );

  return { filters, apply, pending };
}

function CheckRow({
  checked,
  onChange,
  children,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md py-1.5 text-sm hover:text-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className={`size-4 shrink-0 cursor-pointer rounded accent-primary ${focusRing}`}
      />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {count !== undefined && <span className="text-xs tabular-nums text-dusty-rose">{count}</span>}
    </label>
  );
}

function PriceInput({
  name,
  label,
  defaultValue,
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue: number | null;
  placeholder: string;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-dusty-rose">
        ₪
      </span>
      <input
        name={name}
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        aria-label={label}
        defaultValue={defaultValue ?? ''}
        placeholder={placeholder}
        className={`h-10 w-full rounded-lg border border-divider bg-surface pl-7 pr-2 text-sm tabular-nums ${focusRing}`}
      />
    </div>
  );
}

function FilterPanel({ brands, bounds, custom, showTitle = true }: PanelProps & { showTitle?: boolean }) {
  const { filters, apply, pending } = useCatalogFilters();
  const [visible, setVisible] = useState(defaultVisibleFilters);
  useEffect(() => {
    fetch('/api/platform-settings').then((response) => response.ok ? response.json() : null).then((settings) => {
      if (settings?.filters) setVisible({ ...defaultVisibleFilters, ...settings.filters });
    }).catch(() => {});
  }, []);
  const active = activeFilterCount(filters);

  const toggleBrand = (id: number) =>
    apply({
      brands: filters.brands.includes(id)
        ? filters.brands.filter((b) => b !== id)
        : [...filters.brands, id],
    });

  const toggleCustom = (key: string, value: string) => {
    const values = filters.custom[key] ?? [];
    const nextValues = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
    const nextCustom = { ...filters.custom };
    if (nextValues.length) nextCustom[key] = nextValues;
    else delete nextCustom[key];
    apply({ custom: nextCustom });
  };

  const onPrice = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const read = (key: string) => {
      const raw = String(data.get(key) ?? '').trim();
      if (!raw) return null;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };
    let min = read('min');
    let max = read('max');
    if (min !== null && max !== null && min > max) [min, max] = [max, min];
    apply({ minPrice: min, maxPrice: max });
  };

  return (
    <div
      aria-busy={pending}
      className={`flex flex-col divide-y divide-divider transition-opacity ${pending ? 'opacity-70' : ''}`}
    >
      {(showTitle || active > 0) && (
        <div className={`flex items-center pb-4 ${showTitle ? 'justify-between' : 'justify-end'}`}>
          {showTitle && <h2 className="text-base font-semibold">Filters</h2>}
          {active > 0 && (
            <button
              type="button"
              onClick={() => apply(CLEARED)}
              className={`cursor-pointer rounded text-sm text-muted underline-offset-2 hover:text-text hover:underline ${focusRing}`}
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {visible.availability && <fieldset className="py-4">
        <legend className="mb-2 p-0 text-sm font-semibold">Availability</legend>
        <CheckRow checked={filters.inStock} onChange={() => apply({ inStock: !filters.inStock })}>In stock</CheckRow>
        <CheckRow checked={filters.onSale} onChange={() => apply({ onSale: !filters.onSale })}>On sale</CheckRow>
      </fieldset>}

      {visible.brands && brands.length > 0 && (
        <fieldset className="py-4">
          <legend className="mb-2 p-0 text-sm font-semibold">Brand</legend>
          <div className="flex max-h-64 flex-col overflow-y-auto px-1">
            {brands.map((b) => (
              <CheckRow
                key={b.brand_id}
                checked={filters.brands.includes(b.brand_id)}
                onChange={() => toggleBrand(b.brand_id)}
                count={b.count}
              >
                {b.name}
              </CheckRow>
            ))}
          </div>
        </fieldset>
      )}

      {custom.map((filter) => (
        <fieldset key={filter.key} className="py-4">
          <legend className="mb-2 p-0 text-sm font-semibold">{filter.label}</legend>
          <div className="flex max-h-52 flex-col overflow-y-auto px-1">
            {filter.options.map((option) => (
              <CheckRow
                key={option.value}
                checked={(filters.custom[filter.key] ?? []).includes(option.value)}
                onChange={() => toggleCustom(filter.key, option.value)}
                count={option.count}
              >
                {option.value}
              </CheckRow>
            ))}
          </div>
        </fieldset>
      ))}

      {visible.price && <form
        key={`${filters.minPrice ?? ''}-${filters.maxPrice ?? ''}`}
        onSubmit={onPrice}
        className="pt-4"
      >
        <p className="mb-2 text-sm font-semibold">Price</p>
        <div className="flex items-center gap-2">
          <PriceInput
            name="min"
            label="Minimum price"
            defaultValue={filters.minPrice}
            placeholder={bounds ? String(Math.floor(bounds.min)) : 'Min'}
          />
          <span aria-hidden className="text-dusty-rose">
            –
          </span>
          <PriceInput
            name="max"
            label="Maximum price"
            defaultValue={filters.maxPrice}
            placeholder={bounds ? String(Math.ceil(bounds.max)) : 'Max'}
          />
        </div>
        <button
          type="submit"
          className={`mt-3 h-10 w-full cursor-pointer rounded-lg bg-beige text-sm font-medium transition hover:bg-primary-hover hover:text-white ${focusRing}`}
        >
          Apply price
        </button>
      </form>}
    </div>
  );
}

export function FilterSidebar(props: PanelProps) {
  return (
    <aside
      aria-label="Filters"
      className="hidden min-w-0 max-h-[calc(100svh-var(--store-header-height,6rem)-2rem)] self-start overflow-y-auto rounded-2xl border border-divider bg-surface p-5 lg:sticky lg:top-[calc(var(--store-header-height,6rem)+1rem)] lg:block"
    >
      <FilterPanel {...props} />
    </aside>
  );
}

export function MobileFilters({ resultCount, ...panel }: PanelProps & { resultCount: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { filters } = useCatalogFilters();
  const active = activeFilterCount(filters);

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-divider bg-surface px-3 text-sm font-medium transition hover:border-input-border lg:hidden ${focusRing}`}
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        Filters
        {active > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
            {active}
          </span>
        )}
      </button>

      <dialog
        ref={ref}
        aria-label="Filters"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(88vw,360px)] max-w-none bg-surface p-0 backdrop:bg-text/40 open:flex open:flex-col lg:hidden"
      >
        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
          <h2 className="text-base font-semibold">Filters</h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close filters"
            className={`flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-beige ${focusRing}`}
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <FilterPanel {...panel} showTitle={false} />
        </div>

        <div className="border-t border-divider p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className={`h-12 w-full cursor-pointer rounded-lg bg-primary text-base font-semibold text-white transition hover:bg-primary-hover ${focusRing}`}
          >
            {resultCount === 1 ? 'Show 1 product' : `Show ${resultCount} products`}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function SortSelect() {
  const { filters, apply, pending } = useCatalogFilters();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    fetch('/api/platform-settings').then((response) => response.ok ? response.json() : null).then((settings) => {
      if (settings?.filters) setVisible(settings.filters.sort !== false);
    }).catch(() => {});
  }, []);

  if (!visible) return null;

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Sort by</span>
      <select
        value={filters.sort}
        onChange={(e) => apply({ sort: e.target.value as SortKey })}
        aria-busy={pending}
        className={`h-10 cursor-pointer rounded-lg border border-divider bg-surface px-3 text-sm ${focusRing}`}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
