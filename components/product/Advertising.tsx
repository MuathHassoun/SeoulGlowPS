// components/product/Advertising.tsx
'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Flower2, Pause, Play, ShieldCheck, Sparkles, Star } from 'lucide-react';
import type { Product } from '@/types';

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

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-11 cursor-pointer place-items-center rounded-full border border-divider bg-surface transition-colors hover:bg-beige ${focusClass}`}
    >
      {children}
    </button>
  );
}

export default function Advertising({ products }: Props) {
  const slides = products.slice(0, MAX_SLIDES);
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
      <div
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
      >
        <div
          className="luxury-hero overflow-hidden"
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
              const rating = Math.round(product.rating ?? 0);
              const inStock = (product.stock_quantity ?? 0) > 0;

              return (
                <div
                  key={product.slug}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  inert={i !== current}
                  className="w-full shrink-0"
                >
                  <div className="mx-auto flex h-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-8 md:flex-row md:items-center md:gap-12 md:py-10 lg:px-12">
                    <div className="luxury-card relative aspect-4/3 w-full overflow-hidden rounded-3xl bg-surface md:order-last md:aspect-square md:max-w-120 md:flex-1">
                      {product.image_url ? (
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 480px"
                          className="object-contain p-4"
                          preload={i === 0}
                        />
                      ) : (
                        <p className="absolute inset-0 grid place-items-center font-display text-4xl">SeoulGlow</p>
                      )}
                      {sale !== null && (
                        <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-white">
                          -{Math.round(((product.price - sale) / product.price) * 100)}%
                        </span>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-col items-center gap-4 text-center md:flex-1 md:items-start md:text-left">
                      <h2
                        dir="auto"
                        className="font-display line-clamp-2 text-3xl leading-tight tracking-[-0.02em] sm:text-4xl lg:text-5xl"
                      >
                        {product.name}
                      </h2>

                      {product.description && (
                        <p dir="auto" className="line-clamp-2 max-w-lg text-sm leading-7 text-muted sm:text-base">
                          {product.description}
                        </p>
                      )}

                      {rating > 0 && (
                        <div className="flex gap-1" role="img" aria-label={`Rated ${rating} out of 5`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              aria-hidden="true"
                              className={`size-4.5 text-primary ${star <= rating ? 'fill-dusty-rose' : ''}`}
                            />
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 md:justify-start">
                        <p className="text-3xl font-semibold">{priceFormat.format(sale ?? product.price)}</p>
                        {sale !== null && (
                          <>
                            <del className="text-lg text-muted">{priceFormat.format(product.price)}</del>
                            <p className="text-sm font-semibold text-primary">
                              Save {priceFormat.format(product.price - sale)}
                            </p>
                          </>
                        )}
                      </div>

                      <p className={`text-sm font-semibold ${inStock ? 'text-success' : 'text-muted'}`}>
                        {inStock ? 'In stock' : 'Out of stock'}
                      </p>

                      <Link
                        href={`/product/${product.slug}`}
                        className={`brand-cta-shadow inline-flex min-h-12 w-full max-w-64 items-center justify-center rounded-full bg-primary px-8 font-semibold text-white transition-colors hover:bg-primary-hover ${focusClass}`}
                      >
                        {inStock ? 'Shop now' : 'View product'}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-3 py-3">
            <ControlButton label="Previous slide" onClick={() => go(-1)}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </ControlButton>

            <div className="flex items-center">
              {slides.map((product, i) => (
                <button
                  key={product.slug}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === current}
                  onClick={() => setIndex(i)}
                  className={`grid h-11 min-w-6 cursor-pointer place-items-center px-1 ${focusClass}`}
                >
                  <span
                    className={`h-2.5 rounded-full transition-all ${i === current ? 'w-6 bg-primary' : 'w-2.5 bg-dusty-rose'}`}
                  />
                </button>
              ))}
            </div>

            <ControlButton label="Next slide" onClick={() => go(1)}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </ControlButton>

            {!reducedMotion && (
              <ControlButton
                label={stopped ? 'Start slideshow' : 'Pause slideshow'}
                onClick={() => setStopped((value) => !value)}
              >
                {stopped ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
              </ControlButton>
            )}
          </div>
        )}
      </div>

      <ul className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-divider border-y border-divider px-4 py-4 text-muted">
        {perks.map(({ label, Icon }) => (
          <li key={label} className="flex flex-col items-center gap-1.5 px-2 text-center text-xs sm:flex-row sm:justify-center sm:gap-2.5 sm:text-sm">
            <Icon className="size-5 text-primary" strokeWidth={1.5} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}