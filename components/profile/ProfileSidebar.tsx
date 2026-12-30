// components/profile/ProfileSidebar.tsx
'use client';
import Link from 'next/link';
import { LogOut, Package, Heart, Bell, Settings, ChevronRight, ShieldCheck, Eye } from 'lucide-react';
import Avatar from './Avatar';

interface Props {
  name: string;
  avatarSrc: string | null;
  onLogout: () => void;
  active?: 'profile' | 'settings';
  isAdmin?: boolean;
  isMonitor?: boolean;
}

const links = [
  {
    href: '/orders',
    label: 'My Orders',
    icon: Package,
  },
  {
    href: '/wishlist',
    label: 'Wishlist',
    icon: Heart,
  },
  {
    href: '/notifications',
    label: 'Notifications',
    icon: Bell,
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
  },
];

const navigationLinkClass =
  'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--beige)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function ProfileSidebar({
  name,
  avatarSrc,
  onLogout,
  active = 'profile',
  isAdmin = false,
  isMonitor = false,
}: Props) {
  const navLinks = isAdmin
    ? [...links, { href: '/admin', label: 'Admin panel', icon: ShieldCheck }]
    : isMonitor
      ? [...links, { href: '/monitor', label: 'Monitor panel', icon: Eye }]
      : links;

  return (
    <aside className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex min-w-0 items-center gap-1 rounded-2xl border border-white/70 bg-surface/85 p-2 shadow-[0_12px_40px_rgba(55,35,40,0.2)] backdrop-blur-2xl lg:sticky lg:top-20 lg:inset-auto lg:block lg:rounded-2xl lg:border-divider lg:bg-surface lg:p-4 lg:shadow-sm lg:backdrop-blur-none">
      <Link
        href="/profile"
        aria-label="My profile"
        aria-current={active === 'profile' ? 'page' : undefined}
        className="hidden min-w-0 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--background)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:flex"
      >
        <Avatar
          name={name}
          src={avatarSrc}
          className="size-14 shrink-0 border-2 border-[var(--primary)] text-base"
        />

        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-[var(--muted)]">
            Welcome back
          </span>

          <span className="mt-1 block break-words text-base font-bold leading-snug text-text">
            {name}
          </span>
        </span>
      </Link>

      <div className="my-4 hidden border-t border-[var(--divider)] lg:block" />

      <nav aria-label="Account navigation" className="min-w-0 flex-1 lg:flex-none">
        <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] lg:block">
          Account
        </p>

        <ul className="flex snap-x snap-mandatory gap-1 overflow-x-auto lg:block lg:space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active === 'settings' && href === '/settings' ? 'page' : undefined}
                className={`${navigationLinkClass} min-h-12 shrink-0 snap-start flex-col justify-center gap-1 px-3 py-1.5 text-[10px] leading-tight sm:text-xs lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm ${
                  active === 'settings' && href === '/settings'
                    ? 'bg-[var(--beige)] text-text'
                    : ''
                }`}
              >
                <Icon
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--muted)] transition-colors group-hover:text-text"
                />

                <span className="whitespace-nowrap lg:flex-1">{label}</span>

                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className="hidden shrink-0 text-[var(--dusty-rose)] opacity-0 transition-opacity group-hover:opacity-100 lg:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="my-4 hidden border-t border-[var(--divider)] lg:block" />

      <button
        type="button"
        onClick={onLogout}
        className="flex min-h-12 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold leading-tight text-error transition-colors hover:bg-error/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error sm:text-xs lg:min-h-11 lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm"
      >
        <LogOut size={18} aria-hidden="true" />

        <span className="whitespace-nowrap">Logout</span>
      </button>
    </aside>
  );
}
