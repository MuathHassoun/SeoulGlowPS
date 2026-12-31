// components/admin/DeleteButton.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sendJson } from './patch';

interface Props {
  url: string;
  label: string;
  confirmText: string;
  redirectTo: string;
  onDeleted?: () => void;
  disabled?: boolean;
  disabledReason?: string;
}

export default function DeleteButton({ url, label, confirmText, redirectTo, onDeleted, disabled, disabledReason }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onDelete() {
    if (!window.confirm(confirmText)) return;
    setError('');
    setBusy(true);
    const { error: message } = await sendJson('DELETE', url);
    if (message) {
      setBusy(false);
      setError(message);
      return;
    }
    if (onDeleted) onDeleted();
    else {
      router.push(redirectTo);
      router.refresh();
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={onDelete}
        disabled={busy || disabled}
        className="cursor-pointer rounded-lg border border-error/30 px-4 py-2 text-sm font-semibold text-error transition-colors hover:bg-error/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? 'Deleting...' : label}
      </button>
      {disabled && disabledReason && <p className="mt-2 text-xs text-[var(--muted)]">{disabledReason}</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
