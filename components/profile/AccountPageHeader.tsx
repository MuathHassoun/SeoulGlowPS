import type { LucideIcon } from 'lucide-react';

type AccountPageHeaderProps = {
  title: string;
  description: string;
  Icon: LucideIcon;
};

export default function AccountPageHeader({ title, description, Icon }: AccountPageHeaderProps) {
  return (
    <header className="relative mb-7 overflow-hidden rounded-3xl border border-divider bg-gradient-to-br from-surface via-surface to-rose-blush/25 p-5 shadow-sm sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-rose-blush/20 blur-3xl" />
      <div className="relative flex items-center gap-4 sm:gap-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/70 bg-white/75 text-primary shadow-sm sm:size-14">
          <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">Your SeoulGlow account</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-rose-blush via-primary/70 to-transparent" />
    </header>
  );
}
