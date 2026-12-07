import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The theme's own type sizes (design-system/tailwind-theme.css), so `text-h1` is not mistaken for a colour and dropped.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["display", "h1", "h2", "h3", "h4", "h5", "body-lg", "body", "body-sm", "ui", "label", "caption", "eyebrow"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
