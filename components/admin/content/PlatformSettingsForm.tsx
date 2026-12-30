'use client';
import { useEffect, useState } from 'react';
import type { PlatformSettings } from '@/lib/platform-settings';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';

const emptySettings: PlatformSettings = {
  headerLinks: [], brandLogoUrl: '', footerTagline: '', footerColumns: [], copyright: '', aboutTitle: '', aboutSections: [],
  policiesTitle: '', policySections: [], supportOwner: 'monitor',
  filters: { availability: true, brands: true, price: true, sort: true },
  announcement: { enabled: false, text: '', href: '' },
};
const input = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary';

export default function PlatformSettingsForm() {
  const [settings, setSettings] = useState<PlatformSettings>(emptySettings);
  const [links, setLinks] = useState('');
  const [status, setStatus] = useState('Loading settings…');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch('/api/platform-settings').then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load settings');
      setSettings(data); setLinks(data.headerLinks.map((item: { label: string; href: string }) => `${item.label} | ${item.href}`).join('\n')); setStatus('');
    }).catch((error) => setStatus(error instanceof Error ? error.message : 'Could not load settings'));
  }, []);

  const update = <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const save = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setStatus('');
    const headerLinks = links.split('\n').flatMap((line) => {
      const divider = line.indexOf('|');
      if (divider < 0) return [];
      const label = line.slice(0, divider).trim(); const href = line.slice(divider + 1).trim();
      return label && href ? [{ label, href }] : [];
    });
    try {
      const response = await fetch('/api/platform-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...settings, headerLinks }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings');
      setSettings(data.settings); setLinks(data.settings.headerLinks.map((item: { label: string; href: string }) => `${item.label} | ${item.href}`).join('\n')); setStatus('Platform settings saved.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save settings'); }
    finally { setSaving(false); }
  };

  const filterCheck = (key: keyof PlatformSettings['filters'], label: string) => <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-divider bg-background px-3 py-3 text-sm"><input type="checkbox" checked={settings.filters[key]} onChange={(event) => update('filters', { ...settings.filters, [key]: event.target.checked })} className="size-4 accent-primary" />{label}</label>;

  return <form onSubmit={save} className="space-y-5">
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6"><h2 className="text-lg font-bold">Header navigation and brand</h2><p className="mt-1 text-sm text-muted">Manage the navigation links and the logo used across the storefront.</p><div className="mt-4 grid gap-4 lg:grid-cols-2"><label className="block text-sm font-medium">Navigation links<textarea rows={5} value={links} onChange={(event) => setLinks(event.target.value)} className={`${input} font-mono`} /></label><ImageUrlField id="brand-logo" label="Store logo" value={settings.brandLogoUrl} onChange={(value) => update('brandLogoUrl', value)} /></div><label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" checked={settings.announcement.enabled} onChange={(event) => update('announcement', { ...settings.announcement, enabled: event.target.checked })} className="size-4 accent-primary" />Show the text announcement strip</label><div className="mt-3 grid gap-4 md:grid-cols-2"><label className="block text-sm font-medium">Announcement text<input className={input} value={settings.announcement.text} onChange={(event) => update('announcement', { ...settings.announcement, text: event.target.value })} /></label><label className="block text-sm font-medium">Announcement destination<input className={input} value={settings.announcement.href} onChange={(event) => update('announcement', { ...settings.announcement, href: event.target.value })} /></label></div></section>
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6"><h2 className="text-lg font-bold">Support routing</h2><p className="mt-1 text-sm text-muted">Choose which team receives new customer support requests. Admins can always review all requests.</p><label className="mt-4 block max-w-md text-sm font-medium">Default support team<select className={input} value={settings.supportOwner} onChange={(event) => update('supportOwner', event.target.value as PlatformSettings['supportOwner'])}><option value="monitor">Monitor team</option><option value="admin">Admin team</option></select></label></section>
    <section className="rounded-2xl border border-divider bg-surface p-5 sm:p-6"><h2 className="text-lg font-bold">Catalog controls</h2><p className="mt-1 text-sm text-muted">Choose which existing browse controls customers can use.</p><div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{filterCheck('availability', 'Availability')}{filterCheck('brands', 'Brands')}{filterCheck('price', 'Price range')}{filterCheck('sort', 'Sort menu')}</div></section>
    <div className="flex justify-end gap-3">{status && <p role="status" className="self-center text-sm text-muted">{status}</p>}<button disabled={saving} className="min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{saving ? 'Saving…' : 'Save settings'}</button></div>
  </form>;
}
