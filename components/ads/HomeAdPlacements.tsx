import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { getActiveAds } from '@/lib/ads';

const offerLabels = {
  discount: 'Special price',
  bundle: 'Bundle offer',
  free_shipping: 'Free shipping',
  new_arrival: 'Just arrived',
  custom: 'A little glow for you',
} as const;

const price = (amount: number, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);

export default async function HomeAdPlacements() {
  const [heroes, strips] = await Promise.all([getActiveAds('home_hero'), getActiveAds('home_strip')]);
  if (!heroes.length && !strips.length) return null;
  return <section aria-label="Offers and announcements" className="space-y-3 pb-5 pt-4 sm:space-y-4 sm:pb-8 sm:pt-6">
    <div className="mx-auto max-w-[1500px] space-y-4 px-4 sm:px-15 md:px-15 xl:px-0">
      {heroes.map((ad) => <Link key={ad.ad_id} href={ad.link_url} className="group grid min-h-72 overflow-hidden rounded-3xl border border-divider bg-[#f7eeeb] shadow-sm transition-shadow hover:shadow-lg md:min-h-[390px] md:grid-cols-[1fr_1fr]">
        <div className="relative order-2 min-h-56 md:order-1 md:min-h-full"><Image src={ad.image_url} alt={ad.image_alt || ad.title} fill unoptimized priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" /></div>
        <div className="order-1 flex flex-col justify-center p-6 sm:p-9 md:order-2 md:p-12">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/75 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary"><Sparkles size={14} />{offerLabels[ad.offer_type]}</span>
          <h2 className="mt-4 max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{ad.title}</h2>
          {ad.subtitle && <p className="mt-3 text-lg text-muted">{ad.subtitle}</p>}
          {ad.body && <p className="mt-3 max-w-xl whitespace-pre-wrap text-sm leading-7 text-muted sm:text-base">{ad.body}</p>}
          {(ad.price_before !== null || ad.price_after !== null) && <p className="mt-5 flex flex-wrap items-baseline gap-3"><span className="text-xs font-medium uppercase tracking-wider text-muted">Offer price</span>{ad.price_before !== null && <del className="text-lg text-muted">{price(ad.price_before, ad.currency)}</del>}{ad.price_after !== null && <strong className="text-2xl text-primary sm:text-3xl">{price(ad.price_after, ad.currency)}</strong>}</p>}
          <span className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition group-hover:bg-primary-hover">Explore offer <ArrowUpRight size={16} /></span>
        </div>
      </Link>)}
      {strips.map((ad) => <Link key={ad.ad_id} href={ad.link_url} className="group grid min-h-28 overflow-hidden rounded-2xl border border-divider bg-surface sm:grid-cols-[150px_1fr_auto] sm:items-center">
        <div className="relative h-32 sm:h-full sm:min-h-28"><Image src={ad.image_url} alt={ad.image_alt || ad.title} fill unoptimized sizes="150px" className="object-cover" /></div>
        <div className="p-4 sm:px-6"><p className="text-xs font-semibold uppercase tracking-widest text-primary">{offerLabels[ad.offer_type]}</p><h2 className="mt-1 text-lg font-bold">{ad.title}</h2>{ad.subtitle && <p className="mt-1 text-sm text-muted">{ad.subtitle}</p>}</div>
        <span className="mx-4 mb-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white sm:mx-5 sm:mb-0">Shop now <ArrowUpRight size={15} /></span>
      </Link>)}
    </div>
  </section>;
}
