// components/cart/CartItemCard.tsx
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { removeFromCart, updateQuantity } from '@/store/slices/cartSlice';
import { formatPrice } from '@/lib/format';
import type { CartItem } from '@/types';
import { productHref } from '@/lib/product-links';

const stepButton =
  'flex h-full w-9 shrink-0 cursor-pointer items-center justify-center bg-primary text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary';

export function CartItemCard({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const max = item.stock_quantity || 99;
  const hasDiscount = item.original_price != null && item.original_price > item.price;
  const discountPct = hasDiscount
    ? Math.round((1 - item.price / (item.original_price as number)) * 100)
    : 0;
  const lineTotal = item.price * item.quantity;
  const lineOriginal = hasDiscount ? (item.original_price as number) * item.quantity : null;
  const lowStock = !!item.stock_quantity && item.stock_quantity <= 5;

  const setQuantity = (quantity: number) =>
    dispatch(updateQuantity({ variant_id: item.variant_id, quantity }));

  return (
    <li className="grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-4 rounded-2xl bg-surface p-4 text-text shadow-sm transition hover:shadow-md sm:grid-cols-[112px_1fr_auto_auto] sm:gap-x-6 sm:p-5">
      {/* Image */}
      <Link
        href={productHref(item)}
        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-background sm:size-28"
        tabIndex={-1}
        aria-hidden="true"
      >
        {item.image_url && (
          <Image
            src={item.image_url}
            alt=""
            fill
            sizes="(min-width: 640px) 112px, 88px"
            className="object-contain p-2 mix-blend-multiply"
          />
        )}
      </Link>

      {/* Info */}
      <div className="flex min-w-0 flex-col items-start gap-1">
        <Link
          href={productHref(item)}
          className="line-clamp-2 text-sm font-semibold leading-snug transition hover:text-muted sm:text-base"
        >
          {item.name}
        </Link>
        {item.variant_name && (
          <p className="text-xs text-muted sm:text-sm">{item.variant_name}</p>
        )}
        {lowStock && (
          <p className="text-xs font-medium text-error">Only {item.stock_quantity} left</p>
        )}
        <button
          type="button"
          onClick={() => dispatch(removeFromCart(item.variant_id))}
          aria-label={`Remove ${item.name} from cart`}
          className="mt-1 flex cursor-pointer items-center gap-1 rounded text-xs text-muted transition hover:text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Trash2 size={14} aria-hidden="true" />
          Remove
        </button>
      </div>

      {/* Quantity + price: own row on mobile, inline columns on desktop */}
      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-divider pt-4 sm:contents">
        <div
          role="group"
          aria-label={`Quantity of ${item.name}`}
          className="flex h-10 w-32 items-center overflow-hidden rounded-lg bg-beige"
        >
          <button
            type="button"
            onClick={() => setQuantity(item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label="Decrease quantity"
            className={stepButton}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <output
            aria-live="polite"
            className="flex-1 text-center text-sm font-semibold tabular-nums"
          >
            {item.quantity}
          </output>
          <button
            type="button"
            onClick={() => setQuantity(item.quantity + 1)}
            disabled={item.quantity >= max}
            aria-label="Increase quantity"
            className={stepButton}
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-w-24 flex-col items-end text-right">
          {hasDiscount && (
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-error/100 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                -{discountPct}%
              </span>
              <span className="text-xs text-dusty-rose line-through tabular-nums">
                {formatPrice(lineOriginal as number)}
              </span>
            </div>
          )}
          <span
            className={`text-lg font-bold tabular-nums sm:text-xl ${hasDiscount ? 'text-error' : ''}`}
          >
            {formatPrice(lineTotal)}
          </span>
          {item.quantity > 1 && (
            <span className="text-xs text-muted tabular-nums">
              {formatPrice(item.price)} each
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export default CartItemCard;
