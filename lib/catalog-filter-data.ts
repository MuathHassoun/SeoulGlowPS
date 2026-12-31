import 'server-only';
import { query } from '@/lib/db';
import { getPlatformSettings } from '@/lib/platform-settings';

export async function getProductCatalogFilterValues(productId: number): Promise<Record<string, string>> {
  const rows = await query<{ name: string; value_text: string | null }>(
    `SELECT a.name, pav.value_text
     FROM product_attribute_values pav
     JOIN attributes a ON a.attribute_id = pav.attribute_id
     WHERE pav.product_id = $1 AND a.is_filterable = TRUE`,
    [productId]
  );
  return Object.fromEntries(rows.map((row) => [row.name, row.value_text ?? '']));
}

export async function saveProductCatalogFilterValues(productId: number, input: unknown): Promise<void> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return;
  const settings = await getPlatformSettings();
  const configured = new Map(settings.filters.custom.map((filter) => [filter.key, filter.label]));
  const entries = Object.entries(input as Record<string, unknown>)
    .filter(([key, value]) => configured.has(key) && typeof value === 'string')
    .map(([key, value]) => [key, (value as string).trim().slice(0, 2000)] as const);
  if (!entries.length) return;

  for (const [key] of entries) {
    await query(
      `INSERT INTO attributes (name, data_type, description, is_filterable)
       VALUES ($1, 'text', $2, TRUE)
       ON CONFLICT (name) DO UPDATE SET
         description = EXCLUDED.description, is_filterable = TRUE`,
      [key, configured.get(key)!]
    );
  }

  const keys = entries.map(([key]) => key);
  const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');
  const attrs = await query<{ attribute_id: number; name: string }>(
    `SELECT attribute_id, name FROM attributes WHERE is_filterable = TRUE AND name IN (${placeholders})`,
    keys
  );
  const valueByKey = new Map(entries);

  for (const attribute of attrs) {
    const value = valueByKey.get(attribute.name) ?? '';
    if (!value) {
      await query(
        'DELETE FROM product_attribute_values WHERE product_id = $1 AND attribute_id = $2',
        [productId, attribute.attribute_id]
      );
    } else {
      await query(
        `INSERT INTO product_attribute_values (product_id, attribute_id, value_text)
         VALUES ($1, $2, $3)
         ON CONFLICT (product_id, attribute_id) DO UPDATE SET value_text = EXCLUDED.value_text,
           value_number = NULL, value_boolean = NULL, value_date = NULL`,
        [productId, attribute.attribute_id, value]
      );
    }
  }
}
