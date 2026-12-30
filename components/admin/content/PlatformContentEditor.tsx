'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';
import type { ContentSection, PlatformSettings } from '@/lib/platform-settings';

type Kind = 'about' | 'policies';
const input = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary';
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function reordered<T>(items: T[], from: number, by: -1 | 1) {
  const to = from + by;
  if (to < 0 || to >= items.length) return items;
  const result = [...items];
  [result[from], result[to]] = [result[to], result[from]];
  return result;
}

export default function PlatformContentEditor({ kind }: { kind: Kind }) {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [status, setStatus] = useState('Loading content…');
  const [saving, setSaving] = useState(false);
  const sectionKey = kind === 'about' ? 'aboutSections' : 'policySections';
  const titleKey = kind === 'about' ? 'aboutTitle' : 'policiesTitle';

  useEffect(() => {
    fetch('/api/platform-settings').then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load content');
      setSettings(data);
      setStatus('');
    }).catch((error) => setStatus(error instanceof Error ? error.message : 'Could not load content'));
  }, []);

  const setSections = (update: (sections: ContentSection[]) => ContentSection[]) => {
    setSettings((current) => current ? { ...current, [sectionKey]: update(current[sectionKey]) } : current);
  };

  const updateSection = (index: number, patch: Partial<ContentSection>) => setSections((sections) => sections.map((section, i) => i === index ? { ...section, ...patch } : section));

  const save = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true); setStatus('');
    try {
      const response = await fetch('/api/platform-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save content');
      setSettings(data.settings); setStatus('Changes saved.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save content'); }
    finally { setSaving(false); }
  };

  if (!settings) return <p role="status" className="rounded-xl bg-surface p-4 text-sm text-muted">{status}</p>;
  const sections = settings[sectionKey];
  return <form onSubmit={save} className="space-y-5">
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{kind === 'about' ? 'About the platform' : 'Platform policies'}</h2><p className="mt-1 text-sm text-muted">Manage the page title and build its content from ordered sections.</p></div><button type="button" onClick={() => setSections((items) => [...items, { id: newId(), title: '', body: '', imageUrl: '', imageAlt: '', bullets: [] }])} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-hover"><Plus size={16} /> Add section</button></div>
      <label className="mt-5 block text-sm font-medium">Page title<input className={input} value={settings[titleKey]} onChange={(event) => setSettings((current) => current ? { ...current, [titleKey]: event.target.value } : current)} /></label>
    </section>
    {sections.map((section, index) => <section key={section.id} className="rounded-2xl border border-divider bg-surface p-5 sm:p-6">
      <header className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Section {index + 1}</h2><div className="flex gap-1"><button type="button" aria-label="Move section up" disabled={index === 0} onClick={() => setSections((items) => reordered(items, index, -1))} className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowUp size={16} /></button><button type="button" aria-label="Move section down" disabled={index === sections.length - 1} onClick={() => setSections((items) => reordered(items, index, 1))} className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-beige disabled:opacity-30"><ArrowDown size={16} /></button><button type="button" aria-label="Delete section" onClick={() => setSections((items) => items.filter((_, i) => i !== index))} className="grid size-9 cursor-pointer place-items-center rounded-lg text-error hover:bg-error/10"><Trash2 size={16} /></button></div></header>
      <div className="grid gap-4 lg:grid-cols-2"><label className="block text-sm font-medium">Section heading<input className={input} value={section.title} onChange={(event) => updateSection(index, { title: event.target.value })} /></label><ImageUrlField id={`${kind}-${section.id}-image`} label="Section image" value={section.imageUrl} onChange={(value) => updateSection(index, { imageUrl: value })} /></div>
      <label className="mt-4 block text-sm font-medium">Image description<input className={input} value={section.imageAlt} onChange={(event) => updateSection(index, { imageAlt: event.target.value })} /></label>
      <label className="mt-4 block text-sm font-medium">Content<textarea rows={6} className={input} value={section.body} onChange={(event) => updateSection(index, { body: event.target.value })} /></label>
      <label className="mt-4 block text-sm font-medium">Bullet points <span className="font-normal text-muted">(one per line)</span><textarea rows={4} className={`${input} font-mono`} value={section.bullets.join('\n')} onChange={(event) => updateSection(index, { bullets: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })} /></label>
    </section>)}
    {sections.length === 0 && <p className="rounded-xl border border-dashed border-divider bg-surface p-8 text-center text-sm text-muted">No content sections. Add a section to build this page.</p>}
    <div className="flex flex-wrap items-center justify-end gap-3">{status && <p role="status" className="text-sm text-muted">{status}</p>}<button disabled={saving} className="min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{saving ? 'Saving…' : 'Save page content'}</button></div>
  </form>;
}
