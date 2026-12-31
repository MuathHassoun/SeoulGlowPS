// components/category/CategoryCarousel.tsx
'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import CategoryCard from './CategoryCard';

interface CategoryItem {
  slug: string;
  name: string;
  image_url?: string | null;
}

interface Props {
  categories: CategoryItem[];
  seeMoreHref?: string;
}

const AUTOPLAY_MS = 4000;
const QUERIES = ['(min-width: 768px)', '(min-width: 1280px)'];

function subscribe(onChange: () => void) {
  const list = QUERIES.map((q) => window.matchMedia(q));
  list.forEach((mq) => mq.addEventListener('change', onChange));
  return () => list.forEach((mq) => mq.removeEventListener('change', onChange));
}

const getSnapshot = () => {
  if (window.matchMedia(QUERIES[1]).matches) return 8;
  return window.matchMedia(QUERIES[0]).matches ? 5 : 3;
};
const getServerSnapshot = () => 8;

function usePerPage() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default function CategoryCarousel({ categories, seeMoreHref }: Props) {
  const perPage = usePerPage();
  if (categories.length === 0) return null;

  return <Slider key={perPage} categories={categories} perPage={perPage} seeMoreHref={seeMoreHref} />;
}

function Slider({ categories, perPage, seeMoreHref }: Props & { perPage: number }) {
  const items: (CategoryItem | 'more')[] = seeMoreHref ? [...categories, 'more'] : categories;

  const pages: (CategoryItem | 'more')[][] = [];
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
    const id = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(id);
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
    const width = event.currentTarget.clientWidth;
    const threshold = Math.min(120, Math.max(48, width * 0.12));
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
      <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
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
    'absolute top-12 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 shadow transition hover:bg-primary-hover hover:text-white md:top-16 md:size-10';

  return (
    <section aria-labelledby="categories-heading" aria-roledescription="carousel" className="py-3 sm:py-4">
      {/* Header */}
      <div className="mx-auto max-w-375 px-4 sm:px-15 xl:px-0">
        <div className="relative mb-3 flex items-center justify-between border-b border-divider pb-2">
          <h2 id="categories-heading" className="text-xl font-medium tracking-tight sm:text-2xl">
            Featured categories
          </h2>
          <span aria-hidden className="absolute -bottom-px left-0 h-0.75 w-12 rounded-full bg-primary sm:w-24" />
          {dots && <div className="hidden md:flex">{dots}</div>}
        </div>
      </div>

      {/* Slider */}
      <div
        className="relative mx-auto max-w-375 px-11 sm:px-15 xl:px-0"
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
        <div className="touch-pan-y cursor-grab overflow-hidden active:cursor-grabbing">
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
                className="grid w-full shrink-0 grid-cols-3 content-start gap-2 py-1 md:grid-cols-5 md:gap-3 xl:grid-cols-8"
              >
                {page.map((c) =>
                  c === 'more' ? (
                    <Link
                      key="more"
                      href={seeMoreHref!}
                      className="group mx-auto flex w-full max-w-32 flex-col items-center gap-2 rounded-2xl p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="grid size-20 place-items-center rounded-full border border-dashed border-primary/40 text-primary transition duration-300 group-hover:-translate-y-1 group-hover:border-primary motion-reduce:transition-none md:size-28">
                        <ArrowUpRight aria-hidden className="size-6 rtl:-scale-x-100" />
                      </span>
                      <span className="font-display text-sm font-semibold text-text group-hover:text-primary sm:text-base">
                        See more
                      </span>
                    </Link>
                  ) : (
                    <CategoryCard
                      key={c.slug}
                      name={c.name}
                      slug={c.slug}
                      image_url={c.image_url}
                      href={`/category/${c.slug}`}
                    />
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

      {/* Small devices: dots centered at the bottom */}
      {dots && <div className="mt-3 flex justify-center md:hidden">{dots}</div>}
    </section>
  );
}