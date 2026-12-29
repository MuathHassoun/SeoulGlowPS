// components/checkout/CheckoutSteps.tsx
const STEPS = ['Shipping and Payment', 'Place an Order'];

export function CheckoutSteps({ current }: { current: 1 | 2 }) {
  return (
    <ol aria-label="Checkout progress" className="mt-4 flex items-center gap-3 sm:gap-5">
      {STEPS.map((label, idx) => {
        const n = idx + 1;
        const state = n === current ? 'active' : n < current ? 'done' : 'todo';
        const box =
          state === 'active'
            ? 'bg-primary text-white'
            : state === 'done'
              ? 'bg-primary/50 text-muted'
              : 'bg-dusty-rose text-white';
        const text = state === 'active' ? 'text-text' : 'text-dusty-rose';

        return (
          <li
            key={label}
            aria-current={state === 'active' ? 'step' : undefined}
            className="flex items-center gap-3 sm:gap-5"
          >
            {idx > 0 && <span aria-hidden="true" className="h-px w-10 bg-rose-blush sm:w-20" />}
            <span className={`flex size-7 items-center justify-center text-sm font-bold ${box}`}>
              {n}
            </span>
            <span className={`text-sm font-semibold sm:text-base ${text}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}