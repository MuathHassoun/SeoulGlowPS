// components/layout/Header.tsx
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
    Bell, Bookmark, ChevronDown, ChevronRight, House, LayoutDashboard, LayoutGrid,
    LogOut, Menu, Package, Settings, ShoppingCart, User, UserRound, X,
} from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout } from '@/store/slices/userSlice';
import Avatar from '@/components/profile/Avatar';
import { useAvatar } from '@/components/profile/useAvatar';
import { formatBadgeCount } from '@/lib/format';
import type { AppNotification } from '@/lib/notification-types';
import type { PlatformLink, PlatformSettings } from '@/lib/platform-settings';
import Search from './Search';
import { MenuRow, useDismiss, focusClass, dropdownClass, dropdownItemClass, menuLinkClass } from './header-parts';

/* ───────── Constants ───────── */

const subscribeNever = () => () => {};
const MENU_ID = 'mobile-navigation';

const actions = [
    { href: '/wishlist', label: 'Wishlist', Icon: Bookmark, key: 'wishlist' },
    { href: '/cart', label: 'Cart', Icon: ShoppingCart, key: 'cart' },
] as const;

const actionClass = `flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-beige hover:text-primary ${focusClass}`;

const iconButtonClass = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-beige ${focusClass}`;

/* ───────── Helpers ───────── */

const isActive = (pathname: string, href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

const getBrowseIcon = (href: string, label: string) => {
    if (href === '/') return House;
    if (href.startsWith('/category') || label.toLowerCase().includes('categor')) return LayoutGrid;
    return Package;
};

const countLabel = (label: string, n: number) =>
    n > 0 ? `${label}, ${n} ${n === 1 ? 'item' : 'items'}` : label;

const chevron = <ChevronRight className="size-4 text-dusty-rose" aria-hidden="true" />;
const rowIconClass = 'size-5 shrink-0 text-muted';

/* ───────── Small components ───────── */

function Brand({ logoUrl }: { logoUrl: string }) {
    return (
        <Link href="/" aria-label="SeoulGlow home" className={`flex shrink-0 items-center gap-2 rounded-lg ${focusClass}`}>
            {logoUrl && <Image src={logoUrl} alt="" width={36} height={40} unoptimized className="h-8 w-auto object-contain sm:h-9 lg:h-11" />}
            <span className="font-display text-xl leading-none tracking-[-0.04em] text-text sm:text-2xl lg:text-3xl">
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

/* ───────── Header ───────── */

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const stickyHeaderRef = useRef<HTMLElement>(null);

    // User
    const user = useAppSelector((state) => state.user.userInfo);
    const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
    const avatar = useAvatar(user?.user_id, user?.avatar_url);
    const signedIn = mounted && !!user;
    const firstName = user?.full_name.trim().split(/\s+/)[0] || 'Account';
    const workspaceHref = user?.role === 'admin' ? '/admin' : user?.role === 'monitor' ? '/monitor' : null;
    const workspaceLabel = user?.role === 'admin' ? 'Admin panel' : 'Monitor workspace';
    const roleLabel = user?.role === 'admin' ? 'Administrator' : user?.role === 'monitor' ? 'Monitor' : 'Customer';

    // Cart and wishlist
    const cartTotal = useAppSelector((s) => s.cart.cartItems.reduce((n, i) => n + i.quantity, 0));
    const wishlistTotal = useAppSelector((s) => s.wishlist.items.length);
    const counts = { cart: mounted ? cartTotal : 0, wishlist: mounted ? wishlistTotal : 0 };

    // Notifications
    const [notificationState, setNotificationState] = useState<{
        userId: number;
        unread: number;
        items: AppNotification[];
    } | null>(null);
    const ownNotifications = notificationState && user?.user_id === notificationState.userId ? notificationState : null;
    const unread = ownNotifications?.unread ?? 0;
    const preview = ownNotifications?.items ?? [];
    const notificationsLabel = unread > 0 ? `Notifications, ${unread} unread` : 'Notifications';

    useEffect(() => {
        const header = stickyHeaderRef.current;
        if (!header) return;

        const root = document.documentElement;
        const updateHeaderHeight = () => {
            root.style.setProperty('--store-header-height', `${header.getBoundingClientRect().height}px`);
        };
        updateHeaderHeight();
        const observer = new ResizeObserver(updateHeaderHeight);
        observer.observe(header);
        return () => observer.disconnect();
    }, []);

    // Platform settings
    const [headerLinks, setHeaderLinks] = useState<PlatformLink[]>([]);
    const [brandLogoUrl, setBrandLogoUrl] = useState('');
    const [announcement, setAnnouncement] = useState<PlatformSettings['announcement']>({ enabled: false, text: '', href: '' });

    // Open menus
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [openOn, setOpenOn] = useState<string | null>(null);
    const isMenuOpen = openOn === pathname;
    const closeMenu = () => setOpenOn(null);

    // Refs
    const panelRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const accountMenuRef = useRef<HTMLDivElement>(null);
    const accountTriggerRef = useRef<HTMLButtonElement>(null);
    const accountFirstItemRef = useRef<HTMLAnchorElement>(null);
    const notificationsMenuRef = useRef<HTMLDivElement>(null);
    const notificationsTriggerRef = useRef<HTMLButtonElement>(null);

    /* ───── Effects ───── */

    useEffect(() => {
        fetch('/api/platform-settings')
            .then((response) => (response.ok ? (response.json() as Promise<PlatformSettings>) : null))
            .then((settings) => {
                if (!settings) return;
                setHeaderLinks(settings.headerLinks);
                setBrandLogoUrl(settings.brandLogoUrl);
                setAnnouncement(settings.announcement);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!mounted || !user) return;

        const userId = user.user_id;
        const controller = new AbortController();
        const refresh = () =>
            fetch('/api/notifications', { signal: controller.signal })
                .then((response) => (response.ok ? response.json() : null))
                .then((data) => {
                    if (!data || !Number.isFinite(data.unread)) return;
                    setNotificationState({
                        userId,
                        unread: data.unread,
                        items: Array.isArray(data.notifications) ? data.notifications.slice(0, 5) : [],
                    });
                })
                .catch(() => {});

        refresh();
        window.addEventListener('seoulglow:notifications-change', refresh);
        return () => {
            window.removeEventListener('seoulglow:notifications-change', refresh);
            controller.abort();
        };
    }, [mounted, user, pathname]);

    useDismiss(notificationsOpen, setNotificationsOpen, notificationsMenuRef, notificationsTriggerRef);
    useDismiss(accountOpen, setAccountOpen, accountMenuRef, accountTriggerRef);

    useEffect(() => {
        if (accountOpen) accountFirstItemRef.current?.focus();
    }, [accountOpen]);

    // Mobile menu: scroll lock, focus trap, close on desktop width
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

        const mq = window.matchMedia('(min-width: 1280px)');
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

    /* ───── Handlers ───── */

    const handleLogout = () => {
        closeMenu();
        setAccountOpen(false);
        setNotificationsOpen(false);
        dispatch(logout());
        router.replace('/login');
    };

    const openNotification = (notification: AppNotification) => {
        if (notification.is_read) return;
        setNotificationState((current) => {
            if (!current || current.userId !== user?.user_id) return current;
            return {
                ...current,
                unread: Math.max(0, current.unread - 1),
                items: current.items.map((item) =>
                    item.notification_id === notification.notification_id ? { ...item, is_read: true } : item,
                ),
            };
        });
        fetch('/api/notifications', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: [notification.notification_id] }),
        })
            .then(() => window.dispatchEvent(new Event('seoulglow:notifications-change')))
            .catch(() => {});
    };

    const accountIcon =
        signedIn && avatar.src ? (
            <Avatar name={user.full_name} src={avatar.src} className="size-6 shrink-0 rounded-full object-cover" />
        ) : (
            <User className="size-5 shrink-0" aria-hidden="true" />
        );

    /* ───── Render ───── */

    return (
        <>
            <header ref={stickyHeaderRef} className="brand-header-shadow sticky top-0 z-100 w-full border-b border-divider bg-background/95 text-text backdrop-blur-xl">
                {announcement.enabled && announcement.text && (
                    <Link href={announcement.href} className="block bg-primary px-4 py-2 text-center text-xs font-semibold text-white transition hover:bg-primary-hover sm:text-sm">
                        {announcement.text}
                    </Link>
                )}

                <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:gap-5 lg:px-8 xl:flex-nowrap">
                    <Brand logoUrl={brandLogoUrl} />

                    {/* Desktop navigation */}
                    <nav aria-label="Main" className="hidden shrink-0 border-l border-divider pl-5 xl:block">
                        <ul className="flex items-center gap-1 text-[15px] font-semibold tracking-[-0.01em] 2xl:gap-2">
                            {headerLinks.map(({ href, label }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={isActive(pathname, href) ? 'page' : undefined}
                                        className={`block whitespace-nowrap rounded-full px-3 py-2 transition-colors hover:bg-beige hover:text-primary 2xl:px-4 ${focusClass} ${
                                            isActive(pathname, href) ? 'bg-rose-blush/60 text-primary' : 'text-muted'
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="order-3 w-full xl:order-0 xl:mx-auto xl:w-auto xl:min-w-0 xl:flex-1 xl:max-w-2xl *:w-full">
                        <Search />
                    </div>

                    <div className="order-2 ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5 xl:order-0 xl:ml-0 xl:border-l xl:border-divider xl:pl-4">
                        {/* Notifications */}
                        {signedIn && (
                            <div ref={notificationsMenuRef} className="relative">
                                <button
                                    ref={notificationsTriggerRef}
                                    type="button"
                                    title="Notifications"
                                    aria-label={notificationsLabel}
                                    aria-haspopup="true"
                                    aria-expanded={notificationsOpen}
                                    aria-controls="header-notifications-menu"
                                    onClick={() => {
                                        setAccountOpen(false);
                                        setNotificationsOpen((open) => !open);
                                    }}
                                    className={`${actionClass} relative ${notificationsOpen || isActive(pathname, '/notifications') ? 'bg-rose-blush' : ''}`}
                                >
                                    <Bell className="size-5" aria-hidden="true" />
                                    <CountBadge count={unread} className="absolute right-1 top-0.5" />
                                </button>

                                {notificationsOpen && (
                                    <div
                                        id="header-notifications-menu"
                                        role="region"
                                        aria-label="Recent notifications"
                                        className={`${dropdownClass} w-[min(22rem,calc(100vw-1.5rem))]`}
                                    >
                                        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
                                            <p className="font-semibold">Notifications</p>
                                            {unread > 0 && <span className="text-xs text-muted">{unread} unread</span>}
                                        </div>

                                        {preview.length ? (
                                            <ul className="max-h-80 overflow-y-auto p-2">
                                                {preview.map((notification) => (
                                                    <li key={notification.notification_id}>
                                                        <Link
                                                            href={notification.link || '/notifications'}
                                                            onClick={() => {
                                                                openNotification(notification);
                                                                setNotificationsOpen(false);
                                                            }}
                                                            className={`flex min-h-16 items-start gap-3 rounded-xl px-3 py-3 text-sm transition hover:bg-beige ${focusClass}`}
                                                        >
                                                            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.is_read ? 'bg-divider' : 'bg-primary'}`} aria-hidden="true" />
                                                            <span className="min-w-0 flex-1">
                                                                <span className="block font-medium">{notification.title}</span>
                                                                {notification.body && <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{notification.body}</span>}
                                                            </span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="px-4 py-7 text-center text-sm text-muted">You’re all caught up.</p>
                                        )}

                                        <div className="border-t border-divider p-2">
                                            <Link
                                                href="/notifications"
                                                onClick={() => setNotificationsOpen(false)}
                                                className={`${dropdownItemClass} justify-center text-primary hover:bg-rose-blush/60`}
                                            >
                                                View all notifications <ChevronRight className="size-4" aria-hidden="true" />
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Wishlist and cart */}
                        {actions.map(({ href, label, Icon, key }) => (
                            <Link
                                key={href}
                                href={href}
                                title={label}
                                aria-label={countLabel(label, counts[key])}
                                aria-current={isActive(pathname, href) ? 'page' : undefined}
                                className={`${actionClass} ${key === 'wishlist' ? 'hidden md:flex' : ''} ${isActive(pathname, href) ? 'bg-rose-blush' : ''}`}
                            >
                                <span className="relative" aria-hidden="true">
                                    <Icon className="size-5" />
                                    <CountBadge count={counts[key]} className="absolute -right-2.5 -top-2.5" />
                                </span>
                            </Link>
                        ))}

                        {/* Account */}
                        <div ref={accountMenuRef} className="relative hidden md:block">
                            {signedIn ? (
                                <>
                                    <button
                                        ref={accountTriggerRef}
                                        type="button"
                                        aria-label={`Account menu for ${user.full_name}`}
                                        aria-haspopup="menu"
                                        aria-expanded={accountOpen}
                                        aria-controls="account-menu"
                                        onClick={() => {
                                            setNotificationsOpen(false);
                                            setAccountOpen((open) => !open);
                                        }}
                                        className={`${actionClass} border border-divider/80 bg-surface/80 hover:border-dusty-rose`}
                                    >
                                        {accountIcon}
                                        <span className="max-w-24 truncate xl:max-w-32">{firstName}</span>
                                        <ChevronDown className={`hidden size-4 text-muted transition-transform lg:block ${accountOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                    </button>

                                    {accountOpen && (
                                        <div id="account-menu" role="menu" aria-label="Account options" className={`${dropdownClass} w-64 p-2`}>
                                            <div className="border-b border-divider px-3 py-3">
                                                <p className="truncate text-sm font-semibold">{user.full_name}</p>
                                                <p className="mt-0.5 text-xs text-muted">{roleLabel}</p>
                                            </div>
                                            <div className="py-1">
                                                <Link ref={accountFirstItemRef} href="/profile" role="menuitem" onClick={() => setAccountOpen(false)} className={`${dropdownItemClass} text-muted hover:bg-beige hover:text-text`}>
                                                    <UserRound className="size-4" aria-hidden="true" /> My profile
                                                </Link>
                                                <Link href="/settings" role="menuitem" onClick={() => setAccountOpen(false)} className={`${dropdownItemClass} text-muted hover:bg-beige hover:text-text`}>
                                                    <Settings className="size-4" aria-hidden="true" /> Account settings
                                                </Link>
                                                {workspaceHref && (
                                                    <Link href={workspaceHref} role="menuitem" onClick={() => setAccountOpen(false)} className={`${dropdownItemClass} text-primary hover:bg-rose-blush/50`}>
                                                        <LayoutDashboard className="size-4" aria-hidden="true" /> {workspaceLabel}
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="border-t border-divider pt-1">
                                                <button type="button" role="menuitem" onClick={handleLogout} className={`${dropdownItemClass} text-error hover:bg-error/10`}>
                                                    <LogOut className="size-4" aria-hidden="true" /> Sign out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link href="/login" className={actionClass}>
                                    <User className="size-5 shrink-0" aria-hidden="true" />
                                    <span className="hidden lg:inline">Sign in</span>
                                </Link>
                            )}
                        </div>

                        <button
                            ref={triggerRef}
                            type="button"
                            onClick={() => setOpenOn(pathname)}
                            aria-label="Open menu"
                            aria-expanded={isMenuOpen}
                            aria-controls={MENU_ID}
                            className={`${iconButtonClass} xl:hidden`}
                        >
                            <Menu className="size-6" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Outside <header>: its backdrop-blur would trap this fixed overlay inside the header's height */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-200 xl:hidden">
                    <button type="button" aria-label="Close menu" tabIndex={-1} onClick={closeMenu} className="absolute inset-0 h-full w-full cursor-default bg-text/50" />

                    <div
                        id={MENU_ID}
                        ref={panelRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="absolute right-0 top-0 flex h-full w-[min(20rem,88vw)] flex-col overflow-y-auto rounded-l-3xl bg-surface text-text shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
                            <Brand logoUrl={brandLogoUrl} />
                            <button ref={closeButtonRef} type="button" onClick={closeMenu} aria-label="Close menu" className={iconButtonClass}>
                                <X className="size-6" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Browse */}
                        <ul className="space-y-1 px-3 py-4">
                            {headerLinks.map(({ href, label }) => {
                                const Icon = getBrowseIcon(href, label);
                                return (
                                    <MenuRow
                                        key={href}
                                        href={href}
                                        label={label}
                                        onClick={closeMenu}
                                        active={isActive(pathname, href)}
                                        icon={<Icon className={rowIconClass} aria-hidden="true" />}
                                        end={chevron}
                                    />
                                );
                            })}
                        </ul>

                        {/* Account */}
                        <ul className="space-y-1 border-t border-divider px-3 py-4">
                            {signedIn ? (
                                <>
                                    <MenuRow href="/profile" label={`My profile · ${user.full_name}`} onClick={closeMenu} icon={accountIcon} end={chevron} />
                                    <MenuRow href="/settings" label="Account settings" onClick={closeMenu} icon={<Settings className={rowIconClass} aria-hidden="true" />} end={chevron} />
                                    {workspaceHref && (
                                        <MenuRow href={workspaceHref} label={workspaceLabel} onClick={closeMenu} className="text-primary" icon={<LayoutDashboard className="size-5 shrink-0" aria-hidden="true" />} end={chevron} />
                                    )}
                                </>
                            ) : (
                                <MenuRow href="/login" label="Sign in" onClick={closeMenu} icon={<User className={rowIconClass} aria-hidden="true" />} end={chevron} />
                            )}

                            {actions.map(({ href, label, Icon, key }) => (
                                <MenuRow
                                    key={href}
                                    href={href}
                                    label={label}
                                    ariaLabel={countLabel(label, counts[key])}
                                    onClick={closeMenu}
                                    active={isActive(pathname, href)}
                                    icon={<Icon className={rowIconClass} aria-hidden="true" />}
                                    end={<CountBadge count={counts[key]} />}
                                />
                            ))}

                            {signedIn && (
                                <>
                                    <MenuRow
                                        href="/notifications"
                                        label="Notifications"
                                        ariaLabel={notificationsLabel}
                                        onClick={closeMenu}
                                        active={isActive(pathname, '/notifications')}
                                        icon={<Bell className={rowIconClass} aria-hidden="true" />}
                                        end={<CountBadge count={unread} />}
                                    />
                                    <li>
                                        <button type="button" onClick={handleLogout} className={`${menuLinkClass} w-full text-left text-error hover:bg-error/10`}>
                                            <LogOut className="size-5 shrink-0" aria-hidden="true" />
                                            <span className="flex-1">Sign out</span>
                                        </button>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            )}
        </>
    );
}
