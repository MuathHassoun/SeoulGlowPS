// components/admin/StatusBadge.tsx
const tones: Record<string, string> = {
  pending: 'bg-warning/10 text-warning',
  processing: 'bg-rose-blush/40 text-primary',
  shipped: 'bg-rose-blush/40 text-primary',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-error/10 text-error',
  unpaid: 'bg-warning/10 text-warning',
  paid: 'bg-success/10 text-success',
  refunded: 'bg-beige text-text',
  failed: 'bg-error/10 text-error',
};

export default function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        tones[value] ?? 'bg-beige text-text'
      }`}
    >
      {value}
    </span>
  );
}
