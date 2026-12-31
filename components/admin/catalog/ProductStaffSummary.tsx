import Image from 'next/image';
import type { AdminProductDetail } from '@/lib/admin-data';

function price(value: number | null) {
  if (value === null) return '—';
  return new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' }).format(value);
}

export default function ProductStaffSummary({ product }: { product: AdminProductDetail }) {
  const content = product.net_content_value && product.net_content_unit
    ? `${product.net_content_value} ${product.net_content_unit}`
    : product.pack_count
      ? `${product.pack_count} pieces`
      : '—';

  return (
    <section className="overflow-hidden rounded-2xl border border-divider bg-surface shadow-sm">
      <div className="grid gap-5 p-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:p-5">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-[#fff8f6] via-background to-[#f7e9e9]">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name_ar || product.name} fill unoptimized sizes="150px" className="object-contain p-3" />
          ) : <div className="flex h-full items-center justify-center text-sm font-semibold text-primary">SeoulGlow</div>}
        </div>
        <div className="min-w-0 self-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.is_active ? 'bg-success/10 text-success' : 'bg-beige text-muted'}`}>
              {product.is_active ? 'Visible in store' : 'Hidden from store'}
            </span>
            <span className="text-xs text-muted">{product.category_name}{product.brand_name ? ` · ${product.brand_name}` : ''}</span>
          </div>
          <h2 className="mt-3 text-xl font-bold leading-snug" dir="auto">{product.name_ar || product.name}</h2>
          {product.name_en && product.name_en !== product.name_ar && <p className="mt-1 text-sm text-muted">{product.name_en}</p>}
          {product.description && <p className="mt-3 line-clamp-2 max-w-3xl text-sm leading-6 text-muted">{product.description}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-2 border-t border-divider sm:grid-cols-4">
        <div className="border-b border-divider px-4 py-3 sm:border-b-0 sm:px-5"><dt className="text-xs text-muted">Retail price</dt><dd className="mt-1 font-semibold tabular-nums">{price(product.price)}</dd></div>
        <div className="border-b border-l border-divider px-4 py-3 sm:border-b-0 sm:px-5"><dt className="text-xs text-muted">Stock</dt><dd className="mt-1 font-semibold tabular-nums">{product.stock_quantity ?? 0}</dd></div>
        <div className="px-4 py-3 sm:border-l sm:border-divider sm:px-5"><dt className="text-xs text-muted">Net content / pack</dt><dd className="mt-1 font-semibold">{content}</dd></div>
        <div className="border-l border-divider px-4 py-3 sm:px-5"><dt className="text-xs text-muted">Item number</dt><dd className="mt-1 font-semibold tabular-nums">{product.model_number || '—'}</dd></div>
      </dl>
    </section>
  );
}
