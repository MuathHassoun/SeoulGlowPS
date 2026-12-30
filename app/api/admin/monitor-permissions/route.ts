import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';
import {
  getMonitorPermissionSettings,
  MONITOR_PERMISSION_KEYS,
  type MonitorPermissionKey,
} from '@/lib/monitor-permissions';
import { fail } from '@/lib/admin-validate';

export async function GET() {
  if (!sql) return fail('Database is not configured', 500);
  if (!(await getAdmin())) return fail('Forbidden', 403);
  try {
    return NextResponse.json(await getMonitorPermissionSettings());
  } catch (error) {
    console.error('Monitor permission settings read error:', error);
    return fail('Failed to load monitor permissions', 500);
  }
}

export async function PUT(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  if (!(await getAdmin())) return fail('Forbidden', 403);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return fail('Invalid request body', 400);
  }

  const payload = body as Record<string, unknown>;
  if (!payload.defaults || !Array.isArray(payload.monitors)) return fail('Invalid request body', 400);
  const defaults = payload.defaults as Record<string, unknown>;
  if (MONITOR_PERMISSION_KEYS.some((key) => typeof defaults[key] !== 'boolean')) {
    return fail('Every default permission must be allowed or blocked', 400);
  }

  const overrides: { user_id: number; permissions: Record<MonitorPermissionKey, boolean | null> }[] = [];
  for (const entry of payload.monitors as unknown[]) {
    if (!entry || typeof entry !== 'object') return fail('Invalid monitor permissions', 400);
    const record = entry as Record<string, unknown>;
    const userId = Number(record.user_id);
    const permissions = record.permissions as Record<string, unknown> | undefined;
    if (!Number.isInteger(userId) || userId < 1 || !permissions) return fail('Invalid monitor permissions', 400);
    if (MONITOR_PERMISSION_KEYS.some((key) => permissions[key] !== null && typeof permissions[key] !== 'boolean')) {
      return fail('Monitor permissions must inherit, allow, or block', 400);
    }
    overrides.push({ user_id: userId, permissions: permissions as Record<MonitorPermissionKey, boolean | null> });
  }

  try {
    await query(
      `UPDATE monitor_permission_defaults SET
         ${MONITOR_PERMISSION_KEYS.map((key) => `${key} = $${MONITOR_PERMISSION_KEYS.indexOf(key) + 1}`).join(', ')},
         updated_at = CURRENT_TIMESTAMP
       WHERE setting_id = 1`,
      MONITOR_PERMISSION_KEYS.map((key) => defaults[key] as boolean)
    );

    const rows = overrides.map(({ user_id, permissions }) => ({ user_id, ...permissions }));
    await query(
      `INSERT INTO monitor_permission_overrides
         (user_id, ${MONITOR_PERMISSION_KEYS.join(', ')})
       SELECT u.user_id, x.${MONITOR_PERMISSION_KEYS.join(', x.')}
       FROM jsonb_to_recordset($1::jsonb) AS x(
         user_id BIGINT, ${MONITOR_PERMISSION_KEYS.map((key) => `${key} BOOLEAN`).join(', ')}
       )
       JOIN users u ON u.user_id = x.user_id AND u.role = 'monitor'
       ON CONFLICT (user_id) DO UPDATE SET
         ${MONITOR_PERMISSION_KEYS.map((key) => `${key} = EXCLUDED.${key}`).join(', ')},
         updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify(rows)]
    );

    return NextResponse.json(await getMonitorPermissionSettings());
  } catch (error) {
    console.error('Monitor permission settings update error:', error);
    return fail('Failed to save monitor permissions', 500);
  }
}
