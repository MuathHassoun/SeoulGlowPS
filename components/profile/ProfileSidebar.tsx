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
    <aside className="hidden min-w-0 rounded-2xl border border-divider bg-surface p-4 shadow-sm lg:sticky lg:top-20 lg:block lg:backdrop-blur-none">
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

      <nav aria-label="Account navigation" className="min-w-0 flex-1">
        <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] lg:block">
          Account
        </p>

        <ul className="space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active === 'settings' && href === '/settings' ? 'page' : undefined}
                className={`${navigationLinkClass} min-h-11 w-full px-3 py-2.5 text-sm ${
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

                <span className="whitespace-nowrap flex-1">{label}</span>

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
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-error transition-colors hover:bg-error/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error"
      >
        <LogOut size={18} aria-hidden="true" />

        <span>Logout</span>
      </button>
    </aside>
  );
}
