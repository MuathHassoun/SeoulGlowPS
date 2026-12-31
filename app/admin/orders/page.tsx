// app/admin/orders/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import AdminPager from '@/components/admin/shared/AdminPager';
import OrderControls from '@/components/admin/orders/OrderControls';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import { requireAdminPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, ORDER_STATUSES, listOrders, parseListParams } from '@/lib/admin-data';
import { formatDate, formatPrice } from '@/lib/format';

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function OrdersContent({ searchParams }: PageProps) {
  await requireAdminPage();
  const { status, page, offset } = parseListParams(await searchParams);
  const activeStatus = (ORDER_STATUSES as readonly string[]).includes(status) ? status : '';
  const { rows, total } = await listOrders(activeStatus, offset);

  const tab = (value: string, label: string) => (
    <Link
      key={value}
      href={value ? `/admin/orders?status=${value}` : '/admin/orders'}
      aria-current={activeStatus === value ? 'page' : undefined}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
        activeStatus === value ? 'bg-text text-white' : 'bg-surface text-[var(--muted)] hover:bg-[var(--beige)]'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <section aria-labelledby="orders-heading" className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm">
      <h2 id="orders-heading" className="text-lg font-bold text-text">
        Orders
      </h2>

      <div className="mt-4 flex flex-wrap gap-2">
        {tab('', 'All')}
        {ORDER_STATUSES.map((s) => tab(s, s))}
      </div>

      <div className="mt-4 grid gap-3 lg:hidden">
        {rows.length === 0 ? <p className="rounded-xl border border-dashed border-[var(--divider)] px-4 py-8 text-center text-sm text-[var(--muted)]">No orders found.</p> : rows.map((o) => (
          <article key={o.order_id} className="rounded-xl border border-[var(--divider)] bg-background/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">Order #{o.order_id}</p>
                <p className="mt-1 truncate text-sm text-text">{o.full_name}</p>
                <p className="truncate text-xs text-[var(--muted)]">{o.email}</p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">{formatPrice(o.total_amount)}</p>
            </div>
            <p className="mt-3 border-t border-[var(--divider)] pt-3 text-xs text-[var(--muted)]">{formatDate(o.created_at)}</p>
            <div className="mt-3"><OrderControls orderId={o.order_id} status={o.status} paymentStatus={o.payment_status} /></div>
          </article>
        ))}
      </div>
      <div className="relative mt-4 hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2 font-semibold">Order</th>
              <th className="px-3 py-2 font-semibold">Customer</th>
              <th className="px-3 py-2 font-semibold">Date</th>
              <th className="px-3 py-2 text-right font-semibold">Total</th>
              <th className="px-3 py-2 font-semibold">Status / payment</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-[var(--muted)]">
                  No orders found.
                </td>
              </tr>
            ) : (
              rows.map((o) => (
                <tr key={o.order_id} className="border-t border-[var(--divider)] align-top">
                  <td className="px-3 py-3 font-semibold">#{o.order_id}</td>
                  <td className="px-3 py-3">
                    <p className="font-medium">{o.full_name}</p>
                    <p className="text-xs text-[var(--muted)]">{o.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[var(--muted)]">{formatDate(o.created_at)}</td>
                  <td className="px-3 py-3 text-right font-semibold">{formatPrice(o.total_amount)}</td>
                  <td className="px-3 py-3">
                    <OrderControls orderId={o.order_id} status={o.status} paymentStatus={o.payment_status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPager
        basePath="/admin/orders"
        params={{ status: activeStatus }}
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
      />
    </section>
  );
}

export default function AdminOrdersPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <OrdersContent {...props} />
    </Suspense>
  );
}
