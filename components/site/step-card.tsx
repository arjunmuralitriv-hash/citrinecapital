// the palette's grounds, in turn, so a row of steps reads as a dealt hand rather than a row of boxes
const GROUNDS = ["bg-[var(--pv-onyx)] text-[var(--pv-ivory)]", "pv-parchment text-fg-primary", "bg-[var(--pv-ivory)] text-fg-primary ring-1 ring-[var(--pv-rule)]"];

/** One step of a process, for a Rail. Order shows by position: no numbers (house rule). */
export function StepCard({ title, body, i }: { title: string; body: string; i: number }) {
  return (
    <div className={`flex h-full flex-col justify-end rounded-card p-6 pt-24 [container-type:inline-size] ${GROUNDS[i % GROUNDS.length]}`}>
      <h3 className="pv-display text-[min(2rem,11cqi)] leading-[1.05]">{title}</h3>
      <p className="mt-3 font-body text-[1rem] leading-relaxed opacity-85">{body}</p>
    </div>
  );
}
