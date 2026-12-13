"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { KeyRoundIcon, MailIcon } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Only paths inside the back office, so the link can't bounce a signed-in user to another site. */
const safeNext = (n: string | null) => (n && /^\/admin(\/|$)/.test(n) ? n : "/admin");

export function SignInForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const linkFailed = params.has("error");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(linkFailed ? "error" : "idle");
  const [error, setError] = useState(linkFailed ? "That link has expired or was already used. Ask for a new one below." : "");

  async function sendLink(form: FormData) {
    setState("sending");
    const { error } = await authClient.signIn.magicLink({ email: String(form.get("email")), callbackURL: next, errorCallbackURL: "/sign-in?error=link" });
    if (error) { setError(error.message ?? "Something went wrong. Try again."); setState("error"); } else setState("sent");
  }

  async function withPasskey() {
    const { error } = await authClient.signIn.passkey();
    if (error) { setError("That passkey didn't work. Use the email link instead."); setState("error"); } else window.location.assign(next);
  }

  if (state === "sent") {
    return (
      <div role="status" className="grid gap-2">
        <h2 className="font-heading text-h4">Check your email</h2>
        <p className="text-fg-secondary">If this email belongs to the Citrine Capitals team, a sign-in link is on its way. It works once, for 15 minutes.</p>
        <Button type="button" variant="ghost" className="justify-self-start" onClick={() => setState("idle")}>Use a different email</Button>
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      <form action={sendLink} className="grid gap-4">
        <Field>
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="email webauthn" required aria-invalid={state === "error" || undefined} aria-describedby="email-help" />
          <FieldDescription id="email-help">We’ll email you a link to sign in. No password needed.</FieldDescription>
          {state === "error" && <FieldError>{error}</FieldError>}
        </Field>
        <Button type="submit" disabled={state === "sending"}><MailIcon /> {state === "sending" ? "Sending…" : "Email me a sign-in link"}</Button>
      </form>
      <Button type="button" variant="secondary" onClick={withPasskey}><KeyRoundIcon /> Sign in with a passkey</Button>
    </div>
  );
}
