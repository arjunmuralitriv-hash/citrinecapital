import { cva, type VariantProps } from "class-variance-authority";

// Liquid glass buttons (app/styles/glass.css). No destructive variant: the interface has no hue, so a destructive action is
// an ink button with explicit wording behind a confirm dialog.
export const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary: "btn-primary",
      secondary: "btn-secondary",
      // clear white glass with an ink label, for use on the graphite enquiry card
      inverse: "btn-inverse glass text-fg-primary",
      ghost: "bg-transparent text-fg-primary hover:bg-black/5",
      link: "text-link h-auto rounded-none px-0",
    },
    size: {
      default: "h-12",
      sm: "btn-sm h-11",
      icon: "size-12 px-0",
    },
  },
  defaultVariants: { variant: "primary", size: "default" },
});

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
