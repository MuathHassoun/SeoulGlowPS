import Image from 'next/image';
import Link from 'next/link';
import { Droplets, Gift, Heart, Leaf, Sparkles, Sun, Wind } from 'lucide-react';

interface Props {
  name: string;
  slug: string;
  image_url?: string | null;
  href: string;
}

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

export default function CategoryCard({ name, slug, image_url, href }: Props) {
  const Icon = iconByCategory[slug] ?? Sparkles;

  return (
    <Link
      href={href}
      aria-label={`Explore the ${name} category`}
      className="group mx-auto flex w-full max-w-32 flex-col items-center gap-2 rounded-2xl p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {/* مراية مدمجة: حلقة خارجية رفيعة وصورة دائرية */}
      <span className="block size-20 rounded-full border border-divider p-1 transition duration-300 group-hover:-translate-y-1 group-hover:border-primary motion-reduce:transition-none md:size-28">
        <span className="relative isolate block size-full overflow-hidden rounded-full bg-[#f2e8e5]">
          {image_url ? (
            <Image
              src={image_url}
              alt=""
              fill
              sizes="(max-width: 767px) 80px, 112px"
              className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
            />
          ) : (
            <span aria-hidden className="absolute inset-0 grid place-items-center bg-linear-to-br from-[#fbf4f0] via-[#f1e4e1] to-[#e7d5d2]">
              <Icon className="size-8 text-primary/60" strokeWidth={1.3} />
            </span>
          )}
        </span>
      </span>

      <span className="line-clamp-2 font-display text-sm font-semibold leading-snug text-text transition-colors group-hover:text-primary sm:text-base" dir="auto">
        {name}
      </span>
    </Link>
  );
}