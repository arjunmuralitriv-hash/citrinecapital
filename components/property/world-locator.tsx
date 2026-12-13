// Where a property is, on the whole world, so a Spanish, Malaysian or Indian listing reads the same way: a dot grid of land
// and one pin. Equirectangular, 720 × 360. shortcut: a coarse 48 × 18 land mask; swap for real tiles if a closer view is wanted.
const LAND = [
  "................................................",
  "................................................",
  "........#########.......######.#####............",
  "......#############..########################...",
  "....###############.#.#######################...",
  "......############...########################...",
  "........#########....#####..################....",
  "..........######.....######.#############.......",
  ".........######.......#####..####.######........",
  "..........####.......########..##...###.........",
  "...........###.......########.......###.#.......",
  "............####......######.........#...##.....",
  "............#####......####...........#####.....",
  "............####.......###............######....",
  "............###........##..............###......",
  "............##..................................",
  "............#...................................",
  "................................................",
];
const DOTS = LAND.flatMap((row, y) => [...row].flatMap((c, x) => (c === "#" ? [[x * 15 + 7.5, y * 20 + 10]] : [])));

/** "39.70° N" / "2.91° E" */
export const coord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

export function WorldLocator({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const x = ((lng + 180) / 360) * 720, y = ((90 - lat) / 180) * 360;
  return (
    <svg viewBox="0 0 720 360" role="img" aria-label={label} className="h-auto w-full">
      {DOTS.map(([cx, cy]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={3.2} className="fill-[var(--pv-champagne)]" />)}
      <circle cx={x} cy={y} r={22} className="fill-[var(--pv-onyx)]" fillOpacity={0.12} />
      <circle cx={x} cy={y} r={12} className="fill-[var(--pv-onyx)]" fillOpacity={0.25} />
      <circle cx={x} cy={y} r={6} className="fill-[var(--pv-deep-gold)] stroke-white" strokeWidth={2} />
    </svg>
  );
}
