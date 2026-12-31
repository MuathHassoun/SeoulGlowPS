'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';

type Ad = {
  ad_id: number;
  title: string;
  subtitle: string | null;
  body: string | null;
  offer_type: 'discount' | 'bundle' | 'free_shipping' | 'new_arrival' | 'custom';
  image_url: string;
  image_alt: string;
  link_url: string;
  price_before: number | null;
  price_after: number | null;
  currency: string;
  placement: 'home_hero' | 'home_strip';
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  display_order: number;
};

type Draft = Omit<Ad, 'ad_id' | 'offer_type' | 'placement'> & { offer_type: Ad['offer_type'] | ''; placement: Ad['placement'] | '' };
type Message = { text: string; error?: boolean };
type AdsManagerProps = {
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  description?: string;
};

const blank: Draft = { title: '', subtitle: '', body: '', offer_type: '', image_url: '', image_alt: '', link_url: '', price_before: null, price_after: null, currency: '', placement: '', starts_at: null, ends_at: null, is_active: false, display_order: 0 };

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const field = 'mt-1.5 min-h-11 w-full min-w-0 rounded-xl border border-divider bg-background px-3 py-2 text-base font-normal outline-none focus:border-primary sm:text-sm';
const primary = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
const secondary = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-divider px-4 text-sm font-semibold transition hover:bg-beige ${focusRing}`;

// datetime-local needs local time; toISOString() alone would give UTC
const toLocalInput = (value: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const toIso = (value: string | null) => (value ? new Date(value).toISOString() : null);

const money = (value: number | null, currency: string) => {
  if (value === null) return '—';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
  } catch {
    return `${value} ${currency}`.trim();
  }
};

const readable = (value: string) => value.replaceAll('_', ' ');
const errorText = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-divider pt-4">
      <legend className="pr-3 text-xs font-bold uppercase tracking-[0.14em] text-primary">{title}</legend>
      <div className="grid gap-4 *:min-w-0 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </fieldset>
  );
}

function Status({ message }: { message: Message }) {
  if (!message.text) return null;
  return (
    <p role={message.error ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${message.error ? 'bg-error/10 text-error' : 'bg-success/10 text-success'}`}>
      {message.text}
    </p>
  );
}

export default function AdsManager({
  canCreate = true,
  canEdit = true,
  canDelete = true,
  description = 'Create and schedule image campaigns for the home page.',
}: AdsManagerProps) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<Message>({ text: '' });
  const [listMessage, setListMessage] = useState<Message>({ text: '' });
  const formRef = useRef<HTMLFormElement>(null);

  const load = () =>
    fetch('/api/admin/ads')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load ads');
        setAds(data.ads ?? []);
      })
      .catch((error: unknown) => setListMessage({ text: errorText(error, 'Could not load ads'), error: true }))
      .finally(() => setLoading(false));

  useEffect(() => {
    void load();
  }, []);

  const showForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!canCreate && editingId !== null) showForm();
  }, [canCreate, editingId]);

  const reset = () => {
    setEditingId(null);
    setDraft(blank);
    setFormMessage({ text: '' });
  };

  const beginCreate = () => {
    reset();
    showForm();
  };

  const beginEdit = (ad: Ad) => {
    setEditingId(ad.ad_id);
    setDraft({ ...ad, starts_at: toLocalInput(ad.starts_at), ends_at: toLocalInput(ad.ends_at) });
    setFormMessage({ text: '' });
    showForm();
  };

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const toPrice = (value: string) => (value === '' ? null : Number(value));

  const badDates = !!draft.starts_at && !!draft.ends_at && draft.ends_at <= draft.starts_at;
  const badPrices = draft.price_before !== null && draft.price_after !== null && Number(draft.price_after) >= Number(draft.price_before);

  const save = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (badDates) {
      setFormMessage({ text: 'The end time must be after the start time.', error: true });
      return;
    }
    setSaving(true);
    setFormMessage({ text: '' });
    const payload = {
      ...draft,
      starts_at: toIso(draft.starts_at),
      ends_at: toIso(draft.ends_at),
      price_before: draft.price_before === null ? null : Number(draft.price_before),
      price_after: draft.price_after === null ? null : Number(draft.price_after),
      display_order: Number(draft.display_order),
    };
    try {
      const response = await fetch(editingId ? `/api/admin/ads/${editingId}` : '/api/admin/ads', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save ad');
      const updated = editingId !== null;
      if (canCreate) {
        reset();
        setFormMessage({ text: updated ? 'Ad updated.' : 'Ad created.' });
      } else {
        setEditingId(null);
        setDraft(blank);
        setFormMessage({ text: '' });
        setListMessage({ text: 'Ad updated.' });
      }
      await load();
    } catch (error) {
      setFormMessage({ text: errorText(error, 'Could not save ad'), error: true });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (ad: Ad) => {
    if (!window.confirm(`Delete “${ad.title}”?`)) return;
    setListMessage({ text: '' });
    try {
      const response = await fetch(`/api/admin/ads/${ad.ad_id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not delete ad');
      setAds((current) => current.filter((item) => item.ad_id !== ad.ad_id));
      if (editingId === ad.ad_id) reset();
      setListMessage({ text: 'Ad deleted.' });
    } catch (error) {
      setListMessage({ text: errorText(error, 'Could not delete ad'), error: true });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Advertisements</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">{description}</p>
        </div>
        {canCreate && (
          <button type="button" onClick={beginCreate} className={`${primary} shrink-0`}>
            <Plus size={16} aria-hidden="true" /> New ad
          </button>
        )}
      </header>

      {(canCreate || editingId !== null) && <form ref={formRef} onSubmit={save} className="scroll-mt-[calc(var(--store-header-height,6rem)+1rem)] space-y-5 rounded-2xl border border-divider bg-surface p-4 shadow-sm sm:p-6">
        <h3 className="text-lg font-bold">{editingId ? 'Edit advertisement' : 'Create advertisement'}</h3>

        <Group title="Content">
          <label className="text-sm font-medium">Campaign title<input dir="auto" required maxLength={180} className={field} value={draft.title} onChange={(e) => update('title', e.target.value)} /></label>
          <label className="text-sm font-medium">Short subtitle<input dir="auto" maxLength={240} className={field} value={draft.subtitle ?? ''} onChange={(e) => update('subtitle', e.target.value)} /></label>
          <label className="text-sm font-medium">Offer type
            <select required className={field} value={draft.offer_type} onChange={(e) => update('offer_type', e.target.value as Draft['offer_type'])}>
              <option value="" disabled>Select offer type</option>
              <option value="discount">Discount</option>
              <option value="bundle">Bundle</option>
              <option value="free_shipping">Free shipping</option>
              <option value="new_arrival">New arrival</option>
              <option value="custom">Custom offer</option>
            </select>
          </label>
          <label className="col-span-full text-sm font-medium">Offer text<textarea dir="auto" rows={3} maxLength={5000} className={field} value={draft.body ?? ''} onChange={(e) => update('body', e.target.value)} /></label>
        </Group>

        <Group title="Image and link">
          <div className="col-span-full"><ImageUrlField id="ad-image" label="Campaign image" value={draft.image_url} onChange={(value) => update('image_url', value)} /></div>
          <label className="text-sm font-medium">Image description<input dir="auto" maxLength={255} className={field} value={draft.image_alt} onChange={(e) => update('image_alt', e.target.value)} /></label>
          <label className="text-sm font-medium xl:col-span-2">Destination URL<input required className={field} value={draft.link_url} onChange={(e) => update('link_url', e.target.value)} /></label>
        </Group>

        <Group title="Pricing">
          <label className="text-sm font-medium">Price before<input type="number" inputMode="decimal" min="0" step="0.01" className={field} value={draft.price_before ?? ''} onChange={(e) => update('price_before', toPrice(e.target.value))} /></label>
          <label className="text-sm font-medium">Price after<input type="number" inputMode="decimal" min="0" step="0.01" className={field} value={draft.price_after ?? ''} onChange={(e) => update('price_after', toPrice(e.target.value))} /></label>
          <label className="text-sm font-medium">Currency
            <select required className={field} value={draft.currency} onChange={(e) => update('currency', e.target.value)}>
              <option value="" disabled>Select currency</option>
              {['ILS', 'USD', 'EUR', 'JOD'].map((code) => <option key={code} value={code}>{code}</option>)}
            </select>
          </label>
          {badPrices && <p role="status" className="col-span-full text-xs font-medium text-warning">The new price isn’t lower than the old one.</p>}
        </Group>

        <Group title="Schedule and placement">
          <label className="text-sm font-medium">Placement
            <select required className={field} value={draft.placement} onChange={(e) => update('placement', e.target.value as Draft['placement'])}>
              <option value="" disabled>Select placement</option>
              <option value="home_hero">Home hero</option>
              <option value="home_strip">Home promotion strip</option>
            </select>
          </label>
          <label className="text-sm font-medium">Starts at<input type="datetime-local" className={field} value={draft.starts_at ?? ''} onChange={(e) => update('starts_at', e.target.value || null)} /></label>
          <label className="text-sm font-medium">Ends at<input type="datetime-local" className={field} value={draft.ends_at ?? ''} onChange={(e) => update('ends_at', e.target.value || null)} /></label>
          <label className="text-sm font-medium">Display order<input type="number" inputMode="numeric" min="0" step="1" className={field} value={draft.display_order} onChange={(e) => update('display_order', Number(e.target.value))} /></label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 self-end text-sm font-medium"><input type="checkbox" checked={draft.is_active} onChange={(e) => update('is_active', e.target.checked)} className="size-5 accent-primary" />Campaign active</label>
          {badDates && <p role="alert" className="col-span-full text-xs font-medium text-error">The end time must be after the start time.</p>}
        </Group>

        {/* Sits above the mobile bottom nav */}
        <div className="sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 space-y-2 rounded-xl border border-divider bg-surface/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          <Status message={formMessage} />
          <div className="flex gap-2 sm:justify-end">
            {editingId !== null && <button type="button" onClick={reset} className={secondary}>Cancel</button>}
            <button type="submit" disabled={saving} className={`${primary} flex-1 sm:flex-none`}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create ad'}
            </button>
          </div>
        </div>
      </form>}

      <section className="space-y-3">
        <h3 className="font-bold">All campaigns{!loading && ` (${ads.length})`}</h3>
        <Status message={listMessage} />
        {loading ? (
          <div role="status" aria-label="Loading ads" className="h-32 animate-pulse rounded-2xl bg-beige/60" />
        ) : ads.length === 0 ? (
          <p className="rounded-xl border border-dashed border-divider bg-surface p-8 text-center text-sm text-muted">No advertisements to show.</p>
        ) : (
          ads.map((ad) => (
            <article key={ad.ad_id} className="grid gap-4 rounded-2xl border border-divider bg-surface p-4 sm:grid-cols-[160px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)_auto] xl:items-center">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-beige">
                <Image src={ad.image_url} alt={ad.image_alt || ad.title} fill unoptimized sizes="(max-width: 640px) 100vw, 180px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2 xl:justify-start">
                  <h4 className="min-w-0 wrap-break-word font-bold">{ad.title}</h4>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${ad.is_active ? 'bg-rose-blush text-primary' : 'bg-background text-muted'}`}>{ad.is_active ? 'Active' : 'Paused'}</span>
                </div>
                <p className="mt-1 text-sm capitalize text-muted">{readable(ad.offer_type)} · {readable(ad.placement)} · order {ad.display_order}</p>
                <p className="mt-1 text-sm">
                  {money(ad.price_before, ad.currency)}
                  {ad.price_after !== null && <> <span className="px-1 text-muted">→</span><strong className="text-primary">{money(ad.price_after, ad.currency)}</strong></>}
                </p>
                <p className="mt-1 text-xs text-muted">{ad.starts_at ? new Date(ad.starts_at).toLocaleString() : 'Immediately'} – {ad.ends_at ? new Date(ad.ends_at).toLocaleString() : 'No end date'}</p>
              </div>
              {(canEdit || canDelete) && (
                <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:flex sm:justify-end xl:col-span-1">
                  {canEdit && <button type="button" onClick={() => beginEdit(ad)} aria-label={`Edit ${ad.title}`} className={secondary}><Pencil size={16} aria-hidden="true" /> Edit</button>}
                  {canDelete && <button type="button" onClick={() => void remove(ad)} aria-label={`Delete ${ad.title}`} className={`${secondary} text-error hover:bg-error/10`}><Trash2 size={16} aria-hidden="true" /> Delete</button>}
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}
