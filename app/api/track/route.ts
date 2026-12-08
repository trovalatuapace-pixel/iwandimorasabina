import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { ALLOWED_META_EVENTS, META_GRAPH_VERSION, META_PIXEL_ID, type MetaEventName } from "@/lib/meta";

/**
 * Meta Conversions API (invio lato server degli eventi del sito).
 *
 * Il browser invia qui lo stesso evento del Pixel con lo stesso event_id: Meta lo conta una volta sola
 * (deduplicazione). Il browser chiama questa rotta solo dopo il consenso «Marketing» del banner cookie
 * (vedi components/site/MetaPixel.tsx), quindi senza consenso non parte nulla.
 *
 * Variabili d'ambiente (Vercel, Production):
 * - META_CAPI_ACCESS_TOKEN: token generato in Events Manager > Pixel > Impostazioni > Conversions API
 * - META_CAPI_TEST_EVENT_CODE (facoltativa): codice della scheda «Test eventi», solo durante i test
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

function hashEmail(v: unknown) {
  if (typeof v !== "string") return undefined;
  const e = v.trim().toLowerCase();
  return e && e.length <= 254 && e.includes("@") ? sha256(e) : undefined;
}

/** Telefono in formato internazionale solo cifre (cellulare italiano senza prefisso: aggiunge 39). */
function hashPhone(v: unknown) {
  if (typeof v !== "string") return undefined;
  let d = v.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10 && d.startsWith("3")) d = "39" + d;
  return d.length >= 8 && d.length <= 15 ? sha256(d) : undefined;
}

function cookie(header: string | null, name: string) {
  if (!header) return undefined;
  const m = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}

/** Accetta solo richieste che arrivano dal sito stesso (evita che altri mandino eventi finti). */
function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ ok: false, reason: "not_configured" });
  if (!sameSite(req)) return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });

  try {
    const body = (await req.json()) as {
      event?: string;
      eventId?: string;
      url?: string;
      contentName?: string;
      email?: string;
      phone?: string;
    };

    const event = body.event as MetaEventName;
    if (!ALLOWED_META_EVENTS.includes(event)) return NextResponse.json({ ok: false, reason: "bad_event" });
    const eventId = typeof body.eventId === "string" && body.eventId.length <= 100 ? body.eventId : undefined;
    if (!eventId) return NextResponse.json({ ok: false, reason: "bad_event_id" });

    const cookies = req.headers.get("cookie");
    const forwarded = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const em = hashEmail(body.email);
    const ph = hashPhone(body.phone);

    const data: Record<string, unknown> = {
      event_name: event,
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: "website",
      event_source_url: typeof body.url === "string" ? body.url.slice(0, 500) : undefined,
      user_data: {
        em: em ? [em] : undefined,
        ph: ph ? [ph] : undefined,
        fbp: cookie(cookies, "_fbp"),
        fbc: cookie(cookies, "_fbc"),
        client_ip_address: forwarded || undefined,
        client_user_agent: req.headers.get("user-agent") || undefined,
      },
    };
    if (typeof body.contentName === "string" && body.contentName) {
      data.custom_data = { content_name: body.contentName.slice(0, 100) };
    }

    const payload: Record<string, unknown> = { data: [data] };
    const testCode = process.env.META_CAPI_TEST_EVENT_CODE;
    if (testCode) payload.test_event_code = testCode;

    const r = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
    );
    const out = (await r.json().catch(() => ({}))) as { events_received?: number; error?: { message?: string; code?: number } };
    // Non restituiamo mai il token; in caso di errore mostriamo solo codice e messaggio di Meta.
    return NextResponse.json({ ok: r.ok, events_received: out.events_received, error: out.error ? { code: out.error.code, message: out.error.message } : undefined });
  } catch {
    // Un errore di tracciamento non deve mai bloccare chi sta contattando la struttura.
    return NextResponse.json({ ok: false });
  }
}
