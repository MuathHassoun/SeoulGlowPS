import type { Metadata } from 'next';
import AdsManager from '@/components/admin/advertisements/AdsManager';
import { requireMonitorPage } from '@/lib/admin-auth';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export const metadata: Metadata = { title: 'Advertisements | SeoulGlow' };
export const instant = false;

export default async function MonitorAdsPage() {
  const monitor = await requireMonitorPage();
  const permissions = await getMonitorPermissions(monitor.user_id);

  return (
    <section className="min-w-0" aria-label="Advertisements">
      <AdsManager
        canCreate={permissions.ads_create}
        canEdit={permissions.ads_edit}
        canDelete={permissions.ads_delete}
        description="Review store advertisements. Editing tools appear when your administrator grants access."
      />
    </section>
  );
}
