import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminPager from '@/components/admin/shared/AdminPager';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, ORDER_STATUSES, parseListParams } from '@/lib/admin-data';
import { formatDate, formatPrice } from '@/lib/format';
import { listMonitorOrders } from '@/lib/monitor-data';

export const metadata: Metadata = { title: 'Orders monitor | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function MonitorOrdersContent({ searchParams }: Props) {
  await requireMonitorPage();
  const { q, status, page, offset } = parseListParams(await searchParams);
  const activeStatus = (ORDER_STATUSES as readonly string[]).includes(status) ? status : '';
  const { rows, total } = await listMonitorOrders(activeStatus, q, offset);
  const statuses = ['', ...ORDER_STATUSES];
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="monitor-orders-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="monitor-orders-heading" className="text-xl font-bold">Orders</h2>
          <p className="mt-1 text-sm text-muted">Review order status and flag anything that needs attention.</p>
        </div>
        <form action="/monitor/orders" role="search" className="flex gap-2">
          {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
          <input type="search" name="q" defaultValue={q} placeholder="Order ID or customer" aria-label="Search orders" className="w-48 rounded-xl border border-divider bg-background px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl border border-divider px-4 py-2 text-sm font-semibold hover:bg-beige">Search</button>
        </form>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {statuses.map((value) => (
          <Link key={value || 'all'} href={`/monitor/orders${value ? `?status=${value}` : ''}`} aria-current={activeStatus === value ? 'page' : undefined} className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize transition-colors ${activeStatus === value ? 'bg-text text-white' : 'bg-background text-muted hover:bg-beige'}`}>
            {value || 'All'}
          </Link>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-3 py-2">Order</th><th className="px-3 py-2">Customer</th><th className="px-3 py-2">Date</th><th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2">Order status</th><th className="px-3 py-2">Payment</th><th className="px-3 py-2"><span className="sr-only">Report</span></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={7} className="px-3 py-10 text-center text-muted">No orders found.</td></tr> : rows.map((order) => (
              <tr key={order.order_id} className="border-t border-divider">
                <td className="px-3 py-3 font-semibold">#{order.order_id}</td>
                <td className="px-3 py-3">{order.full_name}</td>
                <td className="whitespace-nowrap px-3 py-3 text-muted">{formatDate(order.created_at)}</td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatPrice(order.total_amount)}</td>
                <td className="px-3 py-3 capitalize">{order.status}</td>
                <td className="px-3 py-3 capitalize text-muted">{order.payment_status}</td>
                <td className="px-3 py-3 text-right"><Link href={`/monitor/reports/new?entity_type=order&entity_id=${order.order_id}`} className="whitespace-nowrap text-xs font-semibold text-primary hover:underline">Report issue</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPager basePath="/monitor/orders" params={{ q, status: activeStatus }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function MonitorOrdersPage(props: Props) {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <MonitorOrdersContent {...props} />
    </Suspense>
  );
}
