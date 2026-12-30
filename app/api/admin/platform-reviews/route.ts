import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const rows = await query(
    `SELECT r.review_id::int AS review_id, r.rating, r.comment, r.status, r.created_at,
            u.full_name, u.email
     FROM platform_reviews r JOIN users u ON u.user_id = r.user_id
     ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.created_at DESC`
  );
  return NextResponse.json({ reviews: rows });
}

export async function PATCH(request: Request) {
  if (!sql) return NextResponse.json({ error: 'Database is not configured' }, { status: 500 });
  if (!(await getAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.reviewId);
  const status = body?.status;
  if (!Number.isInteger(id) || id <= 0 || !['approved', 'hidden'].includes(status)) {
    return NextResponse.json({ error: 'Invalid review update' }, { status: 400 });
  }
  await query(`UPDATE platform_reviews SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE review_id = $2`, [status, id]);
  return NextResponse.json({ success: true });
}
