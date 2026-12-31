'use client';
import Link from 'next/link';
import Image from 'next/image';
import { LifeBuoy, Star } from 'lucide-react';
import { useEffect, useState, type SubmitEvent, type ReactNode } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useMounted } from '@/store/useWishlist';
import type { PlatformSettings } from '@/lib/platform-settings';

/* ───────── Types ───────── */

type PlatformPageContent = Pick<PlatformSettings, 'aboutTitle' | 'aboutSections' | 'policiesTitle' | 'policySections'>;
type ContentSection = PlatformSettings['aboutSections'][number];
type Ticket = { ticket_id: number; subject: string; message: string; status: string; staff_reply: string | null; created_at: string };
type PublicReview = { review_id: number; rating: number; comment: string | null; full_name: string };

/* ───────── Shared styles ───────── */

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const cardClass = 'rounded-2xl border border-divider bg-surface p-5 sm:p-6';
const emptyClass = 'rounded-2xl border border-dashed border-divider p-6 text-center text-sm text-muted';
const fieldClass = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 outline-none focus:border-primary';
const buttonClass = `min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50 ${focusClass}`;

/* ───────── Shared components ───────── */

function ServiceHero({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
    return (
        <header className="flex flex-col items-start gap-5 rounded-3xl bg-rose-blush/60 p-6 sm:flex-row sm:items-center sm:p-10">
            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-surface text-primary">{icon}</span>
            <div>
                <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
                <p className="mt-2 text-text">{children}</p>
            </div>
        </header>
    );
}

function SignInPrompt({ action }: { action: string }) {
    return (
        <p className="text-sm text-muted">
            Please <Link href="/login" className={`font-semibold text-primary underline ${focusClass}`}>sign in</Link> {action}
        </p>
    );
}

/* ───────── About: a brand story ───────── */

function AboutView({ title, sections }: { title?: string; sections: ContentSection[] }) {
    return (
        <article>
            <header className="border-b border-divider bg-beige px-4 py-16 text-center sm:py-24">
                <p className="font-display text-xl text-primary">SeoulGlow</p>
                <h1 className="mx-auto mt-3 max-w-3xl text-balance font-display text-4xl font-bold sm:text-6xl">{title}</h1>
            </header>
            <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:space-y-24 sm:py-20">
                {sections.map((section, index) => (
                    <section key={section.id} className={section.imageUrl ? 'grid items-center gap-8 md:grid-cols-2 md:gap-14' : 'mx-auto max-w-2xl text-center'}>
                        {section.imageUrl && (
                            <div className={`relative aspect-4/5 overflow-hidden rounded-t-full bg-beige ${index % 2 ? 'md:order-2' : ''}`}>
                                <Image src={section.imageUrl} alt={section.imageAlt || section.title} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                            </div>
                        )}
                        <div>
                            <h2 className="font-display text-3xl font-bold sm:text-4xl">{section.title}</h2>
                            {section.body && <p className="mt-5 whitespace-pre-wrap leading-8 text-muted">{section.body}</p>}
                            {section.bullets.length > 0 && (
                                <ul className="mt-6 flex flex-wrap gap-2 text-left">
                                    {section.bullets.map((bullet, i) => (
                                        <li key={i} className="rounded-2xl bg-rose-blush/60 px-4 py-2 text-sm">{bullet}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                ))}
            </div>
        </article>
    );
}

/* ───────── Policies: a readable document ───────── */

function PoliciesView({ title, sections }: { title?: string; sections: ContentSection[] }) {
    return (
        <article className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
            <h1 className="border-b-2 border-primary pb-6 font-display text-4xl font-bold sm:text-5xl">{title}</h1>
            <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
                <nav aria-label="On this page" className="h-fit rounded-2xl border border-divider bg-surface p-3 lg:sticky lg:top-28 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
                    <ul>
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a href={`#policy-${section.id}`} className={`block rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-beige hover:text-primary ${focusClass}`}>
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="max-w-3xl divide-y divide-divider">
                    {sections.map((section) => (
                        <section key={section.id} id={`policy-${section.id}`} className="scroll-mt-32 py-8 first:pt-0">
                            <h2 className="font-display text-2xl font-bold">{section.title}</h2>
                            {section.imageUrl && (
                                <div className="relative mt-5 aspect-video overflow-hidden rounded-2xl bg-beige">
                                    <Image src={section.imageUrl} alt={section.imageAlt || section.title} fill unoptimized sizes="(max-width: 1024px) 100vw, 768px" className="object-cover" />
                                </div>
                            )}
                            {section.body && <p className="mt-4 whitespace-pre-wrap leading-8 text-muted">{section.body}</p>}
                            {section.bullets.length > 0 && (
                                <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 marker:text-primary">
                                    {section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </article>
    );
}

export function PlatformContent({ kind }: { kind: 'about' | 'policies' }) {
    const [content, setContent] = useState<PlatformPageContent | null>(null);

    useEffect(() => {
        fetch('/api/platform-settings')
            .then((response) => (response.ok ? (response.json() as Promise<PlatformSettings>) : null))
            .then((settings) => {
                if (settings) setContent(settings);
            })
            .catch(() => {});
    }, []);

    const title = kind === 'about' ? content?.aboutTitle : content?.policiesTitle;
    const sections = (kind === 'about' ? content?.aboutSections : content?.policySections) ?? [];

    const View = kind === 'about' ? AboutView : PoliciesView;
    return <View title={title} sections={sections} />;
}

/* ───────── Support ───────── */

function TicketCard({ ticket }: { ticket: Ticket }) {
    return (
        <li className={cardClass}>
            <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 wrap-break-word font-semibold">{ticket.subject}</h3>
                <span className="shrink-0 rounded-full bg-rose-blush/60 px-2.5 py-1 text-xs capitalize">{ticket.status.replace('_', ' ')}</span>
            </div>
            <p className="mt-2 line-clamp-3 text-sm text-muted">{ticket.message}</p>
            {ticket.staff_reply && (
                <p className="mt-4 border-t border-divider pt-3 text-sm"><strong>Team reply:</strong> {ticket.staff_reply}</p>
            )}
        </li>
    );
}

export function SupportPage() {
    const user = useAppSelector((state) => state.user.userInfo);
    const mounted = useMounted();
    const signedIn = mounted && !!user;
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [notice, setNotice] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (!signedIn) return;
        fetch('/api/support')
            .then((response) => (response.ok ? response.json() : null))
            .then((data) => {
                if (data) setTickets(data.tickets ?? []);
            })
            .catch(() => {});
    }, [signedIn, user?.user_id]);

    const submit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSending(true);
        setNotice('');
        try {
            const response = await fetch('/api/support', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject, message }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Could not send request');
            setSubject('');
            setMessage('');
            setNotice('Your request was sent. You can follow its progress below.');
            const refreshed = await fetch('/api/support').then((result) => result.json());
            setTickets(refreshed.tickets ?? []);
        } catch (error) {
            setNotice(error instanceof Error ? error.message : 'Could not send request');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,.8fr)] lg:py-14">
            <div className="lg:col-span-2">
                <ServiceHero icon={<LifeBuoy className="size-8" />} title="Support">
                    Tell us what you need help with and our store team will follow up.
                </ServiceHero>
            </div>
            <section>
                {signedIn ? (
                    <form onSubmit={submit} className={`${cardClass} space-y-4 shadow-sm`}>
                        <label className="block text-sm font-medium">
                            Subject
                            <input required minLength={3} maxLength={180} value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldClass} />
                        </label>
                        <label className="block text-sm font-medium">
                            How can we help?
                            <textarea required minLength={10} maxLength={8000} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} className={fieldClass} />
                        </label>
                        {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
                        <button disabled={sending} className={`${buttonClass} w-full sm:w-auto`}>
                            {sending ? 'Sending…' : 'Send support request'}
                        </button>
                    </form>
                ) : (
                    <div className={cardClass}><SignInPrompt action="to contact support and view your requests." /></div>
                )}
            </section>

            <aside>
                <h2 className="text-lg font-bold">Your requests</h2>
                {!signedIn ? (
                    <p className={`${emptyClass} mt-3`}>Sign in to see support updates.</p>
                ) : tickets.length === 0 ? (
                    <p className={`${emptyClass} mt-3`}>No requests yet.</p>
                ) : (
                    <ul className="mt-3 space-y-3">
                        {tickets.map((ticket) => <TicketCard key={ticket.ticket_id} ticket={ticket} />)}
                    </ul>
                )}
            </aside>
        </div>
    );
}

/* ───────── Platform rating ───────── */

function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
    return (
        <fieldset className="mt-4">
            <legend className="text-sm font-medium">Your rating</legend>
            <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                        aria-pressed={value === star}
                        onClick={() => onChange(star)}
                        className={`size-11 cursor-pointer rounded-lg text-3xl ${focusClass} ${star <= value ? 'text-primary' : 'text-divider'}`}
                    >
                        ★
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

function ReviewCard({ review }: { review: PublicReview }) {
    return (
        <li className={cardClass}>
            <p className="text-primary" role="img" aria-label={`${review.rating} out of 5`}>
                {'★'.repeat(review.rating)}
                <span className="text-divider">{'☆'.repeat(5 - review.rating)}</span>
            </p>
            <p className="mt-2 text-sm leading-6">{review.comment || 'Enjoying SeoulGlow.'}</p>
            <p className="mt-3 text-xs text-muted">{review.full_name}</p>
        </li>
    );
}

export function PlatformRatingPage() {
    const user = useAppSelector((state) => state.user.userInfo);
    const mounted = useMounted();
    const signedIn = mounted && !!user;
    const [reviews, setReviews] = useState<PublicReview[]>([]);
    const [average, setAverage] = useState(0);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [notice, setNotice] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetch('/api/platform-reviews')
            .then((response) => response.json())
            .then((data) => {
                setAverage(Number(data.summary?.average ?? 0));
                setReviews(data.reviews ?? []);
            })
            .catch(() => {});
    }, []);

    const submit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setNotice('');
        setSending(true);
        try {
            const response = await fetch('/api/platform-reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating, comment }),
            });
            const data = await response.json();
            setNotice(response.ok ? data.message : data.error || 'Could not submit your review');
        } catch {
            setNotice('Could not submit your review');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
            <ServiceHero icon={<Star className="size-8" />} title="Rate SeoulGlow">
                {average ? `Customer rating ${average.toFixed(1)} out of 5` : 'Be the first to rate the platform.'}
            </ServiceHero>

            <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
                <form onSubmit={submit} className={`${cardClass} h-fit shadow-sm md:sticky md:top-28`}>
                    <h2 className="font-bold">Share your experience</h2>
                    {signedIn ? (
                        <>
                            <StarPicker value={rating} onChange={setRating} />
                            <label className="mt-4 block text-sm font-medium">
                                Comment
                                <textarea rows={4} maxLength={3000} value={comment} onChange={(e) => setComment(e.target.value)} className={fieldClass} />
                            </label>
                            <button disabled={sending} className={`${buttonClass} mt-4 w-full`}>
                                {sending ? 'Sending…' : 'Submit for review'}
                            </button>
                        </>
                    ) : (
                        <div className="mt-3"><SignInPrompt action="to leave a rating." /></div>
                    )}
                    {notice && <p role="status" className="mt-3 text-sm text-primary">{notice}</p>}
                </form>

                <section>
                    <h2 className="font-bold">Customer feedback</h2>
                    {reviews.length ? (
                        <ul className="mt-3 space-y-3">
                            {reviews.map((review) => <ReviewCard key={review.review_id} review={review} />)}
                        </ul>
                    ) : (
                        <p className={`${emptyClass} mt-3`}>Approved platform reviews will appear here.</p>
                    )}
                </section>
            </div>
        </div>
    );
}
