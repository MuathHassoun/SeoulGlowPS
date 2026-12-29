// components/auth/AuthField.tsx
'use client';

import { useId, useState } from 'react';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
  labelAction?: React.ReactNode;
}

export default function AuthField({
  label,
  error,
  hint,
  icon: Icon,
  labelAction,
  type = 'text',
  className = '',
  ...props
}: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const isPassword = type === 'password';
  const [visible, setVisible] = useState(false);

  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-text">
          {label}
        </label>
        {labelAction}
      </div>

      <div className="group relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-dusty-rose transition-colors group-focus-within:text-text"
          />
        )}

        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={`block h-11 w-full rounded-xl border bg-[var(--background)] text-[15px] text-text outline-none transition placeholder:text-[var(--dusty-rose)] hover:border-[var(--input-border)] focus:bg-surface focus:ring-4 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-error focus:border-error focus:ring-error/15'
              : 'border-[var(--divider)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/30'
          } ${className}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-text/5 hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
          >
            {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-medium text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
