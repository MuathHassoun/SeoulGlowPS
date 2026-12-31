'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import CategoryForm, { type CategoryFormValues } from './CategoryForm';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { primaryButtonClass } from '@/components/admin/shared/fields';

type CategoryRecord = Omit<CategoryFormValues, 'description' | 'image_url'> & { category_id: number; description: string | null; image_url: string | null };
type Parents = { category_id: number; name: string }[];
type EditPayload = { category: CategoryRecord; parents: Parents; canEdit: boolean; canDelete: boolean };

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const rowButtonClass = `inline-flex min-h-10 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-divider px-3 text-xs font-semibold transition-colors hover:bg-beige sm:min-h-9 ${focusRing}`;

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
    <div className="flex min-w-32 flex-wrap items-center justify-end gap-2">
      {canEdit && (
        <button
          type="button"
          aria-label={`Edit category ${name}`}
          onClick={() => window.dispatchEvent(new CustomEvent('seoulglow:edit-category', { detail: categoryId }))}
          className={rowButtonClass}
        >
          Edit
        </button>
      )}
      {canDelete && <DeleteButton url={`/api/admin/categories/${categoryId}`} label="Delete" confirmText={`Delete category “${name}”? This cannot be undone.`} redirectTo="#" onDeleted={() => router.refresh()} />}
      {reportHref && <a href={reportHref} className={`${rowButtonClass} text-primary`}>Report</a>}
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
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // Only the latest request may update the dialog
  const requestRef = useRef(0);

  const close = useCallback(() => {
    requestRef.current += 1;
    setOpen(false);
    setRecord(undefined);
    setLoading(false);
    setLoadError('');
  }, []);

  const edit = useCallback(async (id: number) => {
    const request = ++requestRef.current;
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
      if (request === requestRef.current) setRecord(data as EditPayload);
    } catch (error) {
      if (request === requestRef.current) setLoadError(error instanceof Error ? error.message : 'Could not load category');
    } finally {
      if (request === requestRef.current) setLoading(false);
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
    const opener = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return close();
      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
      opener?.focus();
    };
  }, [open, close]);

  const startCreate = () => {
    requestRef.current += 1;
    setMode('create');
    setCategoryId(undefined);
    setRecord(undefined);
    setLoading(false);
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
        <button type="button" onClick={startCreate} className={`${primaryButtonClass} flex min-h-11 w-full items-center justify-center gap-2 sm:w-auto`}>
          <Plus size={16} aria-hidden="true" /> New category
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-110 flex items-end justify-center bg-text/45 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="category-dialog-title" className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-divider bg-surface shadow-2xl sm:rounded-3xl">
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-divider px-4 py-3 sm:px-7 sm:py-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Category management</p>
                <h2 id="category-dialog-title" className="mt-1 truncate font-display text-2xl font-semibold">
                  {mode === 'create' ? 'Add category' : record ? `Edit ${record.category.name}` : 'Edit category'}
                </h2>
              </div>
              <button ref={closeButtonRef} type="button" onClick={close} aria-label="Close category form" className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-divider hover:bg-background ${focusRing}`}>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7">
              {loading ? (
                <div role="status" aria-label="Loading category" className="animate-pulse space-y-4">
                  {[0, 1, 2, 3].map((row) => <div key={row} className="h-12 rounded-xl bg-beige/60" />)}
                </div>
              ) : loadError ? (
                <div role="alert" className="space-y-3 rounded-xl bg-error/10 p-4 text-sm text-error">
                  <p>{loadError}</p>
                  {categoryId !== undefined && (
                    <button type="button" onClick={() => void edit(categoryId)} className={`${rowButtonClass} bg-surface text-text`}>Try again</button>
                  )}
                </div>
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
            </div>
          </section>
        </div>
      )}
    </>
  );
}