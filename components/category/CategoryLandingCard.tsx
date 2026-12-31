import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Droplets, Gift, Heart, Leaf, Sparkles, Sun, Wind } from 'lucide-react';

const iconByCategory: Record<string, typeof Sparkles> = {
  skincare: Sparkles,
  'skincare/masks': Sparkles,
  suncare: Sun,
  bodycare: Droplets,
  haircare: Wind,
  fragrance: Leaf,
  home_fragrance: Wind,
  'sets-gifts': Gift,
  'personal-care': Heart,
  other: Sparkles,
};

export default function CategoryLandingCard({
  name,
  slug,
  imageUrl,
  featured = false,
}: {
  name: string;
  slug: string;
  imageUrl?: string | null;
  featured?: boolean;
}) {
  const Icon = iconByCategory[slug] ?? Sparkles;

  return (
    <Link
      href={`/category/${slug}`}
      aria-label={`Explore ${name}`}
      className={`group relative isolate block min-w-0 overflow-hidden rounded-3xl bg-[#eadbd8] text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none ${featured ? 'min-h-64 sm:min-h-72' : 'min-h-48 sm:min-h-56'}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes={featured ? '(max-width: 768px) 100vw, 40vw' : '(max-width: 768px) 50vw, 25vw'}
          className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
        />
      ) : (
        <span aria-hidden className="absolute inset-0 -z-20 grid place-items-center bg-linear-to-br from-[#f5e6e3] via-[#ddc4c2] to-[#a9787f]">
          <Icon className="size-16 text-white/70" strokeWidth={1} />
        </span>
      )}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#291b20]/85 via-[#291b20]/15 to-transparent" />
      <span aria-hidden className="absolute inset-0 -z-10 ring-1 ring-inset ring-white/25" />

      <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md transition group-hover:bg-white group-hover:text-primary">
        <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
      </span>
      <span className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <span className="mb-2 flex items-center gap-2 text-white/80">
          <Icon className="size-4" strokeWidth={1.7} aria-hidden />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">Explore category</span>
        </span>
        <span className={`block font-display font-semibold leading-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`} dir="auto">
          {name}
        </span>
      </span>
    </Link>
  );
}
