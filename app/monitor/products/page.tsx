import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminPager from '@/components/admin/shared/AdminPager';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, parseListParams } from '@/lib/admin-data';
import { listMonitorProducts } from '@/lib/monitor-data';

export const metadata: Metadata = { title: 'Products monitor | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function MonitorProductsContent({ searchParams }: Props) {
  await requireMonitorPage();
  const { q, page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listMonitorProducts(q, offset);
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="monitor-products-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="monitor-products-heading" className="text-xl font-bold">Products</h2>
          <p className="mt-1 text-sm text-muted">Review catalog details, availability and stock. Editing is handled by an admin.</p>
        </div>
        <form action="/monitor/products" role="search" className="flex gap-2">
          <input type="search" name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" className="w-48 rounded-xl border border-divider bg-background px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl border border-divider px-4 py-2 text-sm font-semibold hover:bg-beige">Search</button>
        </form>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-3 py-2">Product</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Variants</th><th className="px-3 py-2">Stock</th><th className="px-3 py-2">Visibility</th><th className="px-3 py-2"><span className="sr-only">Report</span></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={6} className="px-3 py-10 text-center text-muted">No products found.</td></tr> : rows.map((product) => (
              <tr key={product.product_id} className="border-t border-divider">
                <td className="px-3 py-3 font-semibold">{product.name}<span className="mt-0.5 block text-xs font-normal text-muted">#{product.product_id}</span></td>
                <td className="px-3 py-3 text-muted">{product.category_name ?? 'Uncategorized'}</td>
                <td className="px-3 py-3 tabular-nums">{product.variant_count}</td>
                <td className="px-3 py-3"><span className={product.stock <= 5 ? 'font-semibold text-error' : 'font-medium'}>{product.stock}</span></td>
                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.is_active ? 'bg-success/10 text-success' : 'bg-beige text-muted'}`}>{product.is_active ? 'Active' : 'Hidden'}</span></td>
                <td className="px-3 py-3 text-right"><Link href={`/monitor/reports/new?entity_type=product&entity_id=${product.product_id}`} className="whitespace-nowrap text-xs font-semibold text-primary hover:underline">Report issue</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPager basePath="/monitor/products" params={{ q }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function MonitorProductsPage(props: Props) {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <MonitorProductsContent {...props} />
    </Suspense>
  );
}
