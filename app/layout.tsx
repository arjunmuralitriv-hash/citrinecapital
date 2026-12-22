import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { GlassHighlight } from "@/components/brand/glass-highlight";
import { MotionRoot } from "@/components/motion/motion";

// Cormorant Garamond for display and headings, Source Serif 4 for reading, Outfit for UI. No italics (user, 2026-12-11).
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cormorant", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Citrine Capitals", template: "%s · Citrine Capitals" },
  description: "Hospitality real estate and investment advisory. An initiative of Citrine Hotels and Resorts Private Limited.",
};

export const viewport: Viewport = { themeColor: "#0E0E0E", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${outfit.variable} ${sourceSerif.variable}`} suppressHydrationWarning /* the home page marks a session that has seen the opener before React loads */>
      <body className="bg-surface-page font-body text-body text-fg-primary">
        <GlassHighlight />
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
