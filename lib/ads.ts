import 'server-only';
import { connection } from 'next/server';
import { query } from '@/lib/db';

export type AdCampaign = {
  ad_id: number;
  title: string;
  subtitle: string | null;
  body: string | null;
  offer_type: 'discount' | 'bundle' | 'free_shipping' | 'new_arrival' | 'custom';
  image_url: string;
  image_alt: string;
  link_url: string;
  price_before: number | null;
  price_after: number | null;
  currency: string;
  placement: 'home_hero' | 'home_strip';
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  display_order: number;
};

export async function getActiveAds(placement: AdCampaign['placement']): Promise<AdCampaign[]> {
  await connection();
  const rows = await query<AdCampaign>(
    `SELECT ad_id::int AS ad_id, title, subtitle, body, offer_type, image_url, image_alt, link_url,
            price_before::float AS price_before, price_after::float AS price_after, currency, placement,
            starts_at, ends_at, is_active, display_order
     FROM store_ads
     WHERE is_active = TRUE AND placement = $1
       AND (starts_at IS NULL OR starts_at <= CURRENT_TIMESTAMP)
       AND (ends_at IS NULL OR ends_at > CURRENT_TIMESTAMP)
     ORDER BY display_order ASC, created_at DESC`,
    [placement]
  );
  return rows;
}
