"use client";

import { useEffect, useState } from "react";

type L = "it" | "en" | "de" | "fr";

/** Valido fino al 31 marzo 2027 compreso. */
const VALID_UNTIL = new Date(2027, 2, 31, 23, 59, 59);

const T = {
  it: {
    eyebrow: "Grazie di cuore",
    title: "Grazie per essere stato nostro ospite",
    lead: "Se ti sei trovato bene, una recensione su Google ci aiuta tantissimo: ci vuole un minuto.",
    review: "Lascia la recensione su Google",
    giftTitle: "Un regalo per il tuo prossimo soggiorno",
    gift: "10% di sconto",
    giftText: "prenotando direttamente con noi, senza passare dai portali.",
    code: "Il tuo codice",
    copy: "Copia il codice",
    copied: "Copiato",
    until: "Valido fino al 31 marzo 2027",
    expired: "Questo codice è scaduto il 31 marzo 2027",
    how: "Come usarlo: scrivici su WhatsApp con le date che ti interessano e indica il codice.",
    book: "Prenota su WhatsApp",
    msg: (code: string, name: string) => `Ciao! Vorrei prenotare ${name} e usare il codice sconto ${code}. Le date che mi interessano sono: `,
    note: "Lo sconto non è cumulabile con altre offerte e vale solo per prenotazioni dirette.",
  },
  en: {
    eyebrow: "Thank you",
    title: "Thank you for staying with us",
    lead: "If you enjoyed your stay, a Google review helps us a lot. It takes one minute.",
    review: "Leave a Google review",
    giftTitle: "A gift for your next stay",
    gift: "10% off",
    giftText: "when you book directly with us, without going through booking portals.",
    code: "Your code",
    copy: "Copy code",
    copied: "Copied",
    until: "Valid until 31 March 2027",
    expired: "This code expired on 31 March 2027",
    how: "How to use it: message us on WhatsApp with your dates and mention the code.",
    book: "Book on WhatsApp",
    msg: (code: string, name: string) => `Hello! I would like to book ${name} and use the discount code ${code}. My dates are: `,
    note: "Cannot be combined with other offers. Direct bookings only.",
  },
  de: {
    eyebrow: "Herzlichen Dank",
    title: "Danke, dass Sie bei uns zu Gast waren",
    lead: "Wenn es Ihnen gefallen hat, hilft uns eine Google-Bewertung sehr. Das dauert nur eine Minute.",
    review: "Google-Bewertung abgeben",
    giftTitle: "Ein Geschenk für Ihren nächsten Aufenthalt",
    gift: "10 % Rabatt",
    giftText: "bei direkter Buchung bei uns, ohne Buchungsportale.",
    code: "Ihr Code",
    copy: "Code kopieren",
    copied: "Kopiert",
    until: "Gültig bis 31. März 2027",
    expired: "Dieser Code ist am 31. März 2027 abgelaufen",
    how: "So geht es: Schreiben Sie uns per WhatsApp Ihre Reisedaten und nennen Sie den Code.",
    book: "Per WhatsApp buchen",
    msg: (code: string, name: string) => `Hallo! Ich möchte ${name} buchen und den Rabattcode ${code} nutzen. Meine Reisedaten: `,
    note: "Nicht mit anderen Angeboten kombinierbar. Nur für Direktbuchungen.",
  },
  fr: {
    eyebrow: "Merci de tout cœur",
    title: "Merci d'avoir séjourné chez nous",
    lead: "Si vous avez passé un bon séjour, un avis Google nous aide beaucoup. Cela prend une minute.",
    review: "Laisser un avis sur Google",
    giftTitle: "Un cadeau pour votre prochain séjour",
    gift: "10 % de réduction",
    giftText: "en réservant directement chez nous, sans passer par les plateformes.",
    code: "Votre code",
    copy: "Copier le code",
    copied: "Copié",
    until: "Valable jusqu'au 31 mars 2027",
    expired: "Ce code a expiré le 31 mars 2027",
    how: "Comment l'utiliser : écrivez-nous sur WhatsApp avec vos dates et indiquez le code.",
    book: "Réserver sur WhatsApp",
    msg: (code: string, name: string) => `Bonjour ! Je souhaite réserver ${name} avec le code de réduction ${code}. Mes dates : `,
    note: "Non cumulable avec d'autres offres. Réservations directes uniquement.",
  },
} as const;

export default function GrazieClient({
  name,
  code,
  reviewUrl,
  whatsapp,
  theme,
}: {
  name: string;
  code: string;
  reviewUrl: string;
  whatsapp: string;
  theme: { bg: string; card: string; text: string; muted: string; accent: string; accentText: string; line: string };
}) {
  const [lang, setLang] = useState<L>("it");
  const [copied, setCopied] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const n = (navigator.language || "it").slice(0, 2).toLowerCase();
    if (n === "en" || n === "de" || n === "fr" || n === "it") setLang(n);
    else setLang("en");
    setExpired(new Date() > VALID_UNTIL);
  }, []);

  const t = T[lang];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <main className="min-h-screen px-5 py-10" style={{ background: theme.bg, color: theme.text }}>
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <span className="font-serif text-lg tracking-wide">{name}</span>
          <div className="flex gap-2 text-xs uppercase tracking-widest">
            {(["it", "en", "de", "fr"] as L[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-label={l}
                style={{ color: l === lang ? theme.accent : theme.muted, borderBottom: l === lang ? `1px solid ${theme.accent}` : "1px solid transparent" }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs uppercase tracking-[0.25em]" style={{ color: theme.accent }}>{t.eyebrow}</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight">{t.title}</h1>
        <p className="mt-4 leading-relaxed" style={{ color: theme.muted }}>{t.lead}</p>

        <a href={reviewUrl} target="_blank" rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-2 rounded-full px-6 py-4 text-center text-sm font-medium uppercase tracking-widest"
          style={{ background: theme.accent, color: theme.accentText }}>
          <span aria-hidden="true">★★★★★</span> {t.review}
        </a>

        <section className="mt-10 rounded-2xl p-6" style={{ background: theme.card, border: `1px solid ${theme.line}` }}>
          <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.accent }}>{t.giftTitle}</p>
          <p className="mt-3 font-serif text-4xl">{t.gift}</p>
          <p className="mt-2 leading-relaxed" style={{ color: theme.muted }}>{t.giftText}</p>

          <div className="mt-6 rounded-xl p-4 text-center" style={{ border: `1px dashed ${theme.accent}` }}>
            <p className="text-xs uppercase tracking-widest" style={{ color: theme.muted }}>{t.code}</p>
            <p className="mt-1 font-serif text-3xl tracking-[0.15em]" style={{ opacity: expired ? 0.4 : 1 }}>{code}</p>
            <p className="mt-2 text-sm" style={{ color: expired ? "#e07a6a" : theme.muted }}>{expired ? t.expired : t.until}</p>
            {!expired && (
              <button onClick={copy} className="mt-3 text-sm underline underline-offset-4" style={{ color: theme.accent }}>
                {copied ? t.copied : t.copy}
              </button>
            )}
          </div>

          {!expired && (
            <>
              <p className="mt-5 text-sm leading-relaxed" style={{ color: theme.muted }}>{t.how}</p>
              <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(t.msg(code, name))}`} target="_blank" rel="noopener noreferrer"
                className="mt-4 block rounded-full border px-6 py-3 text-center text-sm uppercase tracking-widest"
                style={{ borderColor: theme.accent, color: theme.accent }}>
                {t.book}
              </a>
            </>
          )}
          <p className="mt-4 text-xs" style={{ color: theme.muted }}>{t.note}</p>
        </section>
      </div>
    </main>
  );
}
