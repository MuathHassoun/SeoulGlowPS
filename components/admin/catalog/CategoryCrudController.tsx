'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import CategoryForm, { type CategoryFormValues } from './CategoryForm';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { primaryButtonClass } from '@/components/admin/shared/fields';

type CategoryRecord = Omit<CategoryFormValues, 'description' | 'image_url'> & { category_id: number; description: string | null; image_url: string | null };
type Parents = { category_id: number; name: string }[];
type EditPayload = { category: CategoryRecord; parents: Parents; canEdit: boolean; canDelete: boolean };

export function CategoryRowActions({
  categoryId,
  name,
  canEdit,
  canDelete,
  reportHref,
}: {
  categoryId: number;
  name: string;
  canEdit: boolean;
  canDelete: boolean;
  reportHref?: string;
}) {
  const router = useRouter();
  return (
    <div className="flex min-w-32 flex-wrap justify-end gap-2">
      {canEdit && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('seoulglow:edit-category', { detail: categoryId }))}
          className="rounded-lg border border-divider px-2.5 py-1.5 text-xs font-semibold hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Edit
        </button>
      )}
      {canDelete && <DeleteButton url={`/api/admin/categories/${categoryId}`} label="Delete" confirmText={`Delete category “${name}”? This cannot be undone.`} redirectTo="#" onDeleted={() => router.refresh()} />}
      {reportHref && <a href={reportHref} className="self-center whitespace-nowrap text-xs font-semibold text-primary hover:underline">Report</a>}
    </div>
  );
}

export default function CategoryCrudController({ parents, canCreate, workspacePath = '/admin' }: { parents: Parents; canCreate: boolean; workspacePath?: '/admin' | '/monitor' }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [categoryId, setCategoryId] = useState<number>();
  const [record, setRecord] = useState<EditPayload>();
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const close = useCallback(() => {
    setOpen(false);
    setRecord(undefined);
    setLoadError('');
  }, []);

  const edit = useCallback(async (id: number) => {
    setMode('edit');
    setCategoryId(id);
    setRecord(undefined);
    setLoadError('');
    setLoading(true);
    setOpen(true);
    try {
      const response = await fetch(`/api/admin/categories/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load category');
      setRecord(data as EditPayload);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load category');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onEdit = (event: Event) => {
      const id = (event as CustomEvent<number>).detail;
      if (Number.isInteger(id) && id > 0) void edit(id);
    };
    window.addEventListener('seoulglow:edit-category', onEdit);
    return () => window.removeEventListener('seoulglow:edit-category', onEdit);
  }, [edit]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  const startCreate = () => {
    setMode('create');
    setCategoryId(undefined);
    setRecord(undefined);
    setLoadError('');
    setOpen(true);
  };

  const saved = () => {
    close();
    router.refresh();
  };

  return (
    <>
      {canCreate && (
        <button type="button" onClick={startCreate} className={`${primaryButtonClass} flex items-center gap-2`}>
          <Plus size={16} aria-hidden="true" /> New category
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-text/45 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="category-dialog-title" className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-divider bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Category management</p>
                <h2 id="category-dialog-title" className="mt-1 font-display text-xl font-semibold">{mode === 'create' ? 'Add category' : 'Edit category'}</h2>
              </div>
              <button type="button" onClick={close} aria-label="Close category form" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-divider hover:bg-background focus-visible:outline-2 focus-visible:outline-primary">
                <X className="size-5" aria-hidden />
              </button>
            </div>

            {loading ? <div className="h-72 animate-pulse rounded-2xl bg-background" aria-label="Loading category" /> : loadError ? (
              <p role="alert" className="rounded-xl bg-error/10 p-4 text-sm text-error">{loadError}</p>
            ) : mode === 'create' ? (
              <CategoryForm mode="create" parents={parents} initial={{ name: '', slug: '', parent_id: null, description: '', image_url: '', is_active: true }} onSaved={saved} onCancel={close} />
            ) : record ? (
              <>
                {record.canEdit && <CategoryForm mode="edit" categoryId={categoryId} parents={record.parents} initial={{
                  name: record.category.name,
                  slug: record.category.slug,
                  parent_id: record.category.parent_id,
                  description: record.category.description ?? '',
                  image_url: record.category.image_url ?? '',
                  is_active: record.category.is_active,
                }} onSaved={saved} onCancel={close} />}
                {!record.canEdit && <p className="text-sm text-muted">You have permission to delete this category, but not edit its details.</p>}
                {record.canDelete && <div className="mt-6 border-t border-divider pt-5"><DeleteButton url={`/api/admin/categories/${categoryId}`} label="Delete category" confirmText={`Delete category “${record.category.name}”? This cannot be undone.`} redirectTo={`${workspacePath}/categories`} onDeleted={saved} /></div>}
              </>
            ) : null}
          </section>
        </div>
      )}
    </>
  );
}
