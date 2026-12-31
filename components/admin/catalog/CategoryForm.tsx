// components/admin/CategoryForm.tsx
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckboxField, Field, FormError, inputClass, primaryButtonClass, secondaryButtonClass, slugify } from '@/components/admin/shared/fields';
import ImageUrlField from '@/components/admin/shared/ImageUrlField';
import { sendJson } from '@/components/admin/shared/patch';

export interface CategoryFormValues {
  name: string;
  slug: string;
  parent_id: number | null;
  description: string;
  image_url: string;
  is_active: boolean;
}

interface Props {
  mode: 'create' | 'edit';
  categoryId?: number;
  parents: { category_id: number; name: string }[];
  initial: CategoryFormValues;
  returnTo?: '/admin' | '/monitor';
  onSaved?: () => void;
  onCancel?: () => void;
}

export default function CategoryForm({ mode, categoryId, parents, initial, returnTo = '/admin', onSaved, onCancel }: Props) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof CategoryFormValues>(key: K, value: CategoryFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const url = mode === 'create' ? '/api/admin/categories' : `/api/admin/categories/${categoryId}`;
    const { error: message } = await sendJson(mode === 'create' ? 'POST' : 'PATCH', url, { ...values });
    setSaving(false);
    if (message) return setError(message);
    if (onSaved) {
      onSaved();
      return;
    }
    router.push(`${returnTo}/categories`);
    router.refresh();
  }

  const cancelClass = `${secondaryButtonClass} min-h-11 justify-center`;

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-4 [&_input]:text-base [&_select]:text-base [&_textarea]:text-base sm:[&_input]:text-sm sm:[&_select]:text-sm sm:[&_textarea]:text-sm">
      <div className="grid gap-4 *:min-w-0 sm:grid-cols-2">
        <Field label="Name" htmlFor="cat-name">
          <input
            id="cat-name"
            dir="auto"
            required
            maxLength={100}
            value={values.name}
            onChange={(e) => {
              set('name', e.target.value);
              if (!slugTouched) set('slug', slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>

        <Field label="Slug" htmlFor="cat-slug" hint={`URL: /category/${values.slug || '…'}`}>
          <input
            id="cat-slug"
            required
            maxLength={150}
            value={values.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set('slug', slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Parent category" htmlFor="cat-parent">
        <select
          id="cat-parent"
          value={values.parent_id ?? ''}
          onChange={(e) => set('parent_id', e.target.value ? Number(e.target.value) : null)}
          className={inputClass}
        >
          <option value="">None (top level)</option>
          {parents.map((p) => (
            <option key={p.category_id} value={p.category_id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Description" htmlFor="cat-desc">
        <textarea id="cat-desc" dir="auto" rows={3} value={values.description} onChange={(e) => set('description', e.target.value)} className={inputClass} />
      </Field>

      <ImageUrlField id="cat-image" label="Category image" value={values.image_url} onChange={(value) => set('image_url', value)} />

      <div className="rounded-xl border border-divider bg-background p-3">
        <CheckboxField id="cat-active" label="Visible in store" checked={values.is_active} onChange={(v) => set('is_active', v)} />
      </div>

      {/* Sticky only inside the dialog, so it can't hide behind the page's bottom nav */}
      <div className={`space-y-2 ${onCancel ? 'sticky -bottom-6 z-10 -mx-4 border-t border-divider bg-surface px-4 py-3 sm:-bottom-7 sm:-mx-7 sm:px-7' : 'pt-2'}`}>
        <FormError message={error} />
        <div className="flex gap-2 sm:justify-end">
          {onCancel ? (
            <button type="button" onClick={onCancel} className={cancelClass}>Cancel</button>
          ) : (
            <Link href={`${returnTo}/categories`} className={cancelClass}>Cancel</Link>
          )}
          <button type="submit" disabled={saving} className={`${primaryButtonClass} min-h-11 flex-1 justify-center sm:flex-none`}>
            {saving ? 'Saving...' : mode === 'create' ? 'Create category' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}