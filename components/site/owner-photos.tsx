"use client";
import { useState } from "react";
import { ImagePlusIcon, XIcon } from "lucide-react";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/limits";
import { uploadPhoto } from "@/lib/media/upload-client";
import { MAX_OWNER_PHOTOS } from "@/lib/owner-submission";
import { cn } from "@/lib/utils";

export type Photo = { id: string; name: string; pct: number; url?: string; width?: number; height?: number; error?: string };

/** Up to twenty photos, dropped or chosen; each goes straight to storage with its own progress. The first leads the file. */
export function OwnerPhotos({ photos, setPhotos, error, id }: { photos: Photo[]; setPhotos: React.Dispatch<React.SetStateAction<Photo[]>>; error?: string; id: string }) {
  const [over, setOver] = useState(false);
  const add = (files: FileList | null) => {
    const room = MAX_OWNER_PHOTOS - photos.length;
    for (const file of [...(files ?? [])].slice(0, Math.max(0, room))) {
      const pid = crypto.randomUUID();
      const update = (p: Partial<Photo>) => setPhotos((all) => all.map((x) => (x.id === pid ? { ...x, ...p } : x)));
      setPhotos((all) => [...all, { id: pid, name: file.name, pct: 0 }]);
      if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) { update({ error: "Use a JPEG, PNG, WebP or AVIF photo" }); continue; }
      if (file.size > MAX_UPLOAD_BYTES) { update({ error: "Larger than 25 MB" }); continue; }
      void (async () => {
        try {
          const bmp = await createImageBitmap(file);
          const size = { width: bmp.width, height: bmp.height };
          bmp.close();
          const url = await uploadPhoto(file, (pct) => update({ pct }), "owners");
          update({ url, pct: 100, ...size });
        } catch (e) {
          update({ error: e instanceof Error && e.message.length < 90 ? e.message : "Upload failed" });
        }
      })();
    }
  };
  const lead = (pid: string) => setPhotos((all) => [...all.filter((x) => x.id === pid), ...all.filter((x) => x.id !== pid)]);
  const ready = photos.filter((p) => p.url).length;
  return (
    <div className="grid gap-4">
      {photos.length < MAX_OWNER_PHOTOS && (
        <label
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={cn("flex min-h-52 cursor-pointer flex-col items-center justify-center gap-3 rounded-card border border-dashed border-[var(--pv-gold)] bg-surface-raised px-6 py-8 text-center font-ui text-ui transition-colors hover:bg-[var(--pv-gold-wash)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2", over && "bg-[var(--pv-gold-wash)]")}
        >
          <ImagePlusIcon aria-hidden="true" strokeWidth={1.25} className="size-9 text-[var(--pv-deep-gold)]" />
          <span className="pv-display text-[1.5rem]">Drop photographs here</span>
          <span className="text-fg-secondary">or <span className="text-fg-primary underline decoration-[var(--pv-gold)] underline-offset-4">choose them</span>, up to {MAX_OWNER_PHOTOS}</span>
          <input id={id} type="file" accept={PHOTO_TYPES.join(",")} multiple className="sr-only" aria-label="Choose photographs" aria-describedby={error ? `${id}-e` : undefined}
            onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {error && <p id={`${id}-e`} className="font-ui text-caption font-medium">{error}</p>}
      <p aria-live="polite" className="sr-only">{photos.length ? `${ready} of ${photos.length} photographs ready` : ""}</p>
      {photos.length > 0 && (
        <ul data-no-overlap className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr))]">
          {photos.map((p, i) => (
            <li key={p.id} className="grid content-start gap-1.5">
              <div className={cn("relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-subtle", i === 0 && p.url && "ring-2 ring-[var(--pv-gold)]")}>
                {/* the owner's own upload, shown back as a thumbnail: not page content, so no image optimisation */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.url && <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />}
                {!p.url && (
                  <div className="grid size-full place-items-center p-3 text-center font-ui text-caption text-fg-secondary [overflow-wrap:anywhere]">
                    {p.error ?? <span role="progressbar" aria-label={`Uploading ${p.name}`} aria-valuenow={Math.round(p.pct)} aria-valuemin={0} aria-valuemax={100}>{Math.round(p.pct)} %</span>}
                  </div>
                )}
                <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x.id !== p.id))} aria-label={`Remove photo ${i + 1}`} className="absolute top-1 right-1 grid size-11 place-items-center rounded-full bg-[var(--pv-onyx)] text-[var(--pv-champagne)] opacity-85 hover:opacity-100">
                  <XIcon aria-hidden="true" className="size-4" />
                </button>
              </div>
              {i === 0 ? <span className="flex min-h-11 items-center font-ui text-caption text-fg-secondary">Leads the file</span>
                : p.url && <button type="button" onClick={() => lead(p.id)} aria-label={`Put photo ${i + 1} first`} className="min-h-11 justify-self-start font-ui text-caption text-fg-primary underline decoration-[var(--pv-gold)] underline-offset-4">Put first</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
