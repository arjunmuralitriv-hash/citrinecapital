// The sign-in link for staff. Neutral like the site: white, ink and greys; the logo is the only colour.
import { Body, Button, Container, Head, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";

const ink = "#1B1B1B";
const muted = "#6B6B6B";

export default function SignInEmail({ url, site = "https://localhost:3000" }: { url: string; site?: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Your sign-in link for Citrine Capitals. It works once, for 15 minutes.</Preview>
      <Body style={{ background: "#F5F5F5", fontFamily: "Helvetica, Arial, sans-serif", color: ink, margin: 0, padding: "32px 0" }}>
        <Container style={{ background: "#FFFFFF", maxWidth: 480, padding: 32, borderRadius: 12 }}>
          <Img src={`${site}/logo.png`} width={124} height={56} alt="Citrine Capitals" />
          <Text style={{ fontSize: 20, margin: "28px 0 8px" }}>Sign in to the back office</Text>
          <Text style={{ fontSize: 15, lineHeight: "22px", margin: 0 }}>
            Use the button below to sign in. The link works once and expires in 15 minutes.
          </Text>
          <Section style={{ margin: "24px 0" }}>
            <Button href={url} style={{ background: ink, color: "#FFFFFF", borderRadius: 999, padding: "14px 24px", fontSize: 15, fontWeight: 500 }}>
              Sign in
            </Button>
          </Section>
          <Hr style={{ borderColor: "#E5E5E5" }} />
          <Text style={{ fontSize: 13, lineHeight: "20px", color: muted }}>
            If you did not ask to sign in, you can ignore this email; nobody can use it without access to your inbox.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
