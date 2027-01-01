// components/monitor/MonitorNav.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
    ClipboardList, Eye, FolderTree, LayoutDashboard, Megaphone, MessageCircle, Package, ShoppingBag, type LucideIcon,
} from 'lucide-react';
import WorkspaceDock from '@/components/layout/WorkspaceDock';

type NavLink = { href: string; label: string; mobileLabel: string; Icon: LucideIcon; exact?: boolean };

const links: NavLink[] = [
    { href: '/monitor', label: 'Overview', mobileLabel: 'Home', Icon: LayoutDashboard, exact: true },
    { href: '/monitor/products', label: 'Products', mobileLabel: 'Products', Icon: Package },
    { href: '/monitor/categories', label: 'Categories', mobileLabel: 'Catalog', Icon: FolderTree },
    { href: '/monitor/ads', label: 'Advertisements', mobileLabel: 'Ads', Icon: Megaphone },
    { href: '/monitor/orders', label: 'Orders', mobileLabel: 'Orders', Icon: ShoppingBag },
    { href: '/monitor/reports', label: 'My reports', mobileLabel: 'Reports', Icon: ClipboardList },
    { href: '/monitor/support', label: 'Support inbox', mobileLabel: 'Support', Icon: MessageCircle },
];
const [home, products, catalog, ads, orders, reports, support] = links;
const newReport = { href: '/monitor/reports/new', mobileLabel: 'Report issue', Icon: Eye };

const groups = [
    { label: 'Overview', links: [home] },
    { label: 'Store management', links: [products, catalog, ads, orders] },
    { label: 'Operations', links: [reports, support] },
];

const linkClass =
    'flex min-h-11 w-full shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 text-sm font-semibold tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

export default function MonitorNav() {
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
            <WorkspaceDock label="Monitor mobile" start={[home, products]} center={newReport} end={catalog} more={[ads, orders, reports, support]} />

            <nav ref={navRef} aria-label="Monitor" className="hidden lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-3rem)] lg:flex-col lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl lg:border lg:border-divider lg:bg-surface lg:p-3 lg:shadow-[0_8px_24px_rgba(73,52,58,0.08)]">
                {groups.map((group) => (
                    <div key={group.label} className="mb-1 flex shrink-0 flex-col gap-1 border-divider not-last:border-b not-last:pb-2">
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

                {/* Main action, set apart from the page links */}
                <div className="mt-2 shrink-0 border-t border-divider pt-3">
                    <Link href="/monitor/reports/new" className={`${linkClass} justify-center bg-rose-blush/70 text-primary hover:bg-rose-blush`}>
                        <Eye size={18} aria-hidden="true" className="shrink-0" />
                        Report an issue
                    </Link>
                </div>
            </nav>
        </>
    );
}