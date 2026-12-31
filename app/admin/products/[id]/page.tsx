// app/admin/products/[id]/page.tsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import ProductForm, { emptyProduct } from '@/components/admin/catalog/ProductForm';
import ProductStaffSummary from '@/components/admin/catalog/ProductStaffSummary';
import { requireAdminPage } from '@/lib/admin-auth';
import { getProductAdmin, listBrandOptions, listCategoryOptions } from '@/lib/admin-data';
import { getPlatformSettings } from '@/lib/platform-settings';
import { getProductCatalogFilterValues } from '@/lib/catalog-filter-data';

type PageProps = { params: Promise<{ id: string }> };

async function Content({ params }: PageProps) {
  await requireAdminPage();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [product, categories, brands, settings, filterValues] = await Promise.all([
    getProductAdmin(id),
    listCategoryOptions(),
    listBrandOptions(),
    getPlatformSettings(),
    getProductCatalogFilterValues(id),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <ProductStaffSummary product={product} />
      <section className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="mb-1 text-lg font-bold text-text">Edit product</h2>
        <p className="mb-5 text-sm text-[var(--muted)]">
          {product.variant_count} variant{product.variant_count === 1 ? '' : 's'}. Review storefront fields, product identifiers, cost, pricing and stock below.
        </p>
        <ProductForm
          mode="edit"
          productId={product.product_id}
          categories={categories}
          brands={brands}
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
          catalogSource={product.source_item_number ? {
            source_item_number: product.source_item_number,
            source_page: product.source_page,
            raw_data: product.raw_data,
          } : null}
          customFilters={settings.filters.custom}
          initialFilterValues={filterValues}
        />
      </section>

      <section className="rounded-2xl border border-error/20 bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-text">Delete product</h2>
        <p className="mb-4 mt-1 text-sm text-[var(--muted)]">
          Deletes the product with its variants, images, reviews and wishlist entries. Past orders keep their
          snapshots. A product that is in someone’s cart can’t be deleted; hide it instead.
        </p>
        <DeleteButton
          url={`/api/admin/products/${product.product_id}`}
          label="Delete product"
          confirmText={`Delete the product "${product.name}"? This cannot be undone.`}
          redirectTo="/admin/products"
        />
      </section>
    </div>
  );
}

export default function EditProductPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Content {...props} />
    </Suspense>
  );
}
