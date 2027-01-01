// app/page.tsx
import { Suspense } from 'react';
import Advertising from '@/components/product/Advertising';
import HomeAdPlacements from '@/components/ads/HomeAdPlacements';
import CategoryCarousel from '@/components/category/CategoryCarousel';
import ProductCarousel from '@/components/product/ProductCarousel';
import { getAllFacets, getDiscountedProducts, getProducts, getTopRatedProducts } from '@/lib/products';
import { getCategories } from '@/lib/categories';
import CategoryLandingCard from '@/components/category/CategoryLandingCard';
import Link from 'next/link';

const HOME_CATEGORIES_LIMIT = 7;
const HOME_PRODUCTS_LIMIT = 15;
const HOME_TOP_RATE_PRODUCTS = 7;

const categoriesGrid =
  'mx-auto grid max-w-[1500px] grid-cols-1 gap-2 px-4 sm:grid-cols-1 sm:gap-3 sm:px-15 md:grid-cols-4 md:px-15 lg:grid-cols-4 xl:px-0';
const productsGrid =
  'mx-auto grid max-w-[1500px] grid-cols-1 gap-2 px-4 sm:grid-cols-1 sm:gap-3 sm:px-15 md:px-15 lg:grid-cols-4 xl:grid-cols-4 xl:px-0';

interface SectionProps {
  id: string;
  title: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

function Section({ id, title, align = 'left', action, className = '', children }: SectionProps) {
  const centered = align === 'center';

  return (
    <section aria-labelledby={id} className={`py-4 sm:py-6 ${className}`}>
      <div className="mx-auto max-w-[1500px] px-4 sm:px-15 md:px-15 xl:px-0">
        <div
          className={`relative mb-4 flex items-center border-b border-divider pb-3 ${
            centered ? 'justify-center' : 'justify-between'
          }`}
        >
          <h2 id={id} className="text-2xl font-medium tracking-tight sm:text-3xl">
            {title}
          </h2>

          <span
            aria-hidden
            className={`absolute -bottom-px h-[4px] w-12 rounded-full bg-primary sm:w-35 ${
              centered ? 'left-1/2 -translate-x-1/2' : 'left-0'
            }`}
          />

          {action ? (
            <div className={centered ? 'absolute right-0 top-0' : ''}>{action}</div>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function AdvertisingFallback() {
  return <div className="min-h-[300px] w-full animate-pulse bg-beige md:min-h-[400px]" />;
}

function GridFallback({
  id,
  title,
  count,
  className,
  aspect,
  align,
  sectionClassName,
}: {
  id: string;
  title: string;
  count: number;
  className: string;
  aspect: string;
  align?: 'left' | 'center';
  sectionClassName?: string;
}) {
  return (
    <Section id={id} title={title} align={align} className={sectionClassName}>
      <div className={className}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`${aspect} animate-pulse rounded-2xl bg-beige`} />
        ))}
      </div>
    </Section>
  );
}

async function HomeAdvertising() {
  const featured = await getDiscountedProducts(5);
  const picks = featured.length ? featured : await getProducts(1);
  if (!picks.length) return null;
  return <Advertising products={picks} />;
}

async function HomeCategories() {
  const categories = await getCategories('leaf', HOME_CATEGORIES_LIMIT + 1);
  if (!categories.length) return null;

  return (
    <CategoryCarousel
      categories={categories.slice(0, HOME_CATEGORIES_LIMIT)}
      seeMoreHref={categories.length > HOME_CATEGORIES_LIMIT ? '/categories' : undefined}
    />
  );
}

async function HomeProducts() {
  const products = await getProducts(HOME_PRODUCTS_LIMIT + 1);
  if (!products.length) return null;

  return (
    <ProductCarousel
      id="products-heading"
      title="Featured products"
      products={products.slice(0, HOME_PRODUCTS_LIMIT)}
      seeMoreHref={products.length > HOME_PRODUCTS_LIMIT ? '/products' : undefined}
      align="center"
      className="bg-background"
    />
  );
}

async function TopRatedProducts() {
  const products = await getTopRatedProducts(HOME_TOP_RATE_PRODUCTS + 1);
  if (!products.length) return null;

  return (
    <ProductCarousel
      id="top-rated-heading"
      title="Top rated products"
      products={products.slice(0, HOME_TOP_RATE_PRODUCTS)}
      seeMoreHref={products.length > HOME_TOP_RATE_PRODUCTS ? '/products?sort=top-rated' : undefined}
    />
  );
}

async function RoutineCategories() {
  const categories = await getCategories('top');
  const preferred = ['skincare', 'haircare', 'bodycare', 'personal-care'];
  const selected = preferred
    .map((slug) => categories.find((category) => category.slug === slug))
    .filter((category) => category !== undefined)
    .slice(0, 3);
  if (!selected.length) return null;

  return (
    <section aria-labelledby="routine-heading" className="py-6 sm:py-10">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-15 xl:px-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-divider pb-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Find your essentials</p>
            <h2 id="routine-heading" className="text-2xl font-medium tracking-tight sm:text-3xl">Build your beauty routine</h2>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-primary hover:underline">Explore all categories</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selected.map((category, index) => (
            <CategoryLandingCard
              key={category.category_id}
              name={category.name}
              slug={category.slug}
              imageUrl={category.image_url}
              featured={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

async function ShopByNeed() {
  const { custom } = await getAllFacets();
  const groups = custom.filter((group) => group.options.length > 0).slice(0, 2);
  if (!groups.length) return null;

  return (
    <section aria-labelledby="shop-by-need-heading" className="bg-background py-6 sm:py-10">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-15 xl:px-0">
        <div className="mb-5 border-b border-divider pb-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">A more personal edit</p>
          <h2 id="shop-by-need-heading" className="text-2xl font-medium tracking-tight sm:text-3xl">Explore products by what matters to you</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {groups.map((group) => (
            <div key={group.key} className="rounded-3xl border border-divider bg-background p-5 sm:p-6">
              <h3 className="mb-4 text-lg font-semibold">{group.label}</h3>
              <div className="flex flex-wrap gap-2">
                {group.options.slice(0, 8).map((option) => {
                  const params = new URLSearchParams();
                  params.set(`f_${group.key}`, option.value);
                  return (
                    <Link
                      key={option.value}
                      href={`/products?${params.toString()}`}
                      className="rounded-full border border-divider bg-surface px-4 py-2 text-sm transition hover:border-primary hover:text-primary"
                    >
                      {option.value}<span className="ms-2 text-xs text-muted">{option.count}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="flex flex-col bg-background pb-12 text-text">
      <Suspense fallback={null}>
        <HomeAdPlacements />
      </Suspense>
      <Suspense fallback={<AdvertisingFallback />}>
        <HomeAdvertising />
      </Suspense>

      <Suspense
        fallback={
          <GridFallback
            id="categories-heading"
            title="Featured categories"
            count={6}
            className={categoriesGrid}
            aspect="aspect-square"
          />
        }
      >
        <HomeCategories />
      </Suspense>

      <Suspense
        fallback={
          <GridFallback
            id="products-heading"
            title="Featured products"
            count={5}
            className={productsGrid}
            aspect="aspect-[3/4]"
            align="center"
            sectionClassName="bg-background"
          />
        }
      >
        <HomeProducts />
      </Suspense>

      <Suspense fallback={null}>
        <RoutineCategories />
      </Suspense>

      <Suspense fallback={null}>
        <ShopByNeed />
      </Suspense>

      <Suspense
        fallback={
          <GridFallback
            id="top-rated-heading"
            title="Top rated products"
            count={5}
            className={productsGrid}
            aspect="aspect-[3/4]"
          />
        }
      >
        <TopRatedProducts />
      </Suspense>
    </main>
  );
}
