# Citrine Estates: design system

7 December 2026. Living page: `/design-system` (public pieces) and `/design-system/admin` (back office), both `noindex`.

## Where it comes from

The hotel site (`../citrine`), as it stands after the user's colour and glass decisions (2026-12-02 to 12-05):

| Here | From | Note |
|---|---|---|
| `design-system/tokens.css` | `../citrine/design-system/tokens.css` | Every tinted value replaced by the grey of equal luminance, so contrast pairs hold. |
| `design-system/tailwind-theme.css` | same folder | Unchanged. It resets Tailwind's colour, type and radius scales; `app/globals.css` adds back the radius scale shadcn uses. |
| `app/styles/neutral.css` | `../citrine/app/globals.css` `:root` | Roles (text, surfaces, borders, focus), glass tints, type scale, layout. |
| `app/styles/glass.css` | `../citrine/app/globals.css` buttons and glass | Colourless glass, graphite primary, reduced transparency, high contrast, reduced motion. |
| `components/brand/glass-highlight.tsx` | `../citrine/components/Glass.tsx` | Pointer highlight, Chromium refraction. |
| `public/logo.png`, `app/icon.svg`, `app/apple-icon.png` | hotel site | **Placeholder** until the real-estate name and logo are decided. |

## Rules

- **No hue.** White, neutral greys and ink. No red for errors or deletion and no green for success: errors are named in words, set in medium weight, with a 2 px ink border on the field; deletion is an ink button with explicit wording behind a confirm dialog; status is a label and an icon. `lib/neutral.test.ts` and `lib/shadcn-theme.test.ts` enforce it.
- **Buttons** (`components/ui/button-variants.ts`): `primary` graphite ink glass (#3A3A3C → #1D1D1F, white label), `secondary` clear glass, `inverse` clear white glass for the graphite card, `ghost`, `link`. Sizes 48 px, 44 px small, 48 px square icon.
- **Enquiry card**: #2C2C2E → #111113 at 135°, white text, an `inverse` button.
- **Type**: Newsreader for display and headings, Source Serif 4 for reading, Outfit for UI. Admin screens use Outfit throughout.
- **Light only.** No dark theme and no `dark:` utilities (Tailwind's default dark variant follows the operating system).
- **No overlap.** Lists built from data carry `data-no-overlap` and grow by wrapping (`repeat(auto-fill, minmax(min(100%, 20rem), 1fr))` for listing grids). Admin tables scroll sideways inside their frame instead of squeezing.
- **Honest data.** No fake listings, figures or skeletons that suggest stock. The style guide's samples are labelled as samples.

## Adding a shadcn component

1. `npx shadcn@latest add <name>`. It may pull in the npm package `cn` and import `cn` from it: point the import at `@/lib/utils` and run `npm uninstall cn`. It may overwrite `components/ui/button.tsx`: restore it with git.
2. Remove any `dark:` classes (`npm test` fails on them).
3. If it brings a new control, size it in `app/styles/shadcn.css` by its `data-slot` (48 px controls, 44 px small, glass for floating surfaces, solid white for dialogs) and add the slot to `lib/shadcn-sizes.test.ts`.
4. Add it to `/design-system` and run the browser checks (`docs/browser-checks-overlap.mjs`, `docs/browser-checks-a11y.mjs`).
