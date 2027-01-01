// components/layout/header-parts.tsx
'use client';
import Link from 'next/link';
import { useEffect, type ReactNode, type RefObject } from 'react';

/* ───────── Styles ───────── */

export const focusClass =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export const dropdownClass =
    'absolute right-0 top-[calc(100%+0.75rem)] z-50 overflow-hidden rounded-2xl border border-divider bg-surface text-text shadow-xl';

// No text color here, so each item sets its own
export const dropdownItemClass = `flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ${focusClass}`;

export const menuLinkClass = `flex min-h-12 items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-[15px] font-semibold text-[#49343a] transition-all hover:border-[#eadfdc] hover:bg-[#f3e8e3] ${focusClass}`;

/* ───────── Close on outside click / Escape ───────── */

export function useDismiss(
    open: boolean,
    setOpen: (value: boolean) => void,
    menuRef: RefObject<HTMLElement | null>,
    triggerRef: RefObject<HTMLElement | null>,
) {
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setOpen(false);
            triggerRef.current?.focus();
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open, setOpen, menuRef, triggerRef]);
}

/* ───────── Mobile menu row ───────── */

type MenuRowProps = {
    href: string;
    label: ReactNode;
    icon: ReactNode;
    onClick: () => void;
    active?: boolean;
    end?: ReactNode;
    className?: string;
    ariaLabel?: string;
};

export function MenuRow({ href, label, icon, onClick, active, end, className = '', ariaLabel }: MenuRowProps) {
    return (
        <li>
            <Link
                href={href}
                onClick={onClick}
                aria-label={ariaLabel}
                aria-current={active ? 'page' : undefined}
                className={`${menuLinkClass} ${active ? 'border-[#d7b7bb] bg-[#ead0d1] text-[#874654] shadow-[0_6px_18px_rgba(135,70,84,0.08)]' : ''} ${className}`}
            >
                {icon}
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {end}
            </Link>
        </li>
    );
}