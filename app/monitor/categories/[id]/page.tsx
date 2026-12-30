import { notFound } from 'next/navigation';
import CategoryForm from '@/components/admin/catalog/CategoryForm';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import { requireMonitorPage } from '@/lib/admin-auth';
import { getCategoryAdmin, listCategoryOptions } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

type Props = { params: Promise<{ id: string }> };

export default async function EditMonitorCategoryPage({ params }: Props) {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  if (!permissions.categories_edit && !permissions.categories_delete) notFound();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [category, options] = await Promise.all([getCategoryAdmin(id), listCategoryOptions()]);
  if (!category) notFound();

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
      {permissions.categories_edit && <>
      <h2 className="mb-5 text-lg font-bold">Edit category</h2>
      <CategoryForm
        mode="edit"
        categoryId={category.category_id}
        parents={options.filter((option) => option.category_id !== category.category_id)}
        returnTo="/monitor"
        initial={{ name: category.name, slug: category.slug, parent_id: category.parent_id, description: category.description ?? '', image_url: category.image_url ?? '', is_active: category.is_active }}
      />
      </>}
      {permissions.categories_delete && <section className="mt-6 rounded-2xl border border-error/20 p-5">
        <h3 className="font-bold">Delete category</h3>
        <p className="my-3 text-sm text-muted">A category can only be deleted when it has no products or subcategories.</p>
        <DeleteButton url={`/api/admin/categories/${category.category_id}`} label="Delete category" confirmText={`Delete category “${category.name}”? This cannot be undone.`} redirectTo="/monitor/categories" />
      </section>}
    </section>
  );
}
