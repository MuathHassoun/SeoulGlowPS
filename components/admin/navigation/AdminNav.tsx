// components/admin/navigation/AdminNav.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
    ClipboardList, FolderTree, Info, LayoutDashboard, Megaphone, MessageCircle, Package,
    PanelBottom, ScrollText, Settings, ShoppingBag, Star, Users, ShieldCheck, type LucideIcon,
} from 'lucide-react';
import WorkspaceDock from '@/components/layout/WorkspaceDock';

type NavLink = { href: string; label: string; mobileLabel: string; Icon: LucideIcon; exact?: boolean };

const groups: { label: string; links: NavLink[] }[] = [
    { label: 'Overview', links: [{ href: '/admin', label: 'Dashboard', mobileLabel: 'Home', Icon: LayoutDashboard, exact: true }] },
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
        links: [
            { href: '/admin/settings', label: 'Platform settings', mobileLabel: 'Settings', Icon: Settings },
            { href: '/admin/monitor-permissions', label: 'Monitor permissions', mobileLabel: 'Access', Icon: ShieldCheck },
        ],
    },
];

const all = groups.flatMap((group) => group.links);
const byHref = (href: string) => all.find((link) => link.href === href)!;
const home = byHref('/admin');
const catalog = byHref('/admin/categories');
const orders = byHref('/admin/orders');
const reports = byHref('/admin/reports');
const more = all.filter((link) => ![home, catalog, orders, reports].includes(link));

const linkClass =
    'flex min-h-11 w-full shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 text-sm font-semibold tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

export default function AdminNav() {
    const pathname = usePathname();
    const navRef = useRef<HTMLElement>(null);

    // Keep the current page's link in view, without scrolling the page itself
    useEffect(() => {
        const nav = navRef.current;
        if (window.matchMedia('(max-width: 1023px)').matches) return;
        const current = nav?.querySelector('[aria-current="page"]');
        if (!nav || !current) return;
        const navBox = nav.getBoundingClientRect();
        const box = current.getBoundingClientRect();
        nav.scrollBy({ top: box.top + box.height / 2 - (navBox.top + navBox.height / 2) });
    }, [pathname]);

    return (
        <>
            <WorkspaceDock label="Admin mobile" start={[home, catalog]} center={orders} end={reports} more={more} />

            <nav ref={navRef} aria-label="Admin" className="hidden lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-3rem)] lg:flex-col lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl lg:border lg:border-divider lg:bg-surface lg:p-3 lg:shadow-[0_8px_24px_rgba(73,52,58,0.08)]">
                {groups.map((group) => (
                    <div key={group.label} className="flex shrink-0 flex-col gap-1 border-divider not-last:mb-1 not-last:border-b not-last:pb-2">
                        <h2 className="px-3 pb-1 pt-3 font-display text-[12px] font-bold text-text">{group.label}</h2>
                        {group.links.map(({ href, label, Icon, exact }) => {
                            const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
                            return (
                                <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`${linkClass} ${active ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-beige hover:text-text'}`}>
                                    <Icon size={18} aria-hidden="true" className="shrink-0" />
                                    {label}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
        </>
    );
}