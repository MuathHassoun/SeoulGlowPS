// app/admin/products/new/page.tsx
import { Suspense } from 'react';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import ProductForm, { emptyProduct } from '@/components/admin/catalog/ProductForm';
import { requireAdminPage } from '@/lib/admin-auth';
import { listBrandOptions, listCategoryOptions } from '@/lib/admin-data';
import { getPlatformSettings } from '@/lib/platform-settings';

async function Content() {
  await requireAdminPage();
  const [categories, brands, settings] = await Promise.all([listCategoryOptions(), listBrandOptions(), getPlatformSettings()]);

  return (
    <section className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-lg font-bold text-text">New product</h2>
      {categories.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">Create a category first, then come back to add products.</p>
      ) : (
        <ProductForm mode="create" initial={emptyProduct} categories={categories} brands={brands} customFilters={settings.filters.custom} />
      )}
    </section>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Content />
    </Suspense>
  );
}
