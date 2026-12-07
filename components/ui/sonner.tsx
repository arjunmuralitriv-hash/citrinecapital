"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react";

// Toasts are ink glass with a white label; the icon, not a colour, says what kind of message it is. Light only.
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    className="toaster group"
    icons={{
      success: <CircleCheckIcon className="size-4" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    style={
      {
        "--normal-bg": "rgb(var(--glass-ink) / var(--glass-ink-a))",
        "--normal-text": "#FFFFFF",
        "--normal-border": "rgb(255 255 255 / 0.22)",
        "--border-radius": "var(--radius-lg)",
      } as React.CSSProperties
    }
    toastOptions={{ classNames: { toast: "cn-toast font-ui backdrop-blur-md" } }}
    {...props}
  />
);

export { Toaster };
