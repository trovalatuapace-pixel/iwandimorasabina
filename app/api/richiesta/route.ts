import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Salva una richiesta di preventivo nel database Notion "Richieste preventivo".
 * Il token resta solo sul server (NOTION_TOKEN su Vercel). Se manca, la route non fa nulla
 * e il modulo continua a funzionare come prima (apre WhatsApp / email).
 */
const NOTION_DB_ID = process.env.NOTION_REQUESTS_DB_ID || "430650a97da88124a10ec2612e9a0f20";
const LANGS = ["it", "en", "de", "fr"];

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const text = (v: string) => (v ? [{ type: "text", text: { content: v } }] : []);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function POST(req: Request) {
  const token = process.env.NOTION_TOKEN;
  if (!token) return NextResponse.json({ ok: false, reason: "not_configured" });

  // Solo richieste dal sito stesso
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ ok: false }, { status: 403 });
    } catch {
      return NextResponse.json({ ok: false }, { status: 403 });
    }
  }

  try {
    const b = await req.json();
    const firstName = clip(b.firstName, 80);
    const lastName = clip(b.lastName, 80);
    const phone = clip(b.phone, 40);
    const email = clip(b.email, 120);
    const arrival = clip(b.arrival, 10);
    const departure = clip(b.departure, 10);
    const rooms = clip(b.rooms, 600);
    const message = clip(b.message, 1800);
    const lang = clip(b.lang, 2).toLowerCase();
    const guests = Math.max(0, Math.min(40, Number(b.guests) || 0));

    if (!firstName || !email.includes("@") || !phone) {
      return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
    }

    const properties: Record<string, unknown> = {
      Nome: { title: text(firstName) },
      Cognome: { rich_text: text(lastName) },
      Stato: { select: { name: "Nuova" } },
      Telefono: { phone_number: phone },
      Email: { email },
      "Camere richieste": { rich_text: text(rooms) },
      Messaggio: { rich_text: text(message) },
    };
    if (isDate(arrival)) properties.Arrivo = { date: { start: arrival } };
    if (isDate(departure)) properties.Partenza = { date: { start: departure } };
    if (guests > 0) properties.Persone = { number: guests };
    if (LANGS.includes(lang)) properties.Lingua = { select: { name: lang.toUpperCase() } };

    const res = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ parent: { database_id: NOTION_DB_ID }, properties }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json({ ok: false, error: { code: err.code, message: err.message } });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
