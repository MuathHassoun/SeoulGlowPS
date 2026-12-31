import 'server-only';
import { getAdmin, getMonitor } from '@/lib/admin-auth';
import { getMonitorPermissions } from '@/lib/monitor-permissions';

export type AdvertisementAction = 'create' | 'edit' | 'delete';

export async function canAccessAdvertisements(action?: AdvertisementAction): Promise<boolean> {
  if (await getAdmin()) return true;

  const monitor = await getMonitor();
  if (!monitor) return false;
  if (!action) return true;

  const permissions = await getMonitorPermissions(monitor.user_id);
  return permissions[`ads_${action}`];
}
