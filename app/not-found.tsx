import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="grid min-h-[65vh] place-items-center bg-background px-4 py-16 text-text">
      <section aria-labelledby="not-found-title" className="w-full max-w-xl rounded-3xl border border-divider bg-surface px-6 py-10 text-center shadow-sm sm:px-10 sm:py-14">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-blush/50 text-primary">
          <Sparkles aria-hidden className="size-6" strokeWidth={1.5} />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Page not found · 404</p>
        <h1 id="not-found-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          This page couldn’t be found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted sm:text-base">
          The link may be out of date, or the item may no longer be available. Browse the store to find something you love.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Back to SeoulGlow
          </Link>
          <Link href="/products" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-divider px-5 text-sm font-semibold text-text transition hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Browse products <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
