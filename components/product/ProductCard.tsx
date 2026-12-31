// components/product/ProductCard.tsx
'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bookmark, Minus, Plus, Star } from 'lucide-react';
import type { Product } from '@/types';
import { useToggleWishlist, useWishlisted } from '@/store/useWishlist';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removeFromCart, updateQuantity } from '@/store/slices/cartSlice';
import { productHref } from '@/lib/product-links';

const COUNTER_MS = 3000;

interface Props {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
}

function formatPrice(value: number, currency = 'ILS') {
  return new Intl.NumberFormat('en-IL', { style: 'currency', currency }).format(value);
}

export default function ProductCard({ product, onAddToCart, onToggleWishlist }: Props) {
  const wishlisted = useWishlisted(product.product_id);
  const toggleWishlist = useToggleWishlist();
  const hasDiscount =
    product.discount_price !== null &&
    product.discount_price !== undefined &&
    product.discount_price < product.price;
  const price = hasDiscount ? (product.discount_price as number) : product.price;
  const stock = product.stock_quantity ?? 0;
  const inStock = stock > 0;
  const displayName = product.name_ar || product.name;
  const secondaryName = product.name_en && product.name_en !== displayName ? product.name_en : null;
  const contentLabel = product.net_content_value && product.net_content_unit
    ? `${product.net_content_value} ${product.net_content_unit}`
    : product.pack_count
      ? `${product.pack_count} pcs`
      : null;

  const dispatch = useAppDispatch();
  const variantId = product.variant_id;
  const qty = useAppSelector(
    (s) => s.cart.cartItems.find((i) => i.variant_id === variantId)?.quantity ?? 0
  );

  const [counterOpen, setCounterOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopTimer = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const startTimer = useCallback(() => {
    stopTimer();
    timer.current = setTimeout(() => setCounterOpen(false), COUNTER_MS);
  }, [stopTimer]);
  useEffect(() => stopTimer, [stopTimer]);

  const handleAdd = () => {
    onAddToCart?.(product);
    setCounterOpen(true);
    startTimer();
  };

  const handleStep = (next: number) => {
    if (variantId === undefined) return;
    if (next < 1) {
      dispatch(removeFromCart(variantId));
      stopTimer();
      setCounterOpen(false);
      return;
    }
    dispatch(updateQuantity({ variant_id: variantId, quantity: next }));
    startTimer();
  };

  const showCounter = counterOpen && qty > 0;
  const stepBtn =
    'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <article className="group flex h-full w-full flex-col rounded-2xl border border-divider bg-surface p-1.5 text-text transition duration-300 hover:shadow-lg">
      <div className="relative">
        <Link href={productHref(product)} className="block">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-linear-to-br from-[#fff8f6] via-background to-[#f7e9e9]">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={displayName}
                fill
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px"
                className={`object-contain p-3 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none ${inStock ? '' : 'opacity-50'}`}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-base font-semibold text-primary">SeoulGlow</span>
            )}
          </div>
        </Link>

        {hasDiscount && (
          <span className="pointer-events-none absolute inset-s-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white sm:text-xs">
            -{Math.round((1 - price / product.price) * 100)}%
          </span>
        )}

        <button
          type="button"
          onClick={() => (onToggleWishlist ?? toggleWishlist)(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
          className="absolute inset-e-1.5 top-1.5 grid size-9 cursor-pointer place-items-center rounded-full bg-surface/90 shadow-sm transition hover:bg-primary-hover hover:text-white"
        >
          <Bookmark className={`size-4 ${wishlisted ? 'fill-text' : ''}`} />
        </button>

        {/* زر الإضافة على حافة الصورة، وبيتمدد لعدّاد */}
        <div className="absolute -bottom-5 inset-e-1.5 rounded-full border-4 border-surface bg-surface">
          {!inStock ? (
            <span className="block rounded-full bg-beige px-3 py-2 text-xs font-semibold text-muted">Sold out</span>
          ) : showCounter ? (
            <div
              role="group"
              aria-label="Quantity in cart"
              onMouseEnter={stopTimer}
              onMouseLeave={startTimer}
              className="flex items-center rounded-full bg-primary text-white"
            >
              <button type="button" onClick={() => handleStep(qty - 1)} aria-label={qty <= 1 ? 'Remove from cart' : 'Decrease quantity'} className={stepBtn}>
                <Minus className="size-4" />
              </button>
              <output aria-live="polite" className="min-w-6 text-center text-sm font-semibold tabular-nums">{qty}</output>
              <button type="button" onClick={() => handleStep(qty + 1)} disabled={qty >= stock} aria-label="Increase quantity" className={stepBtn}>
                <Plus className="size-4" />
              </button>
            </div>
          ) : (
            <button type="button" onClick={handleAdd} aria-label={`Add ${displayName} to bag`} className={`${stepBtn} bg-primary text-white`}>
              <Plus className="size-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-6">
        <div className="flex h-4 items-center justify-between gap-2 text-[11px] text-muted">
          <span className="truncate font-semibold">{product.brand_name}</span>
          {(product.num_reviews ?? 0) > 0 && (
            <span className="flex shrink-0 items-center gap-1" aria-label={`Rated ${product.rating ?? 0} out of 5, ${product.num_reviews} reviews`}>
              <Star aria-hidden className="size-3 fill-dusty-rose text-primary" />
              {(product.rating ?? 0).toFixed(1)} ({product.num_reviews})
            </span>
          )}
        </div>

        <Link href={productHref(product)} className="mt-1 block">
          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 transition group-hover:text-primary" dir="auto">
            {displayName}
          </h3>
        </Link>
        {secondaryName && <p className="line-clamp-1 text-[11px] text-muted" dir="auto">{secondaryName}</p>}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-1.5">
          <span className={`text-base font-bold ${hasDiscount ? 'text-error' : ''}`}>{formatPrice(price, product.currency)}</span>
          {hasDiscount && (
            <span className="text-xs text-dusty-rose line-through">{formatPrice(product.price, product.currency)}</span>
          )}
          {contentLabel && <span className="ms-auto text-[11px] text-muted">{contentLabel}</span>}
        </div>
      </div>
    </article>
  );
}
