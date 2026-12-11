/* eslint-disable @next/next/no-img-element -- the wordmark is shown as rendered from the client's artwork; next/image would re-encode it. */

/**
 * The Citrine Capitals lockup: the client's wordmark in gold over CAPITALS between double gold rules (app/styles/capitals.css).
 * "onyx" for dark grounds and photographs (a soft halo lifts it), "ivory" for ivory and parchment (deep gold).
 */
export function Logo({ alt = "Citrine Capitals", tone = "onyx", className = "w-[120px] lg:w-[128px]" }: { alt?: string; tone?: "onyx" | "ivory"; className?: string }) {
  return (
    <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={`pv-logo ${className} ${tone === "ivory" ? "pv-logo-ivory" : ""}`}>
      <img src={tone === "ivory" ? "/wordmark-gold-on-ivory.png" : "/wordmark-gold.png"} alt="" width={680} height={227} decoding="async" />
      <span aria-hidden="true" className="pv-logo-caps"><span>Capitals</span></span>
    </span>
  );
}
