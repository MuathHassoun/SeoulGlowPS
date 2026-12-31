import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import CategoryLandingCard from '@/components/category/CategoryLandingCard';
import { getBrowseBrands, getCategoryTree } from '@/lib/categories';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export const metadata: Metadata = {
  title: 'All categories | SeoulGlow',
  description: 'Explore skincare, body care, hair care, fragrance and more at SeoulGlow.',
  alternates: { canonical: '/categories' },
};

function CategoriesSkeleton() {
  return (
    <div className="mt-10 space-y-12 motion-safe:animate-pulse" aria-busy="true" aria-label="Loading categories">
      {Array.from({ length: 3 }).map((_, section) => (
        <section key={section}>
          <div className="mb-5 h-7 w-48 rounded-lg bg-beige" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((__, card) => (
              <div key={card} className={`min-h-48 rounded-3xl bg-beige ${card === 0 ? 'md:col-span-2 md:row-span-2 md:min-h-[25rem]' : ''}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

type SearchParams = Record<string, string | string[] | undefined>;

async function CategoriesContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const browseByBrand = (Array.isArray(params.by) ? params.by[0] : params.by) === 'brand';
  const [tree, brands] = await Promise.all([getCategoryTree(), getBrowseBrands()]);
  const totalCategories = tree.reduce((total, category) => total + 1 + category.children.length, 0);

  if (tree.length === 0 && (!browseByBrand || brands.length === 0)) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-divider bg-surface px-6 py-16 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-blush/60 text-primary"><Sparkles className="size-6" aria-hidden /></span>
        <h2 className="mt-4 font-display text-xl font-semibold">Categories are on their way</h2>
        <p className="mt-2 text-sm text-muted">There are no categories to browse just yet.</p>
      </div>
    );
  }

  return (
    <>
      <header className="relative isolate overflow-hidden rounded-[2rem] border border-divider bg-linear-to-br from-[#f4e2e1] via-background to-[#f7efeb] p-5 shadow-sm sm:p-8 lg:p-10">
        <span aria-hidden className="absolute -right-20 -top-28 -z-10 size-80 rounded-full border border-primary/10" />
        <span aria-hidden className="absolute -right-8 -top-16 -z-10 size-56 rounded-full bg-primary/5 blur-2xl" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)] lg:items-center lg:gap-12">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-sm text-muted">
                <li><Link href="/" className={`rounded hover:text-text ${focusRing}`}>Home</Link></li>
                <li aria-hidden className="text-dusty-rose">/</li>
                <li aria-current="page" className="font-medium text-text">Categories</li>
              </ol>
            </nav>
            <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-surface/75 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="size-3.5" aria-hidden /> Curated for your routine
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-text sm:text-5xl lg:text-6xl">
              Find your next <span className="text-primary">favorite</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Browse beauty and care by category, then find the products that fit your everyday routine.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-divider bg-surface/80 px-4 py-2 text-sm font-medium">
                <span className="font-semibold tabular-nums text-primary">{totalCategories}</span>
                {totalCategories === 1 ? 'category' : 'categories'}
              </span>
              {tree.length > 0 && <a href={`#category-${tree[0].category_id}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover ${focusRing}`}>
                Browse categories <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>}
            </div>
          </div>

          {tree.length > 0 && <nav aria-label="Jump to a category" className="hidden lg:block">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">Explore a collection</p>
            <ul className="grid grid-cols-2 gap-3">
              {tree.slice(0, 4).map((category) => (
                <li key={category.slug}>
                  <a href={`#category-${category.category_id}`} className={`group flex min-h-20 items-center justify-between gap-3 rounded-2xl border border-white/80 bg-surface/75 px-4 py-3 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md ${focusRing}`}>
                    <span className="min-w-0 truncate text-sm font-semibold" dir="auto">{category.name}</span>
                    <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </nav>}
        </div>
      </header>

      <section aria-label="Choose how to browse" className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold">Browse by</h2>
          <p className="mt-1 text-sm text-muted">Choose a product type or explore your favorite brands.</p>
        </div>
        <div className="inline-flex w-full rounded-2xl border border-divider bg-surface p-1 sm:w-auto" role="group" aria-label="Browse categories by">
          <Link href="/categories" aria-current={!browseByBrand ? 'page' : undefined} className={`flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition sm:flex-none ${!browseByBrand ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-text'}`}>
            Product type
          </Link>
          <Link href="/categories?by=brand" aria-current={browseByBrand ? 'page' : undefined} className={`flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition sm:flex-none ${browseByBrand ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-text'}`}>
            Brand / company
          </Link>
        </div>
      </section>

      {browseByBrand ? (
        brands.length ? (
          <section aria-label="Browse brands" className="mt-7">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
              {brands.map((brand) => (
                <li key={brand.brand_id}>
                  <Link href={`/products?brand=${brand.brand_id}`} className={`group flex min-h-44 flex-col items-center justify-center rounded-3xl border border-divider bg-surface p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg ${focusRing}`}>
                    <span className="grid size-20 place-items-center overflow-hidden rounded-2xl border border-divider bg-white p-3">
                      {brand.logo_url ? <img src={brand.logo_url} alt="" className="max-h-full max-w-full object-contain" /> : <Sparkles className="size-8 text-primary/70" aria-hidden />}
                    </span>
                    <span className="mt-4 line-clamp-2 font-display font-semibold text-text group-hover:text-primary" dir="auto">{brand.name}</span>
                    <span className="mt-1 text-xs text-muted">{brand.product_count} {brand.product_count === 1 ? 'product' : 'products'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <div className="mt-7 rounded-3xl border border-dashed border-divider bg-surface px-6 py-16 text-center text-sm text-muted">No brands are available yet.</div>
        )
      ) : (
      <>
      <nav aria-label="Category sections" className="sticky top-[calc(var(--store-header-height,6rem)_+_0.5rem)] z-20 -mx-4 mt-5 border-y border-divider bg-background/90 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tree.map((category, index) => (
            <li key={category.slug} className="shrink-0 snap-start">
              <a href={`#category-${category.category_id}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-divider bg-surface px-4 text-sm font-medium text-muted transition hover:border-primary/30 hover:bg-rose-blush/50 hover:text-primary ${focusRing}`}>
                <span className="text-[10px] font-bold tabular-nums text-primary/70">{String(index + 1).padStart(2, '0')}</span>
                <span dir="auto">{category.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 space-y-14 sm:mt-12 sm:space-y-16">
        {tree.map((category, index) => (
          <section key={category.slug} id={`category-${category.category_id}`} aria-labelledby={`category-heading-${category.category_id}`} className="scroll-mt-[calc(var(--store-header-height,6rem)_+_5rem)]">
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-divider pb-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-blush/65 font-display text-sm font-bold text-primary sm:size-12 sm:text-base">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">Collection</p>
                  <h2 id={`category-heading-${category.category_id}`} className="mt-0.5 truncate font-display text-xl font-semibold sm:text-2xl" dir="auto">
                    {category.name}
                  </h2>
                </div>
              </div>
              <Link href={`/category/${category.slug}`} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition hover:bg-rose-blush/50 ${focusRing}`}>
                <span className="hidden sm:inline">View all</span><span className="sm:hidden">Explore</span>
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Link>
            </div>

            <ul className="grid auto-rows-[minmax(12rem,auto)] grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              <li className={`min-w-0 ${category.children.length > 0 ? 'col-span-2 md:col-span-1 md:row-span-2' : 'col-span-2 md:col-span-2'}`}>
                <CategoryLandingCard name={category.name} slug={category.slug} imageUrl={category.image_url} featured />
              </li>
              {category.children.map((child) => (
                <li key={child.slug} className="min-w-0">
                  <CategoryLandingCard name={child.name} slug={child.slug} imageUrl={child.image_url} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      </>
      )}
    </>
  );
}

export default function CategoriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <div className="mx-auto w-full max-w-375 px-4 pb-16 pt-5 sm:px-8 sm:pt-8 lg:pb-24 xl:px-0">
      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
