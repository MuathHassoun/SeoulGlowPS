export default function MonitorLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading monitor workspace" className="space-y-5">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-beige" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded bg-beige" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-24 animate-pulse rounded-2xl bg-beige" />)}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-beige" />
    </div>
  );
}
