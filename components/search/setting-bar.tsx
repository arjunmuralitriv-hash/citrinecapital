"use client";
import { Building2Icon, LandmarkIcon, LayoutGridIcon, MountainIcon, SailboatIcon, SunIcon, TreePalmIcon, TreesIcon, WavesIcon, type LucideIcon } from "lucide-react";
import { SETTING_LABEL, type Setting } from "@/lib/search";
import { cn } from "@/lib/utils";

const SETTING_ICON: Record<Setting, LucideIcon> = {
  beach: TreePalmIcon, island: SailboatIcon, backwater: WavesIcon, hills: MountainIcon, heritage: LandmarkIcon, city: Building2Icon, desert: SunIcon, forest: TreesIcon,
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
  const item = "flex min-h-14 shrink-0 flex-col items-center justify-center gap-1 border-b-2 px-3 pb-2 font-ui text-caption transition-colors";
  return (
    <div data-no-overlap role="group" aria-label="Browse by setting" className="-mx-1 mb-6 flex gap-4 overflow-x-auto px-1 [contain:inline-size] [scrollbar-width:none]">
      <button type="button" aria-pressed={!selected?.length} onClick={() => onChange(undefined)} className={cn(item, !selected?.length ? "border-fg-primary text-fg-primary" : "border-transparent text-fg-secondary hover:border-line hover:text-fg-primary")}>
        <LayoutGridIcon aria-hidden="true" className="size-5" />All
      </button>
      {opts.map((v) => {
        const Icon = SETTING_ICON[v];
        return (
          <button key={v} type="button" aria-pressed={on === v} onClick={() => onChange(on === v ? undefined : [v])} className={cn(item, on === v ? "border-fg-primary text-fg-primary" : "border-transparent text-fg-secondary hover:border-line hover:text-fg-primary")}>
            <Icon aria-hidden="true" className="size-5" />{SETTING_LABEL[v]}
          </button>
        );
      })}
    </div>
  );
}
