import Link from 'next/link';
import { ArrowUpRight, Eye, ShieldCheck, Store, UserRound } from 'lucide-react';

type WorkspaceHeaderProps = {
  role: 'admin' | 'monitor';
  name: string;
};

export default function WorkspaceHeader({ role, name }: WorkspaceHeaderProps) {
  const isAdmin = role === 'admin';
  const RoleIcon = isAdmin ? ShieldCheck : Eye;
  const roleName = isAdmin ? 'Administrator' : 'Monitor';
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className="relative mb-6 overflow-hidden rounded-[1.75rem] border border-[#e9deda] bg-[linear-gradient(120deg,#fff_0%,#fffaf7_55%,#f2e5e1_100%)] shadow-[0_14px_40px_rgba(73,52,58,0.08)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-28 size-72 rounded-full border border-[#ead0d1]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-16 size-52 rounded-full border border-[#ead0d1]/60"
      />

      <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-8 lg:py-7">
        <div className="flex min-w-0 items-start gap-4 sm:gap-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#874654] text-white shadow-[0_8px_20px_rgba(135,70,84,0.24)] sm:size-14 sm:rounded-[1.2rem]">
            <RoleIcon size={25} strokeWidth={1.8} aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#874654]">
                SeoulGlow
              </span>
              <span className="size-1 rounded-full bg-[#bd858f]" aria-hidden="true" />
              <span className="text-xs font-medium text-muted">Workspace</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="font-display text-[1.75rem] font-semibold leading-none tracking-tight text-[#49343a] sm:text-3xl">
                {isAdmin ? 'Admin workspace' : 'Monitor workspace'}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfc5c6] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#874654]">
                <RoleIcon size={13} aria-hidden="true" />
                {roleName}
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              {isAdmin
                ? 'Manage your store, platform content, and customer experience.'
                : 'Keep an eye on store operations, products, and customer orders.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#eadfdc] pt-4 sm:flex-row sm:items-center sm:justify-between lg:border-0 lg:pt-0">
          <Link
            href="/profile"
            aria-label={`Open profile for ${name}`}
            className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#eadfdc] bg-white/85 p-2.5 pr-3 shadow-[0_4px_14px_rgba(73,52,58,0.04)] transition hover:border-[#d7b7bb] hover:bg-white focus-visible:outline-2 focus-visible:outline-primary sm:max-w-64"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2e5e1] text-sm font-bold text-[#874654]">
              {initials || <UserRound size={18} aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[#49343a]">{name}</span>
              <span className="mt-0.5 block text-xs text-muted">Your profile</span>
            </span>
            <ArrowUpRight
              size={17}
              aria-hidden="true"
              className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#49343a] px-4 text-sm font-semibold text-white transition hover:bg-[#874654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Store size={16} aria-hidden="true" />
            Visit storefront
          </Link>
        </div>
      </div>

      <div className="relative h-1 bg-linear-to-r from-[#ead0d1] via-[#874654] to-[#bd858f]/30" />
    </header>
  );
}
