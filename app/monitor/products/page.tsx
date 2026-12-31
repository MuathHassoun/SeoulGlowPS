import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import AdminPager from '@/components/admin/shared/AdminPager';
import VariantRow from '@/components/admin/catalog/VariantRow';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { primaryButtonClass } from '@/components/admin/shared/fields';
import { requireMonitorPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, listVariants, parseListParams } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export const metadata = { title: 'Products monitor | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const instant = false;

async function MonitorProductsContent({ searchParams }: Props) {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  const { q, page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listVariants(q, offset);

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="monitor-products-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="monitor-products-heading" className="text-xl font-bold">Products</h2>
          <p className="mt-1 text-sm text-muted">Review and manage product details, prices, discounts, and stock based on your permissions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {permissions.products_create && <Link href="/monitor/products/new" className={`${primaryButtonClass} flex items-center gap-2`}><Plus size={16} aria-hidden="true" /> New product</Link>}
          <form action="/monitor/products" role="search" className="flex gap-2">
            <input type="search" name="q" defaultValue={q} placeholder="Search name or SKU" aria-label="Search products" className="w-48 rounded-xl border border-divider bg-background px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl border border-divider px-4 py-2 text-sm font-semibold hover:bg-beige">Search</button>
          </form>
        </div>
      </div>
      <div className="relative mt-5 hidden w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain lg:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-3 py-2">Product</th><th className="px-3 py-2">Price</th><th className="px-3 py-2">Discount</th><th className="px-3 py-2">Stock</th><th className="px-3 py-2">Variant on</th><th className="px-3 py-2">In store</th><th className="px-3 py-2"><span className="sr-only">Save</span></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={7} className="px-3 py-10 text-center text-muted">No products found.</td></tr> : rows.map((item) => (
              <VariantRow key={item.variant_id} item={item} editable={permissions.products_edit} canOpen={permissions.products_edit || permissions.products_delete} workspacePath="/monitor" />
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:hidden">
        {rows.length === 0 ? <p className="rounded-xl border border-dashed border-divider px-4 py-8 text-center text-sm text-muted">No products found.</p> : rows.map((item) => (
          <VariantRow key={item.variant_id} item={item} mode="card" editable={permissions.products_edit} canOpen={permissions.products_edit || permissions.products_delete} workspacePath="/monitor" />
        ))}
      </div>

      <AdminPager basePath="/monitor/products" params={{ q }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function MonitorProductsPage(props: Props) {
  return <Suspense fallback={<MonitorLoading />}><MonitorProductsContent {...props} /></Suspense>;
}
