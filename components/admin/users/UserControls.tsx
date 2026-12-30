// components/admin/UserControls.tsx
'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { patchJson } from '@/components/admin/shared/patch';

export default function UserControls({
  userId,
  role,
  isActive,
  isSelf,
}: {
  userId: number;
  role: 'admin' | 'monitor' | 'customer';
  isActive: boolean;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function update(body: Record<string, unknown>) {
    setError('');
    setSaving(true);
    const message = await patchJson(`/api/admin/users/${userId}`, body);
    setSaving(false);
    if (message) {
      setError(message);
      return;
    }
    startTransition(() => router.refresh());
  }

  const busy = saving || isPending;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Role of user ${userId}`}
        value={role}
        disabled={busy || isSelf}
        onChange={(e) => update({ role: e.target.value })}
        className="rounded-lg border border-[var(--divider)] bg-surface px-2 py-1.5 text-sm capitalize text-text focus:border-primary focus:outline-none disabled:opacity-60"
      >
        <option value="customer">customer</option>
        <option value="monitor">monitor</option>
        <option value="admin">admin</option>
      </select>
      <button
        type="button"
        disabled={busy || isSelf}
        onClick={() => update({ is_active: !isActive })}
        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          isActive
            ? 'border-error/30 text-error hover:bg-error/10'
            : 'border-success/30 text-success hover:bg-success/10'
        }`}
      >
        {isActive ? 'Deactivate' : 'Activate'}
      </button>
      {isSelf && <span className="text-xs text-[var(--muted)]">You</span>}
      {error && (
        <span role="alert" className="text-xs font-medium text-error">
          {error}
        </span>
      )}
    </div>
  );
}
