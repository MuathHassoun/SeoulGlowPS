import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import type { AdCampaign } from '@/lib/ads';

export async function GET(request: Request) {
  if (!sql) return NextResponse.json({ ads: [] });
  const requested = new URL(request.url).searchParams.get('placement');
  const placement = requested === 'home_strip' ? 'home_strip' : 'home_hero';
  try {
    const ads = await query<AdCampaign>(
      `SELECT ad_id::int AS ad_id, title, subtitle, body, offer_type, image_url, image_alt, link_url,
              price_before::float AS price_before, price_after::float AS price_after, currency, placement,
              starts_at, ends_at, is_active, display_order
       FROM store_ads
       WHERE is_active = TRUE AND placement = $1
         AND (starts_at IS NULL OR starts_at <= CURRENT_TIMESTAMP)
         AND (ends_at IS NULL OR ends_at > CURRENT_TIMESTAMP)
       ORDER BY display_order ASC, created_at DESC`, [placement]
    );
    return NextResponse.json({ ads });
  } catch (error) {
    console.error('Store ads fetch error:', error);
    return NextResponse.json({ ads: [] });
  }
}
