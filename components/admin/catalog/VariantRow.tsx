'use client';
import Link from 'next/link';
import { useState, useTransition, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { patchJson } from '@/components/admin/shared/patch';

export interface VariantRowData {
  variant_id: number;
  product_id: number;
  product_name: string;
  variant_name: string | null;
  sku: string | null;
  category_name: string;
  product_active: boolean;
  variant_active: boolean;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
}

type VariantProps = {
  item: VariantRowData;
  editable?: boolean;
  canOpen?: boolean;
  workspacePath?: '/admin' | '/monitor';
  mode?: 'row' | 'card';
};

const LOW_STOCK = 5;

// 16px text on small screens stops iOS from zooming when an input is focused
const inputClass =
  'h-10 min-w-0 rounded-lg border border-divider bg-background px-2.5 text-base font-medium tabular-nums text-text transition focus:border-primary focus:bg-surface focus:outline-none disabled:opacity-60 lg:h-9 lg:text-sm';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const primaryButton = `cursor-pointer rounded-lg bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`;

const secondaryButton = `cursor-pointer rounded-lg border border-divider text-sm font-semibold text-muted transition-colors hover:bg-beige hover:text-text disabled:opacity-40 ${focusRing}`;

function Toggle({ on, label, disabled, onClick }: { on: boolean; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors after:absolute after:-inset-2.5 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing} ${
        on ? 'bg-primary' : 'bg-input-border'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-surface shadow transition-transform ${
          on ? 'translate-x-5' : ''
        }`}
      />
    </button>
  );
}

function StockBadge({ quantity }: { quantity: number }) {
  if (quantity > LOW_STOCK) return null;
  const out = quantity <= 0;
  return (
    <span className={`inline-block shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${out ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning'}`}>
      {out ? 'Out of stock' : 'Low stock'}
    </span>
  );
}

function useVariantEditor(item: VariantRowData, editable: boolean) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [price, setPrice] = useState(String(item.price));
  const [discount, setDiscount] = useState(item.discount_price === null ? '' : String(item.discount_price));
  const [stock, setStock] = useState(String(item.stock_quantity));

  const nextDiscount = discount.trim() === '' ? null : Number(discount);
  // An empty field would otherwise be saved as 0
  const valid = price.trim() !== '' && stock.trim() !== '';
  // Compare numbers, so "50.00" and 50 don't count as a change
  const dirty =
    !valid || Number(price) !== item.price || nextDiscount !== item.discount_price || Number(stock) !== item.stock_quantity;
  const busy = saving || isPending;
  const name = `${item.product_name}${item.variant_name ? ` – ${item.variant_name}` : ''}`;

  async function send(body: Record<string, unknown>) {
    setError('');
    setSaving(true);
    const message = await patchJson(`/api/admin/variants/${item.variant_id}`, body);
    setSaving(false);
    if (message) {
      setError(message);
      return;
    }
    startTransition(() => router.refresh());
  }

  const canSave = editable && dirty && valid && !busy;

  const save = () => {
    if (!canSave) return;
    send({ price: Number(price), discount_price: nextDiscount, stock_quantity: Number(stock) });
  };

  const reset = () => {
    setPrice(String(item.price));
    setDiscount(item.discount_price === null ? '' : String(item.discount_price));
    setStock(String(item.stock_quantity));
    setError('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') save();
    if (event.key === 'Escape') reset();
  };

  const locked = !editable || busy;

  return {
    busy, dirty, canSave, locked, error, saving, name, save, reset, send,
    priceProps: {
      type: 'number', inputMode: 'decimal', min: 0, step: 0.01, value: price, disabled: locked, onKeyDown,
      'aria-label': `Price of ${name}`,
      onChange: (e: { target: { value: string } }) => setPrice(e.target.value),
    } as const,
    discountProps: {
      type: 'number', inputMode: 'decimal', min: 0, step: 0.01, value: discount, disabled: locked, onKeyDown,
      placeholder: 'None',
      'aria-label': `Discount price of ${name}`,
      onChange: (e: { target: { value: string } }) => setDiscount(e.target.value),
    } as const,
    stockProps: {
      type: 'number', inputMode: 'numeric', min: 0, step: 1, value: stock, disabled: locked, onKeyDown,
      'aria-label': `Stock of ${name}`,
      onChange: (e: { target: { value: string } }) => setStock(e.target.value),
    } as const,
  };
}

function ProductName({ item, canOpen, workspacePath }: Pick<VariantProps, 'item' | 'canOpen' | 'workspacePath'>) {
  const details = [item.variant_name, item.sku, item.category_name].filter(Boolean);
  return (
    <div className="min-w-0">
      {canOpen ? (
        <Link href={`${workspacePath}/products/${item.product_id}`} className={`wrap-break-word rounded font-semibold leading-snug text-text underline-offset-2 hover:text-primary hover:underline ${focusRing}`}>
          {item.product_name}
        </Link>
      ) : (
        <span className="wrap-break-word font-semibold leading-snug text-text">{item.product_name}</span>
      )}
      <p className="mt-1 text-xs leading-5 text-muted">
        {details.map((detail, index) => (
          <span key={index}>
            {index > 0 && ' · '}
            <bdi>{detail}</bdi>
          </span>
        ))}
      </p>
    </div>
  );
}

export default function VariantRow({ item, editable = true, canOpen = editable, workspacePath = '/admin', mode = 'row' }: VariantProps) {
  const editor = useVariantEditor(item, editable);

  const variantToggle = (
    <Toggle on={item.variant_active} label={`Variant active: ${editor.name}`} disabled={editor.locked} onClick={() => editor.send({ is_active: !item.variant_active })} />
  );
  const storeToggle = (
    <Toggle on={item.product_active} label={`Product visible in store: ${item.product_name}`} disabled={editor.locked} onClick={() => editor.send({ product_active: !item.product_active })} />
  );

  if (mode === 'card') {
    return (
      <article className={`min-w-0 rounded-2xl border bg-surface p-4 shadow-sm transition-colors ${editor.dirty ? 'border-primary' : 'border-divider'}`}>
        <div className="flex items-start justify-between gap-3">
          <ProductName item={item} canOpen={canOpen} workspacePath={workspacePath} />
          <StockBadge quantity={item.stock_quantity} />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { title: 'Price', props: editor.priceProps },
            { title: 'Discount', props: editor.discountProps },
            { title: 'Stock', props: editor.stockProps },
          ].map(({ title, props }) => (
            <label key={title} className="min-w-0 text-xs font-semibold text-muted">
              {title}
              <input {...props} className={`${inputClass} mt-1 w-full`} />
            </label>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 divide-x divide-divider rounded-xl bg-background py-3 text-xs font-medium text-text">
          <div className="flex items-center justify-between gap-2 px-3">
            <span>Variant on</span>
            {variantToggle}
          </div>
          <div className="flex items-center justify-between gap-2 px-3">
            <span>In store</span>
            {storeToggle}
          </div>
        </div>

        {editor.error && <p role="alert" className="mt-3 text-xs font-medium text-error">{editor.error}</p>}

        {editable && editor.dirty && (
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={editor.reset} disabled={editor.busy} className={`${secondaryButton} h-11 px-4`}>
              Reset
            </button>
            <button type="button" onClick={editor.save} disabled={!editor.canSave} className={`${primaryButton} h-11 flex-1`}>
              {editor.busy ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        )}
      </article>
    );
  }

  return (
    <tr className="border-b border-divider align-middle transition-colors last:border-b-0 hover:bg-background">
      <td className="min-w-60 px-3 py-3">
        <ProductName item={item} canOpen={canOpen} workspacePath={workspacePath} />
        <div className="mt-1">
          <StockBadge quantity={item.stock_quantity} />
        </div>
      </td>
      <td className="px-3 py-3">
        <input {...editor.priceProps} className={`${inputClass} w-24`} />
      </td>
      <td className="px-3 py-3">
        <input {...editor.discountProps} className={`${inputClass} w-24`} />
      </td>
      <td className="px-3 py-3">
        <input {...editor.stockProps} className={`${inputClass} w-20`} />
      </td>
      <td className="px-3 py-3">{variantToggle}</td>
      <td className="px-3 py-3">{storeToggle}</td>
      <td className="min-w-40 px-3 py-3">
        {editable && (
          <div className="flex gap-2">
            <button type="button" onClick={editor.save} disabled={!editor.canSave} className={`${primaryButton} h-9 px-3`}>
              {editor.busy ? 'Saving...' : 'Save'}
            </button>
            {editor.dirty && (
              <button type="button" onClick={editor.reset} disabled={editor.busy} className={`${secondaryButton} h-9 px-3`}>
                Reset
              </button>
            )}
          </div>
        )}
        {editor.error && <p role="alert" className="mt-1 max-w-45 text-xs font-medium text-error">{editor.error}</p>}
      </td>
    </tr>
  );
}