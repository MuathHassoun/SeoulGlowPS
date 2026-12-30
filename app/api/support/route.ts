import { NextResponse } from 'next/server';
import { getStaff } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/user-auth';
import { getPlatformSettings } from '@/lib/platform-settings';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  if (!sql) return fail('Database is not configured', 500);
  const staff = await getStaff();
  const userId = staff ? null : await getSessionUserId();
  if (!staff && !userId) return fail('Unauthorized', 401);
  try {
    const rows = staff
      ? await query(
          `SELECT t.ticket_id::int AS ticket_id, t.user_id::int AS user_id, u.full_name, u.email,
                  t.assigned_role, t.subject, t.message, t.status, t.staff_reply, t.created_at, t.updated_at
           FROM support_tickets t JOIN users u ON u.user_id = t.user_id
           WHERE ($1::text = 'admin' OR t.assigned_role = 'monitor')
           ORDER BY CASE WHEN t.status = 'resolved' THEN 1 ELSE 0 END, t.created_at DESC`,
          [staff.role]
        )
      : await query(
          `SELECT ticket_id::int AS ticket_id, subject, message, status, staff_reply, created_at, updated_at
           FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC`,
          [userId]
        );
    return NextResponse.json({ tickets: rows, staff: Boolean(staff) });
  } catch (error) {
    console.error('Support ticket list error:', error);
    return fail('Could not load support tickets', 500);
  }
}

export async function POST(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const userId = await getSessionUserId();
  if (!userId) return fail('Sign in to contact support', 401);
  const body = await request.json().catch(() => null);
  const subject = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 180) : '';
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 8000) : '';
  if (subject.length < 3 || message.length < 10) return fail('Enter a subject and a message of at least 10 characters', 400);
  try {
    const settings = await getPlatformSettings();
    const rows = await query<{ ticket_id: number }>(
      `INSERT INTO support_tickets (user_id, assigned_role, subject, message)
       VALUES ($1, $2, $3, $4) RETURNING ticket_id::int AS ticket_id`,
      [userId, settings.supportOwner, subject, message]
    );
    return NextResponse.json({ success: true, ticketId: rows[0]?.ticket_id }, { status: 201 });
  } catch (error) {
    console.error('Support ticket create error:', error);
    return fail('Could not send your support request', 500);
  }
}

export async function PATCH(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const staff = await getStaff();
  if (!staff) return fail('Forbidden', 403);
  const body = await request.json().catch(() => null);
  const ticketId = Number(body?.ticketId);
  const status = body?.status;
  const reply = typeof body?.reply === 'string' ? body.reply.trim().slice(0, 8000) : '';
  if (!Number.isInteger(ticketId) || ticketId <= 0 || !['open', 'in_progress', 'resolved'].includes(status)) return fail('Invalid ticket update', 400);
  try {
    const rows = await query(
      `UPDATE support_tickets SET status = $1, staff_reply = NULLIF($2, ''), handled_by = $3, updated_at = CURRENT_TIMESTAMP
       WHERE ticket_id = $4 AND ($5::text = 'admin' OR assigned_role = 'monitor') RETURNING ticket_id`,
      [status, reply, staff.user_id, ticketId, staff.role]
    );
    if (!rows.length) return fail('Ticket not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Support ticket update error:', error);
    return fail('Could not update the support ticket', 500);
  }
}
