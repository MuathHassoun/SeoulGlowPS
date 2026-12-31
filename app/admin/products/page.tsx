// app/admin/products/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import AdminPager from '@/components/admin/shared/AdminPager';
import VariantRow from '@/components/admin/catalog/VariantRow';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import { primaryButtonClass } from '@/components/admin/shared/fields';
import { requireAdminPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, listVariants, parseListParams } from '@/lib/admin-data';

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const instant = false;

async function ProductsContent({ searchParams }: PageProps) {
  await requireAdminPage();
  const { q, page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listVariants(q, offset);

  return (
    <section aria-labelledby="products-heading" className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="products-heading" className="text-lg font-bold text-text">
            Products
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Edit price, discount and stock per variant. Click a name to edit the product.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action="/admin/products" role="search" className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search name or SKU"
              aria-label="Search products"
              className="w-48 rounded-lg border border-[var(--divider)] bg-[var(--background)] px-3 py-2 text-sm focus:border-primary focus:bg-surface focus:outline-none"
            />
            <button type="submit" className="cursor-pointer rounded-lg border border-[var(--divider)] px-4 py-2 text-sm font-semibold hover:bg-[var(--beige)]">
              Search
            </button>
          </form>
          <Link href="/admin/products/new" className={`${primaryButtonClass} flex items-center gap-2`}>
            <Plus size={16} aria-hidden="true" /> New product
          </Link>
        </div>
      </div>

      <div className="relative mt-4 hidden w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain lg:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2 font-semibold">Product</th>
              <th className="px-3 py-2 font-semibold">Price</th>
              <th className="px-3 py-2 font-semibold">Discount</th>
              <th className="px-3 py-2 font-semibold">Stock</th>
              <th className="px-3 py-2 font-semibold">Variant on</th>
              <th className="px-3 py-2 font-semibold">In store</th>
              <th className="px-3 py-2 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-[var(--muted)]">
                  No products found.
                </td>
              </tr>
            ) : (
              rows.map((item) => <VariantRow key={item.variant_id} item={item} />)
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:hidden">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--divider)] px-4 py-8 text-center text-sm text-[var(--muted)]">No products found.</p>
        ) : (
          rows.map((item) => <VariantRow key={item.variant_id} item={item} mode="card" />)
        )}
      </div>

      <AdminPager basePath="/admin/products" params={{ q }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function AdminProductsPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProductsContent {...props} />
    </Suspense>
  );
}
