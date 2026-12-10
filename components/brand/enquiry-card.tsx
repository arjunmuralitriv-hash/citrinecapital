import { cn } from "@/lib/utils";

/** The graphite enquiry card (#2C2C2E → #111113), white text; its action is a clear white glass button (variant "inverse"). */
export function EnquiryCard({ title, body, action, className }: { title: string; body: string; action: React.ReactNode; className?: string }) {
  return (
    <section
      className={cn("on-photo rounded-card p-6 text-white shadow-lg sm:p-8 lg:p-10", className)}
      style={{ background: "linear-gradient(135deg, #2C2C2E, #111113)" }}
    >
      {/* on phones the title follows the screen width, so a long single word still fits whole */}
      <h2 className="font-heading text-h3 [font-size:clamp(1.25rem,7vw,var(--text-h3))]">{title}</h2>
      <p className="mt-3 max-w-prose font-body text-body text-white/80">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">{action}</div>
    </section>
  );
}
