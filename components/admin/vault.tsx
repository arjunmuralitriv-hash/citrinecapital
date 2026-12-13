"use client";
import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { VaultRow } from "@/lib/admin-data";
import { fileSize, isVaultType, keyName, MAX_VAULT_BYTES, VAULT_ACCEPT, type VaultOwner } from "@/lib/vault-rules";
import { deleteVaultFile, recordVaultFile } from "@/app/admin/vault-actions";

/** Sends one file to storage: the private Blob store in deployments, .vault/ in local development. Returns its key. */
async function send(file: File, owner: VaultOwner, local: boolean): Promise<string> {
  if (local) {
    const res = await fetch(`/api/vault/local?for=${owner}&name=${encodeURIComponent(file.name)}`, { method: "PUT", headers: { "content-type": file.type }, body: file });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Upload failed");
    return (await res.json()).pathname;
  }
  const b = await upload(`vault/${keyName(file.name)}`, file, { access: "private", handleUploadUrl: "/api/vault/upload", clientPayload: owner, multipart: file.size > 8 * 1024 ** 2 });
  return b.pathname;
}

/** The private documents on one lead or one listing: staff only, never on the public site. */
export function Vault({ owner, id, files, canDelete, local, path }: { owner: VaultOwner; id: string; files: VaultRow[]; canDelete: boolean; local: boolean; path: string }) {
  const input = useRef<HTMLInputElement>(null);
  const hint = useId();
  const router = useRouter();
  const [status, setStatus] = useState<{ ok?: string; error?: string }>({});
  const [busy, start] = useTransition();

  function add(list: FileList | null) {
    const chosen = [...(list ?? [])];
    if (!chosen.length) return;
    start(async () => {
      const problems: string[] = [];
      let done = 0;
      for (const file of chosen) {
        if (!isVaultType(file.type)) { problems.push(`${file.name}: this kind of file can't go in the vault`); continue; }
        if (file.size > MAX_VAULT_BYTES) { problems.push(`${file.name}: larger than ${fileSize(MAX_VAULT_BYTES)}`); continue; }
        setStatus({ ok: `Uploading ${file.name}…` });
        try {
          const key = await send(file, owner, local);
          const r = await recordVaultFile({ owner, id, key, name: file.name, contentType: file.type, path });
          if (r.error) problems.push(`${file.name}: ${r.error}`); else done++;
        } catch (e) {
          problems.push(`${file.name}: ${e instanceof Error ? e.message : "upload failed"}`);
        }
      }
      if (input.current) input.current.value = "";
      setStatus({ ok: done ? `${done} ${done === 1 ? "file" : "files"} added.` : undefined, error: problems.join(" ") || undefined });
      router.refresh();
    });
  }

  return (
    <section aria-labelledby={`${hint}-h`} className="grid gap-4">
      <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-[min(100%,18rem)] flex-1">
          <h2 id={`${hint}-h`} className="flex items-center gap-2 font-heading text-h4"><LockIcon aria-hidden="true" className="size-4" /> Documents</h2>
          <p id={hint} className="mt-1 text-fg-secondary">Private to signed-in staff. Never shown on the website. PDF, Word, Excel, PowerPoint, images or text, up to {fileSize(MAX_VAULT_BYTES)} each.</p>
        </div>
        <div>
          <input ref={input} type="file" multiple accept={VAULT_ACCEPT} className="sr-only" id={`${hint}-f`} aria-describedby={hint} onChange={(e) => add(e.target.files)} disabled={busy} />
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : "Add documents"}</Button>
        </div>
      </div>
      <div aria-live="polite" className="font-ui text-caption">
        {status.ok && <p>{status.ok}</p>}
        {status.error && <p role="alert" className="text-status-closed-fg">{status.error}</p>}
      </div>
      {files.length === 0 ? <p className="text-fg-muted">No documents yet.</p> : (
        <ul data-no-overlap className="grid divide-y divide-line rounded-card bg-surface-raised ring-1 ring-line">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
              <div className="min-w-[min(100%,16rem)] flex-1">
                <a href={`/api/vault/${f.id}`} className="font-medium text-link [overflow-wrap:anywhere]">{f.name}</a>
                <p className="font-ui text-caption text-fg-muted">{f.size} · added by {f.by}, {f.added}</p>
              </div>
              {canDelete && <Remove file={f} path={path} report={setStatus} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Remove({ file, path, report }: { file: VaultRow; path: string; report: (s: { ok?: string; error?: string }) => void }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="ghost" size="sm" disabled={busy}>Delete<span className="sr-only"> {file.name}</span></Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {file.name}?</AlertDialogTitle>
          <AlertDialogDescription>It is removed from the vault for everyone. This can&rsquo;t be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction onClick={() => start(async () => {
            const r = await deleteVaultFile({ id: file.id, path }).catch(() => ({ error: "It could not be deleted. Please try again." }));
            report(r.error ? { error: `${file.name}: ${r.error}` } : { ok: `${file.name} deleted.` });
            router.refresh();
          })}>Delete document</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
