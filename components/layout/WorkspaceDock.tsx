// components/layout/WorkspaceDock.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Ellipsis, type LucideIcon } from 'lucide-react';
import { focusClass } from './header-parts';
import './header.css';

export type DockLink = { href: string; mobileLabel: string; Icon: LucideIcon; exact?: boolean };

const itemClass = `flex min-h-13 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${focusClass}`;

const isActive = (pathname: string, { href, exact }: DockLink) =>
    pathname === href || (!exact && pathname.startsWith(`${href}/`));

type Props = {
    label: string;
    /** Exactly two links on each side of the raised center button */
    start: [DockLink, DockLink];
    center: DockLink;
    end: DockLink;
    more: DockLink[];
};

export default function WorkspaceDock({ label, start, center, end, more }: Props) {
    const pathname = usePathname();
    const [openOn, setOpenOn] = useState<string | null>(null);
    const open = openOn === pathname;
    const close = () => setOpenOn(null);
    // The center page wins over a parent link (e.g. /reports/new over /reports)
    const onCenter = isActive(pathname, center);
    const moreActive = !onCenter && more.some((link) => isActive(pathname, link));

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpenOn(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open]);

    const item = (link: DockLink) => {
        const { href, mobileLabel, Icon } = link;
        const active = !onCenter && isActive(pathname, link);
        return (
            <Link key={href} href={href} onClick={close} aria-current={active ? 'page' : undefined} className={`${itemClass} ${active ? 'bg-rose-blush text-primary' : 'text-muted'}`}>
                <Icon className="size-5" aria-hidden="true" />
                <span className="max-w-full truncate">{mobileLabel}</span>
            </Link>
        );
    };

    return (
        <div className="lg:hidden">
            {open && <button type="button" aria-label="Close" onClick={close} className="fixed inset-0 z-80 bg-text/30 backdrop-blur-sm" />}

            <nav aria-label={label} className="store-dock glow-rim glow-rim-lifted fixed inset-x-3 z-90 mx-auto grid max-w-md grid-cols-5 items-center rounded-full p-1.5">
                {start.map(item)}
                <Link
                    href={center.href}
                    onClick={close}
                    aria-label={center.mobileLabel}
                    aria-current={onCenter ? 'page' : undefined}
                    className={`mx-auto -mt-8 grid size-16 place-items-center rounded-full bg-linear-to-br from-dusty-rose to-primary text-white shadow-[0_10px_24px_rgba(135,70,84,0.4)] ring-4 ring-white transition-transform active:scale-95 ${focusClass}`}
                >
                    <center.Icon className="size-6" aria-hidden="true" />
                </Link>
                {item(end)}
                <button type="button" aria-expanded={open} onClick={() => setOpenOn(open ? null : pathname)} className={`${itemClass} ${open || moreActive ? 'bg-rose-blush text-primary' : 'text-muted'}`}>
                    <Ellipsis className="size-5" aria-hidden="true" />
                    More
                </button>
            </nav>

            {open && (
                <div className="menu-sheet fixed inset-x-3 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] z-90 mx-auto grid max-h-[60vh] max-w-md grid-cols-2 gap-2 overflow-y-auto rounded-4xl bg-background p-3 shadow-2xl">
                    {more.map((link) => {
                        const { href, mobileLabel, Icon } = link;
                        const active = !onCenter && isActive(pathname, link);
                        return (
                            <Link key={href} href={href} onClick={close} aria-current={active ? 'page' : undefined} className={`flex h-20 flex-col justify-between rounded-3xl p-3 ${focusClass} ${active ? 'bg-primary text-white' : 'bg-linear-to-br from-rose-blush/70 to-beige text-text'}`}>
                                <Icon className="size-5" aria-hidden="true" />
                                <span className="text-sm font-semibold">{mobileLabel}</span>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}