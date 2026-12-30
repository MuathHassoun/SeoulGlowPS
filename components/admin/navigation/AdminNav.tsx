'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
    ClipboardList, FolderTree, Info, LayoutDashboard, Megaphone, MessageCircle, Package,
    PanelBottom, ScrollText, Settings, ShoppingBag, Star, Users, ShieldCheck, Ellipsis, type LucideIcon,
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
        links: [
            { href: '/admin/settings', label: 'Platform settings', mobileLabel: 'Settings', Icon: Settings },
            { href: '/admin/monitor-permissions', label: 'Monitor permissions', mobileLabel: 'Access', Icon: ShieldCheck },
        ],
    },
];

const mobilePrimary: NavLink[] = [
    groups[0].links[0],
    groups[1].links[0],
    groups[1].links[2],
    groups[3].links[0],
];
const mobileMore = groups.flatMap((group) => group.links).filter((link) => !mobilePrimary.some((primary) => primary.href === link.href));

/* ───────── Styles ───────── */

const navClass = [
    // Mobile: floating bottom bar
    'hidden',
    // Desktop: sidebar
    'lg:sticky lg:inset-auto lg:top-6 lg:max-h-[calc(100svh-3rem)] lg:flex-col lg:gap-0 lg:self-start lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl lg:border lg:border-divider lg:bg-surface lg:p-3 lg:shadow-[0_8px_24px_rgba(73,52,58,0.08)] lg:backdrop-blur-none',
].join(' ');

const groupClass =
    'flex shrink-0 items-center gap-1 border-divider not-last:border-r not-last:pr-2 lg:w-full lg:flex-col lg:items-stretch lg:not-last:border-r-0 lg:not-last:border-b lg:not-last:pr-0 lg:not-last:pb-2 lg:not-last:mb-1';

const linkClass =
    'flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-xs font-semibold tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:text-sm lg:w-full lg:gap-3';

/* ───────── Component ───────── */

export default function AdminNav() {
    const pathname = usePathname();
    const navRef = useRef<HTMLElement>(null);
    const [moreOpen, setMoreOpen] = useState(false);

    // Keep the current page's link in view, without scrolling the page itself
    useEffect(() => {
        const nav = navRef.current;
        if (window.matchMedia('(max-width: 1023px)').matches) return;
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
        <>
        <nav aria-label="Admin mobile" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 gap-1 overflow-visible rounded-2xl border border-white/70 bg-surface/90 p-2 shadow-[0_12px_40px_rgba(55,35,40,0.2)] backdrop-blur-2xl lg:hidden">
            {mobilePrimary.map(({ href, mobileLabel, Icon, exact }) => {
                const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
                return <Link key={href} href={href} aria-current={active ? 'page' : undefined} onClick={() => setMoreOpen(false)} className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold leading-tight ${active ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-beige hover:text-text'}`}><Icon size={18} aria-hidden="true" /><span className="truncate">{mobileLabel}</span></Link>;
            })}
            <button type="button" aria-expanded={moreOpen} aria-haspopup="menu" onClick={() => setMoreOpen((open) => !open)} className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold leading-tight ${mobileMore.some((link) => pathname === link.href || pathname.startsWith(`${link.href}/`)) ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-beige hover:text-text'}`}><Ellipsis size={18} aria-hidden="true" /><span>More</span></button>
            {moreOpen && <div role="menu" aria-label="More admin pages" className="absolute inset-x-2 bottom-full mb-2 grid max-h-[min(60vh,26rem)] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-divider bg-surface p-2 shadow-xl">
                {mobileMore.map(({ href, mobileLabel, Icon, exact }) => {
                    const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
                    return <Link key={href} role="menuitem" href={href} onClick={() => setMoreOpen(false)} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-semibold ${active ? 'bg-rose-blush text-primary' : 'text-muted hover:bg-beige hover:text-text'}`}><Icon size={17} aria-hidden="true" />{mobileLabel}</Link>;
                })}
            </div>}
        </nav>

        <nav ref={navRef} aria-label="Admin" className={`${navClass} lg:flex`}>
            {groups.map((group) => (
                <div key={group.label} className={groupClass}>
                    <h2 className="sr-only lg:not-sr-only lg:px-3 lg:pb-1 lg:pt-3 lg:font-display lg:text-[12px] lg:font-bold lg:text-text">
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
        </>
    );
}
