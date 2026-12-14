/** A new gallery order is accepted only when it holds every photo of the listing exactly once: a stale page (a photo
 * added or removed elsewhere since it loaded) is refused rather than dropping or duplicating a photo. */
export function isSameGallery(current: readonly string[], next: readonly string[]): boolean {
  return next.length === current.length && new Set(next).size === next.length && next.every((id) => current.includes(id));
}
