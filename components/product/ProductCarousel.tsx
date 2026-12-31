// components/product/ProductCarousel.tsx
'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';
import SeeMoreCard from '../common/cards/SeeMoreCard';
import type { Product } from '@/types';

interface Props {
  id: string;
  title: string;
  products: Product[];
  align?: 'left' | 'center';
  className?: string;
  seeMoreHref?: string;
}

const AUTOPLAY_MS = 4000;
const SM = '(min-width: 640px)';
const LG = '(min-width: 1024px)';

function subscribe(onChange: () => void) {
  const sm = window.matchMedia(SM);
  const lg = window.matchMedia(LG);
  sm.addEventListener('change', onChange);
  lg.addEventListener('change', onChange);
  return () => {
    sm.removeEventListener('change', onChange);
    lg.removeEventListener('change', onChange);
  };
}

const getSnapshot = () =>
  window.matchMedia(LG).matches ? 5 : window.matchMedia(SM).matches ? 3 : 2;
const getServerSnapshot = () => 5;

function usePerPage() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default function ProductCarousel(props: Props) {
  const perPage = usePerPage();
  if (props.products.length === 0) return null;

  return <Slider key={perPage} perPage={perPage} {...props} />;
}

function Slider({
  id,
  title,
  products,
  align = 'left',
  className = '',
  seeMoreHref,
  perPage,
}: Props & { perPage: number }) {
  const centered = align === 'center';
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.cart.cartItems);

  const handleAddToCart = (product: Product) => {
    const stock = product.stock_quantity ?? 0;
    if (stock <= 0 || product.variant_id === undefined) return;
    const variantId = product.variant_id;
    const inCart = cartItems.find((i) => i.variant_id === variantId)?.quantity ?? 0;
    const hasDiscount =
      product.discount_price !== null &&
      product.discount_price !== undefined &&
      product.discount_price < product.price;

    dispatch(
      addToCart({
        variant_id: variantId,
        product_id: product.product_id,
        name: product.name,
        slug: product.slug,
        price: hasDiscount ? (product.discount_price as number) : product.price,
        original_price: hasDiscount ? product.price : null,
        image_url: product.image_url ?? '',
        stock_quantity: stock,
        quantity: Math.min(inCart + 1, stock),
      })
    );
  };

  const items: (Product | 'more')[] = seeMoreHref ? [...products, 'more'] : products;

  const pages: (Product | 'more')[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }
  const count = pages.length;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragOffsetRef = useRef(0);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const didDrag = useRef(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    if (paused || dragging || count <= 1) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, dragging, count, next]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (count <= 1 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    dragStart.current = { x: event.clientX, y: event.clientY };
    didDrag.current = false;
    dragOffsetRef.current = 0;
    setDragOffset(0);
    setDragging(true);
    const target = event.target instanceof Element
      ? event.target.closest('a, button') ?? event.currentTarget
      : event.currentTarget;
    target.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const dx = event.clientX - dragStart.current.x;
    const dy = event.clientY - dragStart.current.y;
    if (!didDrag.current && Math.abs(dy) > Math.abs(dx) + 8) {
      dragStart.current = null;
      setDragging(false);
      dragOffsetRef.current = 0;
      setDragOffset(0);
      return;
    }
    if (Math.abs(dx) > 7) didDrag.current = true;
    if (didDrag.current) {
      dragOffsetRef.current = dx;
      setDragOffset(dx);
    }
  };

  const finishPointer = (event: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
    if (!dragStart.current) return;
    const threshold = Math.min(120, Math.max(48, event.currentTarget.clientWidth * 0.12));
    const finalOffset = dragOffsetRef.current;
    if (!cancelled && Math.abs(finalOffset) >= threshold) {
      if (finalOffset < 0) next();
      else prev();
    }
    dragStart.current = null;
    setDragging(false);
    dragOffsetRef.current = 0;
    setDragOffset(0);
  };

  const dots =
    count > 1 ? (
      <div className="flex items-center gap-1.5" role="tablist" aria-label={`${title} slides`}>
        {pages.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2 cursor-pointer rounded-full transition-all ${
              i === index ? 'w-5 bg-primary' : 'w-2 bg-rose-blush hover:bg-dusty-rose'
            }`}
          />
        ))}
      </div>
    ) : null;

  const arrowClass =
    'absolute top-[33%] flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 shadow transition hover:bg-primary-hover hover:text-white md:size-10';

  return (
    <section
      aria-labelledby={id}
      aria-roledescription="carousel"
      className={`py-3 sm:py-4 ${className}`}
    >
      {/* Header */}
      <div className="mx-auto max-w-375 px-4 sm:px-15 xl:px-0">
        <div
          className={`relative mb-3 flex items-center border-b border-divider pb-2 ${
            centered ? 'justify-center' : 'justify-between'
          }`}
        >
          <h2 id={id} className="text-xl font-medium tracking-tight sm:text-2xl">
            {title}
          </h2>

          <span
            aria-hidden
            className={`absolute -bottom-px h-0.75 w-12 rounded-full bg-primary sm:w-24 ${
              centered ? 'left-1/2 -translate-x-1/2' : 'left-0'
            }`}
          />

          {/* Top rated: dots in the header from md up (small devices use the bottom row) */}
          {!centered && dots && <div className="hidden md:flex">{dots}</div>}
        </div>
      </div>

      {/* Slider */}
      <div
        className="relative mx-auto max-w-375 px-4 sm:px-15 xl:px-0"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finishPointer(event)}
        onPointerCancel={(event) => finishPointer(event, true)}
        onClickCapture={(event) => {
          if (!didDrag.current) return;
          event.preventDefault();
          event.stopPropagation();
          didDrag.current = false;
        }}
      >
        <div className="touch-pan-y cursor-grab overflow-hidden py-2 active:cursor-grabbing">
          <div
            className={`flex ${dragging ? '' : 'transition-transform duration-500 ease-out motion-reduce:transition-none'}`}
            style={{ transform: `translateX(calc(-${index * 100}% + ${dragOffset}px))` }}
          >
            {pages.map((page, p) => (
              <div
                key={p}
                role="group"
                aria-roledescription="slide"
                aria-label={`${p + 1} of ${count}`}
                aria-hidden={p !== index}
                inert={p !== index}
                className="grid w-full shrink-0 grid-cols-2 content-start gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5"
              >
                {page.map((item) =>
                  item === 'more' ? (
                    <SeeMoreCard key="more" href={seeMoreHref!} />
                  ) : (
                    <ProductCard key={item.slug} product={item} onAddToCart={handleAddToCart} />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Arrows */}
        {count > 1 && (
          <>
            <button type="button" onClick={prev} aria-label="Previous slide" className={`${arrowClass} left-1 sm:left-3 xl:-left-5`}>
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={next} aria-label="Next slide" className={`${arrowClass} right-1 sm:right-3 xl:-right-5`}>
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom dots: always for Featured products, only below md for Top rated */}
      {dots && (
        <div className={`mt-3 flex justify-center ${centered ? '' : 'md:hidden'}`}>{dots}</div>
      )}
    </section>
  );
}