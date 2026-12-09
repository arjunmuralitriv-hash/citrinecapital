import type { Metadata, Viewport } from "next";
import { Newsreader, Outfit, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { GlassHighlight } from "@/components/brand/glass-highlight";
import { MotionRoot } from "@/components/motion/motion";

// Newsreader for display and headings, Source Serif 4 for reading, Outfit for UI (the hotel site's roles).
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", style: ["normal", "italic"] });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Citrine Capitals", template: "%s · Citrine Capitals" },
  description: "Hotels and resorts to buy or lease, with Citrine.",
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${outfit.variable} ${sourceSerif.variable}`}>
      <body className="bg-surface-page font-body text-body text-fg-primary">
        {/* entrances start hidden in the server HTML; without script they never run, so show their items */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <GlassHighlight />
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
