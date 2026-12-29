// components/layout/Header.tsx
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingCart, User, Bookmark, Menu, X, House, LayoutGrid, Package, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAppSelector } from '@/store/hooks';
import Avatar from '@/components/profile/Avatar';
import { useAvatar } from '@/components/profile/useAvatar';
import { formatBadgeCount } from '@/lib/format';
import Search from './Search';

const subscribeNever = () => () => {};

const MENU_ID = 'mobile-navigation';

const actions = [
    { href: '/wishlist', label: 'Wishlist', Icon: Bookmark, key: 'wishlist' },
    { href: '/cart', label: 'Cart', Icon: ShoppingCart, key: 'cart' },
] as const;

const browseLinks = [
    { href: '/', label: 'Home', Icon: House },
    { href: '/products', label: 'All products', Icon: Package },
    { href: '/categories', label: 'Categories', Icon: LayoutGrid },
] as const;

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const actionClass = `flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-beige hover:text-primary ${focusClass}`;

const menuLinkClass = `flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-base font-medium transition-colors hover:bg-beige ${focusClass}`;

const isActive = (pathname: string, href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

function Brand() {
    return (
        <Link href="/" aria-label="SeoulGlow home" className={`flex shrink-0 items-center gap-2 rounded-lg ${focusClass}`}>
            <Image src="/SeoulGlow_icon.svg" alt="" width={36} height={40} className="h-9 w-auto lg:h-11" />
            <span className="font-display text-2xl leading-none tracking-[-0.04em] text-text sm:text-3xl">
                Seoul<span className="text-primary">Glow</span>
            </span>
        </Link>
    );
}

function CountBadge({ count, className = '' }: { count: number; className?: string }) {
    if (count <= 0) return null;
    return (
        <span
            aria-hidden="true"
            className={`pointer-events-none flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-white ${className}`}
        >
            {formatBadgeCount(count)}
        </span>
    );
}

export default function Header() {
    const pathname = usePathname();
    const user = useAppSelector((state) => state.user.userInfo);
    const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
    const avatar = useAvatar(user?.user_id, user?.avatar_url);
    const signedIn = mounted && !!user;
    const firstName = user?.full_name.trim().split(/\s+/)[0] || 'Account';

    const cartTotal = useAppSelector((s) => s.cart.cartItems.reduce((n, i) => n + i.quantity, 0));
    const wishlistTotal = useAppSelector((s) => s.wishlist.items.length);
    const counts: Record<'cart' | 'wishlist', number> = {
        cart: mounted ? cartTotal : 0,
        wishlist: mounted ? wishlistTotal : 0,
    };

    const [openOn, setOpenOn] = useState<string | null>(null);
    const isMenuOpen = openOn === pathname;
    const closeMenu = () => setOpenOn(null);

    const panelRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isMenuOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const trigger = triggerRef.current;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpenOn(null);
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)');
            if (!focusable?.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        const mq = window.matchMedia('(min-width: 768px)');
        const onChange = (e: MediaQueryListEvent) => {
            if (e.matches) setOpenOn(null);
        };

        window.addEventListener('keydown', onKeyDown);
        mq.addEventListener('change', onChange);
        closeButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
            mq.removeEventListener('change', onChange);
            trigger?.focus();
        };
    }, [isMenuOpen]);

    const countLabel = (label: string, n: number) => (n > 0 ? `${label}, ${n} ${n === 1 ? 'item' : 'items'}` : label);

    const accountIcon =
        signedIn && avatar.src ? (
            <Avatar name={user.full_name} src={avatar.src} className="size-6 shrink-0 rounded-full object-cover" />
        ) : (
            <User className="size-5 shrink-0" aria-hidden="true" />
        );

    return (
        <>
            <header className="brand-header-shadow sticky top-0 z-40 w-full border-b border-divider bg-background/95 text-text backdrop-blur">
                <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6 md:flex-nowrap md:py-3">
                    <Brand />

                    <div className="order-3 w-full min-w-0 *:w-full md:order-0 md:mx-auto md:max-w-xl md:flex-1">
                        <Search />
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <Link
                            href={signedIn ? '/profile' : '/login'}
                            aria-label={signedIn ? `My profile, ${user.full_name}` : 'Sign in'}
                            className={`${actionClass} hidden md:flex`}
                        >
                            {accountIcon}
                            <span className={`hidden max-w-28 truncate lg:inline ${mounted ? '' : 'invisible'}`}>
                                {signedIn ? firstName : 'Sign in'}
                            </span>
                        </Link>

                        {actions.map(({ href, label, Icon, key }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-label={countLabel(label, counts[key])}
                                aria-current={isActive(pathname, href) ? 'page' : undefined}
                                className={`${actionClass} ${key === 'wishlist' ? 'hidden md:flex' : ''} ${isActive(pathname, href) ? 'bg-rose-blush' : ''}`}
                            >
                                <span className="relative">
                                    <Icon className="size-5" aria-hidden="true" />
                                    <CountBadge count={counts[key]} className="absolute -right-2.5 -top-2.5" />
                                </span>
                                <span className="hidden xl:inline">{label}</span>
                            </Link>
                        ))}

                        <button
                            ref={triggerRef}
                            type="button"
                            onClick={() => setOpenOn(pathname)}
                            aria-label="Open menu"
                            aria-expanded={isMenuOpen}
                            aria-controls={MENU_ID}
                            className={`grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-beige md:hidden ${focusClass}`}
                        >
                            <Menu className="size-6" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <nav aria-label="Main" className="hidden border-t border-divider md:block">
                    <ul className="mx-auto flex w-full max-w-screen-2xl justify-center gap-10 px-6 text-sm font-medium">
                        {browseLinks.map(({ href, label }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={isActive(pathname, href) ? 'page' : undefined}
                                    className={`block border-b-2 py-2.5 transition-colors hover:text-primary ${focusClass} ${
                                        isActive(pathname, href) ? 'border-primary text-primary' : 'border-transparent text-muted'
                                    }`}
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            {/* Outside <header>: its backdrop-blur would trap this fixed overlay inside the header's height */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <button
                        type="button"
                        aria-label="Close menu"
                        tabIndex={-1}
                        onClick={closeMenu}
                        className="absolute inset-0 h-full w-full cursor-default bg-text/50"
                    />

                    <div
                        id={MENU_ID}
                        ref={panelRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="absolute right-0 top-0 flex h-full w-[min(20rem,88vw)] flex-col overflow-y-auto bg-surface text-text shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
                            <Brand />
                            <button
                                ref={closeButtonRef}
                                type="button"
                                onClick={closeMenu}
                                aria-label="Close menu"
                                className={`grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-beige ${focusClass}`}
                            >
                                <X className="size-6" aria-hidden="true" />
                            </button>
                        </div>

                        <ul className="px-3 py-4">
                            {browseLinks.map(({ href, label, Icon }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        onClick={closeMenu}
                                        aria-current={isActive(pathname, href) ? 'page' : undefined}
                                        className={`${menuLinkClass} ${isActive(pathname, href) ? 'bg-rose-blush' : ''}`}
                                    >
                                        <Icon className="size-5 shrink-0 text-muted" aria-hidden="true" />
                                        <span className="flex-1">{label}</span>
                                        <ChevronRight className="size-4 text-dusty-rose" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <ul className="border-t border-divider px-3 py-4">
                            <li>
                                <Link href={signedIn ? '/profile' : '/login'} onClick={closeMenu} className={menuLinkClass}>
                                    {accountIcon}
                                    <span className="min-w-0 flex-1 truncate">{signedIn ? user.full_name : 'Sign in'}</span>
                                    <ChevronRight className="size-4 text-dusty-rose" aria-hidden="true" />
                                </Link>
                            </li>
                            {actions.map(({ href, label, Icon, key }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        onClick={closeMenu}
                                        aria-label={countLabel(label, counts[key])}
                                        aria-current={isActive(pathname, href) ? 'page' : undefined}
                                        className={`${menuLinkClass} ${isActive(pathname, href) ? 'bg-rose-blush' : ''}`}
                                    >
                                        <Icon className="size-5 shrink-0 text-muted" aria-hidden="true" />
                                        <span className="flex-1">{label}</span>
                                        <CountBadge count={counts[key]} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </>
    );
}