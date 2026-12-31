// components/category/ActiveFilters.tsx
import Link from 'next/link';
import { X } from 'lucide-react';
import { CLEARED, hrefWith, type CatalogFilters } from '@/lib/catalog-params';

interface Props {
  basePath: string;
  filters: CatalogFilters;
  brands: { brand_id: number; name: string }[];
  custom: { key: string; label: string; options: { value: string }[] }[];
}

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'ILS',
  maximumFractionDigits: 0,
});

function priceLabel(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `${money.format(min)} – ${money.format(max)}`;
  if (min !== null) return `From ${money.format(min)}`;
  return `Up to ${money.format(max as number)}`;
}

export default function ActiveFilters({ basePath, filters, brands, custom }: Props) {
  const chips: { key: string; label: string; href: string }[] = [];

  for (const id of filters.brands) {
    const brand = brands.find((b) => b.brand_id === id);
    if (!brand) continue;
    chips.push({
      key: `brand-${id}`,
      label: brand.name,
      href: hrefWith(basePath, filters, { brands: filters.brands.filter((b) => b !== id) }),
    });
  }
  
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      key: 'price',
      label: priceLabel(filters.minPrice, filters.maxPrice),
      href: hrefWith(basePath, filters, { minPrice: null, maxPrice: null }),
    });
  }
  if (filters.inStock) {
    chips.push({ key: 'stock', label: 'In stock', href: hrefWith(basePath, filters, { inStock: false }) });
  }
  if (filters.onSale) {
    chips.push({ key: 'sale', label: 'On sale', href: hrefWith(basePath, filters, { onSale: false }) });
  }
  for (const [key, values] of Object.entries(filters.custom)) {
    const facet = custom.find((item) => item.key === key);
    if (!facet) continue;
    for (const value of values) {
      const next = { ...filters.custom };
      next[key] = values.filter((item) => item !== value);
      if (!next[key].length) delete next[key];
      chips.push({
        key: `filter-${key}-${value}`,
        label: `${facet.label}: ${value}`,
        href: hrefWith(basePath, filters, { custom: next }),
      });
    }
  }
  if (chips.length === 0) return null;

  return (
    <div role="group" aria-label="Active filters" className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-beige pl-3 pr-2 text-sm transition hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {chip.label}
          <X className="size-3.5" aria-hidden />
        </Link>
      ))}
      <Link
        href={hrefWith(basePath, filters, CLEARED)}
        scroll={false}
        className="rounded px-1 text-sm text-muted underline-offset-2 hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Clear all
      </Link>
    </div>
  );
}
