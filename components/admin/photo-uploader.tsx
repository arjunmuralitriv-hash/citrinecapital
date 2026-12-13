"use client";
import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addMedia } from "@/app/admin/listings/media-actions";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/limits";
import { uploadPhoto } from "@/lib/media/upload-client";

export type AdminPhoto = { id: string; url: string; alt: string; position: number };
type Job = { key: string; name: string; pct: number; error?: string; done?: boolean };

const MB = Math.round(MAX_UPLOAD_BYTES / 1024 ** 2);

/**
 * A listing's photographs (user, 2026-12-14: "add multiple images"): pick or drop several at once; each uploads straight to
 * storage with its own progress, then is checked again on the server and added to the end of the gallery in the order
 * chosen. The first photograph is the cover. A file that fails says why, and the others carry on.
 */
export function PhotoUploader({ listingId, photos }: { listingId: string; photos: AdminPhoto[] }) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const [busy, start] = useTransition();
  const update = (key: string, patch: Partial<Job>) => setJobs((js) => js.map((j) => (j.key === key ? { ...j, ...patch } : j)));

  function add(list: FileList | null) {
    const chosen = [...(list ?? [])];
    if (!chosen.length || busy) return;
    const batch = chosen.map((f, k) => ({ file: f, job: { key: `${Date.now()}-${k}`, name: f.name, pct: 0 } as Job }));
    setJobs(batch.map((b) => b.job));
    start(async () => {
      // one at a time, so the gallery keeps the order they were chosen in
      for (const { file, job } of batch) {
        if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) { update(job.key, { error: "Use a JPEG, PNG, WebP or AVIF photo" }); continue; }
        if (file.size > MAX_UPLOAD_BYTES) { update(job.key, { error: `Larger than ${MB} MB` }); continue; }
        try {
          const url = await uploadPhoto(file, (pct) => update(job.key, { pct: Math.min(pct, 99) }), "listings");
          await addMedia({ listingId, url });
          update(job.key, { pct: 100, done: true });
        } catch (e) {
          update(job.key, { error: e instanceof Error ? e.message : "Upload failed" });
        }
      }
      if (input.current) input.current.value = "";
      router.refresh();
    });
  }

  const added = jobs.filter((j) => j.done).length, failed = jobs.filter((j) => j.error).length;
  return (
    <section aria-labelledby={`${id}-h`} className="grid gap-4">
      <h2 id={`${id}-h`} className="font-heading text-h4">Photographs</h2>
      <p id={`${id}-hint`} className="max-w-prose font-ui text-ui text-fg-secondary">
        JPEG, PNG, WebP or AVIF, up to {MB} MB each. Choose or drop as many as you like; they are added in that order after the
        ones already here. The first photograph is the cover.
      </p>

      {photos.length > 0 && (
        <ol data-no-overlap aria-label="Photographs on this listing" className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,9rem),1fr))]">
          {photos.map((p, k) => (
            <li key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-subtle">
              {/* staff preview of what is stored: not page content, so no image optimisation */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.alt} className="size-full object-cover" />
              {k === 0 && <span className="absolute top-2 left-2 rounded-pill bg-black/70 px-2 py-0.5 font-ui text-caption text-white">Cover</span>}
            </li>
          ))}
        </ol>
      )}

      <label
        htmlFor={`${id}-f`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed p-6 text-center font-ui text-ui transition-colors ${over ? "border-[var(--pv-gold)] bg-[var(--pv-gold-wash)]" : "border-black/15 hover:border-black/30"} ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <ImagePlusIcon aria-hidden="true" className="size-6 text-fg-secondary" />
        <span><span className="font-medium underline underline-offset-4">Choose photographs</span> or drop them here</span>
        <input ref={input} id={`${id}-f`} type="file" multiple accept={PHOTO_TYPES.join(",")} className="sr-only" aria-describedby={`${id}-hint`}
          onChange={(e) => add(e.target.files)} disabled={busy} />
      </label>

      {jobs.length > 0 && (
        <div className="grid gap-3">
          <ul data-no-overlap aria-label="Uploads" className="grid gap-2 font-ui text-ui">
            {jobs.map((j) => (
              <li key={j.key} className="grid gap-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{j.name}</span>
                  <span className={j.error ? "text-destructive" : "text-fg-secondary"}>{j.error ?? (j.done ? "Added" : `${Math.round(j.pct)}%`)}</span>
                </div>
                {!j.error && (
                  <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-black/10">
                    <span className="block h-full rounded-full bg-[var(--pv-gold)] transition-[width]" style={{ width: `${j.pct}%` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p role="status" className="font-ui text-ui">
            {busy ? `Adding ${jobs.length} ${jobs.length === 1 ? "photograph" : "photographs"}…` : `${added} added${failed ? `, ${failed} not added` : ""}. The website shows them now.`}
          </p>
          {!busy && <Button type="button" variant="secondary" size="sm" className="justify-self-start" onClick={() => setJobs([])}>Clear this list</Button>}
        </div>
      )}
    </section>
  );
}
