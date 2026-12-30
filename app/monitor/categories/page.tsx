import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import AdminPager from '@/components/admin/shared/AdminPager';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { primaryButtonClass } from '@/components/admin/shared/fields';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, parseListParams } from '@/lib/admin-data';
import { listMonitorCategories } from '@/lib/monitor-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export const metadata: Metadata = { title: 'Categories monitor | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function MonitorCategoriesContent({ searchParams }: Props) {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  const { q, page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listMonitorCategories(q, offset);
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="monitor-categories-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="monitor-categories-heading" className="text-xl font-bold">Categories</h2>
          <p className="mt-1 text-sm text-muted">Review category structure and assigned products. Your catalog actions follow permissions set by an admin.</p>
        </div>
        <div className="flex flex-wrap gap-2">
        {permissions.categories_create && <Link href="/monitor/categories/new" className={`${primaryButtonClass} flex items-center gap-2`}><Plus size={16} aria-hidden="true" /> New category</Link>}
        <form action="/monitor/categories" role="search" className="flex gap-2">
          <input type="search" name="q" defaultValue={q} placeholder="Search categories" aria-label="Search categories" className="w-48 rounded-xl border border-divider bg-background px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl border border-divider px-4 py-2 text-sm font-semibold hover:bg-beige">Search</button>
        </form>
        </div>
      </div>
      <div className="mt-5 hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-3 py-2">Category</th><th className="px-3 py-2">Slug</th><th className="px-3 py-2">Parent</th><th className="px-3 py-2">Products</th><th className="px-3 py-2">Visibility</th><th className="px-3 py-2"><span className="sr-only">Report</span></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={6} className="px-3 py-10 text-center text-muted">No categories found.</td></tr> : rows.map((category) => (
              <tr key={category.category_id} className="border-t border-divider">
                <td className="px-3 py-3 font-semibold">{category.name}<span className="mt-0.5 block text-xs font-normal text-muted">#{category.category_id}</span></td>
                <td className="px-3 py-3 text-muted">{category.slug}</td>
                <td className="px-3 py-3 text-muted">{category.parent_name ?? 'Top level'}</td>
                <td className="px-3 py-3 tabular-nums">{category.product_count}</td>
                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${category.is_active ? 'bg-success/10 text-success' : 'bg-beige text-muted'}`}>{category.is_active ? 'Active' : 'Hidden'}</span></td>
                <td className="px-3 py-3 text-right"><div className="flex min-w-32 flex-wrap justify-end gap-2">
                  {permissions.categories_edit && <Link href={`/monitor/categories/${category.category_id}`} className="rounded-lg border border-divider px-2.5 py-1.5 text-xs font-semibold hover:bg-beige">Edit</Link>}
                  {permissions.categories_delete && <DeleteButton url={`/api/admin/categories/${category.category_id}`} label="Delete" confirmText={`Delete category “${category.name}”? This cannot be undone.`} redirectTo="/monitor/categories" />}
                  <Link href={`/monitor/reports/new?entity_type=category&entity_id=${category.category_id}`} className="self-center whitespace-nowrap text-xs font-semibold text-primary hover:underline">Report</Link>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 space-y-3 md:hidden">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-divider px-4 py-8 text-center text-sm text-muted">No categories found.</p>
        ) : rows.map((category) => (
          <article key={category.category_id} className="rounded-xl border border-divider bg-background/60 p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold">{category.name}</h3>
                <p className="mt-1 break-all text-xs text-muted">{category.slug}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${category.is_active ? 'bg-success/10 text-success' : 'bg-beige text-muted'}`}>
                {category.is_active ? 'Active' : 'Hidden'}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-divider pt-3 text-sm">
              <div className="min-w-0">
                <dt className="text-xs text-muted">Parent</dt>
                <dd className="mt-0.5 break-words">{category.parent_name ?? 'Top level'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Products</dt>
                <dd className="mt-0.5">{category.product_count}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-divider pt-3">
              {permissions.categories_edit && <Link href={`/monitor/categories/${category.category_id}`} className="rounded-lg border border-divider px-3 py-1.5 text-sm font-semibold hover:bg-beige">Edit</Link>}
              {permissions.categories_delete && <DeleteButton url={`/api/admin/categories/${category.category_id}`} label="Delete" confirmText={`Delete category “${category.name}”? This cannot be undone.`} redirectTo="/monitor/categories" />}
              <Link href={`/monitor/reports/new?entity_type=category&entity_id=${category.category_id}`} className="self-center px-2 text-sm font-semibold text-primary hover:underline">Report</Link>
            </div>
          </article>
        ))}
      </div>
      <AdminPager basePath="/monitor/categories" params={{ q }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function MonitorCategoriesPage(props: Props) {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <MonitorCategoriesContent {...props} />
    </Suspense>
  );
}
