import 'server-only';
import { query } from '@/lib/db';
import {
  EMPTY_MONITOR_PERMISSIONS,
  MONITOR_PERMISSION_KEYS,
  type MonitorPermissions,
  type MonitorPermissionOverrides,
} from '@/lib/monitor-permission-types';
export { MONITOR_PERMISSION_KEYS } from '@/lib/monitor-permission-types';
export type { MonitorPermissionKey, MonitorPermissions, MonitorPermissionOverrides } from '@/lib/monitor-permission-types';

const SELECT_COLUMNS = MONITOR_PERMISSION_KEYS.map(
  (key) => `COALESCE(o.${key}, d.${key}) AS ${key}`
).join(', ');

export async function getMonitorPermissions(userId: number): Promise<MonitorPermissions> {
  const rows = await query<MonitorPermissions>(
    `SELECT ${SELECT_COLUMNS}
     FROM monitor_permission_defaults d
     LEFT JOIN monitor_permission_overrides o ON o.user_id = $1
     WHERE d.setting_id = 1`,
    [userId]
  );
  return rows[0] ?? EMPTY_MONITOR_PERMISSIONS;
}

export async function canMonitorCatalog(
  userId: number,
  entity: 'products' | 'categories',
  action: 'create' | 'edit' | 'delete'
) {
  const permissions = await getMonitorPermissions(userId);
  return permissions[`${entity}_${action}`];
}

export async function getMonitorPermissionSettings() {
  const [defaultsRows, monitors] = await Promise.all([
    query<MonitorPermissions>(
      `SELECT ${MONITOR_PERMISSION_KEYS.map((key) => `d.${key}`).join(', ')}
       FROM monitor_permission_defaults d WHERE setting_id = 1`
    ),
    query<Record<string, unknown>>(
      `SELECT u.user_id::int AS user_id, u.full_name, u.email,
              ${MONITOR_PERMISSION_KEYS.map((key) => `o.${key} AS ${key}`).join(', ')},
              ${MONITOR_PERMISSION_KEYS.map((key) => `COALESCE(o.${key}, d.${key}) AS effective_${key}`).join(', ')}
       FROM users u
       CROSS JOIN monitor_permission_defaults d
       LEFT JOIN monitor_permission_overrides o ON o.user_id = u.user_id
       WHERE u.role = 'monitor'
       ORDER BY u.full_name, u.user_id`
    ),
  ]);
  const defaults = defaultsRows[0] ?? EMPTY_MONITOR_PERMISSIONS;
  return {
    defaults,
    monitors: monitors.map((monitor) => ({
      user_id: Number(monitor.user_id),
      full_name: String(monitor.full_name),
      email: String(monitor.email),
      overrides: Object.fromEntries(MONITOR_PERMISSION_KEYS.map((key) => [key, monitor[key] === null ? null : monitor[key] as boolean])) as MonitorPermissionOverrides,
      effective: Object.fromEntries(MONITOR_PERMISSION_KEYS.map((key) => [key, monitor[`effective_${key}`] as boolean])) as MonitorPermissions,
    })),
  };
}
