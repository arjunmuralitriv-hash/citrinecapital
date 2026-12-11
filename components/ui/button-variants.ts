import { cva, type VariantProps } from "class-variance-authority";

// Buttons: flat gold primary (app/styles/capitals.css), clear glass secondary (app/styles/glass.css). No destructive variant:
// a destructive action is a button with explicit wording behind a confirm dialog.
export const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary: "btn-primary",
      secondary: "btn-secondary",
      // on the onyx enquiry card: the same flat gold
      inverse: "btn-primary",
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
