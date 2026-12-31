// app/api/admin/products/route.ts
import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import { getStaff } from '@/lib/admin-auth';
import { saveProductCatalogFilterValues } from '@/lib/catalog-filter-data';
import { canMonitorCatalog } from '@/lib/monitor-permissions';
import { SLUG_RE, fail, money, optId, optStr, optUrl, pgCode, str } from '@/lib/admin-validate';

const optionalNumber = (value: unknown, whole = false): number | null | undefined => {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && (!whole || Number.isInteger(parsed)) ? parsed : undefined;
};

function validGtin(value: string) {
  if (!/^\d+$/.test(value) || ![8, 12, 13, 14].includes(value.length)) return false;
  const digits = [...value].map(Number);
  const check = digits.pop()!;
  const sum = digits.reverse().reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0);
  return (10 - sum % 10) % 10 === check;
}

export async function POST(request: Request) {
  if (!sql) return fail('Database is not configured', 500);
  const staff = await getStaff();
  if (!staff || (staff.role === 'monitor' && !(await canMonitorCatalog(staff.user_id, 'products', 'create')))) return fail('Forbidden', 403);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request body', 400);

  const name = str(body.name);
  const nameAr = optStr(body.name_ar);
  const nameEn = optStr(body.name_en);
  const slug = str(body.slug);
  const categoryId = optId(body.category_id);
  const brandId = optId(body.brand_id);
  const imageUrl = optUrl(body.image_url);
  const isActive = body.is_active === undefined ? true : body.is_active;
  const sku = optStr(body.sku);
  const variantName = optStr(body.variant_name) || 'Default';
  const barcode = optStr(body.barcode);
  const gtin = optStr(body.gtin);
  const fnsku = optStr(body.fnsku);
  const netContentValue = optionalNumber(body.net_content_value);
  const packCount = optionalNumber(body.pack_count, true);
  const wholesalePrice = staff.role === 'admin' ? optionalNumber(body.wholesale_price) : null;
  const price = Number(body.price);
  const discountInput = body.discount_price;
  const discount = discountInput === '' || discountInput === null || discountInput === undefined
    ? null
    : Number(discountInput);
  const stock = Number(body.stock_quantity);
  const netContentUnit = optStr(body.net_content_unit);

  if (!name || name.length > 250) return fail('Enter a name (max 250 characters)', 400);
  if ((nameAr?.length ?? 0) > 300 || (nameEn?.length ?? 0) > 300) return fail('Product names must be 300 characters or fewer', 400);
  if (!slug || slug.length > 250 || !SLUG_RE.test(slug)) return fail('Slug may only contain lowercase letters, numbers and dashes', 400);
  if (!categoryId) return fail('Choose a category', 400);
  if (brandId === undefined) return fail('Invalid brand', 400);
  if (imageUrl === undefined) return fail('Image must be an HTTPS URL, local path, or supported uploaded image', 400);
  if (typeof isActive !== 'boolean') return fail('Invalid status', 400);
  if (body.price === '' || !Number.isFinite(price) || price < 0) return fail('Price must be 0 or more', 400);
  if (discount !== null && (!Number.isFinite(discount) || discount < 0)) return fail('Discount price must be 0 or more', 400);
  if (discount !== null && discount > price) return fail('Discount price cannot exceed the price', 400);
  if (netContentValue === undefined || (netContentValue !== null && netContentValue === 0)) return fail('Net content must be greater than 0', 400);
  if (packCount === undefined || (packCount !== null && packCount < 1)) return fail('Pack count must be a whole number greater than 0', 400);
  if (wholesalePrice === undefined) return fail('Wholesale cost must be 0 or more', 400);
  if (gtin && !validGtin(gtin)) return fail('Enter a valid GTIN', 400);
  if (sku && sku.length > 100) return fail('SKU must be 100 characters or fewer', 400);
  if (variantName.length > 200) return fail('Variant label must be 200 characters or fewer', 400);
  if (barcode && barcode.length > 50) return fail('Barcode must be 50 characters or fewer', 400);
  if (fnsku && fnsku.length > 20) return fail('FNSKU must be 20 characters or fewer', 400);
  if (netContentUnit && netContentUnit.length > 10) return fail('Content unit must be 10 characters or fewer', 400);
  if (!Number.isInteger(stock) || stock < 0) return fail('Stock must be a whole number, 0 or more', 400);

  try {
    const rows = await query<{ product_id: number }>(
      `WITH p AS (
         INSERT INTO products (category_id, brand_id, name, name_ar, name_en, slug, description, model_number, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING product_id
       ), v AS (
         INSERT INTO product_variants (
           product_id, sku, variant_name, price, discount_price, stock_quantity,
           barcode, gtin, fnsku, net_content_value, net_content_unit, pack_count
         )
         SELECT product_id, $10::text, $11::text, $12::numeric, $13::numeric, $14::int,
                $15::text, $16::text, $17::text, $18::numeric, $19::text, $20::int
         FROM p
         RETURNING variant_id, price, discount_price
       ), h AS (
         INSERT INTO price_history (variant_id, price, discount_price)
         SELECT variant_id, price, discount_price FROM v
       ), c AS (
         INSERT INTO variant_costs (variant_id, wholesale_price)
         SELECT variant_id, $21::numeric FROM v WHERE $21::numeric IS NOT NULL
       ), i AS (
         INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_main)
         SELECT product_id, $22::text, $3::text, 0, TRUE FROM p WHERE $22::text IS NOT NULL
       )
       SELECT product_id::int AS product_id FROM p`,
      [categoryId, brandId, name, nameAr, nameEn, slug, optStr(body.description), optStr(body.model_number), isActive,
        sku, variantName, money(price), discount === null ? null : money(discount), stock, barcode, gtin, fnsku,
        netContentValue, netContentUnit, packCount, wholesalePrice, imageUrl]
    );
    if (rows[0]?.product_id) await saveProductCatalogFilterValues(Number(rows[0].product_id), body.filterValues);
    return NextResponse.json({ success: true, product: rows[0] }, { status: 201 });
  } catch (error) {
    const code = pgCode(error);
    if (code === '23505') return fail('A product with this slug or SKU already exists', 409);
    if (code === '23503') return fail('Category or brand does not exist', 400);
    console.error('Admin product create error:', error);
    return fail('Failed to create product', 500);
  }
}
