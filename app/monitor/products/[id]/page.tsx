import { notFound } from 'next/navigation';
import ProductForm, { emptyProduct } from '@/components/admin/catalog/ProductForm';
import ProductStaffSummary from '@/components/admin/catalog/ProductStaffSummary';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { requireMonitorPage } from '@/lib/admin-auth';
import { getProductAdmin, listBrandOptions, listCategoryOptions } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';
import { getPlatformSettings } from '@/lib/platform-settings';
import { getProductCatalogFilterValues } from '@/lib/catalog-filter-data';

type Props = { params: Promise<{ id: string }> };

export default async function EditMonitorProductPage({ params }: Props) {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  if (!permissions.products_edit && !permissions.products_delete) notFound();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [product, categories, brands, settings, filterValues] = await Promise.all([
    getProductAdmin(id, false), listCategoryOptions(), listBrandOptions(), getPlatformSettings(), getProductCatalogFilterValues(id),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
    <ProductStaffSummary product={product} />
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
      {permissions.products_edit && <>
      <h2 className="mb-1 text-lg font-bold">Edit product</h2>
      <p className="mb-5 text-sm text-muted">{product.variant_count} variant{product.variant_count === 1 ? '' : 's'}. Review storefront fields, product identifiers, cost, pricing and stock below.</p>
      <ProductForm
        mode="edit"
        productId={product.product_id}
        categories={categories}
        brands={brands}
        returnTo="/monitor"
        showAdminOnlyData={false}
        customFilters={settings.filters.custom}
        initialFilterValues={filterValues}
        initial={{
          ...emptyProduct,
          name: product.name,
          name_ar: product.name_ar ?? '',
          name_en: product.name_en ?? '',
          slug: product.slug,
          category_id: product.category_id,
          brand_id: product.brand_id,
          model_number: product.model_number ?? '',
          description: product.description ?? '',
          image_url: product.image_url ?? '',
          is_active: product.is_active,
          sku: product.sku ?? '',
          variant_name: product.variant_name ?? 'Default',
          price: product.price === null ? '' : String(product.price),
          discount_price: product.discount_price === null ? '' : String(product.discount_price),
          stock_quantity: String(product.stock_quantity ?? 0),
          barcode: product.barcode ?? '',
          gtin: product.gtin ?? '',
          fnsku: product.fnsku ?? '',
          net_content_value: product.net_content_value === null ? '' : String(product.net_content_value),
          net_content_unit: product.net_content_unit ?? '',
          pack_count: product.pack_count === null ? '' : String(product.pack_count),
          wholesale_price: product.wholesale_price === null ? '' : String(product.wholesale_price),
        }}
      />
      </>}
      {permissions.products_delete && <section className="mt-6 rounded-2xl border border-error/20 bg-surface p-5">
        <h3 className="font-bold">Delete product</h3>
        <p className="my-3 text-sm text-muted">A product in a customer’s cart cannot be deleted.</p>
        <DeleteButton url={`/api/admin/products/${product.product_id}`} label="Delete product" confirmText={`Delete product “${product.name}”? This cannot be undone.`} redirectTo="/monitor/products" />
      </section>}
    </section>
    </div>
  );
}
