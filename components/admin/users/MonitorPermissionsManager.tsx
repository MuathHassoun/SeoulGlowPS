'use client';

import { useEffect, useState } from 'react';
import {
  MONITOR_PERMISSION_LABELS,
  type MonitorPermissionKey,
  type MonitorPermissions,
} from '@/lib/monitor-permission-types';

type Monitor = {
  user_id: number;
  full_name: string;
  email: string;
  overrides: Record<MonitorPermissionKey, boolean | null>;
};

type Settings = { defaults: MonitorPermissions; monitors: Monitor[] };
const groups = [
  { title: 'Products', keys: ['products_create', 'products_edit', 'products_delete'] },
  { title: 'Categories', keys: ['categories_create', 'categories_edit', 'categories_delete'] },
  { title: 'Advertisements', keys: ['ads_create', 'ads_edit', 'ads_delete'] },
] satisfies { title: string; keys: MonitorPermissionKey[] }[];

export default function MonitorPermissionsManager() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetch('/api/admin/monitor-permissions')
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load monitor permissions.');
        setSettings(await response.json() as Settings);
      })
      .catch((error: unknown) => setStatus(error instanceof Error ? error.message : 'Could not load monitor permissions.'));
  }, []);

  const updateDefault = (key: MonitorPermissionKey, value: boolean) => {
    setSettings((current) => current ? { ...current, defaults: { ...current.defaults, [key]: value } } : current);
  };

  const updateOverride = (userId: number, key: MonitorPermissionKey, value: boolean | null) => {
    setSettings((current) => current ? {
      ...current,
      monitors: current.monitors.map((monitor) => monitor.user_id === userId
        ? { ...monitor, overrides: { ...monitor.overrides, [key]: value } }
        : monitor),
    } : current);
  };

  async function save() {
    if (!settings) return;
    setSaving(true);
    setStatus('');
    try {
      const response = await fetch('/api/admin/monitor-permissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defaults: settings.defaults,
          monitors: settings.monitors.map(({ user_id, overrides }) => ({ user_id, permissions: overrides })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save monitor permissions.');
      setSettings(data as Settings);
      setStatus('Monitor permissions saved.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save monitor permissions.');
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p role="status" className="rounded-xl border border-divider bg-surface p-4 text-sm text-muted">{status || 'Loading monitor permissions…'}</p>;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold">Default permissions for all monitors</h2>
        <p className="mt-1 text-sm text-muted">These defaults apply to every monitor, including monitors added later. Individual settings below can override them.</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {groups.map((group) => (
            <fieldset key={group.title} className="rounded-xl border border-divider p-4">
              <legend className="px-2 text-sm font-semibold">{group.title}</legend>
              <div className="space-y-3">
                {group.keys.map((key) => (
                  <label key={key} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                    <span>{MONITOR_PERMISSION_LABELS[key]}</span>
                    <input type="checkbox" checked={settings.defaults[key]} onChange={(event) => updateDefault(key, event.target.checked)} className="size-4 accent-primary" />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold">Customize monitors</h2>
        <p className="mt-1 text-sm text-muted">Choose “Use default” to follow the permissions above, or set a specific permission for one monitor.</p>
        {settings.monitors.length === 0 ? (
          <p className="mt-5 rounded-xl bg-background p-4 text-sm text-muted">There are no monitor accounts yet.</p>
        ) : (
          <div className="mt-5 space-y-4">
            {settings.monitors.map((monitor) => (
              <article key={monitor.user_id} className="rounded-xl border border-divider p-4">
                <h3 className="font-semibold">{monitor.full_name}</h3>
                <p className="text-xs text-muted">{monitor.email}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {groups.map((group) => (
                    <fieldset key={group.title} className="rounded-lg bg-background p-3">
                      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">{group.title}</legend>
                      <div className="space-y-3">
                        {group.keys.map((key) => (
                          <label key={key} className="flex items-center justify-between gap-3 text-sm">
                            <span>{MONITOR_PERMISSION_LABELS[key]}</span>
                            <select
                              value={monitor.overrides[key] === null ? 'inherit' : monitor.overrides[key] ? 'allow' : 'deny'}
                              onChange={(event) => updateOverride(monitor.user_id, key, event.target.value === 'inherit' ? null : event.target.value === 'allow')}
                              className="min-h-9 rounded-lg border border-divider bg-surface px-2 text-xs font-medium"
                              aria-label={`${MONITOR_PERMISSION_LABELS[key]} for ${monitor.full_name}`}
                            >
                              <option value="inherit">Use default</option>
                              <option value="allow">Allow</option>
                              <option value="deny">Block</option>
                            </select>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {status && <p role="status" className="text-sm text-muted">{status}</p>}
        <button type="button" onClick={() => void save()} disabled={saving} className="min-h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">
          {saving ? 'Saving…' : 'Save permissions'}
        </button>
      </div>
    </div>
  );
}
