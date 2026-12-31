// components/product/Advertising.tsx
'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Flower2, Pause, Play, ShieldCheck, Sparkles, Star } from 'lucide-react';
import type { Product } from '@/types';
import { productHref } from '@/lib/product-links';

interface Props {
  products: Product[];
}

const AUTOPLAY_MS = 5000;
const MAX_SLIDES = 5;
const SWIPE_PX = 50;

const priceFormat = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });

const perks = [
  { label: 'Seoul inspired', Icon: Flower2 },
  { label: 'Curated with care', Icon: Sparkles },
  { label: 'Secure checkout', Icon: ShieldCheck },
];

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};

export default function Advertising({ products }: Props) {
  // المنتجات المتوفرة أولاً
  const slides = [...products]
    .sort((a, b) => Number((b.stock_quantity ?? 0) > 0) - Number((a.stock_quantity ?? 0) > 0))
    .slice(0, MAX_SLIDES);
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const touchX = useRef<number | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );

  const current = count ? index % count : 0;
  const go = (step: number) => setIndex((current + step + count) % count);
  const autoplay = !stopped && !hovered && !focused && !reducedMotion && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const id = setTimeout(() => setIndex((current + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [autoplay, current, count]);

  if (count === 0) return null;

  return (
    <section className="w-full bg-background text-text" aria-roledescription="carousel" aria-label="Featured deals">
      <style>{'@keyframes ad-ring { from { stroke-dashoffset: 100 } to { stroke-dashoffset: 0 } }'}</style>

      <div
        className="mx-auto max-w-375 px-4 pt-3 sm:px-15 xl:px-0"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
      >
        <div
          className="luxury-hero overflow-hidden rounded-3xl border border-divider"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const distance = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (count > 1 && Math.abs(distance) > SWIPE_PX) go(distance < 0 ? 1 : -1);
          }}
        >
          <div
            className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${current * 100}%)` }}
          >
            {slides.map((product, i) => {
              const sale =
                product.discount_price != null && product.discount_price < product.price
                  ? product.discount_price
                  : null;
              const rating = product.rating ?? 0;
              const inStock = (product.stock_quantity ?? 0) > 0;

              const contentLabel =
                product.net_content_value && product.net_content_unit
                  ? `${product.net_content_value} ${product.net_content_unit}`
                  : null;

              return (
                <div
                  key={product.slug}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  inert={i !== current}
                  className="grid w-full shrink-0 grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-4 p-4 sm:gap-x-8 sm:p-6 lg:min-h-80 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-14"
                >
                  {/* الاسم والزر */}
                  <div className="flex min-w-0 flex-col items-start gap-3 text-start">
                    {product.brand_name && (
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{product.brand_name}</p>
                    )}
                    <h2 dir="auto" className="font-display line-clamp-3 text-xl leading-tight sm:text-3xl lg:text-4xl">
                      {product.name}
                    </h2>
                    {product.description && (
                      <p dir="auto" className="line-clamp-2 hidden max-w-sm text-sm leading-6 text-muted sm:block">
                        {product.description}
                      </p>
                    )}
                    <Link
                      href={productHref(product)}
                      className={`brand-cta-shadow inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${focusClass}`}
                    >
                      {inStock ? 'Shop now' : 'View product'}
                      <ArrowUpRight aria-hidden className="size-4" />
                    </Link>
                  </div>

                  {/* المنتج وحوله دوائر متموجة */}
                  <div className="relative grid size-36 place-items-center sm:size-64 lg:size-72">
                    <span aria-hidden className="absolute inset-0 rounded-full border border-primary/10" />
                    <span aria-hidden className="absolute inset-[7%] rounded-full border border-primary/20" />
                    <div className="luxury-card relative size-[84%] overflow-hidden rounded-full bg-surface">
                      {product.image_url ? (
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 128px, 256px"
                          className="object-contain p-3 sm:p-6"
                          preload={i === 0}
                        />
                      ) : (
                        <p className="absolute inset-0 grid place-items-center font-display text-lg">SeoulGlow</p>
                      )}
                    </div>
                    {sale !== null && (
                      <span className="absolute inset-s-0 top-1 grid size-12 -rotate-12 place-items-center rounded-full bg-primary text-xs font-bold text-white sm:size-16 sm:text-base">
                        -{Math.round(((product.price - sale) / product.price) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* بطاقة السعر */}
                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-divider bg-surface/80 px-4 py-3 backdrop-blur lg:col-span-1 lg:w-64 lg:flex-col lg:items-stretch lg:justify-self-end lg:p-5">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-2xl font-semibold lg:text-3xl">{priceFormat.format(sale ?? product.price)}</span>
                      {sale !== null && <del className="text-sm text-muted">{priceFormat.format(product.price)}</del>}
                    </p>
                    <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs lg:flex-col lg:gap-0 lg:divide-y lg:divide-divider lg:border-t lg:border-divider">
                      <div className="flex justify-between gap-2 lg:py-2">
                        <dt className="text-muted">Availability</dt>
                        <dd className={`font-semibold ${inStock ? 'text-success' : 'text-muted'}`}>
                          {inStock ? 'In stock' : 'Out of stock'}
                        </dd>
                      </div>
                      {contentLabel && (
                        <div className="flex justify-between gap-2 lg:py-2">
                          <dt className="text-muted">Size</dt>
                          <dd className="font-semibold">{contentLabel}</dd>
                        </div>
                      )}
                      {rating > 0 && (
                        <div className="flex justify-between gap-2 lg:py-2">
                          <dt className="text-muted">Rating</dt>
                          <dd className="flex items-center gap-1 font-semibold">
                            <Star aria-hidden className="size-3.5 fill-dusty-rose text-primary" />
                            {rating.toFixed(1)}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-1 py-2 sm:gap-2">
            {slides.map((product, i) => {
              const active = i === current;
              return (
                <button
                  key={product.slug}
                  type="button"
                  aria-label={`Go to slide ${i + 1}: ${product.name}`}
                  aria-current={active}
                  onClick={() => setIndex(i)}
                  className={`relative grid size-12 cursor-pointer place-items-center rounded-full transition ${focusClass} ${active ? '' : 'opacity-60 hover:opacity-100'}`}
                >
                  <span className="relative block size-9 overflow-hidden rounded-full border border-divider bg-surface">
                    {product.image_url && (
                      <Image src={product.image_url} alt="" fill sizes="36px" className="object-contain p-1" />
                    )}
                  </span>
                  {active && (
                    <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 -rotate-90 text-primary">
                      <circle
                        cx="24"
                        cy="24"
                        r="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        pathLength={100}
                        strokeDasharray={100}
                        style={autoplay ? { animation: `ad-ring ${AUTOPLAY_MS}ms linear forwards` } : undefined}
                      />
                    </svg>
                  )}
                </button>
              );
            })}

            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setStopped((value) => !value)}
                aria-label={stopped ? 'Start slideshow' : 'Pause slideshow'}
                className={`ms-1 grid size-9 cursor-pointer place-items-center rounded-full border border-divider bg-surface transition-colors hover:bg-beige ${focusClass}`}
              >
                {stopped ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
              </button>
            )}
          </div>
        )}
      </div>

      <ul className="mx-auto flex max-w-375 items-center justify-between gap-2 border-y border-divider px-4 py-2.5 text-muted sm:justify-center sm:gap-10">
        {perks.map(({ label, Icon }) => (
          <li key={label} className="flex items-center gap-1.5 text-[11px] sm:text-xs">
            <Icon className="size-4 shrink-0 text-primary" strokeWidth={1.5} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
