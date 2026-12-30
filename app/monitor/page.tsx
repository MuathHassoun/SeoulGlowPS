import Link from 'next/link';
import { Suspense } from 'react';
import { AlertTriangle, ClipboardList, FolderTree, Package, Plus, ShoppingBag } from 'lucide-react';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import { getMonitorOverview } from '@/lib/monitor-data';
import { formatDate, formatPrice } from '@/lib/format';

const panel = 'rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6';

async function MonitorDashboardContent() {
  const monitor = await requireMonitorPage();
  const { stats, recentOrders, reports } = await getMonitorOverview(monitor.user_id);
  const cards = [
    { label: 'Products to review', value: stats.products, href: '/monitor/products', Icon: Package },
    { label: 'Categories', value: stats.categories, href: '/monitor/categories', Icon: FolderTree },
    { label: 'Pending orders', value: stats.pendingOrders, href: '/monitor/orders?status=pending', Icon: ShoppingBag },
    { label: 'Low stock variants', value: stats.lowStock, href: '/monitor/products', Icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <section className={`${panel} flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-surface via-surface to-rose-blush/25`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Daily operations</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-text">Good to see you, {monitor.full_name.split(/\s+/)[0]}</h2>
          <p className="mt-1 text-sm text-muted">Review store signals and flag anything that needs admin attention.</p>
        </div>
        <Link href="/monitor/reports/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover">
          <Plus size={17} aria-hidden="true" /> Report an issue
        </Link>
      </section>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, href, Icon }) => (
          <li key={label}>
            <Link href={href} className={`${panel} flex h-full items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md`}>
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose-blush/70 text-primary">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-2xl font-bold tabular-nums text-text">{value}</span>
                <span className="text-sm text-muted">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={panel} aria-labelledby="monitor-recent-orders">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 id="monitor-recent-orders" className="text-lg font-bold">Recent orders</h3>
              <p className="mt-1 text-sm text-muted">Read-only order status and totals.</p>
            </div>
            <Link href="/monitor/orders" className="text-sm font-semibold text-primary hover:underline">All orders</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="rounded-xl bg-background px-4 py-8 text-center text-sm text-muted">No orders to review yet.</p>
          ) : (
            <ul className="divide-y divide-divider">
              {recentOrders.map((order) => (
                <li key={order.order_id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">Order #{order.order_id} · {order.full_name}</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">{formatPrice(order.total_amount)}</p>
                    <p className="mt-1 text-xs capitalize text-muted">{order.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={panel} aria-labelledby="monitor-recent-reports">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 id="monitor-recent-reports" className="text-lg font-bold">Your latest reports</h3>
              <p className="mt-1 text-sm text-muted">{stats.openReports} issue{stats.openReports === 1 ? '' : 's'} currently need review across the store.</p>
            </div>
            <Link href="/monitor/reports" className="text-sm font-semibold text-primary hover:underline">My reports</Link>
          </div>
          {reports.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl bg-background px-4 py-7 text-center">
              <ClipboardList className="mb-2 size-7 text-dusty-rose" aria-hidden="true" />
              <p className="text-sm text-muted">No reports submitted yet.</p>
              <Link href="/monitor/reports/new" className="mt-3 text-sm font-semibold text-primary hover:underline">Create the first report</Link>
            </div>
          ) : (
            <ul className="divide-y divide-divider">
              {reports.map((report) => (
                <li key={report.report_id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{report.title}</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(report.created_at)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-beige px-2.5 py-1 text-xs font-semibold capitalize">{report.status.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MonitorDashboardPage() {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <MonitorDashboardContent />
    </Suspense>
  );
}
