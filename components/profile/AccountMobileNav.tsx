'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Eye, Heart, Package, Settings, ShieldCheck, UserRound, type LucideIcon } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { useMounted } from '@/store/useWishlist';

const links: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: '/profile', label: 'Profile', Icon: UserRound },
  { href: '/orders', label: 'Orders', Icon: Package },
  { href: '/wishlist', label: 'Saved', Icon: Heart },
  { href: '/notifications', label: 'Alerts', Icon: Bell },
  { href: '/settings', label: 'Settings', Icon: Settings },
];

const accountPaths = ['/profile', '/settings', '/orders', '/wishlist', '/notifications'];

export default function AccountMobileNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const user = useAppSelector((state) => state.user.userInfo);
  const inAccountArea = accountPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  if (!mounted || !user || !inAccountArea) return null;

  const workspaceLink = user.role === 'admin'
    ? { href: '/admin', label: 'Admin', Icon: ShieldCheck }
    : user.role === 'monitor'
      ? { href: '/monitor', label: 'Monitor', Icon: Eye }
      : null;
  const accountLinks = workspaceLink ? [...links, workspaceLink] : links;

  return (
    <>
      <nav
        aria-label="Account navigation"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 grid gap-1 overflow-hidden rounded-2xl border border-white/70 bg-surface/90 p-2 shadow-[0_12px_40px_rgba(55,35,40,0.2)] backdrop-blur-2xl lg:hidden"
        style={{ gridTemplateColumns: `repeat(${accountLinks.length}, minmax(0, 1fr))` }}
      >
        {accountLinks.map(({ href, label, Icon }) => {
          const active = pathname === href || (href === '/profile' && pathname.startsWith('/profile/'));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-beige hover:text-text'
              }`}
            >
              <Icon size={18} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="h-20 shrink-0 lg:hidden" aria-hidden="true" />
    </>
  );
}
