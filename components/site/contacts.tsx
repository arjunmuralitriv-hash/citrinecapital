import { siteContacts } from "@/lib/site-settings";

/** Call, WhatsApp, email and address from Settings, beside a form; each is left out while it is empty, and the box when all are. */
export async function Contacts({ title = "Rather talk first?", whatsapp = "Hello, I'd like to talk to Citrine." }: { title?: string; whatsapp?: string }) {
  const c = await siteContacts();
  const wa = c.whatsapp?.replace(/\D/g, "");
  if (!c.phone && !wa && !c.email && !c.address) return null;
  return (
    <aside className="min-w-0 rounded-card bg-surface-subtle p-6 [flex:1_1_min(100%,18rem)] lg:sticky lg:top-24">
      <h2 className="font-heading text-h4">{title}</h2>
      <ul data-no-overlap className="mt-4 grid gap-3 font-ui text-ui">
        {c.phone && <li><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="text-link [overflow-wrap:anywhere]">Call {c.phone}</a></li>}
        {wa && <li><a href={`https://wa.me/${wa}?text=${encodeURIComponent(whatsapp)}`} className="text-link">WhatsApp us</a></li>}
        {c.email && <li><a href={`mailto:${c.email}`} className="text-link [overflow-wrap:anywhere]">{c.email}</a></li>}
        {c.address && <li><address className="whitespace-pre-line text-fg-secondary not-italic [overflow-wrap:anywhere]">{c.address}</address></li>}
      </ul>
    </aside>
  );
}
