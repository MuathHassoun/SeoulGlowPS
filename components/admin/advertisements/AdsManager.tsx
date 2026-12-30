'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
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
const blank: Draft = { title: '', subtitle: '', body: '', offer_type: '', image_url: '', image_alt: '', link_url: '', price_before: null, price_after: null, currency: '', placement: '', starts_at: null, ends_at: null, is_active: false, display_order: 0 };
const field = 'mt-1.5 min-h-10 w-full rounded-xl border border-divider bg-background px-3 py-2 text-sm outline-none focus:border-primary';
const localDate = (value: string | null) => value ? new Date(value).toISOString().slice(0, 16) : '';

export default function AdsManager() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState('Loading ads…');
  const [saving, setSaving] = useState(false);

  const load = () => fetch('/api/admin/ads').then(async (response) => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load ads');
    setAds(data.ads ?? []); setNotice('');
  }).catch((error) => setNotice(error instanceof Error ? error.message : 'Could not load ads'));
  useEffect(() => { void load(); }, []);

  const beginEdit = (ad: Ad) => {
    setEditingId(ad.ad_id);
    setDraft({ ...ad, starts_at: localDate(ad.starts_at), ends_at: localDate(ad.ends_at) });
    setNotice('');
  };
  const reset = () => { setEditingId(null); setDraft(blank); setNotice(''); };
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const save = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setNotice('');
    const payload = { ...draft, price_before: draft.price_before === null ? null : Number(draft.price_before), price_after: draft.price_after === null ? null : Number(draft.price_after), display_order: Number(draft.display_order) };
    try {
      const response = await fetch(editingId ? `/api/admin/ads/${editingId}` : '/api/admin/ads', { method: editingId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save ad');
      reset(); await load(); setNotice(editingId ? 'Ad updated.' : 'Ad created.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save ad'); }
    finally { setSaving(false); }
  };

  const remove = async (ad: Ad) => {
    if (!window.confirm(`Delete “${ad.title}”?`)) return;
    const response = await fetch(`/api/admin/ads/${ad.ad_id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) { setNotice(data.error || 'Could not delete ad'); return; }
    setAds((current) => current.filter((item) => item.ad_id !== ad.ad_id));
    if (editingId === ad.ad_id) reset();
    setNotice('Ad deleted.');
  };

  const money = (value: number | null, currency: string) => value === null ? '—' : new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);

  return <div className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">Advertisements</h2><p className="mt-1 text-sm text-muted">Create and schedule image campaigns with offer details, prices, links, placement, and display order.</p></div><button type="button" onClick={reset} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-hover"><Plus size={16} /> New ad</button></header>
    {notice && <p role="status" className="rounded-xl bg-background px-4 py-3 text-sm text-muted">{notice}</p>}
    <form onSubmit={save} className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><h3 className="text-lg font-bold">{editingId ? 'Edit advertisement' : 'Create advertisement'}</h3>{editingId && <button type="button" onClick={reset} aria-label="Cancel edit" className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-beige"><X size={18} /></button>}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <label className="text-sm font-medium">Campaign title<input required maxLength={180} className={field} value={draft.title} onChange={(event) => update('title', event.target.value)} /></label>
        <label className="text-sm font-medium">Short subtitle<input maxLength={240} className={field} value={draft.subtitle ?? ''} onChange={(event) => update('subtitle', event.target.value)} /></label>
        <label className="text-sm font-medium">Offer type<select required className={field} value={draft.offer_type} onChange={(event) => update('offer_type', event.target.value as Draft['offer_type'])}><option value="" disabled>Select offer type</option><option value="discount">Discount</option><option value="bundle">Bundle</option><option value="free_shipping">Free shipping</option><option value="new_arrival">New arrival</option><option value="custom">Custom offer</option></select></label>
        <div className="md:col-span-2 xl:col-span-3"><ImageUrlField id="ad-image" label="Campaign image" value={draft.image_url} onChange={(value) => update('image_url', value)} /></div>
        <label className="text-sm font-medium">Image description<input maxLength={255} className={field} value={draft.image_alt} onChange={(event) => update('image_alt', event.target.value)} /></label>
        <label className="text-sm font-medium">Destination URL<input required className={field} value={draft.link_url} onChange={(event) => update('link_url', event.target.value)} /></label>
        <label className="text-sm font-medium">Price before<input type="number" min="0" step="0.01" className={field} value={draft.price_before ?? ''} onChange={(event) => update('price_before', event.target.value === '' ? null : Number(event.target.value))} /></label>
        <label className="text-sm font-medium">Price after<input type="number" min="0" step="0.01" className={field} value={draft.price_after ?? ''} onChange={(event) => update('price_after', event.target.value === '' ? null : Number(event.target.value))} /></label>
        <label className="text-sm font-medium">Currency<select required className={field} value={draft.currency} onChange={(event) => update('currency', event.target.value)}><option value="" disabled>Select currency</option><option value="ILS">ILS</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="JOD">JOD</option></select></label>
        <label className="text-sm font-medium">Placement<select required className={field} value={draft.placement} onChange={(event) => update('placement', event.target.value as Draft['placement'])}><option value="" disabled>Select placement</option><option value="home_hero">Home hero</option><option value="home_strip">Home promotion strip</option></select></label>
        <label className="text-sm font-medium">Starts at<input type="datetime-local" className={field} value={draft.starts_at ?? ''} onChange={(event) => update('starts_at', event.target.value || null)} /></label>
        <label className="text-sm font-medium">Ends at<input type="datetime-local" className={field} value={draft.ends_at ?? ''} onChange={(event) => update('ends_at', event.target.value || null)} /></label>
        <label className="text-sm font-medium">Display order<input type="number" min="0" step="1" className={field} value={draft.display_order} onChange={(event) => update('display_order', Number(event.target.value))} /></label>
        <label className="flex cursor-pointer items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" checked={draft.is_active} onChange={(event) => update('is_active', event.target.checked)} className="size-4 accent-primary" />Campaign active</label>
        <label className="text-sm font-medium md:col-span-2 xl:col-span-3">Offer text<textarea rows={3} maxLength={5000} className={field} value={draft.body ?? ''} onChange={(event) => update('body', event.target.value)} /></label>
      </div>
      <button disabled={saving} className="mt-5 min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create ad'}</button>
    </form>

    <section className="space-y-3"><h3 className="font-bold">All campaigns</h3>{ads.length === 0 ? <p className="rounded-xl border border-dashed border-divider bg-surface p-8 text-center text-sm text-muted">No advertisements have been created.</p> : ads.map((ad) => <article key={ad.ad_id} className="grid gap-4 rounded-2xl border border-divider bg-surface p-4 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center"><div className="relative h-28 overflow-hidden rounded-xl bg-beige"><Image src={ad.image_url} alt={ad.image_alt || ad.title} fill unoptimized sizes="180px" className="object-cover" /></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-bold">{ad.title}</h4><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ad.is_active ? 'bg-rose-blush text-primary' : 'bg-background text-muted'}`}>{ad.is_active ? 'Active' : 'Paused'}</span></div><p className="mt-1 text-sm text-muted">{ad.offer_type.replace('_', ' ')} · {ad.placement.replace('_', ' ')} · order {ad.display_order}</p><p className="mt-1 text-sm">{money(ad.price_before, ad.currency)}{ad.price_after !== null && <> <span className="px-1 text-muted">→</span><strong className="text-primary">{money(ad.price_after, ad.currency)}</strong></>}</p><p className="mt-1 truncate text-xs text-muted">{ad.starts_at ? new Date(ad.starts_at).toLocaleString() : 'Immediately'} – {ad.ends_at ? new Date(ad.ends_at).toLocaleString() : 'No end date'}</p></div><div className="flex gap-2"><button type="button" onClick={() => beginEdit(ad)} aria-label={`Edit ${ad.title}`} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-divider hover:bg-background"><Pencil size={16} /></button><button type="button" onClick={() => void remove(ad)} aria-label={`Delete ${ad.title}`} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-error/30 text-error hover:bg-error/10"><Trash2 size={16} /></button></div></article>)}</section>
  </div>;
}
