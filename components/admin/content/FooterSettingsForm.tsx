'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { FooterColumn, PlatformLink, PlatformSettings } from '@/lib/platform-settings';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';

const input = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary';
const newId = () => `footer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function reordered<T>(items: T[], from: number, by: -1 | 1) {
  const to = from + by;
  if (to < 0 || to >= items.length) return items;
  const result = [...items];
  [result[from], result[to]] = [result[to], result[from]];
  return result;
}

export default function FooterSettingsForm() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [status, setStatus] = useState('Loading footer settings…');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch('/api/platform-settings').then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load footer settings');
      setSettings(data); setStatus('');
    }).catch((error) => setStatus(error instanceof Error ? error.message : 'Could not load footer settings'));
  }, []);

  const setColumns = (update: (columns: FooterColumn[]) => FooterColumn[]) => setSettings((current) => current ? { ...current, footerColumns: update(current.footerColumns) } : current);
  const updateLink = (columnIndex: number, linkIndex: number, patch: Partial<PlatformLink>) => setColumns((columns) => columns.map((column, i) => i === columnIndex ? { ...column, links: column.links.map((link, j) => j === linkIndex ? { ...link, ...patch } : link) } : column));

  const save = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true); setStatus('');
    try {
      const response = await fetch('/api/platform-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save footer settings');
      setSettings(data.settings); setStatus('Footer changes saved.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save footer settings'); }
    finally { setSaving(false); }
  };

  if (!settings) return <p role="status" className="rounded-xl bg-surface p-4 text-sm text-muted">{status}</p>;
  return <form onSubmit={save} className="space-y-5">
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6"><h2 className="text-lg font-bold">Footer identity</h2><div className="mt-4 grid gap-4 md:grid-cols-2"><ImageUrlField id="footer-brand-logo" label="Store logo" value={settings.brandLogoUrl} onChange={(value) => setSettings((current) => current ? { ...current, brandLogoUrl: value } : current)} /><label className="block text-sm font-medium">Short brand description<input className={input} value={settings.footerTagline} onChange={(event) => setSettings((current) => current ? { ...current, footerTagline: event.target.value } : current)} /></label><label className="block text-sm font-medium">Copyright line<input className={input} value={settings.copyright} onChange={(event) => setSettings((current) => current ? { ...current, copyright: event.target.value } : current)} /></label></div></section>
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">Footer columns and links</h2><p className="mt-1 text-sm text-muted">Add, remove, edit, and reorder the groups that appear across the footer.</p></div><button type="button" onClick={() => setColumns((columns) => [...columns, { id: newId(), title: '', links: [] }])} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-hover"><Plus size={16} /> Add column</button></div>
      <div className="mt-4 space-y-4">{settings.footerColumns.map((column, columnIndex) => <article key={column.id} className="rounded-xl border border-divider bg-background p-4 sm:p-5"><header className="flex items-end gap-2"><label className="block flex-1 text-sm font-medium">Column heading<input className={input} value={column.title} onChange={(event) => setColumns((columns) => columns.map((item, index) => index === columnIndex ? { ...item, title: event.target.value } : item))} /></label><button type="button" aria-label="Move column up" disabled={columnIndex === 0} onClick={() => setColumns((columns) => reordered(columns, columnIndex, -1))} className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowUp size={16} /></button><button type="button" aria-label="Move column down" disabled={columnIndex === settings.footerColumns.length - 1} onClick={() => setColumns((columns) => reordered(columns, columnIndex, 1))} className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowDown size={16} /></button><button type="button" aria-label="Delete column" onClick={() => setColumns((columns) => columns.filter((_, index) => index !== columnIndex))} className="grid size-10 cursor-pointer place-items-center rounded-lg text-error hover:bg-error/10"><Trash2 size={16} /></button></header>
        <div className="mt-4 space-y-2">{column.links.map((link, linkIndex) => <div key={`${column.id}-${linkIndex}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto_auto] sm:items-end"><label className="block text-sm font-medium">Link label<input className={input} value={link.label} onChange={(event) => updateLink(columnIndex, linkIndex, { label: event.target.value })} /></label><label className="block text-sm font-medium">Destination<input className={input} value={link.href} onChange={(event) => updateLink(columnIndex, linkIndex, { href: event.target.value })} /></label><button type="button" aria-label="Move link up" disabled={linkIndex === 0} onClick={() => setColumns((columns) => columns.map((item, index) => index === columnIndex ? { ...item, links: reordered(item.links, linkIndex, -1) } : item))} className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowUp size={16} /></button><button type="button" aria-label="Move link down" disabled={linkIndex === column.links.length - 1} onClick={() => setColumns((columns) => columns.map((item, index) => index === columnIndex ? { ...item, links: reordered(item.links, linkIndex, 1) } : item))} className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowDown size={16} /></button><button type="button" aria-label="Delete link" onClick={() => setColumns((columns) => columns.map((item, index) => index === columnIndex ? { ...item, links: item.links.filter((_, j) => j !== linkIndex) } : item))} className="grid size-10 cursor-pointer place-items-center rounded-lg text-error hover:bg-error/10"><Trash2 size={16} /></button></div>)}</div>
        <button type="button" onClick={() => setColumns((columns) => columns.map((item, index) => index === columnIndex ? { ...item, links: [...item.links, { label: '', href: '' }] } : item))} className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-divider px-3 text-sm font-medium hover:bg-beige"><Plus size={15} /> Add link</button>
      </article>)}</div>
      {settings.footerColumns.length === 0 && <p className="mt-4 rounded-xl border border-dashed border-divider p-8 text-center text-sm text-muted">No footer columns have been added.</p>}
    </section>
    <div className="flex justify-end gap-3">{status && <p role="status" className="self-center text-sm text-muted">{status}</p>}<button disabled={saving} className="min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{saving ? 'Saving…' : 'Save footer'}</button></div>
  </form>;
}
