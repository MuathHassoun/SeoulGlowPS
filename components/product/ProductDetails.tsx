// components/product/ProductDetails.tsx
'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bookmark, Check, ChevronDown, Minus, Plus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';
import { useToggleWishlist, useWishlisted } from '@/store/useWishlist';
import ProductGallery from './ProductGallery';
import type { Product, ProductImage, ProductSpec, ProductVariant } from '@/types';

interface Props {
  product: Product;
  images: ProductImage[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  reviewsSlot: ReactNode;
}

const COLORS: Record<string, string> = {
  silver: '#e5e5e5', gold: '#f5d9b8', 'midnight green': '#4e5851', green: '#4e5851',
  'space gray': '#535150', 'space grey': '#535150', gray: '#6b7280', grey: '#6b7280',
  black: '#111827', white: '#f5f5f5', blue: '#3b82f6', red: '#ef4444',
  pink: '#f9a8d4', purple: '#a855f7', yellow: '#facc15', orange: '#fb923c',
};

const isColorKey = (key: string) => ['color', 'colour'].includes(key.toLowerCase());
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const stepClass = `grid size-11 cursor-pointer place-items-center rounded-full hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${focusRing}`;

function formatProductPrice(value: number, currency = 'ILS') {
  return new Intl.NumberFormat('en-IL', { style: 'currency', currency }).format(value);
}

function Fold({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-b border-divider">
      <summary className={`flex cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden ${focusRing}`}>
        {title}
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

export default function ProductDetails({ product, images, specs, variants, reviewsSlot }: Props) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const gallery = useMemo(() => {
    const urls = images.map((i) => i.image_url);
    if (!urls.length && product.image_url) urls.push(product.image_url);
    return urls;
  }, [images, product.image_url]);

  const optionGroups = useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const v of variants) {
      for (const [key, value] of Object.entries(v.options)) {
        const list = groups.get(key) ?? [];
        if (!list.includes(value)) list.push(value);
        groups.set(key, list);
      }
    }
    return Array.from(groups.entries());
  }, [variants]);

  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(optionGroups.map(([key, values]) => [key, values[0]]))
  );
  const activeVariant = useMemo(
    () =>
      variants.find((v) => Object.entries(selected).every(([k, val]) => v.options[k] === val)) ??
      variants[0] ??
      null,
    [variants, selected]
  );
  const variantId = activeVariant?.variant_id ?? product.variant_id ?? 0;
  const currency = activeVariant?.currency ?? product.currency ?? 'ILS';
  const displayName = product.name_ar || product.name;
  const secondaryName = product.name_en && product.name_en !== displayName ? product.name_en : null;
  const netValue = activeVariant?.net_content_value ?? product.net_content_value;
  const netUnit = activeVariant?.net_content_unit ?? product.net_content_unit;
  const packCount = activeVariant?.pack_count ?? product.pack_count;
  const contentLabel = netValue && netUnit ? `${netValue} ${netUnit}` : packCount ? `${packCount} pieces` : null;
  const inCart = useAppSelector(
    (s) => s.cart.cartItems.find((i) => i.variant_id === variantId)?.quantity ?? 0
  );
  const wishlisted = useWishlisted(product.product_id);
  const toggleWishlist = useToggleWishlist();
  const [added, setAdded] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const basePrice = activeVariant?.price ?? product.price;
  const baseDiscount = activeVariant ? activeVariant.discount_price : product.discount_price;
  const hasDiscount = baseDiscount !== null && baseDiscount !== undefined && baseDiscount < basePrice;
  const price = hasDiscount ? (baseDiscount as number) : basePrice;
  const discountPct = hasDiscount ? Math.round((1 - price / basePrice) * 100) : 0;
  const stock = activeVariant?.stock_quantity ?? product.stock_quantity ?? 0;
  const inStock = stock > 0;
  const remaining = Math.max(stock - inCart, 0);
  const canAddMore = remaining > 0;

  const handleAdd = () => {
    if (!inStock || !canAddMore) return;
    dispatch(
      addToCart({
        variant_id: variantId,
        variant_name: activeVariant?.variant_name ?? null,
        product_id: product.product_id,
        name: product.name,
        slug: product.slug,
        price,
        original_price: hasDiscount ? basePrice : null,
        image_url: product.image_url ?? gallery[0] ?? '',
        stock_quantity: stock,
        quantity: Math.min(inCart + quantity, stock),
      })
    );
    setQuantity(1);
    setAdded(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setAdded(false), 1800);
  };

  const ctaLabel = !inStock ? 'Out of stock' : !canAddMore ? 'Max quantity in cart' : added ? 'Added to cart' : 'Add to cart';
  const ctaDisabled = !inStock || !canAddMore;
  const stockLabel = !inStock ? 'Currently unavailable' : stock <= 5 ? 'Limited availability' : 'In stock';
  const stockTone = !inStock ? 'bg-error/100' : stock <= 5 ? 'bg-warning/100' : 'bg-success';
  const ctaClass = `h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

  return (
    <div className="mx-auto w-full max-w-375">
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-2 text-xs text-muted">
        <button type="button" onClick={() => router.back()} className={`inline-flex cursor-pointer items-center gap-1 rounded hover:text-text ${focusRing}`}>
          <ArrowLeft className="size-3.5" aria-hidden />
          Back
        </button>
        <span aria-hidden className="text-dusty-rose">/</span>
        <span className="truncate text-text" aria-current="page" dir="auto">{displayName}</span>
      </nav>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <ProductGallery images={gallery} name={displayName} badge={hasDiscount ? `-${discountPct}%` : undefined} />

        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-xs text-muted">
                {product.brand_name && <span className="font-semibold uppercase tracking-[0.12em] text-primary">{product.brand_name}</span>}
                {product.category_name && <span className="ms-2">{product.category_name}</span>}
              </p>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wishlisted}
                className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-divider transition hover:bg-beige ${focusRing}`}
              >
                <Bookmark className={`size-4 ${wishlisted ? 'fill-text' : ''}`} />
              </button>
            </div>
            <h1 className="text-balance text-xl font-semibold tracking-tight sm:text-2xl" dir="auto">{displayName}</h1>
            {secondaryName && <p className="mt-0.5 text-xs text-muted" dir="auto">{secondaryName}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-divider py-3">
            <p className={`text-2xl font-semibold tabular-nums ${hasDiscount ? 'text-error' : ''}`}>
              {formatProductPrice(price, currency)}
            </p>
            {hasDiscount && (
              <p className="text-sm text-dusty-rose line-through tabular-nums">{formatProductPrice(basePrice, currency)}</p>
            )}
            {contentLabel && <span className="rounded-full bg-beige px-2.5 py-1 text-xs">{contentLabel}</span>}
            <p className="ms-auto flex items-center gap-1.5 text-xs text-muted">
              <span className={`size-2 rounded-full ${stockTone}`} aria-hidden />
              {stockLabel}
            </p>
          </div>

          {optionGroups.map(([key, values]) => (
            <fieldset key={key}>
              <legend className="mb-2 text-xs">
                <span className="capitalize text-muted">{key}</span>
                <span className="ms-2 font-semibold">{selected[key]}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const active = selected[key] === value;
                  const color = isColorKey(key);
                  return (
                    <button
                      key={value}
                      type="button"
                      title={color ? value : undefined}
                      aria-label={color ? value : undefined}
                      aria-pressed={active}
                      onClick={() => setSelected((s) => ({ ...s, [key]: value }))}
                      className={
                        color
                          ? `size-8 cursor-pointer rounded-full ring-offset-2 transition ${focusRing} ${active ? 'ring-2 ring-primary' : 'ring-1 ring-divider hover:ring-input-border'}`
                          : `min-h-9 cursor-pointer rounded-full border px-3.5 text-xs transition ${focusRing} ${active ? 'border-primary bg-primary text-white' : 'border-divider bg-surface hover:border-input-border'}`
                      }
                      style={color ? { backgroundColor: COLORS[value.toLowerCase()] ?? value } : undefined}
                    >
                      {color ? null : value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="flex items-center gap-2">
            {inStock && (
              <div role="group" aria-label="Quantity" className="inline-flex items-center rounded-full border border-divider">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className={stepClass}>
                  <Minus className="size-4" />
                </button>
                <span className="w-7 text-center text-sm font-medium tabular-nums" aria-live="polite">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => Math.min(Math.max(remaining, 1), q + 1))} disabled={quantity >= remaining} aria-label="Increase quantity" className={stepClass}>
                  <Plus className="size-4" />
                </button>
              </div>
            )}
            <button type="button" onClick={handleAdd} disabled={ctaDisabled} className={`hidden lg:flex ${ctaClass}`}>
              {added && <Check className="size-4" aria-hidden />}
              {ctaLabel}
            </button>
          </div>
          {inCart > 0 && <p className="-mt-2 text-xs text-muted">{inCart} already in your cart</p>}

          <div className="border-t border-divider">
            {product.description && (
              <Fold title="About this product" open>
                <p className="max-w-prose text-sm leading-6 text-muted" dir="auto">{product.description}</p>
              </Fold>
            )}
            {specs.length > 0 && (
              <Fold title="Product details">
                <dl>
                  {specs.map((spec) => (
                    <div key={spec.spec_id} className="flex justify-between gap-4 py-1.5 text-sm">
                      <dt className="shrink-0 text-muted">{spec.spec_key}</dt>
                      <dd className="wrap-break-word text-end font-medium">{spec.spec_value}</dd>
                    </div>
                  ))}
                </dl>
              </Fold>
            )}
          </div>
        </div>
      </section>

      {/* Reviews (streamed from the page via Suspense) */}
      <section aria-labelledby="reviews-heading" className="mt-10 pb-24 lg:pb-0">
        <h2 id="reviews-heading" className="mb-4 text-lg font-semibold sm:text-xl">Reviews</h2>
        {reviewsSlot}
      </section>

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-divider bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-4">
          <p className={`text-lg font-semibold tabular-nums ${hasDiscount ? 'text-error' : ''}`}>
            {formatProductPrice(price, currency)}
          </p>
          <button type="button" onClick={handleAdd} disabled={ctaDisabled} className={`flex ${ctaClass}`}>
            {added && <Check className="size-4" aria-hidden />}
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}