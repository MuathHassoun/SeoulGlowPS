import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/user-auth';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sql) return fail('Database is not configured', 500);

  const userId = await getSessionUserId();
  if (!userId) return fail('Sign in to review this product', 401);

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId < 1) return fail('Invalid product', 400);

  const body = await request.json().catch(() => null);
  const rating = Number(body?.rating);
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const comment = typeof body?.comment === 'string' ? body.comment.trim() : '';

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Choose a rating from 1 to 5', 400);
  if (title.length > 200) return fail('Title must be 200 characters or fewer', 400);
  if (comment.length > 3000) return fail('Comment must be 3000 characters or fewer', 400);

  try {
    const products = await query<{ product_id: number }>(
      'SELECT product_id FROM products WHERE product_id = $1 AND is_active = TRUE LIMIT 1',
      [productId]
    );
    if (!products.length) return fail('Product not found', 404);

    await query(
      `INSERT INTO reviews (product_id, user_id, rating, title, comment)
       VALUES ($1, $2, $3, NULLIF($4, ''), NULLIF($5, ''))
       ON CONFLICT (product_id, user_id) DO UPDATE SET
         rating = EXCLUDED.rating,
         title = EXCLUDED.title,
         comment = EXCLUDED.comment,
         updated_at = CURRENT_TIMESTAMP`,
      [productId, userId, rating, title, comment]
    );

    return NextResponse.json({ success: true, message: 'Your product review was saved.' });
  } catch (error) {
    console.error('Product review save error:', error);
    return fail('Could not save your review', 500);
  }
}
