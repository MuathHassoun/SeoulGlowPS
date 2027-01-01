import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/user-auth';

const MAX_HISTORY = 5;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json(
      { history: [], persistent: false },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
  if (!sql) return fail('Database is not configured', 500);

  try {
    const rows = await query<{ query_text: string }>(
      `SELECT query_text
       FROM search_history
       WHERE user_id = $1
       ORDER BY created_at DESC, search_history_id DESC
       LIMIT $2`,
      [userId, MAX_HISTORY]
    );
    return NextResponse.json(
      { history: rows.map((row) => row.query_text), persistent: true },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (error) {
    console.error('Search history fetch error:', error);
    return fail('Could not load search history', 500);
  }
}

export async function POST(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const userId = await getSessionUserId();
  if (!userId) return fail('Unauthorized', 401);

  const body = await request.json().catch(() => null);
  const term = typeof body?.term === 'string' ? body.term.trim() : '';
  if (!term || term.length > 100) return fail('Invalid search term', 400);

  try {
    await query(
      `INSERT INTO search_history (user_id, query_text, created_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, (lower(query_text)))
       DO UPDATE SET query_text = EXCLUDED.query_text, created_at = CURRENT_TIMESTAMP`,
      [userId, term]
    );
    await query(
      `DELETE FROM search_history
       WHERE user_id = $1
         AND search_history_id NOT IN (
           SELECT search_history_id
           FROM search_history
           WHERE user_id = $1
           ORDER BY created_at DESC, search_history_id DESC
           LIMIT $2
         )`,
      [userId, MAX_HISTORY]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Search history save error:', error);
    return fail('Could not save search history', 500);
  }
}

export async function DELETE(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const userId = await getSessionUserId();
  if (!userId) return fail('Unauthorized', 401);

  const term = new URL(request.url).searchParams.get('term')?.trim() ?? '';
  if (!term || term.length > 100) return fail('Invalid search term', 400);

  try {
    await query(
      `DELETE FROM search_history
       WHERE user_id = $1 AND lower(query_text) = lower($2)`,
      [userId, term]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Search history delete error:', error);
    return fail('Could not delete search history', 500);
  }
}
