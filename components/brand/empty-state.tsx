/** An honest empty state: says what is coming and what to do now. Never fake cards or skeletons that suggest stock. */
export function EmptyState({ title, body, actions }: { title: string; body: string; actions?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <h2 className="font-heading text-h2">{title}</h2>
      <p className="mt-4 font-body text-body-lg text-fg-secondary">{body}</p>
      {actions && <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
