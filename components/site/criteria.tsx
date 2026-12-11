// The acquisition criteria (client meeting, 11 December 2026): what Citrine takes on. In words only: the client has not set
// figures for classification or daily sales, so none are stated.
const CRITERIA = [
  ["Running", "Open and trading today. Not a plot, and not a building still on paper."],
  ["Classified", "Holding a star or heritage classification from the tourism ministry or the local authority."],
  ["Trading well", "Healthy daily sales, shown in the last twelve months' figures."],
] as const;

/** "What Citrine takes on": the three criteria, for owners deciding whether to come forward and investors judging the selection. */
export function Criteria({ intro, className = "" }: { intro?: string; className?: string }) {
  return (
    <section aria-labelledby="criteria" className={className}>
      <h2 id="criteria" className="font-heading text-h2">What Citrine takes on</h2>
      {intro && <p className="mt-4 max-w-prose font-body text-body text-fg-secondary">{intro}</p>}
      <dl data-no-overlap className="mt-8 grid gap-x-12 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        {CRITERIA.map(([title, body]) => (
          <div key={title} className="border-t border-[var(--pv-rule)] pt-5">
            <dt className="font-heading text-h3">{title}</dt>
            <dd className="mt-2 font-body text-body text-fg-secondary">{body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
