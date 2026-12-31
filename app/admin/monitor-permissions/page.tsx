import type { Metadata } from 'next';
import MonitorPermissionsManager from '@/components/admin/users/MonitorPermissionsManager';
import { requireAdminPage } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Monitor permissions | SeoulGlow' };
export const instant = false;

export default async function MonitorPermissionsPage() {
  await requireAdminPage();
  return (
    <section aria-labelledby="monitor-permissions-heading" className="space-y-5">
      <header>
        <h1 id="monitor-permissions-heading" className="text-2xl font-bold">Monitor permissions</h1>
        <p className="mt-1 text-sm text-muted">Control who can add, edit, and delete products, categories, and advertisements.</p>
      </header>
      <MonitorPermissionsManager />
    </section>
  );
}
