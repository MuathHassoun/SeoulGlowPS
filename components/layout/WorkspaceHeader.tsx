import Link from 'next/link';
import { ArrowUpRight, Eye, ShieldCheck, UserRound } from 'lucide-react';

type WorkspaceHeaderProps = {
  role: 'admin' | 'monitor';
  name: string;
};

export default function WorkspaceHeader({ role, name }: WorkspaceHeaderProps) {
  const isAdmin = role === 'admin';
  const Icon = isAdmin ? ShieldCheck : Eye;

  return (
    <header className="mb-6 overflow-hidden rounded-3xl border border-divider bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-5 p-5 sm:p-7">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-rose-blush/60 text-primary sm:size-14">
            <Icon size={25} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">SeoulGlow workspace</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">
              {isAdmin ? 'Admin workspace' : 'Monitor workspace'}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
              {isAdmin
                ? 'Manage the store, platform content, and customer experience from one place.'
                : 'Review store operations and keep the product catalog and orders in good shape.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-divider bg-background/80 p-2 pr-3">
          <span className="grid size-9 place-items-center rounded-xl bg-surface text-muted">
            <UserRound size={17} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block max-w-36 truncate text-sm font-semibold text-text">{name}</span>
            <span className="block text-xs text-muted">{isAdmin ? 'Administrator' : 'Monitor'}</span>
          </span>
          <Link href="/profile" aria-label="Open your profile" className="ml-1 grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-beige hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="h-1 bg-gradient-to-r from-rose-blush via-primary to-rose-blush/20" />
    </header>
  );
}
