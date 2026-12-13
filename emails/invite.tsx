// The invitation to the back office. Neutral like the site: white, ink and greys; the logo is the only colour.
import { Body, Button, Container, Head, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";

const ink = "#1B1B1B";
const muted = "#6B6B6B";

export default function InviteEmail({ site = "https://localhost:3000", by = "An Admin", role = "an Agent" }: { site?: string; by?: string; role?: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>You are invited to the Citrine Capitals back office.</Preview>
      <Body style={{ background: "#F5F5F5", fontFamily: "Helvetica, Arial, sans-serif", color: ink, margin: 0, padding: "32px 0" }}>
        <Container style={{ background: "#FFFFFF", maxWidth: 480, padding: 32, borderRadius: 12 }}>
          <Img src={`${site}/logo.png`} width={124} height={56} alt="Citrine Capitals" />
          <Text style={{ fontSize: 20, margin: "28px 0 8px" }}>You are invited to the back office</Text>
          <Text style={{ fontSize: 15, lineHeight: "22px", margin: 0 }}>
            {by} has invited you to the Citrine Capitals back office as {role}. Open the sign-in page and type this email
            address; we then email you a sign-in link. The invitation lasts 7 days.
          </Text>
          <Section style={{ margin: "24px 0" }}>
            <Button href={`${site}/sign-in`} style={{ background: ink, color: "#FFFFFF", borderRadius: 999, padding: "14px 24px", fontSize: 15, fontWeight: 500 }}>
              Open the sign-in page
            </Button>
          </Section>
          <Hr style={{ borderColor: "#E5E5E5" }} />
          <Text style={{ fontSize: 13, lineHeight: "20px", color: muted }}>
            If you were not expecting this, you can ignore it; nobody can sign in as you without access to your inbox.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
