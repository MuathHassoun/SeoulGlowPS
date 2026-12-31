export function productHref(product: { product_id: number; slug: string }) {
  return `/product/${encodeURIComponent(product.slug)}?pid=${product.product_id}`;
}
