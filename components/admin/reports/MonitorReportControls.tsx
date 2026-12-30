'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { patchJson } from '@/components/admin/shared/patch';

export default function MonitorReportControls({
  reportId,
  status,
  resolutionNote,
}: {
  reportId: number;
  status: 'open' | 'in_review' | 'resolved' | 'dismissed';
  resolutionNote: string | null;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [note, setNote] = useState(resolutionNote ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pending, startTransition] = useTransition();

  async function save() {
    setSaving(true);
    setError('');
    const message = await patchJson(`/api/admin/reports/${reportId}`, {
      status: nextStatus,
      resolution_note: note,
    });
    setSaving(false);
    if (message) {
      setError(message);
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div className="grid gap-2 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-end">
      <label className="grid gap-1 text-xs font-semibold text-muted">
        Status
        <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value as typeof nextStatus)} disabled={saving || pending} className="min-h-10 border border-divider bg-surface px-2 text-sm font-medium capitalize text-text">
          <option value="open">Open</option>
          <option value="in_review">In review</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs font-semibold text-muted">
        Admin note
        <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={4000} placeholder="Optional update for the monitor" className="min-h-10 border border-divider bg-surface px-3 text-sm font-normal text-text" />
      </label>
      <button type="button" onClick={() => void save()} disabled={saving || pending} className="min-h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
        {saving || pending ? 'Saving…' : 'Update'}
      </button>
      {error && <p role="alert" className="text-xs font-medium text-error sm:col-span-3">{error}</p>}
    </div>
  );
}
