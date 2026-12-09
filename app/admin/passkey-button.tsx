"use client";
import { useState } from "react";
import { KeyRoundIcon } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export function AddPasskey() {
  const [msg, setMsg] = useState("");
  async function add() {
    const { error } = await authClient.passkey.addPasskey({ name: navigator.platform || "This device" });
    setMsg(error ? "No passkey was added. You can try again any time." : "Passkey added. Next time, sign in with Face ID, Touch ID or your device PIN.");
  }
  return (
    <div className="grid justify-items-start gap-3">
      <Button variant="secondary" onClick={add}><KeyRoundIcon /> Add a passkey</Button>
      <p role="status" className="text-fg-muted">{msg}</p>
    </div>
  );
}
