import { NextResponse } from 'next/server';
import { canAccessAdvertisements } from '@/lib/advertisement-access';
import { query, sql } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const localPath = (value: unknown) => typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value.slice(0, 500) : null;
const validDate = (value: unknown) => value === '' || value === null || value === undefined ? null : typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? new Date(value).toISOString() : undefined;

export async function PATCH(request: Request, context: Context) {
  if (!(await canAccessAdvertisements('edit'))) return fail('Forbidden', 403);
  if (!sql) return fail('Database is not configured', 500);
  const adId = Number((await context.params).id);
  if (!Number.isInteger(adId) || adId <= 0) return fail('Invalid ad ID', 400);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid ad data', 400);

  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 180) : '';
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const imageAlt = typeof body.image_alt === 'string' ? body.image_alt.trim().slice(0, 255) : '';
  const linkUrl = localPath(body.link_url);
  const offerType = String(body.offer_type ?? '');
  const placement = String(body.placement ?? '');
  const before = body.price_before === '' || body.price_before === null || body.price_before === undefined ? null : Number(body.price_before);
  const after = body.price_after === '' || body.price_after === null || body.price_after === undefined ? null : Number(body.price_after);
  const startsAt = validDate(body.starts_at);
  const endsAt = validDate(body.ends_at);
  const displayOrder = Number(body.display_order ?? 0);
  const isActive = body.is_active;
  if (!title) return fail('Enter an ad title', 400);
  const inlineImage = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(imageUrl) && imageUrl.length <= 3_000_000;
  const externalImage = /^https:\/\//i.test(imageUrl) || (imageUrl.startsWith('/') && !imageUrl.startsWith('//'));
  if (!imageUrl || (!inlineImage && !externalImage)) return fail('Enter an HTTPS image URL or upload a supported image under 2.2 MB after processing', 400);
  if (!linkUrl) return fail('Ad link must be a local path', 400);
  if (!['discount', 'bundle', 'free_shipping', 'new_arrival', 'custom'].includes(offerType)) return fail('Choose an offer type', 400);
  if (!['home_hero', 'home_strip'].includes(placement)) return fail('Choose an ad placement', 400);
  if (before !== null && (!Number.isFinite(before) || before < 0)) return fail('Price before must be 0 or more', 400);
  if (after !== null && (!Number.isFinite(after) || after < 0)) return fail('Price after must be 0 or more', 400);
  if (before !== null && after !== null && after > before) return fail('Price after cannot exceed price before', 400);
  if (startsAt === undefined || endsAt === undefined) return fail('Enter valid dates', 400);
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) return fail('End date must be later than start date', 400);
  if (!Number.isInteger(displayOrder) || displayOrder < 0 || typeof isActive !== 'boolean') return fail('Invalid status or display order', 400);
  const currency = typeof body.currency === 'string' && /^[A-Z]{3}$/.test(body.currency) ? body.currency : 'ILS';
  const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 240) : '';
  const text = typeof body.body === 'string' ? body.body.trim().slice(0, 5000) : '';
  const rows = await query(
    `UPDATE store_ads SET title=$1, subtitle=$2, body=$3, offer_type=$4, image_url=$5, image_alt=$6,
         link_url=$7, price_before=$8, price_after=$9, currency=$10, placement=$11, starts_at=$12,
         ends_at=$13, is_active=$14, display_order=$15, updated_at=CURRENT_TIMESTAMP
     WHERE ad_id=$16 RETURNING ad_id`,
    [title, subtitle || null, text || null, offerType, imageUrl, imageAlt, linkUrl, before, after, currency, placement, startsAt, endsAt, isActive, displayOrder, adId]
  );
  if (!rows.length) return fail('Ad not found', 404);
  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await canAccessAdvertisements('delete'))) return fail('Forbidden', 403);
  if (!sql) return fail('Database is not configured', 500);
  const adId = Number((await context.params).id);
  if (!Number.isInteger(adId) || adId <= 0) return fail('Invalid ad ID', 400);
  const rows = await query('DELETE FROM store_ads WHERE ad_id=$1 RETURNING ad_id', [adId]);
  if (!rows.length) return fail('Ad not found', 404);
  return NextResponse.json({ success: true });
}
