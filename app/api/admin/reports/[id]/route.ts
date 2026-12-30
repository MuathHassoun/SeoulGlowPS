import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';
import { MONITOR_REPORT_STATUSES } from '@/lib/monitor-data';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!sql) return fail('Database is not configured', 500);
  const admin = await getAdmin();
  if (!admin) return fail('Forbidden', 403);

  const reportId = Number((await params).id);
  if (!Number.isInteger(reportId) || reportId <= 0) return fail('Invalid report ID', 400);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request body', 400);

  const status = body.status;
  const note = typeof body.resolution_note === 'string' ? body.resolution_note.trim() : '';
  if (typeof status !== 'string' || !(MONITOR_REPORT_STATUSES as readonly string[]).includes(status)) {
    return fail('Choose a valid report status', 400);
  }
  if (note.length > 4000) return fail('The note is too long', 400);

  try {
    const rows = await query<{ report_id: number; status: string }>(
      `UPDATE monitor_reports
       SET status = $1,
           resolution_note = NULLIF($2, ''),
           reviewed_by = $3,
           updated_at = CURRENT_TIMESTAMP,
           resolved_at = CASE
             WHEN $1 IN ('resolved', 'dismissed') THEN COALESCE(resolved_at, CURRENT_TIMESTAMP)
             ELSE NULL
           END
       WHERE report_id = $4
       RETURNING report_id::int AS report_id, status`,
      [status, note, admin.user_id, reportId]
    );
    if (rows.length === 0) return fail('Report not found', 404);
    return NextResponse.json({ success: true, report: rows[0] });
  } catch (error) {
    console.error('Monitor report update error:', error);
    return fail('Could not update the report', 500);
  }
}
