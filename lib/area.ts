// Areas are stored in m²; shown in the unit the listing was entered in.
const PER: Record<string, [number, string]> = { sqm: [1, "m²"], sqft: [0.09290304, "sq ft"], acre: [4046.8564224, "acres"], hectare: [10000, "ha"], cent: [40.468564224, "cents"] };

export function formatArea(m2: number | string | null, unit: string | null = "sqm"): string | null {
  if (m2 === null) return null;
  const [size, label] = PER[unit ?? "sqm"] ?? PER.sqm;
  const v = Number(m2) / size;
  return `${new Intl.NumberFormat("en", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} ${label}`;
}
