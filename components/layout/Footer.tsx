'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/* ───────── Types ───────── */
type LinkItem = { label: string; href: string };
type FooterColumn = { id: string; title: string; links: LinkItem[] };
type FooterSettings = { logoUrl: string; tagline: string; columns: FooterColumn[]; copyright: string };

/* ───────── Styles ───────── */
const containerClass = 'mx-auto max-w-screen-2xl px-5 sm:px-8';
const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-blush';

/* ───────── Data ───────── */
function useFooterSettings() {
    const [settings, setSettings] = useState<FooterSettings | null>(null);

    useEffect(() => {
        fetch('/api/platform-settings')
            .then((response) => (response.ok ? response.json() : null))
            .then((data) => {
                if (!data) return;
                setSettings({
                    logoUrl: data.brandLogoUrl,
                    tagline: data.footerTagline,
                    columns: data.footerColumns,
                    copyright: data.copyright,
                });
            })
            .catch(() => {});
    }, []);

    return settings;
}

/* ───────── Sections ───────── */

function FooterBrand({ logoUrl, tagline }: { logoUrl?: string; tagline?: string }) {
    return (
        <div className="space-y-4">
            <Link href="/" aria-label="SeoulGlow home" className={`inline-flex items-center gap-3 rounded-lg ${focusClass}`}>
                {logoUrl && <Image src={logoUrl} alt="" width={42} height={46} unoptimized className="h-11 w-auto object-contain" />}
                <span className="font-display text-3xl tracking-[-0.04em] lg:text-4xl">
                    Seoul<span className="text-rose-blush">Glow</span>
                </span>
            </Link>
            {tagline && <p className="max-w-sm text-sm leading-7 text-white/70">{tagline}</p>}
        </div>
    );
}

function LinkColumn({ title, links }: FooterColumn) {
    return (
        <nav aria-label={title}>
            <h2 className="mb-4 font-display text-xl text-white">{title}</h2>
            <ul className="space-y-1 text-sm text-white/75">
                {links.map((item, index) => (
                    <li key={index}>
                        <Link href={item.href} className={`inline-block rounded py-1.5 transition-colors hover:text-rose-blush ${focusClass}`}>
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

function BackToTop() {
    const scrollToTop = () => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    return (
        <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-medium text-white/85 transition hover:border-rose-blush/70 hover:bg-white/5 hover:text-rose-blush ${focusClass}`}
        >
            <ArrowUp size={16} aria-hidden="true" /> Back to top
        </button>
    );
}

/* ───────── Footer ───────── */

export default function Footer() {
    const settings = useFooterSettings();

    return (
        <footer className="mt-16 border-t border-divider bg-text pb-[calc(6rem+env(safe-area-inset-bottom,0px))] text-white lg:pb-0">
            <div className={`${containerClass} grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16`}>
                <FooterBrand logoUrl={settings?.logoUrl} tagline={settings?.tagline} />

                <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-8 md:grid-cols-3 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
                    {settings?.columns.map((column) => <LinkColumn key={column.id} {...column} />)}
                </div>
            </div>

            <div className="border-t border-white/15">
                <div className={`${containerClass} flex flex-col-reverse items-center gap-4 py-5 text-center sm:flex-row sm:justify-between sm:text-left`}>
                    <p className="text-xs tracking-wide text-white/60">{settings?.copyright}</p>
                    <BackToTop />
                </div>
            </div>
        </footer>
    );
}