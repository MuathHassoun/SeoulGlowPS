// app/api/admin/products/[id]/route.ts
import { NextResponse } from 'next/server';
import { query, sql } from '@/lib/db';
import { getStaff } from '@/lib/admin-auth';
import { saveProductCatalogFilterValues } from '@/lib/catalog-filter-data';
import { canMonitorCatalog } from '@/lib/monitor-permissions';
import { SLUG_RE, fail, optId, optStr, optUrl, pgCode, str } from '@/lib/admin-validate';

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

type Ctx = { params: Promise<{ id: string }> };

async function parseId(ctx: Ctx) {
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, ctx: Ctx) {
  if (!sql) return fail('Database is not configured', 500);
  const staff = await getStaff();
  if (!staff || (staff.role === 'monitor' && !(await canMonitorCatalog(staff.user_id, 'products', 'edit')))) return fail('Forbidden', 403);

  const id = await parseId(ctx);
  if (!id) return fail('Invalid product ID', 400);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Invalid request body', 400);

  const name = str(body.name);
  const nameAr = optStr(body.name_ar);
  const nameEn = optStr(body.name_en);
  const slug = str(body.slug);
  const categoryId = optId(body.category_id);
  const brandId = optId(body.brand_id);
  const imageUrl = optUrl(body.image_url);

  if (!name || name.length > 250) return fail('Enter a name (max 250 characters)', 400);
  if ((nameAr?.length ?? 0) > 300 || (nameEn?.length ?? 0) > 300) return fail('Product names must be 300 characters or fewer', 400);
  if (!slug || slug.length > 250 || !SLUG_RE.test(slug)) return fail('Slug may only contain lowercase letters, numbers and dashes', 400);
  if (!categoryId) return fail('Choose a category', 400);
  if (brandId === undefined) return fail('Invalid brand', 400);
  if (imageUrl === undefined) return fail('Image must be an HTTPS URL, local path, or supported uploaded image', 400);
  if (typeof body.is_active !== 'boolean') return fail('Invalid status', 400);

  const sku = optStr(body.sku);
  const variantName = optStr(body.variant_name) || 'Default';
  const barcode = optStr(body.barcode);
  const gtin = optStr(body.gtin);
  const fnsku = optStr(body.fnsku);
  const netContentValue = optionalNumber(body.net_content_value);
  const packCount = optionalNumber(body.pack_count, true);
  const canManageCosts = staff.role === 'admin';
  const wholesalePrice = canManageCosts ? optionalNumber(body.wholesale_price) : null;
  const price = Number(body.price);
  const discountInput = body.discount_price;
  const discount = discountInput === '' || discountInput === null || discountInput === undefined
    ? null
    : Number(discountInput);
  const stock = Number(body.stock_quantity);
  const netContentUnit = optStr(body.net_content_unit);

  if (body.price === '' || !Number.isFinite(price) || price < 0) return fail('Price must be 0 or more', 400);
  if (discount !== null && (!Number.isFinite(discount) || discount < 0)) return fail('Discount price must be 0 or more', 400);
  if (discount !== null && discount > price) return fail('Discount price cannot exceed the price', 400);
  if (!Number.isInteger(stock) || stock < 0) return fail('Stock must be a whole number, 0 or more', 400);
  if (netContentValue === undefined || (netContentValue !== null && netContentValue === 0)) return fail('Net content must be greater than 0', 400);
  if (packCount === undefined || (packCount !== null && packCount < 1)) return fail('Pack count must be a whole number greater than 0', 400);
  if (canManageCosts && wholesalePrice === undefined) return fail('Wholesale cost must be 0 or more', 400);
  if (gtin && !validGtin(gtin)) return fail('Enter a valid GTIN', 400);
  if (sku && sku.length > 100) return fail('SKU must be 100 characters or fewer', 400);
  if (variantName.length > 200) return fail('Variant label must be 200 characters or fewer', 400);
  if (barcode && barcode.length > 50) return fail('Barcode must be 50 characters or fewer', 400);
  if (fnsku && fnsku.length > 20) return fail('FNSKU must be 20 characters or fewer', 400);
  if (netContentUnit && netContentUnit.length > 10) return fail('Content unit must be 10 characters or fewer', 400);

  try {
    const rows = await query(
      `UPDATE products
       SET category_id = $1, brand_id = $2, name = $3, name_ar = $4, name_en = $5,
           slug = $6, description = $7, model_number = $8, is_active = $9,
           updated_at = CURRENT_TIMESTAMP
       WHERE product_id = $10
       RETURNING product_id`,
      [categoryId, brandId, name, nameAr, nameEn, slug, optStr(body.description), optStr(body.model_number), body.is_active, id]
    );
    if (rows.length === 0) return fail('Product not found', 404);
    await saveProductCatalogFilterValues(id, body.filterValues);

    const primaryVariant = (await query<{
      variant_id: number;
      price: number | string;
      discount_price: number | string | null;
    }>(
      `SELECT variant_id::int AS variant_id, price, discount_price
       FROM product_variants WHERE product_id = $1 ORDER BY variant_id LIMIT 1`,
      [id]
    ))[0];
    if (primaryVariant) {
      await query(
        `UPDATE product_variants
         SET sku = $1, variant_name = $2, price = $3, discount_price = $4, stock_quantity = $5,
             barcode = $6, gtin = $7, fnsku = $8, net_content_value = $9,
             net_content_unit = $10, pack_count = $11, updated_at = CURRENT_TIMESTAMP
         WHERE variant_id = $12`,
        [sku, variantName, Math.round(price * 100) / 100, discount === null ? null : Math.round(discount * 100) / 100,
         stock, barcode, gtin, fnsku, netContentValue, netContentUnit, packCount, primaryVariant.variant_id]
      );
      const priceChanged = Number(primaryVariant.price) !== price ||
        (primaryVariant.discount_price === null ? null : Number(primaryVariant.discount_price)) !== discount;
      if (priceChanged) {
        await query(
          `INSERT INTO price_history (variant_id, price, discount_price) VALUES ($1, $2, $3)`,
          [primaryVariant.variant_id, Math.round(price * 100) / 100, discount === null ? null : Math.round(discount * 100) / 100]
        );
      }
      if (canManageCosts) {
        if (wholesalePrice === null) {
          await query(`DELETE FROM variant_costs WHERE variant_id = $1`, [primaryVariant.variant_id]);
        } else if (wholesalePrice !== undefined) {
          await query(
            `INSERT INTO variant_costs (variant_id, wholesale_price)
             VALUES ($1, $2)
             ON CONFLICT (variant_id) DO UPDATE
             SET wholesale_price = EXCLUDED.wholesale_price, updated_at = CURRENT_TIMESTAMP`,
            [primaryVariant.variant_id, Math.round(wholesalePrice * 100) / 100]
          );
        }
      }
    }

    if (imageUrl === null) {
      await query(`DELETE FROM product_images WHERE product_id = $1 AND is_main = TRUE`, [id]);
    } else {
      const updated = await query(
        `UPDATE product_images SET image_url = $1, alt_text = $2
         WHERE product_id = $3 AND is_main = TRUE RETURNING image_id`,
        [imageUrl, name, id]
      );
      if (updated.length === 0) {
        await query(
          `INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_main)
           VALUES ($1, $2, $3, 0, TRUE)`,
          [id, imageUrl, name]
        );
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    const code = pgCode(error);
    if (code === '23505') return fail('A product with this slug or SKU already exists', 409);
    if (code === '23503') return fail('Category or brand does not exist', 400);
    console.error('Admin product update error:', error);
    return fail('Failed to update product', 500);
  }
}

export async function DELETE(_request: Request, ctx: Ctx) {
  if (!sql) return fail('Database is not configured', 500);
  const staff = await getStaff();
  if (!staff || (staff.role === 'monitor' && !(await canMonitorCatalog(staff.user_id, 'products', 'delete')))) return fail('Forbidden', 403);

  const id = await parseId(ctx);
  if (!id) return fail('Invalid product ID', 400);

  try {
    const inCarts = await query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM cart_items ci
       JOIN product_variants v ON v.variant_id = ci.variant_id
       WHERE v.product_id = $1`,
      [id]
    );
    if ((inCarts[0]?.n ?? 0) > 0) {
      return fail('This product is in customers’ carts. Hide it from the store instead of deleting it.', 409);
    }

    const rows = await query(`DELETE FROM products WHERE product_id = $1 RETURNING product_id`, [id]);
    if (rows.length === 0) return fail('Product not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (pgCode(error) === '23503') return fail('This product is still in use. Hide it instead.', 409);
    console.error('Admin product delete error:', error);
    return fail('Failed to delete product', 500);
  }
}
