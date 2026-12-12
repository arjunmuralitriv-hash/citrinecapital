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
      <dl data-no-overlap className="mt-10 grid max-w-4xl gap-8 [container-type:inline-size]">
        {CRITERIA.map(([title, body]) => (
          <div key={title} className="flex flex-wrap gap-x-10 gap-y-2 border-b border-dotted border-[var(--pv-gold)] pb-8">
            <dt className="pv-display flex-[1_1_14rem] text-[min(clamp(2rem,3.4vw,3rem),12cqi)] leading-[1.02]">{title}</dt>
            <dd className="min-w-0 flex-[2_1_22rem] font-body text-[1.125rem] leading-relaxed text-fg-secondary md:pt-3">{body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
