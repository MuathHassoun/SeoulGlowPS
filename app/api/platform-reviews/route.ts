import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/user-auth';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  if (!sql) return fail('Database is not configured', 500);
  try {
    const [summary, reviews] = await Promise.all([
      query<{ average: number; total: number }>(`SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0)::float AS average, COUNT(*)::int AS total FROM platform_reviews WHERE status = 'approved'`),
      query(`SELECT r.review_id::int AS review_id, r.rating, r.comment, r.created_at, u.full_name
             FROM platform_reviews r JOIN users u ON u.user_id = r.user_id
             WHERE r.status = 'approved' ORDER BY r.created_at DESC LIMIT 30`),
    ]);
    return NextResponse.json({ summary: summary[0] ?? { average: 0, total: 0 }, reviews });
  } catch (error) {
    console.error('Platform reviews fetch error:', error);
    return fail('Could not load platform reviews', 500);
  }
}

export async function POST(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const userId = await getSessionUserId();
  if (!userId) return fail('Sign in to rate the platform', 401);
  const body = await request.json().catch(() => null);
  const rating = Number(body?.rating);
  const comment = typeof body?.comment === 'string' ? body.comment.trim().slice(0, 3000) : '';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Choose a rating from 1 to 5', 400);
  try {
    await query(
      `INSERT INTO platform_reviews (user_id, rating, comment, status)
       VALUES ($1, $2, NULLIF($3, ''), 'pending')
       ON CONFLICT (user_id) DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment,
         status = 'pending', updated_at = CURRENT_TIMESTAMP`,
      [userId, rating, comment]
    );
    return NextResponse.json({ success: true, message: 'Your review was sent for approval.' }, { status: 201 });
  } catch (error) {
    console.error('Platform review save error:', error);
    return fail('Could not save your review', 500);
  }
}
