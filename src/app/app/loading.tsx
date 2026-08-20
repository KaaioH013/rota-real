export default function Loading() {
  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-8"
      aria-busy="true"
      aria-live="polite"
    >
      <p className="sr-only">Carregando…</p>
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-subtle" />
      <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface-subtle" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface-subtle" />
        <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface-subtle" />
      </div>
    </div>
  );
}
