import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';
import { normalizePlatformSettings, getPlatformSettings } from '@/lib/platform-settings';

export async function GET() {
  return NextResponse.json(await getPlatformSettings());
}

export async function PUT(request: Request) {
  if (!sql) return NextResponse.json({ error: 'Database is not configured' }, { status: 500 });
  if (!(await getAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return NextResponse.json({ error: 'Invalid settings' }, { status: 400 });
  }

  try {
    const settings = normalizePlatformSettings(input);
    await query(
      `INSERT INTO platform_settings (setting_id, settings, updated_at)
       VALUES (1, $1::jsonb, CURRENT_TIMESTAMP)
       ON CONFLICT (setting_id) DO UPDATE
       SET settings = EXCLUDED.settings, updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify(settings)]
    );
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('Platform settings save error:', error);
    return NextResponse.json({ error: 'Could not save platform settings' }, { status: 500 });
  }
}
