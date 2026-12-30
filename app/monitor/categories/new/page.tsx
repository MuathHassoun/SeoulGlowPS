import { notFound } from 'next/navigation';
import CategoryForm from '@/components/admin/catalog/CategoryForm';
import { requireMonitorPage } from '@/lib/admin-auth';
import { listCategoryOptions } from '@/lib/admin-data';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export default async function NewMonitorCategoryPage() {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);
  if (!permissions.categories_create) notFound();
  const parents = await listCategoryOptions();

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-lg font-bold">New category</h2>
      <CategoryForm mode="create" parents={parents} returnTo="/monitor" initial={{ name: '', slug: '', parent_id: null, description: '', image_url: '', is_active: true }} />
    </section>
  );
}
