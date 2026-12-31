// CatalogFiltersManager.tsx
'use client';

import { useEffect, useState, type SubmitEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { PlatformSettings } from '@/lib/platform-settings';

type Filters = PlatformSettings['filters'];
type FixedKey = Exclude<keyof Filters, 'custom'>;

const MAX_CUSTOM = 12;
const inputClass = 'mt-1.5 w-full min-w-0 rounded-xl border border-divider bg-surface px-3 py-2.5 text-base text-text outline-none focus:border-primary sm:text-sm';

const fixed: { key: FixedKey; label: string }[] = [
  { key: 'availability', label: 'Availability' },
  { key: 'brands', label: 'Brands' },
  { key: 'price', label: 'Price range' },
  { key: 'sort', label: 'Sort menu' },
];

async function readSettings(): Promise<PlatformSettings> {
  const response = await fetch('/api/platform-settings', { cache: 'no-store' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not load catalog filters');
  return data;
}

export default function CatalogFiltersManager() {
  const [filters, setFilters] = useState<Filters | null>(null);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: 'Loading catalog filters…' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    readSettings()
      .then((settings) => {
        setFilters(settings.filters);
        setStatus({ text: '' });
      })
      .catch((error: unknown) => setStatus({ text: error instanceof Error ? error.message : 'Could not load catalog filters', error: true }));
  }, []);

  const change = (update: (current: Filters) => Filters) => {
    setStatus({ text: '' });
    setFilters((current) => (current ? update(current) : current));
  };

  const updateCustom = (index: number, patch: Partial<Filters['custom'][number]>) =>
    change((current) => ({
      ...current,
      custom: current.custom.map((filter, i) => (i === index ? { ...filter, ...patch } : filter)),
    }));

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!filters) return;

    const keys = filters.custom.map((filter) => filter.key);
    if (new Set(keys).size !== keys.length) {
      setStatus({ text: 'Each filter needs a different internal field key.', error: true });
      return;
    }

    setSaving(true);
    setStatus({ text: '' });
    try {
      // Start from the latest settings so only the filters are replaced
      const latest = await readSettings();
      const response = await fetch('/api/platform-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...latest, filters }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save catalog filters');
      setFilters(data.settings.filters);
      setStatus({ text: 'Catalog filters saved.' });
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : 'Could not save catalog filters', error: true });
    } finally {
      setSaving(false);
    }
  };

  if (!filters) {
    return (
      <p role="status" className={`rounded-xl p-4 text-sm ${status.error ? 'bg-error/10 text-error' : 'bg-background text-muted'}`}>
        {status.text}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <p className="text-sm leading-6 text-muted">Choose the built-in filters shoppers see, and manage your custom product filters.</p>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-text">Built-in filters</legend>
        <div className="grid grid-cols-2 gap-2">
          {fixed.map(({ key, label }) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-divider bg-background px-3 text-sm has-checked:border-primary has-checked:bg-rose-blush/30">
              <input type="checkbox" checked={filters[key]} onChange={(event) => change((current) => ({ ...current, [key]: event.target.checked }))} className="size-4 shrink-0 accent-primary" />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold">Product detail filters</h3>
          <span className="text-xs tabular-nums text-muted">{filters.custom.length} / {MAX_CUSTOM}</span>
        </div>
        <p className="text-xs leading-5 text-muted">Staff enter comma-separated values on each product. Changing a key may disconnect values already saved under it.</p>

        {filters.custom.map((filter, index) => (
          // Index key: a key built from filter.key would remount the input on every keystroke
          <div key={index} className="rounded-xl border border-divider bg-background p-3">
            <label className="block text-xs font-semibold text-muted">
              Label shown to shoppers
              <input dir="auto" required value={filter.label} maxLength={80} onChange={(event) => updateCustom(index, { label: event.target.value })} className={inputClass} />
            </label>
            <label className="mt-2 block text-xs font-semibold text-muted">
              Internal field key
              <input required value={filter.key} maxLength={50} pattern="[a-z][a-z0-9_]*" title="Start with a letter. Use a-z, 0-9 and _." onChange={(event) => updateCustom(index, { key: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })} className={`${inputClass} font-mono`} />
            </label>
            <button
              type="button"
              aria-label={`Remove filter ${filter.label}`}
              onClick={() => change((current) => ({ ...current, custom: current.custom.filter((_, i) => i !== index) }))}
              className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-rose-blush/40 hover:text-error"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={filters.custom.length >= MAX_CUSTOM}
          onClick={() => change((current) => ({ ...current, custom: [...current.custom, { key: `custom_${Date.now()}`, label: 'New filter' }] }))}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 px-3 text-sm font-semibold text-primary transition hover:bg-rose-blush/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" aria-hidden="true" /> Add product filter
        </button>
      </div>

      <div className="sticky -bottom-6 -mx-4 space-y-2 border-t border-divider bg-surface px-4 py-3 sm:-mx-6 sm:px-6">
        {status.text && <p role="status" className={`text-sm ${status.error ? 'text-error' : 'text-success'}`}>{status.text}</p>}
        <button type="submit" disabled={saving} className="min-h-11 w-full cursor-pointer rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-50">
          {saving ? 'Saving…' : 'Save filters'}
        </button>
      </div>
    </form>
  );
}
