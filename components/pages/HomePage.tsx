import type { Lang } from "@/lib/i18n/translations";
import { content } from "@/lib/content";
import { rooms } from "@/lib/data/rooms";
import { wellnessItems } from "@/lib/data/wellness";
import { bookingHref, href } from "@/lib/site";
import Shell from "./Shell";
import RoomCard from "@/components/site/RoomCard";
import LogoMark, { RoomArc } from "@/components/site/Logo";
import Link from "next/link";
import Services from "@/components/site/Services";
import StructuredData from "@/components/site/StructuredData";
import HouseSlider from "@/components/site/HouseSlider";
import Hero360 from "@/components/site/Hero360";
import StayModes from "@/components/site/StayModes";
import { houseGallery } from "@/lib/data/gallery";
import PlatformLinks from "@/components/site/PlatformLinks";
import { BookingCta, Photo, PhotoBand, Section, SectionHead, TextLink } from "@/components/site/ui";

const BANDS: Record<Lang, { spa: [string, string]; view: [string, string] }> = {
  it: {
    spa: ["Area benessere", "Un brindisi in idromassaggio, mentre il sole scende sulla Sabina"],
    view: ["Dal terrazzo", "Nelle giornate limpide, all'orizzonte, la Cupola di San Pietro"],
  },
  en: {
    spa: ["Wellness area", "A toast in the hot tub as the sun sets over the Sabina hills"],
    view: ["From the terrace", "On clear days, St Peter's Dome on the horizon"],
  },
  de: {
    spa: ["Wellnessbereich", "Ein Glas im Whirlpool, während die Sonne über der Sabina untergeht"],
    view: ["Von der Terrasse", "An klaren Tagen die Kuppel des Petersdoms am Horizont"],
  },
  fr: {
    spa: ["Espace bien-être", "Un verre dans le jacuzzi, pendant que le soleil se couche sur la Sabine"],
    view: ["Depuis la terrasse", "Par temps clair, la coupole de Saint-Pierre à l'horizon"],
  },
};

const HERO_ALT: Record<Lang, string> = {
  it: "Il salone con biliardo di Dimora Pangea, casa vacanze a Montopoli di Sabina",
  en: "The living room with billiards at Dimora Pangea, holiday home in Montopoli di Sabina",
  de: "Der Wohnbereich mit Billardtisch in der Dimora Pangea, Ferienhaus in Montopoli di Sabina",
  fr: "Le salon avec billard de Dimora Pangea, maison de vacances à Montopoli di Sabina",
};

export default function HomePage({ lang }: { lang: Lang }) {
  const t = content[lang].home;
  const c = content[lang].common;
  const band = BANDS[lang];

  return (
    <Shell lang={lang} current="home" overHero>
      <StructuredData lang={lang} />
      {/* HERO 360° — foto sferica del salone esplorabile (components/site/Hero360.tsx) */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
        {/* Foto statica: visibile finché la scena 360° non è pronta o se WebGL manca */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/foto/living-biliardo-1.webp"
          alt={HERO_ALT[lang]}
          className="absolute inset-0 -z-30 h-full w-full object-cover"
          fetchPriority="high"
        />
        <Hero360 lang={lang} />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(to bottom, rgba(11,7,4,0.45) 0%, rgba(11,7,4,0.15) 45%, rgba(20,15,10,0.95) 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ boxShadow: "inset 0 0 160px 40px rgba(11,7,4,0.65)" }}
          aria-hidden="true"
        />
        <div className="pointer-events-none mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8">
          <LogoMark size={72} className="mb-6 animate-fade-in-up" />
          <h1 className="animate-fade-in-up font-serif text-5xl leading-tight text-sabina-50 [animation-delay:100ms] sm:text-6xl md:text-7xl">
            <span className="section-eyebrow mb-5 !flex">{t.eyebrow}</span>
            {t.title}
          </h1>
          <p className="mt-6 max-w-xl animate-fade-in-up font-sans text-lg leading-relaxed text-sabina-100/90 [animation-delay:200ms] sm:text-xl">
            {t.lead}
          </p>
          <div className="pointer-events-auto mt-8 flex animate-fade-in-up flex-wrap items-center gap-3 [animation-delay:300ms]">
            <Link href={bookingHref(lang)} className="btn-primary">
              {t.cta.button}
            </Link>
            <PlatformLinks lang={lang} />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-8 hidden justify-center sm:flex" aria-hidden="true">
          <div className="flex h-9 w-6 animate-drift items-start justify-center rounded-full border border-sabina-300/40 p-1.5">
            <span className="h-1.5 w-px bg-sabina-300/70" />
          </div>
        </div>
      </section>

      <Section tone="light">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow={t.introEyebrow} title={t.introTitle} />
            {t.introText.map((p) => (
              <p key={p} className="mt-5 font-sans leading-relaxed text-sabina-100/80">
                {p}
              </p>
            ))}
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {rooms.map((room) => (
                <li key={room.slug.it}>
                  <Link
                    href={href(lang, "room", room.slug.it)}
                    className="flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-sabina-100/85 transition-colors hover:text-sabina-50"
                  >
                    <RoomArc color={room.colorLight} size={16} />
                    {room.name[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <HouseSlider
            className="aspect-[5/4]"
            slides={[
              { src: "/foto/living-biliardo-1.webp", alt: t.introTitle },
              ...houseGallery
                .filter((g) => g.src !== "/foto/living-biliardo-1.webp")
                .map((g) => ({ src: g.src, alt: g.alt[lang] })),
            ]}
          />
        </div>
      </Section>

      <Section tone="dark">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionHead eyebrow={t.roomsEyebrow} title={t.roomsTitle} />
          </div>
          <TextLink href={href(lang, "rooms")}>{c.allRooms}</TextLink>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room.slug.it} room={room} lang={lang} />
          ))}
        </div>
      </Section>

      <PhotoBand src="/foto/brindisi.webp" eyebrow={band.spa[0]} title={band.spa[1]} position="center 60%" />

      <StayModes lang={lang} tone="light" />

      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHead eyebrow={t.houseEyebrow} title={t.houseTitle} />
            <p className="mt-5 font-sans leading-relaxed text-sabina-100/80">{t.houseText}</p>
            <div className="mt-8">
              <TextLink href={href(lang, "house")}>{t.houseLink}</TextLink>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {wellnessItems.map((w) => (
              <li key={w.slug} className="card-surface rounded-2xl p-6">
                <h3 className="font-serif text-xl text-sabina-50">{w.name[lang]}</h3>
                <p className="mt-2 font-sans text-sm text-sabina-100/75">{w.tagline[lang]}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Services lang={lang} tone="light" />

      <PhotoBand src="/foto/vista-cupola-san-pietro.webp" eyebrow={band.view[0]} title={band.view[1]} position="center 45%" />

      <Section tone="light">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Photo label={c.photoSoon} src="/foto/territorio-borgo-dall-alto.webp" alt={t.territoryTitle} className="aspect-[5/4]" />
          <div>
            <SectionHead eyebrow={t.territoryEyebrow} title={t.territoryTitle} />
            <p className="mt-5 font-sans leading-relaxed text-sabina-100/80">{t.territoryText}</p>
            <div className="mt-8">
              <TextLink href={href(lang, "territory")}>{t.territoryLink}</TextLink>
            </div>
          </div>
        </div>
      </Section>

      <BookingCta {...t.cta} target={bookingHref(lang)} lang={lang} />
    </Shell>
  );
}
