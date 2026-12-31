-- SeoulGlow: catalog import support.
-- Safe to run more than once; does not modify existing catalog records.
BEGIN;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS name_ar VARCHAR(300),
  ADD COLUMN IF NOT EXISTS name_en VARCHAR(300);

ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS barcode VARCHAR(50),
  ADD COLUMN IF NOT EXISTS gtin VARCHAR(14),
  ADD COLUMN IF NOT EXISTS fnsku VARCHAR(20),
  ADD COLUMN IF NOT EXISTS net_content_value NUMERIC(10, 2)
    CHECK (net_content_value > 0),
  ADD COLUMN IF NOT EXISTS net_content_unit VARCHAR(10),
  ADD COLUMN IF NOT EXISTS pack_count INT
    CHECK (pack_count > 0);

CREATE INDEX IF NOT EXISTS idx_variants_barcode
  ON product_variants(barcode)
  WHERE barcode IS NOT NULL;

-- Cost data is for staff workflows. Public catalog queries must not select it.
CREATE TABLE IF NOT EXISTS variant_costs (
  variant_id BIGINT PRIMARY KEY
    REFERENCES product_variants(variant_id) ON DELETE CASCADE,
  wholesale_price NUMERIC(12, 2) NOT NULL CHECK (wholesale_price >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'ILS',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Retain the complete source item and make source item numbers idempotent.
CREATE TABLE IF NOT EXISTS catalog_import (
  source_item_number VARCHAR(30) PRIMARY KEY,
  source_page INT,
  product_id BIGINT NOT NULL UNIQUE
    REFERENCES products(product_id) ON DELETE CASCADE,
  raw_data JSONB NOT NULL,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE product_images
  ADD COLUMN IF NOT EXISTS sha256 CHAR(64);

CREATE UNIQUE INDEX IF NOT EXISTS uq_product_image_url
  ON product_images(product_id, image_url);

INSERT INTO categories (name, slug) VALUES
  ('العناية بالبشرة', 'skincare'),
  ('ماسكات البشرة', 'skincare/masks'),
  ('واقي الشمس', 'suncare'),
  ('العناية بالجسم', 'bodycare'),
  ('العناية بالشعر', 'haircare'),
  ('العطور', 'fragrance'),
  ('معطرات المنزل', 'home_fragrance'),
  ('أطقم وهدايا', 'sets-gifts'),
  ('العناية الشخصية', 'personal-care'),
  ('أخرى', 'other')
ON CONFLICT (slug) DO NOTHING;

UPDATE categories AS c
SET parent_id = p.category_id
FROM categories AS p
WHERE c.slug = 'skincare/masks'
  AND p.slug = 'skincare'
  AND c.parent_id IS NULL;

COMMIT;
