/** One figure on the dashboard. Figures come from data; never a placeholder number. */
export function StatTile({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line-subtle bg-surface-raised p-5">
      <p className="text-fg-muted">{label}</p>
      <p className="mt-2 font-heading text-h2 tabular-nums">{value}</p>
      {note && <p className="mt-1 text-[13px] text-fg-muted">{note}</p>}
    </div>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,13rem),1fr))]">{children}</div>;
}
