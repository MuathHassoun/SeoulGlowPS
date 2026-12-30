'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
    ClipboardList, Eye, FolderTree, LayoutDashboard, MessageCircle, Package, ShoppingBag, type LucideIcon,
} from 'lucide-react';

/* ───────── Data ───────── */

type NavLink = { href: string; label: string; mobileLabel: string; Icon: LucideIcon; exact?: boolean };

const links: NavLink[] = [
    { href: '/monitor', label: 'Overview', mobileLabel: 'Home', Icon: LayoutDashboard, exact: true },
    { href: '/monitor/products', label: 'Products', mobileLabel: 'Products', Icon: Package },
    { href: '/monitor/categories', label: 'Categories', mobileLabel: 'Catalog', Icon: FolderTree },
    { href: '/monitor/orders', label: 'Orders', mobileLabel: 'Orders', Icon: ShoppingBag },
    { href: '/monitor/reports', label: 'My reports', mobileLabel: 'Reports', Icon: ClipboardList },
    { href: '/monitor/support', label: 'Support inbox', mobileLabel: 'Support', Icon: MessageCircle },
];

/* ───────── Styles ───────── */

const navClass = [
    // Mobile: floating bottom bar
    'fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex gap-1 overflow-x-auto overflow-y-hidden rounded-2xl border border-white/60 bg-surface/85 p-2 shadow-[0_12px_40px_rgba(55,35,40,0.2)] backdrop-blur-2xl',
    // Desktop: sidebar
    'lg:sticky lg:inset-auto lg:top-28 lg:max-h-[calc(100svh-7rem)] lg:flex-col lg:self-start lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-divider lg:bg-surface lg:p-3 lg:shadow-sm lg:backdrop-blur-none',
].join(' ');

const linkClass =
    'flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:text-sm lg:w-full lg:gap-3';

/* ───────── Component ───────── */

export default function MonitorNav() {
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
        <nav ref={navRef} aria-label="Monitor" className={navClass}>
            {links.map(({ href, label, mobileLabel, Icon, exact }) => {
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

            {/* Main action, set apart from the page links */}
            <div className="shrink-0 border-l border-divider pl-2 lg:mt-2 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-3">
                <Link href="/monitor/reports/new" className={`${linkClass} bg-rose-blush/70 text-primary hover:bg-rose-blush lg:justify-center`}>
                    <Eye size={18} aria-hidden="true" className="shrink-0" />
                    <span className="lg:hidden">Report</span>
                    <span className="hidden lg:inline">Report an issue</span>
                </Link>
            </div>
        </nav>
    );
}
