import { cn } from "@/lib/utils";

/** A page band: white or the subtle grey, with the house section padding. */
export function Section({ tone = "white", className, children, ...rest }: { tone?: "white" | "subtle" } & React.ComponentProps<"section">) {
  return (
    <section className={cn("section", tone === "subtle" ? "bg-surface-subtle" : "bg-surface-page", className)} {...rest}>
      <div className="wrap">{children}</div>
    </section>
  );
}
