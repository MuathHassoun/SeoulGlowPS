'use client';

import Link from 'next/link';
import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { useMounted } from '@/store/useWishlist';

export default function ProductReviewForm({ productId }: { productId: number }) {
  const user = useAppSelector((state) => state.user.userInfo);
  const mounted = useMounted();
  const signedIn = mounted && !!user;
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice('');
    setIsError(false);
    setSending(true);
    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, title, comment }),
      });
      const data = await response.json();
      if (!response.ok) {
        setIsError(true);
        setNotice(data.error || 'Could not save your review.');
      } else {
        setNotice(data.message || 'Your review was saved.');
        setTitle('');
        setComment('');
        router.refresh();
      }
    } catch {
      setIsError(true);
      setNotice('Could not save your review. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6" aria-labelledby="write-review-heading">
      <h3 id="write-review-heading" className="font-semibold">Share your experience</h3>
      {signedIn ? (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <fieldset>
            <legend className="text-sm font-medium">Your rating</legend>
            <div className="mt-1 flex gap-1" role="group" aria-label="Choose a rating from 1 to 5 stars">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                  aria-pressed={rating === value}
                  className="min-h-10 min-w-10 cursor-pointer text-2xl text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {value <= rating ? '★' : '☆'}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-medium">
            Title <span className="font-normal text-muted">(optional)</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} className="mt-1.5 min-h-11 w-full rounded-xl border border-divider bg-background px-3 outline-none focus:border-primary" />
          </label>
          <label className="block text-sm font-medium">
            Review <span className="font-normal text-muted">(optional)</span>
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={3000} rows={4} className="mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 outline-none focus:border-primary" />
          </label>
          <button type="submit" disabled={sending} className="min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">
            {sending ? 'Saving…' : 'Submit review'}
          </button>
          {notice && <p role="status" className={`text-sm ${isError ? 'text-error' : 'text-muted'}`}>{notice}</p>}
          <p className="text-xs text-muted">You can update your rating or review later.</p>
        </form>
      ) : (
        <p className="mt-2 text-sm text-muted">
          <Link href="/login" className="font-semibold text-primary underline">Sign in</Link> to rate this product.
        </p>
      )}
    </section>
  );
}
