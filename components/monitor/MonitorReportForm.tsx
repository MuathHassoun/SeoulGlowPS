'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Send } from 'lucide-react';
import Link from 'next/link';

type EntityType = 'product' | 'category' | 'order' | 'store';

export default function MonitorReportForm({
  initialEntityType = 'product',
  initialEntityId = '',
}: {
  initialEntityType?: EntityType;
  initialEntityId?: string;
}) {
  const router = useRouter();
  const [entityType, setEntityType] = useState<EntityType>(initialEntityType);
  const [issueType, setIssueType] = useState(initialEntityType === 'order' ? 'order_issue' : 'missing_info');
  const [entityId, setEntityId] = useState(initialEntityId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const response = await fetch('/api/monitor/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_type: entityType,
          entity_id: entityType === 'store' ? null : entityId,
          issue_type: issueType,
          title,
          description,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof result.message === 'string' ? result.message : 'Could not submit the report.');
        return;
      }
      router.push('/monitor/reports');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5 rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-7">
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-error/25 bg-error/10 px-3 py-2.5 text-sm text-error"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold text-text">
          What is this about?
          <select
            value={entityType}
            onChange={(event) => {
              const nextType = event.target.value as EntityType;
              setEntityType(nextType);
              setEntityId('');
              setIssueType(nextType === 'order' ? 'order_issue' : nextType === 'store' ? 'other' : 'missing_info');
            }}
            className="min-h-11 border border-divider bg-background px-3 font-normal"
          >
            <option value="product">Product</option>
            <option value="category">Category</option>
            <option value="order">Order</option>
            <option value="store">General store issue</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-text">
          Issue type
          <select value={issueType} onChange={(event) => setIssueType(event.target.value)} className="min-h-11 border border-divider bg-background px-3 font-normal">
            <option value="missing_info">Missing information</option>
            <option value="incorrect_data">Incorrect information</option>
            <option value="low_stock">Low stock</option>
            <option value="order_issue">Order issue</option>
            <option value="other">Other</option>
          </select>
        </label>
        {entityType !== 'store' && (
          <label className="grid gap-1.5 text-sm font-semibold text-text sm:col-span-2">
            {entityType[0].toUpperCase() + entityType.slice(1)} ID
            <input type="number" inputMode="numeric" min="1" step="1" required value={entityId} onChange={(event) => setEntityId(event.target.value)} placeholder={`Enter the ${entityType} ID`} className="min-h-11 border border-divider bg-background px-3 font-normal" />
          </label>
        )}
        <label className="grid gap-1.5 text-sm font-semibold text-text sm:col-span-2">
          Short title
          <input required minLength={3} maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="For example: Product has no size details" className="min-h-11 border border-divider bg-background px-3 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-text sm:col-span-2">
          What did you find?
          <textarea required minLength={10} maxLength={4000} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the issue and what you expected to see." className="resize-y border border-divider bg-background px-3 py-2 font-normal" />
          <span className="text-xs font-normal text-muted">Add enough detail for the admin to find and resolve the issue.</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-3 border-t border-divider pt-4">
        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
          <Send size={16} aria-hidden="true" />{saving ? 'Sending…' : 'Send to admin'}
        </button>
        <Link href="/monitor" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-divider px-4 text-sm font-semibold text-muted hover:bg-background hover:text-text">
          <ArrowLeft size={16} aria-hidden="true" /> Cancel
        </Link>
      </div>
    </form>
  );
}
