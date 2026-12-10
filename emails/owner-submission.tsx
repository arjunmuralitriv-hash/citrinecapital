// Tells Citrine's team an owner has sent a property. Neutral like the site; only what the owner wrote, nothing added.
import { Body, Button, Container, Head, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";

const ink = "#1B1B1B";
const muted = "#6B6B6B";

export default function OwnerSubmissionEmail({ site, owner, lines, photos }: {
  site: string; owner: string; lines: [string, string][]; photos: number;
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{owner} sent a property to list with Citrine.</Preview>
      <Body style={{ background: "#F5F5F5", fontFamily: "Helvetica, Arial, sans-serif", color: ink, margin: 0, padding: "32px 0" }}>
        <Container style={{ background: "#FFFFFF", maxWidth: 520, padding: 32, borderRadius: 12 }}>
          <Img src={`${site}/logo.png`} width={124} height={56} alt="Citrine Capitals" />
          <Text style={{ fontSize: 20, margin: "28px 0 8px" }}>A new property from an owner</Text>
          {lines.map(([k, v]) => (
            <Text key={k} style={{ fontSize: 15, lineHeight: "22px", margin: "0 0 6px" }}>
              <span style={{ color: muted }}>{k}: </span>{v}
            </Text>
          ))}
          <Text style={{ fontSize: 15, lineHeight: "22px", margin: "0 0 6px" }}>
            <span style={{ color: muted }}>Photos: </span>{photos || "none"}
          </Text>
          <Section style={{ margin: "24px 0" }}>
            <Button href={`${site}/admin`} style={{ background: ink, color: "#FFFFFF", borderRadius: 999, padding: "14px 24px", fontSize: 15, fontWeight: 500 }}>
              Open the back office
            </Button>
          </Section>
          <Hr style={{ borderColor: "#E5E5E5" }} />
          <Text style={{ fontSize: 13, lineHeight: "20px", color: muted }}>Sent from the List your property form on the website.</Text>
        </Container>
      </Body>
    </Html>
  );
}
