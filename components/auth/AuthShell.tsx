// components/auth/AuthShell.tsx
import { mulish } from '@/lib/fonts';
import { Heart, Sparkles } from 'lucide-react';

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  illustration: React.ReactNode;
  children: React.ReactNode;
  layout?: 'login' | 'signup';
}

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  illustration,
  children,
  layout = 'login',
}: Props) {
  const isSignup = layout === 'signup';

  return (
    <div
      className={`${mulish.className} relative isolate overflow-hidden px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_42%,rgba(234,208,209,0.4),transparent_38%),linear-gradient(120deg,#fcf8f5_0%,#fffdfb_55%,#f6eeeb_100%)]"
      />

      <div
        className={`mx-auto grid w-full max-w-[1360px] items-stretch gap-7 xl:gap-12 ${
          isSignup
            ? 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]'
            : 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]'
        }`}
      >
        <section
          className={`relative z-10 mx-auto w-full rounded-[1.75rem] border border-white/90 bg-surface/90 p-5 shadow-[0_24px_70px_rgba(73,52,58,0.10)] backdrop-blur sm:p-8 lg:p-9 ${
            isSignup ? 'max-w-[600px]' : 'max-w-[520px]'
          }`}
        >
          <div className="mb-7">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-text sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-[34rem] text-base leading-7 text-muted sm:text-lg">
              {subtitle}
            </p>
          </div>
          {children}
        </section>

        <div
          aria-hidden="true"
          className={`relative hidden min-w-0 items-center justify-center overflow-hidden rounded-[2rem] border border-white/80 px-3 py-6 shadow-[0_20px_60px_rgba(73,52,58,0.07)] sm:px-5 lg:flex xl:px-7 ${
            isSignup ? 'bg-[#fff8f7]' : 'bg-[#fffaf8]'
          }`}
        >
          <div className="absolute inset-4 rounded-[1.5rem] border border-divider/70 sm:inset-5" />
          <div className="absolute left-7 top-7 z-20 inline-flex max-w-[calc(100%_-_3.5rem)] items-center gap-2 rounded-full border border-white bg-white/85 px-3 py-2 text-xs font-semibold text-text shadow-md backdrop-blur sm:left-9 sm:top-9 sm:px-4 sm:text-sm">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-rose-blush/60 text-primary">
              {isSignup ? <Sparkles className="size-4" /> : <Heart className="size-4" />}
            </span>
            <span>{isSignup ? 'Your glow starts here' : 'Your ritual, just for you'}</span>
          </div>
          <div className={`relative z-10 w-full ${isSignup ? 'max-w-[700px]' : 'max-w-[620px]'}`}>
            {illustration}
          </div>
          <div className="absolute bottom-7 right-7 z-20 rounded-2xl border border-white/90 bg-white/80 px-4 py-2.5 text-xs text-muted shadow-lg backdrop-blur sm:bottom-9 sm:right-9 sm:px-5 sm:py-3">
            <span className="mb-0.5 block font-semibold uppercase tracking-[0.16em] text-primary">
              {isSignup ? 'A fresh beginning' : 'Welcome back'}
            </span>
            <span>{isSignup ? 'Discover your new favorites' : 'Pick up where you left off'}</span>
          </div>
          <div className="absolute bottom-5 left-1/2 h-10 w-2/3 -translate-x-1/2 rounded-full bg-rose-blush/45 blur-2xl" />
        </div>
      </div>
    </div>
  );
}
