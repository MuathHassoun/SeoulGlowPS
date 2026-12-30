import { notFound } from 'next/navigation';
import ProductForm, { emptyProduct } from '@/components/admin/catalog/ProductForm';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { requireMonitorPage } from '@/lib/admin-auth';
import { getProductAdmin, listBrandOptions, listCategoryOptions } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

type Props = { params: Promise<{ id: string }> };

export default async function EditMonitorProductPage({ params }: Props) {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  if (!permissions.products_edit && !permissions.products_delete) notFound();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [product, categories, brands] = await Promise.all([getProductAdmin(id), listCategoryOptions(), listBrandOptions()]);
  if (!product) notFound();

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
      {permissions.products_edit && <>
      <h2 className="mb-1 text-lg font-bold">Edit product</h2>
      <p className="mb-5 text-sm text-muted">{product.variant_count} variant{product.variant_count === 1 ? '' : 's'}. Price, discount, and stock are managed from the product list.</p>
      <ProductForm
        mode="edit"
        productId={product.product_id}
        categories={categories}
        brands={brands}
        returnTo="/monitor"
        initial={{
          ...emptyProduct,
          name: product.name,
          slug: product.slug,
          category_id: product.category_id,
          brand_id: product.brand_id,
          model_number: product.model_number ?? '',
          description: product.description ?? '',
          image_url: product.image_url ?? '',
          is_active: product.is_active,
        }}
      />
      </>}
      {permissions.products_delete && <section className="mt-6 rounded-2xl border border-error/20 bg-surface p-5">
        <h3 className="font-bold">Delete product</h3>
        <p className="my-3 text-sm text-muted">A product in a customer’s cart cannot be deleted.</p>
        <DeleteButton url={`/api/admin/products/${product.product_id}`} label="Delete product" confirmText={`Delete product “${product.name}”? This cannot be undone.`} redirectTo="/monitor/products" />
      </section>}
    </section>
  );
}
