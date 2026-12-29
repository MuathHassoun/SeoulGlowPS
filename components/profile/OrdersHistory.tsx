// components/profile/OrdersHistory.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { useMounted } from '@/store/useWishlist';
import { formatBadgeCount, formatDate, formatPrice } from '@/lib/format';
import type { Order } from '@/types';

type Status = 'loading' | 'ready' | 'error';

const STATUS_STYLES: Record<Order['status'], string> = {
  pending: 'bg-warning/10 text-warning',
  processing: 'bg-rose-blush/40 text-primary',
  shipped: 'bg-rose-blush/40 text-primary',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-error/10 text-error',
};

function formatAddress(snapshot: Order['shipping_address_snapshot']) {
  if (!snapshot) return null;
  const read = (key: string) => (typeof snapshot[key] === 'string' ? (snapshot[key] as string) : '');
  const line = [read('street_address'), read('city'), read('country')].filter(Boolean).join(', ');
  if (!line) return null;
  return read('zip_code') ? `${line} - ${read('zip_code')}` : line;
}

const emptyBox =
  'flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--divider)] bg-surface px-6 py-16 text-center';
const primaryLink =
  'mt-2 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]';

export function OrdersHistory() {
  const mounted = useMounted();
  const user = useAppSelector((s) => s.user.userInfo);
  const userId = user?.user_id;

  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetch(`/api/orders?userId=${userId}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not load your orders');
        return (data.orders ?? []) as Order[];
      })
      .then((list) => {
        if (cancelled) return;
        setOrders(list);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const loading = !mounted || (!!user && status === 'loading');
  const list = loading ? [] : orders;

  return (
    <section
      aria-labelledby="orders-heading"
      className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8"
    >
      <header className="mb-6 border-b border-[var(--divider)] pb-6">
        <p className="text-sm font-medium text-[var(--muted)]">
          <Link href="/profile" className="transition-colors hover:text-text">
            Account
          </Link>
          {' / '}
          <span aria-current="page">My Orders</span>
        </p>

        <div className="mt-3 flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rose-blush)] text-text">
            <Package size={22} aria-hidden="true" />
          </span>

          <h1 id="orders-heading" className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            My Orders
          </h1>

          {!loading && user && list.length > 0 && (
            <span
              className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-sm font-bold text-white"
              aria-label={`${list.length} ${list.length === 1 ? 'order' : 'orders'}`}
            >
              {formatBadgeCount(list.length)}
            </span>
          )}
        </div>

        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          {loading
            ? 'Loading your orders…'
            : !user
              ? 'Sign in to see your order history.'
              : list.length === 0
                ? 'Orders you place will show up here.'
                : 'Track and review everything you have ordered.'}
        </p>
      </header>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-[var(--beige)]" />
          ))}
        </div>
      ) : !user ? (
        <div className={emptyBox}>
          <Package size={32} aria-hidden="true" className="text-[var(--dusty-rose)]" />
          <p className="font-semibold text-text">Sign in to see your orders</p>
          <p className="max-w-sm text-sm text-[var(--muted)]">Your order history is kept on your account.</p>
          <Link href="/login" className={primaryLink}>
            Sign in
          </Link>
        </div>
      ) : status === 'error' ? (
        <p
          role="alert"
          className="rounded-2xl border border-error/30 bg-error/10 px-6 py-10 text-center text-sm font-medium text-error"
        >
          Could not load your orders. Please refresh the page.
        </p>
      ) : list.length === 0 ? (
        <div className={emptyBox}>
          <Package size={32} aria-hidden="true" className="text-[var(--dusty-rose)]" />
          <p className="font-semibold text-text">You have no orders yet</p>
          <p className="max-w-sm text-sm text-[var(--muted)]">When you place an order, it will appear here.</p>
          <Link href="/products" className={primaryLink}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {list.map((order) => {
            const address = formatAddress(order.shipping_address_snapshot);
            return (
              <li key={order.order_id}>
                <article className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--divider)] pb-4">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-text">Order #{order.order_id}</h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Placed on {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[order.status] ?? 'bg-beige text-muted'}`}
                      >
                        {order.status}
                      </span>
                      <span className="text-base font-bold tabular-nums text-text">
                        {formatPrice(order.total_amount)}
                      </span>
                    </div>
                  </div>

                  <ul className="divide-y divide-divider py-2">
                    {(order.items ?? []).map((item) => (
                      <li
                        key={item.order_item_id}
                        className="flex items-baseline justify-between gap-4 py-2 text-sm"
                      >
                        <span className="min-w-0 text-text">
                          <span className="font-semibold text-text">{item.quantity}×</span>{' '}
                          {item.product_name}
                          {item.variant_name ? ` · ${item.variant_name}` : ''}
                        </span>
                        <span className="shrink-0 tabular-nums text-muted">
                          {formatPrice(item.unit_price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {address && (
                    <p className="border-t border-[var(--divider)] pt-4 text-sm text-[var(--muted)]">
                      <span className="font-semibold text-[var(--muted)]">Ship to:</span> {address}
                    </p>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default OrdersHistory;