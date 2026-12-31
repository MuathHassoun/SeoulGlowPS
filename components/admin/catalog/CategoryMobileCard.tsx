import { FolderTree } from 'lucide-react';
import { CategoryRowActions } from './CategoryCrudController';

type CategoryMobileCardProps = {
  category: {
    category_id: number;
    name: string;
    slug: string;
    parent_name: string | null;
    product_count: number;
    is_active: boolean;
  };
  canEdit: boolean;
  canDelete: boolean;
  reportHref?: string;
};

export default function CategoryMobileCard({ category, canEdit, canDelete, reportHref }: CategoryMobileCardProps) {
  return (
    <article className="group min-w-0 rounded-2xl border border-divider bg-surface p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose-blush/45 text-primary ring-1 ring-primary/10">
          <FolderTree className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="wrap-break-word text-base font-semibold leading-snug text-text">{category.name}</h3>
              <p className="mt-1.5 inline-flex max-w-full items-center rounded-md bg-background px-2 py-1 font-mono text-[11px] leading-none text-muted">
                <span className="truncate">/{category.slug}</span>
              </p>
            </div>
            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${category.is_active ? 'bg-success/10 text-success' : 'bg-beige text-muted'}`}>
              <span className={`size-1.5 rounded-full ${category.is_active ? 'bg-success' : 'bg-muted'}`} aria-hidden="true" />
              {category.is_active ? 'Active' : 'Hidden'}
            </span>
          </div>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_5.5rem] gap-2">
        <div className="min-w-0 rounded-xl border border-divider/80 bg-background/70 px-3 py-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Parent category</dt>
          <dd className="mt-1.5 wrap-break-word text-sm font-medium text-text">{category.parent_name ?? 'Top level'}</dd>
        </div>
        <div className="rounded-xl border border-divider/80 bg-background/70 px-3 py-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Products</dt>
          <dd className="mt-1 text-lg font-bold leading-5 tabular-nums text-primary">{category.product_count}</dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-end border-t border-divider pt-3">
        <CategoryRowActions
          categoryId={category.category_id}
          name={category.name}
          canEdit={canEdit}
          canDelete={canDelete}
          reportHref={reportHref}
        />
      </div>
    </article>
  );
}
