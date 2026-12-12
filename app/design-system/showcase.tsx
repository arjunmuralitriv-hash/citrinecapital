"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Toaster } from "@/components/ui/sonner";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { SettingBar } from "@/components/search/setting-bar";
import { SETTINGS, type Setting } from "@/lib/search";
import { StatusBadge } from "@/components/brand/status-badge";
import { ListingCard, ListingGrid, type ListingCardProps } from "@/components/brand/listing-card";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { EmptyState } from "@/components/brand/empty-state";
import { Section } from "@/components/brand/section";
import { LISTING_STATUSES } from "@/lib/status";

// Sample data for the style guide only: clearly fictional, never shown on the public site.
const SAMPLE: ListingCardProps[] = [
  { href: "#", title: "Sample beach resort", place: "Sample region, Country", keys: 42, mode: "buy", price: { amount: 1250000000, currency: "INR" }, status: "live", image: { src: "/samples/goa-villa.webp", alt: "AI-generated sample image: a villa hotel around a pool" } },
  { href: "#", title: "Sample hill hotel", place: "Sample region, Country", keys: 18, mode: "lease", price: { amount: 350000, currency: "INR", period: "month" }, status: "under_offer", image: { src: "/samples/mallorca-finca.webp", alt: "AI-generated sample image: a stone country hotel among olive trees" } },
  { href: "#", title: "A sample resort with a very long name that has to wrap across lines", place: "A long sample region name, Another country", keys: 120, mode: "buy", price: { amount: 4800000, currency: "MYR" }, status: "sold" },
];

const SWATCHES = [
  ["--surface-page", "Page"], ["--surface-subtle", "Subtle band"], ["--border-subtle", "Line subtle"], ["--border-default", "Line"],
  ["--text-muted", "Text muted"], ["--text-secondary", "Text secondary"], ["--text-primary", "Ink"], ["--color-ink-950", "Ink 950"],
] as const;

const TYPE = [
  ["font-display text-display", "Display", "Hotels and resorts to buy or lease"],
  ["font-heading text-h1", "H1", "A resort by the sea"],
  ["font-heading text-h2", "H2", "Key facts"],
  ["font-heading text-h3", "H3", "Lease terms"],
  ["font-heading text-h4", "H4", "Location"],
  ["font-body text-body-lg", "Body large", "Every listing holds what a serious buyer needs before a call."],
  ["font-body text-body", "Body", "Photographs carry the colour; the interface stays neutral and calm."],
  ["font-ui text-ui", "UI", "Request a viewing"],
] as const;

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24 border-t border-line-subtle pt-10 first:border-t-0 first:pt-0">
      <h2 className="mb-6 font-heading text-h3">{title}</h2>
      {children}
    </div>
  );
}

function ButtonRow({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      {inverse ? (
        <Button variant="inverse">Enquire</Button>
      ) : (
        <>
          <Button>Enquire</Button>
          <Button variant="secondary">Request documents</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="link">View all listings</Button>
          <Button size="sm">Small</Button>
          <Button variant="secondary" size="icon" aria-label="Filters"><SlidersHorizontalIcon /></Button>
          <Button disabled>Disabled</Button>
        </>
      )}
    </div>
  );
}

export function Showcase() {
  const [mode, setMode] = useState<Mode>("buy");
  const [keys, setKeys] = useState([20, 80]);
  const [setting, setSetting] = useState<Setting[]>();
  return (
    <TooltipProvider>
      <Toaster />
      <main>
        <Section>
          <h1 className="font-display text-display">Design system</h1>
          <p className="mt-4 max-w-2xl font-body text-body-lg text-fg-secondary">
            The hotel site&rsquo;s neutral system: white, greys and ink, colourless glass, Newsreader, Source Serif and Outfit, with shadcn/ui restyled to match.{" "}
            <Link href="/design-system/admin" className="text-link">See the admin screens</Link>
          </p>
        </Section>

        <Section tone="white" className="pt-0 lg:pt-0">
          <div className="grid gap-16">
            <Block id="colour" title="Colour">
              <ul data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr))]">
                {SWATCHES.map(([v, name]) => (
                  <li key={v} className="min-w-0">
                    <div className="h-20 rounded-lg ring-1 ring-black/10" style={{ background: `var(${v})` }} />
                    <p className="mt-2 font-ui text-ui font-medium">{name}</p>
                    <p className="font-ui text-[13px] text-fg-muted [overflow-wrap:anywhere]">{v}</p>
                  </li>
                ))}
              </ul>
            </Block>

            <Block id="type" title="Type">
              <dl data-no-overlap className="grid gap-6">
                {TYPE.map(([cls, name, sample]) => (
                  <div key={name} className="grid gap-1 md:grid-cols-[8rem_minmax(0,1fr)] md:items-baseline md:gap-6">
                    <dt className="font-ui text-ui text-fg-muted">{name}</dt>
                    <dd className={cls}>{sample}</dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="buttons" title="Buttons">
              <div className="grid gap-6">
                <ButtonRow />
                <div className="rounded-card bg-surface-subtle p-[min(1.5rem,4vw)]"><ButtonRow /></div>
                <div className="on-photo relative overflow-hidden rounded-card p-[min(1.5rem,4vw)]">
                  <Image src="/samples/desert-camp.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" />
                  <ButtonRow />
                </div>
                <EnquiryCard title="Thinking of selling or leasing?" body="Tell us about your hotel or resort. We reply within two working days." action={<ButtonRow inverse />} />
              </div>
            </Block>

            <Block id="forms" title="Forms">
              <form className="grid max-w-3xl gap-8" onSubmit={(e) => e.preventDefault()}>
                <FieldGroup className="grid gap-6 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="ds-name">Full name</FieldLabel>
                    <Input id="ds-name" autoComplete="name" />
                  </Field>
                  <Field data-invalid="true">
                    <FieldLabel htmlFor="ds-email">Email</FieldLabel>
                    <Input id="ds-email" type="email" aria-invalid="true" defaultValue="name@" aria-describedby="ds-email-error" />
                    <FieldError id="ds-email-error" errors={[{ message: "Enter an email address like name@example.com" }]} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ds-country">Country</FieldLabel>
                    <Select>
                      <SelectTrigger id="ds-country"><SelectValue placeholder="Choose a country" /></SelectTrigger>
                      <SelectContent>
                        {["India", "Malaysia", "Spain", "Maldives"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ds-small">Small input</FieldLabel>
                    <Input id="ds-small" data-size="sm" placeholder="44 px" />
                  </Field>
                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="ds-msg">Message</FieldLabel>
                    <Textarea id="ds-msg" />
                    <FieldDescription>What you are looking for, and when.</FieldDescription>
                  </Field>
                  <Field className="md:col-span-2">
                    <FieldLabel>Keys: {keys[0]} to {keys[1]}</FieldLabel>
                    <Slider value={keys} onValueChange={setKeys} min={0} max={300} step={5} aria-label="Keys range" />
                  </Field>
                </FieldGroup>
                <RadioGroup defaultValue="investor" aria-label="I am" className="flex flex-wrap gap-6">
                  {["investor", "operator", "broker"].map((r) => (
                    <div key={r} className="flex items-center gap-2"><RadioGroupItem id={`ds-${r}`} value={r} /><Label htmlFor={`ds-${r}`} className="capitalize">{r}</Label></div>
                  ))}
                </RadioGroup>
                <div className="flex flex-wrap gap-8">
                  <div className="flex items-center gap-2"><Checkbox id="ds-terms" /><Label htmlFor="ds-terms">I agree to the privacy notice</Label></div>
                  <div className="flex items-center gap-2"><Switch id="ds-alerts" /><Label htmlFor="ds-alerts">Email me new listings</Label></div>
                </div>
                <div><Button type="submit">Send enquiry</Button></div>
              </form>
            </Block>

            <Block id="overlays" title="Overlays">
              <div className="flex flex-wrap gap-3">
                <Dialog>
                  <DialogTrigger asChild><Button variant="secondary">Dialog</Button></DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Request a viewing</DialogTitle><DialogDescription>Pick a few dates that suit you.</DialogDescription></DialogHeader>
                    <DialogFooter><Button>Send</Button></DialogFooter>
                  </DialogContent>
                </Dialog>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="secondary">Confirm dialog</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Archive this listing?</AlertDialogTitle><AlertDialogDescription>It leaves the public site. You can restore it later.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction>Archive listing</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Sheet>
                  <SheetTrigger asChild><Button variant="secondary">Sheet</Button></SheetTrigger>
                  <SheetContent className="p-6"><SheetHeader className="p-0"><SheetTitle>Filters</SheetTitle><SheetDescription>Narrow the listings.</SheetDescription></SheetHeader></SheetContent>
                </Sheet>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="secondary">Menu <ChevronDownIcon /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Sort by</DropdownMenuLabel><DropdownMenuSeparator />
                    <DropdownMenuItem>Newest</DropdownMenuItem><DropdownMenuItem>Price</DropdownMenuItem><DropdownMenuItem>Keys</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Popover>
                  <PopoverTrigger asChild><Button variant="secondary">Popover</Button></PopoverTrigger>
                  <PopoverContent>Prices are shown in the listing&rsquo;s own currency.</PopoverContent>
                </Popover>
                <Tooltip>
                  <TooltipTrigger asChild><Button variant="secondary">Tooltip</Button></TooltipTrigger>
                  <TooltipContent>Keys are the number of rooms</TooltipContent>
                </Tooltip>
                <Button variant="secondary" onClick={() => toast.success("Enquiry sent")}>Toast</Button>
              </div>
            </Block>

            <Block id="navigation" title="Navigation">
              <div className="grid gap-8">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem><BreadcrumbLink href="#">Buy</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
                    <BreadcrumbItem><BreadcrumbLink href="#">Country</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
                    <BreadcrumbItem><BreadcrumbPage>Sample beach resort</BreadcrumbPage></BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
                <Tabs defaultValue="details" className="max-w-xl">
                  <TabsList><TabsTrigger value="details">Details</TabsTrigger><TabsTrigger value="terms">Terms</TabsTrigger><TabsTrigger value="media">Media</TabsTrigger></TabsList>
                  <TabsContent value="details" className="pt-4 font-body">Facts about the property.</TabsContent>
                  <TabsContent value="terms" className="pt-4 font-body">Sale and lease terms.</TabsContent>
                  <TabsContent value="media" className="pt-4 font-body">Photos and documents.</TabsContent>
                </Tabs>
                <Accordion type="single" collapsible className="max-w-xl">
                  <AccordionItem value="a"><AccordionTrigger>How does confidential access work?</AccordionTrigger><AccordionContent>You accept the NDA, our team approves the request, and a link opens with a code sent to your email.</AccordionContent></AccordionItem>
                  <AccordionItem value="b"><AccordionTrigger>Can I list a property that is not a hotel?</AccordionTrigger><AccordionContent>No. Citrine deals only in hotels and resorts.</AccordionContent></AccordionItem>
                </Accordion>
              </div>
            </Block>

            <Block id="brand" title="Brand components">
              <div className="grid gap-10">
                <ModeSwitch value={mode} onChange={setMode} />
                <div>
                  <h3 className="mb-4 font-ui text-ui text-fg-muted">Browse by setting: every setting, scrolls sideways when it runs out of room</h3>
                  <SettingBar selected={setting} onChange={setSetting} options={SETTINGS.map((value) => ({ value, count: 1 }))} />
                </div>
                <ul data-no-overlap className="flex flex-wrap gap-2">
                  {LISTING_STATUSES.map((s) => <li key={s}><StatusBadge status={s} /></li>)}
                </ul>
                <div>
                  <h3 className="mb-4 font-ui text-ui text-fg-muted">One listing</h3>
                  <ListingGrid><ListingCard {...SAMPLE[0]} /></ListingGrid>
                </div>
                <div>
                  <h3 className="mb-4 font-ui text-ui text-fg-muted">Three listings, one with a long name and no photo</h3>
                  <ListingGrid>{SAMPLE.map((l) => <ListingCard key={l.title} {...l} />)}</ListingGrid>
                </div>
                <div className="rounded-card bg-surface-subtle px-[min(1.5rem,4vw)]">
                  <EmptyState
                    title="New hotels and resorts are coming"
                    body="There are no listings to buy right now. Tell us what you are looking for and we will write when one fits."
                    actions={<><Button>Register your interest</Button><Button variant="secondary">List your property</Button></>}
                  />
                </div>
              </div>
            </Block>
          </div>
        </Section>
      </main>
    </TooltipProvider>
  );
}
