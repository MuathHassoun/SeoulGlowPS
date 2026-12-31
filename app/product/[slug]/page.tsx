// app/product/[slug]/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import ProductCarousel from '@/components/product/ProductCarousel';
import ProductDetails from '@/components/product/ProductDetails';
import ProductPageSkeleton from '@/components/product/ProductPageSkeleton';
import ReviewList from '@/components/product/ReviewList';
import ReviewsSkeleton from '@/components/product/ReviewsSkeleton';
import ProductReviewForm from '@/components/product/ProductReviewForm';
import {
  getProductBySlug,
  getProductById,
  getProductImages,
  getProductReviews,
  getProductSpecs,
  getProductVariants,
  getRelatedProducts,
} from '@/lib/products';

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pid?: string | string[] }>;
};

async function findRequestedProduct(props: PageProps) {
  const [{ slug }, query] = await Promise.all([props.params, props.searchParams]);
  const bySlug = await getProductBySlug(slug);
  if (bySlug) return bySlug;

  const rawId = Array.isArray(query.pid) ? query.pid[0] : query.pid;
  const productId = Number(rawId);
  if (!Number.isInteger(productId) || productId <= 0) return null;
  return getProductById(productId);
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const product = await findRequestedProduct(props);
  if (!product) return { title: 'Product not found | SeoulGlow', robots: { index: false } };

  const images = await getProductImages(product.product_id);
  const cover = images[0]?.image_url ?? product.image_url ?? undefined;
  const description = product.description?.slice(0, 155);

  return {
    title: `${product.name} | SeoulGlow`,
    description,
    alternates: { canonical: `/product/${encodeURIComponent(product.slug)}` },
    openGraph: {
      title: product.name,
      description,
      type: 'website',
      images: cover ? [{ url: cover }] : undefined,
    },
  };
}

async function Reviews({ productId }: { productId: number }) {
  const reviews = await getProductReviews(productId);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start lg:gap-10">
      <ProductReviewForm productId={productId} />
      <ReviewList reviews={reviews} />
    </div>
  );
}

async function ProductContent(props: PageProps) {
  const product = await findRequestedProduct(props);
  if (!product) notFound();

  const [images, specs, variants] = await Promise.all([
    getProductImages(product.product_id),
    getProductSpecs(product.product_id),
    getProductVariants(product.product_id),
  ]);

  const hasDiscount = product.discount_price != null && product.discount_price < product.price;
  const price = hasDiscount ? (product.discount_price as number) : product.price;
  const imageUrls = images.map((i) => i.image_url);
  if (!imageUrls.length && product.image_url) imageUrls.push(product.image_url);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name_ar || product.name,
    description: product.description,
    image: imageUrls,
    offers: {
      '@type': 'Offer',
      price,
      priceCurrency: product.currency ?? 'ILS',
      availability:
        (product.stock_quantity ?? 0) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ProductDetails
        key={product.product_id}
        product={product}
        images={images}
        specs={specs}
        variants={variants}
        reviewsSlot={
          <Suspense fallback={<ReviewsSkeleton />}>
            <Reviews productId={product.product_id} />
          </Suspense>
        }
      />
    </>
  );
}

async function RelatedProducts(props: PageProps) {
  const product = await findRequestedProduct(props);
  if (!product) return null;

  const related = await getRelatedProducts(product.category_id, product.product_id, 8);
  if (!related.length) return null;

  return (
    <ProductCarousel
      id="related-heading"
      title={product.category_name ? `More in ${product.category_name}` : 'You may also like'}
      products={related}
      className="bg-background"
    />
  );
}

const relatedGrid =
  'mx-auto grid max-w-375 grid-cols-1 gap-2 px-4 sm:grid-cols-2 sm:gap-3 sm:px-15 lg:grid-cols-4 xl:px-0';

function RelatedFallback() {
  return (
    <section aria-hidden className="bg-background py-4 sm:py-6">
      <div className="mx-auto max-w-375 px-4 sm:px-15 xl:px-0">
        <div className="mb-4 border-b border-divider pb-3">
          <div className="h-6 w-48 rounded bg-beige motion-safe:animate-pulse" />
        </div>
      </div>
      <div className={relatedGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`aspect-3/4 rounded-2xl bg-beige motion-safe:animate-pulse ${
              i === 0 ? '' : i < 2 ? 'hidden sm:block' : 'hidden lg:block'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default function ProductPage({ params, searchParams }: PageProps) {
  return (
    <div className="pb-24 lg:pb-0">
      <div className="mx-auto w-full max-w-375 px-4 py-6 sm:px-15 lg:py-10 xl:px-0">
        <Suspense fallback={<ProductPageSkeleton />}>
          <ProductContent params={params} searchParams={searchParams} />
        </Suspense>
      </div>

      <Suspense fallback={<RelatedFallback />}>
        <RelatedProducts params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
