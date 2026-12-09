/* eslint-disable @next/next/no-img-element -- the lockup is shown as rendered from the client's PDF; next/image would re-encode it. */

/** The Citrine Capitals lockup (design-system/logo-capital, rendered from the vector master at 680 px). */
export function Logo({ alt = "Citrine Capitals" }: { alt?: string }) {
  return <img className="block h-auto w-[124px] lg:w-[132px]" src="/logo.png" alt={alt} width={680} height={305} decoding="async" />;
}
