'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { PlatformSettings } from '@/lib/platform-settings';

const inputClass = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary';

export default function CatalogFiltersManager() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [status, setStatus] = useState('Loading catalog filters…');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/platform-settings')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load catalog filters');
        setSettings(data);
        setStatus('');
      })
      .catch((error: unknown) => setStatus(error instanceof Error ? error.message : 'Could not load catalog filters'));
  }, []);

  const updateFixed = (key: Exclude<keyof PlatformSettings['filters'], 'custom'>, checked: boolean) => {
    setSettings((current) => current ? {
      ...current,
      filters: { ...current.filters, [key]: checked },
    } : current);
  };

  const updateCustom = (index: number, patch: Partial<PlatformSettings['filters']['custom'][number]>) => {
    setSettings((current) => current ? {
      ...current,
      filters: {
        ...current.filters,
        custom: current.filters.custom.map((filter, i) => i === index ? { ...filter, ...patch } : filter),
      },
    } : current);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setStatus('');
    try {
      const response = await fetch('/api/platform-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save catalog filters');
      setSettings(data.settings);
      setStatus('Catalog filters saved.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save catalog filters');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <p role="status" className="rounded-xl bg-background p-4 text-sm text-muted">{status}</p>;
  }

  const fixed: { key: Exclude<keyof PlatformSettings['filters'], 'custom'>; label: string }[] = [
    { key: 'availability', label: 'Availability' },
    { key: 'brands', label: 'Brands' },
    { key: 'price', label: 'Price range' },
    { key: 'sort', label: 'Sort menu' },
  ];

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Storefront controls</p>
        <h2 className="mt-1 font-display text-xl font-semibold">Catalog filters</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Choose which built-in filters shoppers see, and manage the product details that become custom filters.</p>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Built-in filters</legend>
        {fixed.map(({ key, label }) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-divider bg-background px-3 text-sm">
            <input type="checkbox" checked={settings.filters[key]} onChange={(event) => updateFixed(key, event.target.checked)} className="size-4 accent-primary" />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">Product detail filters</h3>
          <p className="mt-1 text-xs leading-5 text-muted">Staff enter comma-separated values on each product.</p>
        </div>
        {settings.filters.custom.map((filter, index) => (
          <div key={`${filter.key}-${index}`} className="space-y-2 rounded-xl border border-divider bg-background p-3">
            <label className="block text-xs font-semibold text-muted">Label shown to shoppers
              <input value={filter.label} maxLength={80} onChange={(event) => updateCustom(index, { label: event.target.value })} className={inputClass} />
            </label>
            <label className="block text-xs font-semibold text-muted">Internal field key
              <input value={filter.key} maxLength={50} pattern="[a-z][a-z0-9_]*" onChange={(event) => updateCustom(index, { key: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })} className={`${inputClass} font-mono`} />
            </label>
            <button type="button" onClick={() => setSettings((current) => current ? ({
              ...current,
              filters: { ...current.filters, custom: current.filters.custom.filter((_, i) => i !== index) },
            }) : current)} className="min-h-9 cursor-pointer rounded-lg px-2 text-xs font-semibold text-muted hover:bg-rose-blush/40 hover:text-error">Remove filter</button>
          </div>
        ))}
        <button
          type="button"
          disabled={settings.filters.custom.length >= 12}
          onClick={() => setSettings((current) => current ? ({
            ...current,
            filters: { ...current.filters, custom: [...current.filters.custom, { key: `custom_${Date.now()}`, label: 'New filter' }] },
          }) : current)}
          className="min-h-10 w-full cursor-pointer rounded-xl border border-dashed border-primary/40 px-3 text-sm font-semibold text-primary transition hover:bg-rose-blush/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add product filter
        </button>
      </div>

      {status && <p role="status" className="text-sm text-muted">{status}</p>}
      <button type="submit" disabled={saving} className="min-h-11 w-full cursor-pointer rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-50">
        {saving ? 'Saving…' : 'Save filters'}
      </button>
    </form>
  );
}
