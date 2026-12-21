import type { Metadata } from "next";
import GrazieClient from "@/components/GrazieClient";
import { contacts } from "@/lib/site";

export const metadata: Metadata = {
  title: "Grazie | Dimora Pangea",
  robots: { index: false, follow: false },
};

const REVIEW_URL =
  process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ||
  "https://www.google.com/maps/search/?api=1&query=Dimora+Pangea+Via+Roma+33A+Montopoli+di+Sabina";

export default function Page() {
  return (
    <GrazieClient
      name="Dimora Pangea"
      code="PANGEA10"
      reviewUrl={REVIEW_URL}
      whatsapp={contacts.whatsapp}
      theme={{ bg: "#140f0a", card: "#241a10", text: "#faf6f0", muted: "#d9c9ae", accent: "#d0ac78", accentText: "#140f0a", line: "#4a3019" }}
    />
  );
}
