"use client";
import { Building2Icon, CastleIcon, LayoutGridIcon, MountainIcon, SailboatIcon, SunriseIcon, TreePalmIcon, TreesIcon, UmbrellaIcon, type LucideIcon } from "lucide-react";
import { SETTING_LABEL, type Setting } from "@/lib/search";
import { cn } from "@/lib/utils";

const SETTING_ICON: Record<Setting, LucideIcon> = {
  beach: UmbrellaIcon, island: TreePalmIcon, backwater: SailboatIcon, hills: MountainIcon, heritage: CastleIcon, city: Building2Icon, desert: SunriseIcon, forest: TreesIcon,
};

/** Browse by setting, as Airbnb browses by category: one tap picks a setting (the map refits to it), All clears it.
 *  Only settings some listing has; the row scrolls sideways, never squeezes, and never widens the page around it
 *  (inline-size containment: its full width would otherwise stretch a parent grid past a phone screen). */
export function SettingBar({ selected, onChange, options }: {
  selected?: Setting[]; onChange: (setting?: Setting[]) => void; options: { value: string; count: number }[];
}) {
  const on = selected?.length === 1 ? selected[0] : null;
  const opts = options.filter((c) => c.count || selected?.includes(c.value as Setting)).map((c) => c.value as Setting);
  if (opts.length < 2) return null;
  // optical centring: one 24 px icon box and a fixed 4 rem minimum per item, so "All" and "Forest and wildlife" sit on one
  // even rhythm; fine 1.5 strokes, as icons beside text read lighter than the type
  const item = "flex min-h-16 min-w-16 shrink-0 flex-col items-center justify-end gap-2 border-b-2 px-2 pb-2.5 font-ui text-caption whitespace-nowrap transition-colors";
  return (
    <div data-no-overlap role="group" aria-label="Browse by setting" className="-mx-1 mb-6 flex gap-6 overflow-x-auto px-1 [contain:inline-size] [scrollbar-width:none]">
      <button type="button" aria-pressed={!selected?.length} onClick={() => onChange(undefined)} className={cn(item, !selected?.length ? "border-fg-primary text-fg-primary" : "border-transparent text-fg-secondary hover:border-line hover:text-fg-primary")}>
        <LayoutGridIcon aria-hidden="true" strokeWidth={1.5} className="size-6" />All
      </button>
      {opts.map((v) => {
        const Icon = SETTING_ICON[v];
        return (
          <button key={v} type="button" aria-pressed={on === v} onClick={() => onChange(on === v ? undefined : [v])} className={cn(item, on === v ? "border-fg-primary text-fg-primary" : "border-transparent text-fg-secondary hover:border-line hover:text-fg-primary")}>
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-6" />{SETTING_LABEL[v]}
          </button>
        );
      })}
    </div>
  );
}
