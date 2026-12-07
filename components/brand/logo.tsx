/* eslint-disable @next/next/no-img-element -- the lockup is shown as rendered from the client's PDF; next/image would re-encode it. */

/**
 * Placeholder: the hotel site's lockup (its tagline reads "Hotels and Resorts Pvt. Ltd."). The real-estate name and logo are
 * open with the client (spec §14); swapping them is this one file and public/logo.png.
 */
export function Logo({ alt = "Citrine" }: { alt?: string }) {
  return <img className="block h-auto w-[132px] lg:w-[140px]" src="/logo.png" alt={alt} width={1121} height={451} decoding="async" />;
}
