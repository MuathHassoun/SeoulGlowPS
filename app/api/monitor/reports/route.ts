import { NextResponse } from 'next/server';
import { getMonitor } from '@/lib/admin-auth';
import { query, sql } from '@/lib/db';

const fail = (message: string, status: number) => NextResponse.json({ message }, { status });
const entityTypes = ['product', 'category', 'order', 'store'] as const;
const issueTypes = ['missing_info', 'incorrect_data', 'low_stock', 'order_issue', 'other'] as const;
const entityTables = {
  product: { table: 'products', key: 'product_id' },
  category: { table: 'categories', key: 'category_id' },
  order: { table: 'orders', key: 'order_id' },
} as const;

export async function POST(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const monitor = await getMonitor();
  if (!monitor) return fail('Forbidden', 403);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request body', 400);

  const entityType = body.entity_type;
  const issueType = body.issue_type;
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const entityId = body.entity_id === '' || body.entity_id === null ? null : Number(body.entity_id);

  if (typeof entityType !== 'string' || !(entityTypes as readonly string[]).includes(entityType)) {
    return fail('Choose a valid report area', 400);
  }
  if (typeof issueType !== 'string' || !(issueTypes as readonly string[]).includes(issueType)) {
    return fail('Choose a valid issue type', 400);
  }
  if (title.length < 3 || title.length > 160) return fail('Title must be 3–160 characters', 400);
  if (description.length < 10 || description.length > 4000) {
    return fail('Description must be 10–4000 characters', 400);
  }
  if (entityType === 'store') {
    if (entityId !== null) return fail('Store reports do not use an item ID', 400);
  } else {
    if (!Number.isInteger(entityId) || Number(entityId) <= 0) return fail('Enter a valid item ID', 400);
    const target = entityTables[entityType as keyof typeof entityTables];
    const found = await query<{ found: boolean }>(
      `SELECT EXISTS(SELECT 1 FROM ${target.table} WHERE ${target.key} = $1) AS found`,
      [Number(entityId)]
    );
    if (!found[0]?.found) return fail('The selected item could not be found', 404);
  }

  try {
    const rows = await query<{ report_id: number; status: string; created_at: string }>(
      `INSERT INTO monitor_reports (monitor_id, entity_type, entity_id, issue_type, title, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING report_id::int AS report_id, status, created_at`,
      [monitor.user_id, entityType, entityId, issueType, title, description]
    );
    return NextResponse.json({ success: true, report: rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Monitor report create error:', error);
    return fail('Could not submit the report', 500);
  }
}
