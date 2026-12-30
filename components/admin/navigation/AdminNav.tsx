'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
    ClipboardList, FolderTree, Info, LayoutDashboard, Megaphone, MessageCircle, Package,
    PanelBottom, ScrollText, Settings, ShoppingBag, Star, Users, type LucideIcon,
} from 'lucide-react';

/* ───────── Data ───────── */

type NavLink = { href: string; label: string; mobileLabel: string; Icon: LucideIcon; exact?: boolean };

const groups: { label: string; links: NavLink[] }[] = [
    {
        label: 'Overview',
        links: [{ href: '/admin', label: 'Dashboard', mobileLabel: 'Home', Icon: LayoutDashboard, exact: true }],
    },
    {
        label: 'Store management',
        links: [
            { href: '/admin/orders', label: 'Orders', mobileLabel: 'Orders', Icon: ShoppingBag },
            { href: '/admin/products', label: 'Products', mobileLabel: 'Products', Icon: Package },
            { href: '/admin/categories', label: 'Categories', mobileLabel: 'Catalog', Icon: FolderTree },
            { href: '/admin/ads', label: 'Advertisements', mobileLabel: 'Ads', Icon: Megaphone },
        ],
    },
    {
        label: 'Platform content',
        links: [
            { href: '/admin/about', label: 'About platform', mobileLabel: 'About', Icon: Info },
            { href: '/admin/policies', label: 'Policies', mobileLabel: 'Policies', Icon: ScrollText },
            { href: '/admin/footer', label: 'Footer', mobileLabel: 'Footer', Icon: PanelBottom },
        ],
    },
    {
        label: 'Operations',
        links: [
            { href: '/admin/reports', label: 'Monitor reports', mobileLabel: 'Reports', Icon: ClipboardList },
            { href: '/admin/support', label: 'Support inbox', mobileLabel: 'Support', Icon: MessageCircle },
        ],
    },
    {
        label: 'People & feedback',
        links: [
            { href: '/admin/users', label: 'Users', mobileLabel: 'Users', Icon: Users },
            { href: '/admin/platform-reviews', label: 'Platform reviews', mobileLabel: 'Reviews', Icon: Star },
        ],
    },
    {
        label: 'Configuration',
        links: [{ href: '/admin/settings', label: 'Platform settings', mobileLabel: 'Settings', Icon: Settings }],
    },
];

/* ───────── Styles ───────── */

const navClass = [
    // Mobile: floating bottom bar
    'fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex gap-2 overflow-x-auto overflow-y-hidden rounded-2xl border border-white/60 bg-surface/85 p-2 shadow-[0_12px_40px_rgba(55,35,40,0.2)] backdrop-blur-2xl',
    // Desktop: sidebar
    'lg:sticky lg:inset-auto lg:top-28 lg:max-h-[calc(100svh-7rem)] lg:flex-col lg:gap-0 lg:self-start lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-divider lg:bg-surface lg:p-3 lg:shadow-sm lg:backdrop-blur-none',
].join(' ');

const groupClass =
    'flex shrink-0 items-center gap-1 border-divider not-last:border-r not-last:pr-2 lg:w-full lg:flex-col lg:items-stretch lg:not-last:border-r-0 lg:not-last:border-b lg:not-last:pr-0 lg:not-last:pb-2';

const linkClass =
    'flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:text-sm lg:w-full lg:gap-3';

/* ───────── Component ───────── */

export default function AdminNav() {
    const pathname = usePathname();
    const navRef = useRef<HTMLElement>(null);

    // Keep the current page's link in view, without scrolling the page itself
    useEffect(() => {
        const nav = navRef.current;
        const current = nav?.querySelector('[aria-current="page"]');
        if (!nav || !current) return;

        const navBox = nav.getBoundingClientRect();
        const box = current.getBoundingClientRect();
        nav.scrollBy({
            left: box.left + box.width / 2 - (navBox.left + navBox.width / 2),
            top: box.top + box.height / 2 - (navBox.top + navBox.height / 2),
        });
    }, [pathname]);

    return (
        <nav ref={navRef} aria-label="Admin" className={navClass}>
            {groups.map((group) => (
                <div key={group.label} className={groupClass}>
                    <h2 className="sr-only lg:not-sr-only lg:px-3 lg:pb-1 lg:pt-3 lg:text-[11px] lg:font-semibold lg:text-muted">
                        {group.label}
                    </h2>
                    {group.links.map(({ href, label, mobileLabel, Icon, exact }) => {
                        const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={`${linkClass} ${active ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-beige hover:text-text'}`}
                            >
                                <Icon size={18} aria-hidden="true" className="shrink-0" />
                                <span className="lg:hidden">{mobileLabel}</span>
                                <span className="hidden lg:inline">{label}</span>
                            </Link>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
}
