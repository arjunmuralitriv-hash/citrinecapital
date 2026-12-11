import type { Metadata } from "next";
import Image from "next/image";
import { Cormorant_Garamond } from "next/font/google";
import "../private/private.css";
import "./book.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cormorant" });

export const metadata: Metadata = { title: "Citrine Capitals: the design system", robots: { index: false } };

const palette = [
  ["Onyx", "#0E0D0B", "Hero, header over photos, the private rooms, footer", true],
  ["Ivory", "#F6F1E7", "The reading ground; never stark white", false],
  ["Parchment", "#ECE4D4", "Alternate sections, the particulars", false],
  ["Antique gold", "#B89A62", "Hairlines, figures, the one main invitation; text on onyx only", true],
  ["Champagne", "#E4D2A8", "Softer gold text on onyx (13:1)", false],
  ["Deep gold", "#7E5F2F", "The only gold that may be text on ivory (5.2:1)", true],
  ["Ink", "#1C1A17", "Body text on ivory (15:1)", true],
] as const;

function Mark({ ivory, width }: { ivory?: boolean; width: number }) {
  return (
    <span role="img" aria-label="Citrine Capitals" className={`pv-logo ${ivory ? "pv-logo-ivory" : ""}`} style={{ width }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- print page, sized by the lockup */}
      <img src={ivory ? "/wordmark-gold-on-ivory.png" : "/wordmark-gold.png"} alt="" width={680} height={227} />
      <span aria-hidden="true" className="pv-logo-caps"><span>Capitals</span></span>
    </span>
  );
}

function Sheet({ dark, n, children }: { dark?: boolean; n?: number; children: React.ReactNode }) {
  return (
    <section className={`sheet ${dark ? "pv-dark" : ""}`}>
      {children}
      {n && <footer className="folio"><span>Citrine Capitals · The design system</span><span>{String(n).padStart(2, "0")}</span></footer>}
    </section>
  );
}

function Shot({ src, alt, ratio }: { src: string; alt: string; ratio: string }) {
  return <div className="shot" style={{ aspectRatio: ratio }}><Image src={src} alt={alt} fill sizes="270mm" className="object-cover object-top" unoptimized /></div>;
}

export default function DesignBook() {
  return (
    <main className={`pv book ${cormorant.variable}`}>
      <Sheet dark>
        <div className="cover">
          <Mark width={300} />
          <div>
            <h1 className="pv-display">The design system</h1>
            <p className="pv-display text-[var(--pv-gold)]">A private office for hotels and resorts</p>
          </div>
          <p className="small">Proposed direction · December 2026 · Photographs are samples</p>
        </div>
      </Sheet>

      <Sheet n={2}>
        <div className="two">
          <h2 className="pv-display big">Old money does not <span className="text-[var(--pv-deep-gold)]">raise its voice.</span></h2>
          <div className="principles">
            {[
              ["Quiet confidence", "Large, calm type and generous space. Nothing shouts; every line reads as a decision already made."],
              ["Inherited, not bought", "Antique gold in hairlines and figures, never as glitter. Ivory and parchment, not white. Onyx for the private rooms."],
              ["Curated, not listed", "Properties are presented one at a time, as lots in a private sale: one photograph, the name, the facts."],
              ["Unhurried", "Motion is slow and deliberate. Photographs open like a curtain; gold lines draw themselves in."],
              ["Effortless", "Acquire, Lease, Offer a property. Three choices, always in reach, on every screen."],
            ].map(([t, d]) => <div key={t}><h3 className="pv-display">{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </Sheet>

      <Sheet n={3}>
        <h2 className="pv-display mid">The palette</h2>
        <ul className="swatches">
          {palette.map(([name, hex, use, dark]) => (
            <li key={name}><span className={dark ? "chip dark" : "chip"} style={{ background: hex }} /><b className="pv-serif">{name}</b><i>{hex}</i><span>{use}</span></li>
          ))}
        </ul>
        <p className="note">Contrast is checked for every pairing. Bright gold is never used for small text on ivory (2.2:1); deep gold takes that role. Listing status keeps its own colours: jade for available, amber for under offer, garnet for sold or leased.</p>
      </Sheet>

      <Sheet n={4}>
        <div className="two">
          <div>
            <h2 className="pv-display mid">Typography</h2>
            <p className="pv-display specimen">Aa</p>
            <p className="pv-display text-[34pt] leading-none">Cormorant Garamond</p>
            <p className="pv-display mt-2 text-[16pt] text-[var(--pv-deep-gold)]">for statements, names and figures</p>
          </div>
          <div className="scale">
            <p className="pv-display text-[44pt] leading-[0.95] font-medium">Own or lease a hotel.<br /><span className="text-[var(--pv-deep-gold)]">Whole, or in part.</span></p>
            <p className="font-[family-name:var(--font-source-serif)] text-[13pt] leading-relaxed text-[var(--pv-muted-light)]">Source Serif 4 carries the reading: descriptions, terms and letters, at a size that never asks the reader to lean in.</p>
            <p className="text-[10pt]">Outfit for the interface: buttons, filters, labels and figures in tables.</p>
            <p className="pv-display pv-figure text-[26pt] text-[var(--pv-deep-gold)]">42 keys · 6.5 acres · ₹48,00,00,000</p>
          </div>
        </div>
      </Sheet>

      <Sheet n={5} dark>
        <h2 className="pv-display mid">The mark</h2>
        <div className="marks">
          <div className="mark onyx"><Mark width={190} /></div>
          <div className="mark ivory"><Mark ivory width={190} /></div>
          <div className="mark parchment"><Mark ivory width={190} /></div>
          <div className="mark"><Image src="/samples/mallorca-finca.webp" alt="" fill sizes="65mm" className="object-cover" unoptimized />{/* the logo's glow, drawn as an element: Chrome drops the pseudo-element glow in PDF output */}<span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(14_13_11/0.8),rgb(14_13_11/0.45)_50%,transparent)]" /><span className="relative"><Mark width={190} /></span></div>
        </div>
        <p className="note dim">The client&rsquo;s own wordmark, carried in gold from the master artwork and never redrawn, with an engraved edge. CAPITALS is set in Cormorant capitals between double gold rules ending in lozenges. On onyx and over photographs it carries a soft halo; on ivory and parchment, deep gold with a fine light edge, so it reads on every ground. For sign-off.</p>
      </Sheet>

      <Sheet n={6}>
        <div className="two items-center">
          <div className="glass-shot"><Image src="/specimen/glass.jpg" alt="Liquid glass card naming the property on screen" fill sizes="130mm" className="object-cover" unoptimized /></div>
          <div>
            <h2 className="pv-display mid">Liquid glass, for controls</h2>
            <p>Smoked glass with a lit top edge and a fine gold rim, floating over photographs. In Chrome it bends the image behind it like real glass. It is used only where a control floats over content: the property card in the opening, the header buttons, filters, gallery controls and the enquiry bar on phones. Cards and text stay on solid paper, so reading stays easy.</p>
            <div className="actions">
              <span className="pv-btn pv-btn-gold">Request the particulars</span>
              <span className="pv-btn pv-btn-line">Arrange a viewing</span>
            </div>
            <div className="actions">
              <span className="pv-badge pv-badge-available">Available</span><span className="pv-badge pv-badge-offer">Under offer</span><span className="pv-badge pv-badge-closed">Sold</span><span className="pv-badge pv-badge-quiet">For sale or lease</span>
            </div>
          </div>
        </div>
      </Sheet>

      <Sheet n={7}>
        <h2 className="pv-display mid">Motion</h2>
        <table className="motion">
          <tbody>
            {[
              ["Arrival", "The headline rises line by line through a soft blur; the gold rule draws in beneath it.", "1.2 s"],
              ["Photographs", "Open behind a mask like a curtain, settling from a slight scale.", "1.4 s"],
              ["Sections", "Content follows in a gentle stagger as it comes into view.", "0.8 s"],
              ["Feedback", "Buttons press, the shortlist heart fills, forms answer at once.", "under 0.4 s"],
              ["Reduced motion", "Everything still works; movement becomes a simple fade.", "always"],
            ].map(([a, b, c]) => <tr key={a}><th className="pv-display">{a}</th><td>{b}</td><td className="pv-figure">{c}</td></tr>)}
          </tbody>
        </table>
      </Sheet>

      <Sheet n={8} dark>
        <h2 className="pv-display small-h">The opening: the properties themselves, full screen, one at a time</h2>
        <Shot src="/specimen/hero-desktop.jpg" alt="Home page opening on a laptop" ratio="16 / 10" />
      </Sheet>

      <Sheet n={9}>
        <h2 className="pv-display small-h">The current selection, presented as lots</h2>
        <Shot src="/specimen/selection.jpg" alt="The current selection" ratio="1440 / 940" />
      </Sheet>

      <Sheet n={10}>
        <h2 className="pv-display small-h">A property, set out as particulars</h2>
        <Shot src="/specimen/particulars.jpg" alt="A property presented as particulars" ratio="1440 / 940" />
      </Sheet>

      <Sheet n={11}>
        <h2 className="pv-display small-h">On a phone</h2>
        <div className="phones">
          {["phone-hero", "phone-selection", "phone-particulars"].map((p) => <div key={p} className="phone"><Image src={`/specimen/${p}.jpg`} alt="" fill sizes="70mm" className="object-cover object-top" unoptimized /></div>)}
        </div>
      </Sheet>

      <Sheet dark>
        <div className="cover">
          <Mark width={240} />
          <div>
            <h2 className="pv-display mid">For your approval</h2>
            <ul className="asks">
              <li>The gold mark and the CAPITALS setting</li>
              <li>The palette and typography</li>
              <li>The opening statement, &ldquo;Own or lease a hotel. Whole, or in part.&rdquo;, and offering shares in a property</li>
            </ul>
          </div>
          <p className="small">On approval, every page of the site is rebuilt in this direction.</p>
        </div>
      </Sheet>
    </main>
  );
}
