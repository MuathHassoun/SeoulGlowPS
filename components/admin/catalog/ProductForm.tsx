// components/admin/ProductForm.tsx
'use client';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckboxField, Field, FormError, inputClass, primaryButtonClass, secondaryButtonClass, slugify } from '@/components/admin/shared/fields';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';
import { sendJson } from '@/components/admin/shared/patch';
import type { CatalogCustomFilter } from '@/lib/platform-settings';

export interface ProductFormValues {
  name: string;
  name_ar: string;
  name_en: string;
  slug: string;
  category_id: number | null;
  brand_id: number | null;
  model_number: string;
  description: string;
  image_url: string;
  is_active: boolean;
  // Only used when creating: the first (default) variant.
  sku: string;
  variant_name: string;
  price: string;
  discount_price: string;
  stock_quantity: string;
  barcode: string;
  gtin: string;
  fnsku: string;
  net_content_value: string;
  net_content_unit: string;
  pack_count: string;
  wholesale_price: string;
}

export interface CatalogSourceDetails {
  source_item_number: string | null;
  source_page: number | null;
  raw_data: unknown;
}

export const emptyProduct: ProductFormValues = {
  name: '',
  name_ar: '',
  name_en: '',
  slug: '',
  category_id: null,
  brand_id: null,
  model_number: '',
  description: '',
  image_url: '',
  is_active: true,
  sku: '',
  variant_name: '',
  price: '',
  discount_price: '',
  stock_quantity: '0',
  barcode: '',
  gtin: '',
  fnsku: '',
  net_content_value: '',
  net_content_unit: '',
  pack_count: '',
  wholesale_price: '',
};

interface Props {
  mode: 'create' | 'edit';
  productId?: number;
  initial: ProductFormValues;
  categories: { category_id: number; name: string }[];
  brands: { brand_id: number; name: string }[];
  returnTo?: '/admin' | '/monitor';
  catalogSource?: CatalogSourceDetails | null;
  showAdminOnlyData?: boolean;
  customFilters?: CatalogCustomFilter[];
  initialFilterValues?: Record<string, string>;
}

const cardClass = 'min-w-0 rounded-2xl border border-divider bg-surface p-4 shadow-sm sm:p-6';

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className={`${cardClass} space-y-5`}>
      <div className="border-b border-divider pb-3">
        <h3 className="text-lg font-bold text-text">{title}</h3>
        <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function ProductForm({ mode, productId, initial, categories, brands, returnTo = '/admin', catalogSource, showAdminOnlyData = true, customFilters = [], initialFilterValues = {} }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>({
    ...initial,
    category_id: initial.category_id ?? categories[0]?.category_id ?? null,
  });
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterValues, setFilterValues] = useState(initialFilterValues);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const discountTooHigh =
    values.price !== '' && values.discount_price !== '' && Number(values.discount_price) >= Number(values.price);

  async function onSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const url = mode === 'create' ? '/api/admin/products' : `/api/admin/products/${productId}`;
    const payload: Record<string, unknown> = { ...values, filterValues };
    if (!showAdminOnlyData) delete payload.wholesale_price;
    const { error: message } = await sendJson(mode === 'create' ? 'POST' : 'PATCH', url, payload);
    setSaving(false);
    if (message) return setError(message);
    router.push(`${returnTo}/products`);
    router.refresh();
  }

  return (
    // 16px inputs on phones stop iOS from zooming on focus
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-5xl space-y-4 sm:space-y-6 [&_input]:text-base [&_select]:text-base [&_textarea]:text-base sm:[&_input]:text-sm sm:[&_select]:text-sm sm:[&_textarea]:text-sm">
      <Section title="Storefront presentation" description="Names and description shown to shoppers.">
        <div className="grid gap-4 *:min-w-0 sm:grid-cols-2">
          <Field label="Primary name" htmlFor="prod-name">
            <input id="prod-name" required maxLength={250} value={values.name} onChange={(e) => {
              set('name', e.target.value);
              if (!slugTouched) set('slug', slugify(e.target.value));
            }} className={inputClass} />
          </Field>
          <Field label="Arabic name" htmlFor="prod-name-ar">
            <input id="prod-name-ar" dir="auto" maxLength={300} value={values.name_ar} onChange={(e) => set('name_ar', e.target.value)} className={inputClass} />
          </Field>
          <Field label="English name" htmlFor="prod-name-en">
            <input id="prod-name-en" maxLength={300} value={values.name_en} onChange={(e) => set('name_en', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Slug" htmlFor="prod-slug" hint="Used in the product URL">
            <input id="prod-slug" required maxLength={250} value={values.slug} onChange={(e) => {
              setSlugTouched(true);
              set('slug', slugify(e.target.value));
            }} className={inputClass} />
          </Field>
          <Field label="Category" htmlFor="prod-category">
            <select id="prod-category" required value={values.category_id ?? ''} onChange={(e) => set('category_id', Number(e.target.value))} className={inputClass}>
              {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Brand" htmlFor="prod-brand">
            <select id="prod-brand" value={values.brand_id ?? ''} onChange={(e) => set('brand_id', e.target.value ? Number(e.target.value) : null)} className={inputClass}>
              <option value="">No brand</option>
              {brands.map((b) => <option key={b.brand_id} value={b.brand_id}>{b.name}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Description" htmlFor="prod-desc">
          <textarea id="prod-desc" dir="auto" rows={5} value={values.description} onChange={(e) => set('description', e.target.value)} className={inputClass} />
        </Field>

        <ImageUrlField id="prod-image" label="Main product image" value={values.image_url} onChange={(value) => set('image_url', value)} />
      </Section>

      <Section
        title="Price and stock"
        description={mode === 'edit' ? 'Edits the first variant. Use the product list to update other variants.' : 'For the first (default) variant.'}
      >
        <div className={`grid grid-cols-2 gap-3 *:min-w-0 sm:gap-4 ${showAdminOnlyData ? 'xl:grid-cols-4' : 'md:grid-cols-3'}`}>
          <Field label="Retail price (ILS)" htmlFor="var-price">
            <input id="var-price" type="number" inputMode="decimal" required min="0" step="0.01" value={values.price} onChange={(e) => set('price', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Discount price" htmlFor="var-discount">
            <input id="var-discount" type="number" inputMode="decimal" min="0" step="0.01" value={values.discount_price} onChange={(e) => set('discount_price', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Stock quantity" htmlFor="var-stock">
            <input id="var-stock" type="number" inputMode="numeric" required min="0" step="1" value={values.stock_quantity} onChange={(e) => set('stock_quantity', e.target.value)} className={inputClass} />
          </Field>
          {showAdminOnlyData && (
            <Field label="Wholesale cost (ILS)" htmlFor="var-wholesale">
              <input id="var-wholesale" type="number" inputMode="decimal" min="0" step="0.01" value={values.wholesale_price} onChange={(e) => set('wholesale_price', e.target.value)} className={inputClass} />
            </Field>
          )}
        </div>
        {discountTooHigh && (
          <p role="status" className="rounded-lg bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
            The discount price isn’t lower than the retail price.
          </p>
        )}
      </Section>

      <Section title="Identifiers and packaging" description="Staff-only details.">
        <div className="grid gap-4 *:min-w-0 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Item / model number" htmlFor="prod-model">
            <input id="prod-model" maxLength={150} value={values.model_number} onChange={(e) => set('model_number', e.target.value)} className={inputClass} />
          </Field>
          <Field label="SKU" htmlFor="var-sku">
            <input id="var-sku" maxLength={100} value={values.sku} onChange={(e) => set('sku', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Variant label" htmlFor="var-name">
            <input id="var-name" maxLength={200} placeholder="Default" value={values.variant_name} onChange={(e) => set('variant_name', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Barcode" htmlFor="var-barcode">
            <input id="var-barcode" maxLength={50} value={values.barcode} onChange={(e) => set('barcode', e.target.value)} className={inputClass} />
          </Field>
          <Field label="GTIN" htmlFor="var-gtin">
            <input id="var-gtin" maxLength={14} value={values.gtin} onChange={(e) => set('gtin', e.target.value)} className={inputClass} />
          </Field>
          <Field label="FNSKU" htmlFor="var-fnsku">
            <input id="var-fnsku" maxLength={20} value={values.fnsku} onChange={(e) => set('fnsku', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Net content" htmlFor="var-net-content">
            <input id="var-net-content" type="number" inputMode="decimal" min="0.01" step="0.01" value={values.net_content_value} onChange={(e) => set('net_content_value', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Content unit" htmlFor="var-net-unit">
            <input id="var-net-unit" maxLength={10} placeholder="ml, g" value={values.net_content_unit} onChange={(e) => set('net_content_unit', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pack count" htmlFor="var-pack-count">
            <input id="var-pack-count" type="number" inputMode="numeric" min="1" step="1" value={values.pack_count} onChange={(e) => set('pack_count', e.target.value)} className={inputClass} />
          </Field>
        </div>
      </Section>

      {customFilters.length > 0 && (
        <Section title="Product filters" description="Comma-separated values. They power customer filters and appear in product details.">
          <div className="grid gap-4 *:min-w-0 sm:grid-cols-2">
            {customFilters.map((filter) => (
              <Field key={filter.key} label={filter.label} htmlFor={`product-filter-${filter.key}`}>
                <input
                  id={`product-filter-${filter.key}`}
                  dir="auto"
                  maxLength={2000}
                  placeholder="For example: dry, sensitive"
                  value={filterValues[filter.key] ?? ''}
                  onChange={(event) => setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))}
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
        </Section>
      )}

      {showAdminOnlyData && catalogSource && (
        <details className={cardClass}>
          <summary className="cursor-pointer font-semibold text-text">Original catalog record</summary>
          <div className="mt-4 space-y-3">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted">Source item</dt><dd className="mt-1 wrap-break-word font-medium">{catalogSource.source_item_number ?? '—'}</dd></div>
              <div><dt className="text-xs text-muted">Source page</dt><dd className="mt-1 wrap-break-word font-medium">{catalogSource.source_page ?? '—'}</dd></div>
            </dl>
            <pre dir="auto" className="max-h-96 overflow-auto rounded-xl bg-background p-3 text-xs leading-5 text-muted">{JSON.stringify(catalogSource.raw_data, null, 2)}</pre>
          </div>
        </details>
      )}

      <div className={cardClass}>
        <CheckboxField id="prod-active" label="Visible in store" checked={values.is_active} onChange={(v) => set('is_active', v)} />
      </div>

      {/* Sits above the mobile bottom nav */}
      <div className="sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 space-y-2 rounded-2xl border border-divider bg-surface/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
        <FormError message={error} />
        <div className="flex gap-2 sm:justify-end">
          <Link href={`${returnTo}/products`} className={`${secondaryButtonClass} min-h-11 justify-center`}>
            Cancel
          </Link>
          <button type="submit" disabled={saving} className={`${primaryButtonClass} min-h-11 flex-1 justify-center sm:flex-none`}>
            {saving ? 'Saving...' : mode === 'create' ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}