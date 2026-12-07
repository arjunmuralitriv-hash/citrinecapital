import type { Metadata } from "next";
import { SiteHeader } from "@/components/brand/site-header";
import { SiteFooter } from "@/components/brand/site-footer";
import { Showcase } from "./showcase";

// The living style guide: every token and component, for review and for the browser checks. Not for search engines.
export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

export default function DesignSystemPage() {
  return (
    <>
      <SiteHeader />
      <Showcase />
      <SiteFooter />
    </>
  );
}
