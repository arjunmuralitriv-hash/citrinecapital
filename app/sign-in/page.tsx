import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function SignInPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-subtle px-4 py-12 font-ui text-ui">
      <div className="grid w-full max-w-sm gap-8 rounded-xl bg-surface-raised p-8 shadow-sm">
        <Logo tone="ivory" />
        <div className="grid gap-1">
          <h1 className="font-heading text-h3">Sign in</h1>
          <p className="text-fg-muted">The back office is for the Citrine Capitals team. Access is by invitation.</p>
        </div>
        <Suspense>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
