/**
 * Costanti Meta condivise tra il Pixel (browser) e la Conversions API (server).
 * Il Pixel ID non è un segreto; il token di accesso sta solo nella variabile d'ambiente
 * META_CAPI_ACCESS_TOKEN su Vercel e non finisce mai nel codice del browser.
 */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1089532997175807";

/** Versione della Graph API usata dalla Conversions API (modificabile da Vercel senza toccare il codice). */
export const META_GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v25.0";

/** Eventi che il sito può inviare al server. Qualsiasi altro nome viene scartato. */
export const ALLOWED_META_EVENTS = ["PageView", "Contact", "InitiateCheckout", "Lead"] as const;
export type MetaEventName = (typeof ALLOWED_META_EVENTS)[number];
