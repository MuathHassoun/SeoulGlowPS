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
    const previous = await getPlatformSettings();
    await query(
      `INSERT INTO platform_settings (setting_id, settings, updated_at)
       VALUES (1, $1::jsonb, CURRENT_TIMESTAMP)
       ON CONFLICT (setting_id) DO UPDATE
       SET settings = EXCLUDED.settings, updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify(settings)]
    );
    const activeKeys = new Set(settings.filters.custom.map((filter) => filter.key));
    for (const oldFilter of previous.filters.custom) {
      if (!activeKeys.has(oldFilter.key)) {
        await query('UPDATE attributes SET is_filterable = FALSE WHERE name = $1', [oldFilter.key]);
      }
    }
    for (const filter of settings.filters.custom) {
      await query(
        `INSERT INTO attributes (name, data_type, description, is_filterable)
         VALUES ($1, 'text', $2, TRUE)
         ON CONFLICT (name) DO UPDATE SET
           description = EXCLUDED.description, is_filterable = TRUE`,
        [filter.key, filter.label]
      );
    }
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('Platform settings save error:', error);
    return NextResponse.json({ error: 'Could not save platform settings' }, { status: 500 });
  }
}
