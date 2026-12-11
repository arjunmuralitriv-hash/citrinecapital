import { cn } from "@/lib/utils";

/** The onyx enquiry card, edged in gold, ivory text; its action is the flat gold button (variant "inverse"). */
export function EnquiryCard({ title, body, action, className }: { title: string; body: string; action: React.ReactNode; className?: string }) {
  return (
    <section
      className={cn("on-photo pv-dark rounded-card p-6 shadow-lg ring-1 ring-[var(--pv-rule)] sm:p-8 lg:p-10", className)}
    >
      {/* on phones the title follows the screen width, so a long single word still fits whole */}
      <h2 className="font-heading text-h3 [font-size:clamp(1.25rem,7vw,var(--text-h3))]">{title}</h2>
      <p className="mt-3 max-w-prose font-body text-body text-[var(--pv-muted-dark)]">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">{action}</div>
    </section>
  );
}
