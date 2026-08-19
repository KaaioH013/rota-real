type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-brand/25 bg-white p-5">
      <h2 className="text-base font-semibold text-brand-ink">{title}</h2>
      <p className="mt-1.5 text-sm leading-6 text-brand-muted">{description}</p>
    </div>
  );
}
