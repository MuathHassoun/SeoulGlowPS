import { notFound } from 'next/navigation';
import ProductForm, { emptyProduct } from '@/components/admin/catalog/ProductForm';
import { requireMonitorPage } from '@/lib/admin-auth';
import { listBrandOptions, listCategoryOptions } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export default async function NewMonitorProductPage() {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  if (!permissions.products_create) notFound();
  const [categories, brands] = await Promise.all([listCategoryOptions(), listBrandOptions()]);

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-lg font-bold">New product</h2>
      {categories.length === 0 ? <p className="text-sm text-muted">Create a category first, then come back to add products.</p> : (
        <ProductForm mode="create" initial={emptyProduct} categories={categories} brands={brands} returnTo="/monitor" />
      )}
    </section>
  );
}
