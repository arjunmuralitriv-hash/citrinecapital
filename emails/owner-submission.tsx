// Tells Citrine's team someone wrote through the site (an owner's property, an enquiry). Neutral like the site; only what they wrote.
import { Body, Button, Container, Head, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";

const ink = "#1B1B1B";
const muted = "#6B6B6B";

export default function OwnerSubmissionEmail({ site, owner, lines, photos, heading = "A new property from an owner", preview = `${owner} sent a property to list with Citrine.`, from = "the List your property form" }: {
  site: string; owner: string; lines: [string, string][]; photos?: number; heading?: string; preview?: string; from?: string;
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ background: "#F5F5F5", fontFamily: "Helvetica, Arial, sans-serif", color: ink, margin: 0, padding: "32px 0" }}>
        <Container style={{ background: "#FFFFFF", maxWidth: 520, padding: 32, borderRadius: 12 }}>
          <Img src={`${site}/logo.png`} width={124} height={56} alt="Citrine Capitals" />
          <Text style={{ fontSize: 20, margin: "28px 0 8px" }}>{heading}</Text>
          {lines.map(([k, v]) => (
            <Text key={k} style={{ fontSize: 15, lineHeight: "22px", margin: "0 0 6px" }}>
              <span style={{ color: muted }}>{k}: </span>{v}
            </Text>
          ))}
          {photos !== undefined && (
            <Text style={{ fontSize: 15, lineHeight: "22px", margin: "0 0 6px" }}>
              <span style={{ color: muted }}>Photos: </span>{photos || "none"}
            </Text>
          )}
          <Section style={{ margin: "24px 0" }}>
            <Button href={`${site}/admin`} style={{ background: ink, color: "#FFFFFF", borderRadius: 999, padding: "14px 24px", fontSize: 15, fontWeight: 500 }}>
              Open the back office
            </Button>
          </Section>
          <Hr style={{ borderColor: "#E5E5E5" }} />
          <Text style={{ fontSize: 13, lineHeight: "20px", color: muted }}>Sent from {from} on the website.</Text>
        </Container>
      </Body>
    </Html>
  );
}
