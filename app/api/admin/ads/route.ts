import { NextResponse } from 'next/server';
import { canAccessAdvertisements } from '@/lib/advertisement-access';
import { query, sql } from '@/lib/db';
import type { AdCampaign } from '@/lib/ads';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const offerTypes = ['discount', 'bundle', 'free_shipping', 'new_arrival', 'custom'];
const placements = ['home_hero', 'home_strip'];
const localPath = (value: unknown) => typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value.slice(0, 500) : null;
const optionalDate = (value: unknown) => {
  if (value === '' || value === null || value === undefined) return null;
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) return undefined;
  return new Date(value).toISOString();
};

function normalize(body: Record<string, unknown>) {
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 180) : '';
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const imageAlt = typeof body.image_alt === 'string' ? body.image_alt.trim().slice(0, 255) : '';
  const linkUrl = localPath(body.link_url);
  const offerType = body.offer_type;
  const placement = body.placement;
  const currency = typeof body.currency === 'string' && /^[A-Z]{3}$/.test(body.currency) ? body.currency : '';
  const before = body.price_before === '' || body.price_before === null || body.price_before === undefined ? null : Number(body.price_before);
  const after = body.price_after === '' || body.price_after === null || body.price_after === undefined ? null : Number(body.price_after);
  const startsAt = optionalDate(body.starts_at);
  const endsAt = optionalDate(body.ends_at);
  const displayOrder = Number(body.display_order ?? 0);
  const isActive = body.is_active;
  const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 240) : '';
  const text = typeof body.body === 'string' ? body.body.trim().slice(0, 5000) : '';
  if (!title) return { error: 'Enter an ad title' };
  const inlineImage = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(imageUrl) && imageUrl.length <= 3_000_000;
  const externalImage = /^https:\/\//i.test(imageUrl) || (imageUrl.startsWith('/') && !imageUrl.startsWith('//'));
  if (!imageUrl || (!inlineImage && !externalImage)) return { error: 'Enter an HTTPS image URL or upload a supported image under 2.2 MB after processing' };
  if (!linkUrl) return { error: 'Ad link must be a local path such as /products' };
  if (!offerTypes.includes(String(offerType))) return { error: 'Choose an offer type' };
  if (!placements.includes(String(placement))) return { error: 'Choose an ad placement' };
  if (!currency) return { error: 'Choose a currency' };
  if (typeof isActive !== 'boolean') return { error: 'Choose whether the campaign is active' };
  if (before !== null && (!Number.isFinite(before) || before < 0)) return { error: 'Price before must be 0 or more' };
  if (after !== null && (!Number.isFinite(after) || after < 0)) return { error: 'Price after must be 0 or more' };
  if (before !== null && after !== null && after > before) return { error: 'Price after cannot exceed price before' };
  if (startsAt === undefined || endsAt === undefined) return { error: 'Enter valid start and end dates' };
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) return { error: 'End date must be later than start date' };
  if (!Number.isInteger(displayOrder) || displayOrder < 0) return { error: 'Display order must be a non-negative whole number' };
  if (typeof body.is_active !== 'undefined' && typeof body.is_active !== 'boolean') return { error: 'Invalid ad status' };
  return { value: { title, subtitle, body: text, offerType: String(offerType), imageUrl, imageAlt, linkUrl, before, after, currency, placement: String(placement), startsAt, endsAt, isActive, displayOrder } };
}

export async function GET() {
  if (!(await canAccessAdvertisements())) return fail('Forbidden', 403);
  if (!sql) return fail('Database is not configured', 500);
  const ads = await query<AdCampaign>(
    `SELECT ad_id::int AS ad_id, title, subtitle, body, offer_type, image_url, image_alt, link_url,
            price_before::float AS price_before, price_after::float AS price_after, currency, placement,
            starts_at, ends_at, is_active, display_order
     FROM store_ads ORDER BY display_order, created_at DESC`
  );
  return NextResponse.json({ ads });
}

export async function POST(request: Request) {
  if (!(await canAccessAdvertisements('create'))) return fail('Forbidden', 403);
  if (!sql) return fail('Database is not configured', 500);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid ad data', 400);
  const parsed = normalize(body as Record<string, unknown>);
  if ('error' in parsed && typeof parsed.error === 'string') return fail(parsed.error, 400);
  const v = parsed.value;
  const rows = await query<{ ad_id: number }>(
    `INSERT INTO store_ads (title, subtitle, body, offer_type, image_url, image_alt, link_url, price_before, price_after, currency, placement, starts_at, ends_at, is_active, display_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING ad_id::int AS ad_id`,
    [v.title, v.subtitle || null, v.body || null, v.offerType, v.imageUrl, v.imageAlt, v.linkUrl, v.before, v.after, v.currency, v.placement, v.startsAt, v.endsAt, v.isActive, v.displayOrder]
  );
  return NextResponse.json({ success: true, adId: rows[0]?.ad_id }, { status: 201 });
}
