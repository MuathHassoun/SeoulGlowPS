'use client';
import { useEffect, useState } from 'react';

type Review = { review_id: number; rating: number; comment: string | null; status: 'pending' | 'approved' | 'hidden'; created_at: string; full_name: string; email: string };

export default function PlatformReviewModeration() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [message, setMessage] = useState('Loading reviews…');
  const load = () => fetch('/api/admin/platform-reviews').then(async (response) => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load reviews');
    setReviews(data.reviews ?? []);
    setMessage('');
  }).catch((error) => setMessage(error instanceof Error ? error.message : 'Could not load reviews'));
  useEffect(() => { void load(); }, []);

  const moderate = async (reviewId: number, status: 'approved' | 'hidden') => {
    const response = await fetch('/api/admin/platform-reviews', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reviewId, status }) });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || 'Could not update review'); return; }
    setReviews((current) => current.map((review) => review.review_id === reviewId ? { ...review, status } : review));
  };

  return <section className="space-y-4"><header><h2 className="text-xl font-bold">Platform reviews</h2><p className="mt-1 text-sm text-muted">Approve reviews before they appear publicly, or hide them later.</p></header>{message && <p role="status" className="rounded-xl bg-background px-4 py-3 text-sm text-muted">{message}</p>}{reviews.length === 0 && !message ? <p className="rounded-2xl border border-dashed border-divider bg-surface px-5 py-12 text-center text-sm text-muted">No platform reviews yet.</p> : reviews.map((review) => <article key={review.review_id} className="rounded-2xl border border-divider bg-surface p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <span className="text-sm font-normal text-muted">by {review.full_name} · {review.email}</span></h3><p className="mt-1 text-xs capitalize text-muted">{review.status} · {new Date(review.created_at).toLocaleDateString()}</p></div><div className="flex gap-2"><button onClick={() => void moderate(review.review_id, 'approved')} className="min-h-9 cursor-pointer rounded-lg bg-primary px-3 text-sm font-semibold text-white">Approve</button><button onClick={() => void moderate(review.review_id, 'hidden')} className="min-h-9 cursor-pointer rounded-lg border border-divider px-3 text-sm font-semibold">Hide</button></div></div>{review.comment && <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{review.comment}</p>}</article>)}</section>;
}
