// components/admin/ProductForm.tsx
'use client';
import { useState } from 'react';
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
    <form onSubmit={onSubmit} className="space-y-6">
      <FormError message={error} />

      <section className="space-y-4 rounded-2xl border border-divider bg-background/60 p-4 sm:p-5">
        <div>
          <h3 className="font-bold text-text">Storefront presentation</h3>
          <p className="mt-1 text-xs text-muted">Names and description shown to shoppers. Internal source data stays below.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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
          <textarea id="prod-desc" rows={4} value={values.description} onChange={(e) => set('description', e.target.value)} className={inputClass} />
        </Field>

        <ImageUrlField id="prod-image" label="Main product image" value={values.image_url} onChange={(value) => set('image_url', value)} />
      </section>

      {customFilters.length > 0 && <section className="space-y-4 rounded-2xl border border-divider bg-background/60 p-4 sm:p-5">
        <div>
          <h3 className="font-bold text-text">Product filters</h3>
          <p className="mt-1 text-xs text-muted">Add comma-separated values. These details power the customer filters and are also shown in product details.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {customFilters.map((filter) => (
            <Field key={filter.key} label={filter.label} htmlFor={`product-filter-${filter.key}`}>
              <input
                id={`product-filter-${filter.key}`}
                maxLength={2000}
                placeholder="For example: dry, sensitive"
                value={filterValues[filter.key] ?? ''}
                onChange={(event) => setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      </section>}

      <section className="space-y-4 rounded-2xl border border-divider bg-background/60 p-4 sm:p-5">
        <div>
          <h3 className="font-bold text-text">Inventory and identifiers</h3>
          <p className="mt-1 text-xs text-muted">Identifiers and stock details are staff-only. Wholesale cost and the original source record are admin-only.</p>
          {mode === 'edit' && <p className="mt-1 text-xs text-muted">This section edits the first variant. Use the product list to update other variants.</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <input id="var-net-content" type="number" min="0.01" step="0.01" value={values.net_content_value} onChange={(e) => set('net_content_value', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Content unit" htmlFor="var-net-unit">
            <input id="var-net-unit" maxLength={10} placeholder="ml, g" value={values.net_content_unit} onChange={(e) => set('net_content_unit', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pack count" htmlFor="var-pack-count">
            <input id="var-pack-count" type="number" min="1" step="1" value={values.pack_count} onChange={(e) => set('pack_count', e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Retail price (ILS)" htmlFor="var-price">
            <input id="var-price" type="number" required min="0" step="0.01" value={values.price} onChange={(e) => set('price', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Discount price" htmlFor="var-discount">
            <input id="var-discount" type="number" min="0" step="0.01" value={values.discount_price} onChange={(e) => set('discount_price', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Stock quantity" htmlFor="var-stock">
            <input id="var-stock" type="number" required min="0" step="1" value={values.stock_quantity} onChange={(e) => set('stock_quantity', e.target.value)} className={inputClass} />
          </Field>
          {showAdminOnlyData && <Field label="Wholesale cost (ILS)" htmlFor="var-wholesale">
            <input id="var-wholesale" type="number" min="0" step="0.01" value={values.wholesale_price} onChange={(e) => set('wholesale_price', e.target.value)} className={inputClass} />
          </Field>}
        </div>
      </section>

      {showAdminOnlyData && catalogSource && <details className="rounded-2xl border border-divider bg-surface p-4 sm:p-5">
        <summary className="cursor-pointer font-semibold text-text">Original catalog record</summary>
        <div className="mt-4 space-y-3">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-muted">Source item</dt><dd className="mt-1 font-medium">{catalogSource.source_item_number ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted">Source page</dt><dd className="mt-1 font-medium">{catalogSource.source_page ?? '—'}</dd></div>
          </dl>
          <pre dir="auto" className="max-h-96 overflow-auto rounded-xl bg-background p-3 text-xs leading-5 text-muted">{JSON.stringify(catalogSource.raw_data, null, 2)}</pre>
        </div>
      </details>}

      <CheckboxField id="prod-active" label="Visible in store" checked={values.is_active} onChange={(v) => set('is_active', v)} />

      <div className="flex gap-2 pt-2">
        <button type="submit" disabled={saving} className={primaryButtonClass}>
          {saving ? 'Saving...' : mode === 'create' ? 'Create product' : 'Save changes'}
        </button>
        <Link href={`${returnTo}/products`} className={secondaryButtonClass}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
