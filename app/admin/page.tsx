// app/admin/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import { AlertTriangle, ClipboardList, Clock, Package, ShoppingBag, Users, Wallet } from 'lucide-react';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import { requireAdminPage } from '@/lib/admin-auth';
import { LOW_STOCK_THRESHOLD, getDashboard } from '@/lib/admin-data';
import { formatDate, formatPrice } from '@/lib/format';

const panelClass = 'rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm';

async function DashboardContent() {
  const admin = await requireAdminPage();
  const { stats, recentOrders, lowStock } = await getDashboard();

  const cards = [
    { label: 'Revenue (paid)', value: formatPrice(stats.revenue), Icon: Wallet, href: '/admin/orders' },
    { label: 'Orders', value: String(stats.orders), Icon: ShoppingBag, href: '/admin/orders' },
    { label: 'Pending orders', value: String(stats.pendingOrders), Icon: Clock, href: '/admin/orders?status=pending' },
    { label: 'Active products', value: String(stats.activeProducts), Icon: Package, href: '/admin/products' },
    { label: 'Users', value: String(stats.users), Icon: Users, href: '/admin/users' },
    { label: `Low stock (≤ ${LOW_STOCK_THRESHOLD})`, value: String(stats.lowStock), Icon: AlertTriangle, href: '/admin/products' },
    { label: 'Open monitor reports', value: String(stats.openMonitorReports), Icon: ClipboardList, href: '/admin/reports' },
  ];

  return (
    <div className="space-y-6">
      <section className={`${panelClass} flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-surface via-surface to-rose-blush/25`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Store at a glance</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">Welcome back, {admin.full_name.split(/\s+/)[0]}</h2>
          <p className="mt-1 text-sm text-muted">Your key store signals and tasks are gathered here.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="inline-flex min-h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover">Add a product</Link>
          <Link href="/admin/settings" className="inline-flex min-h-10 items-center rounded-xl border border-divider bg-surface px-4 text-sm font-semibold text-text transition hover:bg-background">Platform settings</Link>
        </div>
      </section>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, value, Icon, href }) => (
          <li key={label}>
            <Link href={href} className={`${panelClass} flex items-center gap-4 transition-colors hover:bg-[var(--background)]`}>
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--rose-blush)] text-text">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xl font-bold tabular-nums text-text">{value}</span>
                <span className="block text-xs font-medium text-[var(--muted)]">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className={panelClass} aria-labelledby="recent-orders">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-orders" className="font-bold text-text">
            Recent orders
          </h2>
          <Link href="/admin/orders" className="text-sm font-medium text-[var(--muted)] hover:text-text">
            View all
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No orders yet.</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Order</th>
                  <th className="px-3 py-2 font-semibold">Customer</th>
                  <th className="px-3 py-2 font-semibold">Date</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Payment</th>
                  <th className="px-3 py-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.order_id} className="border-t border-[var(--divider)]">
                    <td className="px-3 py-2.5 font-semibold">#{o.order_id}</td>
                    <td className="px-3 py-2.5">{o.full_name}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[var(--muted)]">{formatDate(o.created_at)}</td>
                    <td className="px-3 py-2.5"><StatusBadge value={o.status} /></td>
                    <td className="px-3 py-2.5"><StatusBadge value={o.payment_status} /></td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatPrice(o.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={panelClass} aria-labelledby="low-stock">
        <h2 id="low-stock" className="mb-3 font-bold text-text">
          Low stock
        </h2>
        {lowStock.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Everything is well stocked.</p>
        ) : (
          <ul className="divide-y divide-divider">
            {lowStock.map((item) => (
              <li key={item.variant_id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0 truncate">
                  {item.product_name}
                  {item.variant_name ? <span className="text-[var(--muted)]"> – {item.variant_name}</span> : null}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.stock_quantity === 0 ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning'
                  }`}
                >
                  {item.stock_quantity === 0 ? 'Out of stock' : `${item.stock_quantity} left`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
