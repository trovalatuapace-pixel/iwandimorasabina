"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/translations";

const ui: Record<Lang, { close: string; prev: string; next: string; open: string }> = {
  it: { close: "Chiudi", prev: "Foto precedente", next: "Foto successiva", open: "Ingrandisci foto" },
  en: { close: "Close", prev: "Previous photo", next: "Next photo", open: "Enlarge photo" },
  de: { close: "Schließen", prev: "Vorheriges Foto", next: "Nächstes Foto", open: "Foto vergrößern" },
  fr: { close: "Fermer", prev: "Photo précédente", next: "Photo suivante", open: "Agrandir la photo" },
};

/**
 * Foto cliccabili con carosello a schermo intero (lightbox):
 * frecce, tastiera (← → Esc), swipe da telefono, contatore.
 * Il pulsante "foto principale" e la griglia della galleria condividono
 * la stessa lista, così si scorre tutto di fila.
 */
export function RoomLightbox({
  photos,
  name,
  lang,
  openAt,
  onClose,
}: {
  photos: string[];
  name: string;
  lang: Lang;
  openAt: number;
  onClose: () => void;
}) {
  const t = ui[lang];
  const [i, setI] = useState(openAt);
  const startX = useRef<number | null>(null);
  const n = photos.length;

  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  // Precarica le foto vicine
  useEffect(() => {
    [1, -1].forEach((d) => {
      const img = new Image();
      img.src = photos[(i + d + n) % n];
    });
  }, [i, n, photos]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onClick={onClose}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photos[i]}
        alt={`${name} — ${i + 1}`}
        className="max-h-[88vh] max-w-[94vw] select-none object-contain"
        draggable={false}
        onClick={(e) => e.stopPropagation()}
      />

      <button
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
      >
        ×
      </button>

      {n > 1 && (
        <>
          <button
            type="button"
            aria-label={t.prev}
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20 sm:left-6"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={t.next}
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20 sm:right-6"
          >
            ›
          </button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 font-sans text-xs tracking-[0.2em] text-white/80">
            {i + 1} / {n}
          </p>
        </>
      )}
    </div>
  );
}

export default function RoomGallery({
  photos,
  shown,
  name,
  lang,
  main,
}: {
  /** tutte le foto, nell'ordine in cui si scorrono nel carosello */
  photos: string[];
  /** foto da mostrare come miniature nella griglia (se omesso, nessuna griglia) */
  shown?: string[];
  name: string;
  lang: Lang;
  /** mostra la foto principale grande (16/10) */
  main?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const t = ui[lang];
  const close = useCallback(() => setOpen(null), []);

  const btn = (src: string, idx: number, cls: string, alt: string) => (
    <button
      key={`${src}-${idx}`}
      type="button"
      aria-label={`${t.open}: ${alt}`}
      onClick={() => setOpen(idx)}
      className="group block w-full cursor-zoom-in overflow-hidden rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sabina-300"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${cls}`}
      />
    </button>
  );

  return (
    <>
      {main && photos[0] && btn(photos[0], 0, "aspect-[16/10]", name)}
      {shown && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {shown.map((src, n) => btn(src, Math.max(0, photos.indexOf(src)), "aspect-square", `${name} — ${n + 1}`))}
        </div>
      )}
      {open !== null && <RoomLightbox photos={photos} name={name} lang={lang} openAt={open} onClose={close} />}
    </>
  );
}
