import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getDictionary, hasLocale, locales, textLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { localizeSettings } from "@/lib/de-content";
import { hasDePage, pathLang } from "@/lib/de-pages";
import { works, getWorkBySlug, getWorks } from "@/lib/works";
import { animaData } from "@/lib/anima-data";
import { getAnimaCast, getAnimaScenes } from "@/lib/anima-notion";
import Tryzub from "@/components/Tryzub";
import PhotoSlider from "@/components/PhotoSlider";
import MarqueeCTA from "@/components/MarqueeCTA";
import ZoomableImage from "@/components/ZoomableImage";
import DownloadButton from "@/components/DownloadButton";
import IcareImage from "@/components/IcareImage";
import { getSiteSettings } from "@/lib/settings";
import { firebirdData } from "@/lib/firebird-data";
import type { Metadata } from "next";
import FirebirdLanding from "@/components/firebird/FirebirdLanding";
import { firebirdMetadata, firebirdJsonLd } from "@/components/firebird/seo";
import JsonLd from "@/components/JsonLd";
import { DRAFT_FIREBIRD } from "@/lib/drafts";

// Always render fresh from Notion — no stale-while-revalidate confusion
export const dynamic = "force-dynamic";

/* Метадані сторінок творів. Поки що окремі — лише в нової Жар-Птиці
   (за прапорцем, @/lib/drafts); решта бере title/description з кореневого
   layout, як і до 18.11.2026. Без прапорця (продакшен) нічого не змінюється. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (slug === "firebird" && DRAFT_FIREBIRD && locales.includes(lang as Locale)) {
    return firebirdMetadata(textLocale(lang as Locale));
  }
  /* ICARE і MOZART25 існують німецькою: canonical + hreflang (en/fr/de) на самій сторінці.
     Тексти en/fr/uk лишаються тими, що були (кореневі); німецькі — свої. */
  if ((slug === "icare" || slug === "mozart25") && hasLocale(lang)) {
    const w = getWorkBySlug(slug);
    const de = lang === "de" && !!w;
    return buildMetadata({
      lang,
      path: `/works/${slug}`,
      title: de ? `${w.title.de} — Artem Hordieiev` : "Artem Hordieiev — Choreographer",
      description: de ? w.description.de : "Ukrainian choreographer. Dance about who we truly are.",
    });
  }
  /* uk — не індексується (рішення Артема 30.11.2026): noindex і на сторінках творів. */
  if (lang === "uk") return { robots: { index: false, follow: false } };
  return {};
}

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    works.map((work) => ({ lang, slug: work.slug }))
  );
}

/* ─── ANIMA-specific page ─── */
async function AnimaPage({ work, locale, t }: { work: NonNullable<ReturnType<typeof getWorkBySlug>>; locale: Locale; t: Record<string, string> }) {
  const d = animaData;
  const lang = locale;
  const [cast, scenes, settings] = await Promise.all([getAnimaCast(), getAnimaScenes(), getSiteSettings()]);

  // ANIMA palette — tarot, soul, Marseille orchestra
  const ANIMA_BG     = "#060009";
  const ANIMA_ACCENT = "#8B0A1A";   // deep claret

  return (
    <article className="pt-24 relative" style={{ background: ANIMA_BG }}>
      {/* Burgundy atmospheric glow — full viewport width, fades from top-right */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "80vh", background: `radial-gradient(ellipse 70% 100% at 85% 0%, ${ANIMA_ACCENT}50 0%, transparent 65%)`, zIndex: 0 }}
      />

      {/* ===== 1. HERO ===== */}
      <section className="relative px-6 md:px-16 py-24 max-w-[1200px] mx-auto border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>

        <Link
          href={`/${lang}#works`}
          className="inline-block mb-8 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors"
        >
          ← {t["work.back"]}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          {/* Poster — URL editable in Notion Portfolio DB → "Cover image" field */}
          <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-[#111]">
            <ZoomableImage
              src={work.image || "/images/works/anima/poster-v3.jpg"}
              alt={locale === "fr" ? "Affiche ANIMA" : locale === "uk" ? "Афіша ANIMA" : "ANIMA poster"}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Info */}
          <div>
            {/* Top meta — editable via Notion: anima_credit_premiere_date + anima_credit_company */}
            <div className="mb-2 text-[11px] tracking-[3px] uppercase text-brand-red font-semibold">
              {locale === "fr"
                ? (settings.animaCreditPremiereDateFr || d.premiere.dateFr)
                : locale === "uk"
                ? (settings.animaCreditPremiereDateUk || d.premiere.dateUk)
                : (settings.animaCreditPremiereDateEn || d.premiere.date)
              } · {settings.animaCreditCompany || d.credits.company}
            </div>

            <h1
              className="text-[clamp(48px,8vw,80px)] leading-[1.05] text-brand-white mb-2"
              style={{ fontFamily: "NAMU-1400, serif" }}
            >
              ANIMA
            </h1>
            <p
              className="text-xl text-brand-grey mb-8"
              style={{ fontFamily: "NAMU-Pro, sans-serif" }}
            >
              {work.subtitle[locale]}
            </p>

            {/* Credits — all editable in Notion Site Settings DB */}
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Productrice" : locale === "uk" ? "Продюсер" : "Producer"}
              </dt>
              <dd className="text-brand-grey">
                {locale === "fr"
                  ? (settings.animaCreditIdeaFr || d.credits.idea.nameFr)
                  : locale === "uk"
                  ? (settings.animaCreditIdeaUk || d.credits.idea.nameUk)
                  : (settings.animaCreditIdeaEn || d.credits.idea.name)}
              </dd>

              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Chorégraphie" : locale === "uk" ? "Хореографія" : "Choreography"}
              </dt>
              <dd className="text-brand-grey">
                {locale === "fr"
                  ? (settings.animaCreditChoreographyFr || d.credits.choreography.nameFr)
                  : locale === "uk"
                  ? (settings.animaCreditChoreographyUk || d.credits.choreography.nameUk)
                  : (settings.animaCreditChoreographyEn || d.credits.choreography.name)}
              </dd>

              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Musique" : locale === "uk" ? "Музика" : "Music"}
              </dt>
              <dd className="text-brand-grey">
                {settings.animaCreditMusic || d.credits.music}
              </dd>

              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Costumes" : locale === "uk" ? "Костюми" : "Costumes"}
              </dt>
              <dd className="text-brand-grey">
                {locale === "fr"
                  ? (settings.animaCreditCostumesFr || d.credits.costumes.nameFr)
                  : locale === "uk"
                  ? (settings.animaCreditCostumesUk || d.credits.costumes.nameUk)
                  : (settings.animaCreditCostumesEn || d.credits.costumes.name)}
              </dd>

              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Première" : locale === "uk" ? "Прем'єра" : "Premiere"}
              </dt>
              <dd className="text-brand-grey">
                {locale === "fr"
                  ? (settings.animaCreditPremiereDateFr || d.premiere.dateFr)
                  : locale === "uk"
                  ? (settings.animaCreditPremiereDateUk || d.premiere.dateUk)
                  : (settings.animaCreditPremiereDateEn || d.premiere.date)}
              </dd>

              <dt className="text-brand-dark-grey uppercase tracking-[2px] text-[11px]">
                {locale === "fr" ? "Lieu" : locale === "uk" ? "Місце" : "Venue"}
              </dt>
              <dd className="text-brand-grey">
                {locale === "fr"
                  ? (settings.animaCreditVenueFr || d.premiere.venue.fr)
                  : locale === "uk"
                  ? (settings.animaCreditVenueUk || d.premiere.venue.uk)
                  : (settings.animaCreditVenueEn || d.premiere.venue.en)}
              </dd>
            </dl>
          </div>
        </div>
      </section>

      {/* ===== 2. SYNOPSIS ===== */}
      <section className="py-24 px-6 md:px-16 max-w-[800px] mx-auto border-b border-[#1a1a1a]">
        <div className="mb-2 text-[11px] tracking-[5px] uppercase text-brand-red font-semibold">
          {locale === "fr" ? "Synopsis" : locale === "uk" ? "Синопсис" : "Synopsis"}
        </div>
        <p className="text-[17px] text-[#bbb] leading-[1.8] mb-8">
          {work.description[locale]}
        </p>
        {/* Blockquote — editable in Notion Site Settings DB → key "anima_blockquote" */}
        <blockquote className="border-l-2 border-brand-red pl-6">
          <p className="text-[15px] text-brand-grey italic leading-[1.7]">
            {locale === "fr" ? settings.animaBlockquoteFr : locale === "uk" ? settings.animaBlockquoteUk : settings.animaBlockquoteEn}
          </p>
        </blockquote>
      </section>

      {/* ===== 4. SCENES — Gallery of 7 Arcana ===== */}
      <section className="py-24 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
        {/* Header: label, then h2 + button on same row, then description */}
        {/* All texts editable in Notion Site Settings → keys: anima_scenes_* */}
        <div className="mb-16">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase text-brand-red font-semibold">
            {locale === "fr"
              ? (settings.animaScenesLabelFr || "LIVRET · ARCANES")
              : locale === "uk"
              ? (settings.animaScenesLabelUk || "ЛІБРЕТО · АРКАНИ")
              : (settings.animaScenesLabelEn || "Libretto · Arcana")}
          </div>
          <h2
            className="text-3xl text-brand-white mb-4"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            {locale === "fr"
              ? (settings.animaScenesTitleFr || "7 Arcanes")
              : locale === "uk"
              ? (settings.animaScenesTitleUk || "7 Арканів")
              : (settings.animaScenesTitleEn || "7 Arcana")}
          </h2>
          <p className="text-[15px] text-brand-grey max-w-[520px] mb-8">
            {locale === "fr"
              ? (settings.animaScenesDescriptionFr || "Chaque scène correspond à un arcane majeur du Tarot — une étape de l'ascension spirituelle du Héros.")
              : locale === "uk"
              ? (settings.animaScenesDescriptionUk || "Кожна сцена вистави відповідає Старшому Аркану Таро — етапу духовного сходження Героя.")
              : (settings.animaScenesDescriptionEn || "Each scene corresponds to one of the Major Arcana of the Tarot — a stage in the Hero's spiritual ascent.")}
          </p>
          {/* Libretto PDF — prominent standalone button */}
          {settings.animaLibrettoPdf && (
            <DownloadButton
              href={settings.animaLibrettoPdf}
              filename="ANIMA-libretto.pdf"
              className="inline-flex items-center gap-4 px-10 py-5 border-2 border-brand-red text-brand-red hover:text-white hover:bg-brand-red transition-all duration-300 text-[12px] tracking-[4px] uppercase cursor-pointer"
              style={{ fontFamily: "NAMU-1400, serif" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 15V3m0 12l-4-4m4 4l4-4M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17"/>
              </svg>
              {locale === "fr" ? "Télécharger le livret" : locale === "uk" ? "Завантажити лібрето" : "Download Libretto"}
            </DownloadButton>
          )}
        </div>

        <div className="space-y-16">
          {scenes.map((scene, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-center ${
                (idx + 1) % 2 === 0 ? "md:direction-rtl" : ""
              }`}
            >
              {/* Image */}
              <div className={`relative aspect-[16/10] rounded-lg overflow-hidden bg-[#111] ${
                (idx + 1) % 2 === 0 ? "md:order-2" : ""
              }`}>
                <ZoomableImage
                  src={scene.image}
                  alt={`Scene ${idx + 1}: ${scene.arcana}`}
                  fill
                  className="object-cover"
                  fit="contain"
                />
              </div>

              {/* Text */}
              <div className={(idx + 1) % 2 === 0 ? "md:order-1" : ""}>
                <div className="flex items-baseline gap-4 mb-4">
                  <span className="text-[40px] text-brand-red/20 font-light leading-none" style={{ fontFamily: "NAMU-1400, serif" }}>
                    #{idx + 1}
                  </span>
                  <div>
                    <h3
                      className="text-2xl text-brand-white"
                      style={{ fontFamily: "NAMU-1400, serif" }}
                    >
                      {scene.arcana}
                    </h3>
                    <p className="text-[12px] text-brand-dark-grey uppercase tracking-[2px]">
                      {locale === "fr" ? scene.arcanaFr : locale === "uk" ? scene.arcanaUk : scene.arcana}
                    </p>
                  </div>
                </div>
                <p className="text-[15px] text-brand-grey leading-[1.7]">
                  {locale === "fr" ? scene.descriptionFr : locale === "uk" ? scene.descriptionUk : scene.descriptionEn}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* mobile duplicate removed — unified button is above the scenes grid */}
      </section>

      {/* ===== 5. VIDEO ===== */}
      <section className="py-24 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
        <h2
          className="text-3xl text-brand-white mb-12"
          style={{ fontFamily: "NAMU-1400, serif" }}
        >
          {locale === "fr" ? "Vidéo" : locale === "uk" ? "Відео" : "Video"}
        </h2>

        {/* Main showreel */}
        <div className="mb-12">
          <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
            <iframe
              src={`https://www.youtube.com/embed/${d.videos.showreel.id}`}
              title={d.videos.showreel.title[textLocale(locale)]}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
          <p className="text-[14px] font-semibold text-white/80 mt-4 leading-[1.5]">
            {locale === "fr"
              ? (settings.animaVideoShowreelFr || d.videos.showreel.title.fr)
              : locale === "uk"
              ? (settings.animaVideoShowreelUk || d.videos.showreel.title.uk)
              : (settings.animaVideoShowreelEn || d.videos.showreel.title.en)}
          </p>
        </div>

        {/* Secondary videos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
              <iframe
                src={`https://www.youtube.com/embed/${d.videos.premiere.id}`}
                title={d.videos.premiere.title[textLocale(locale)]}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
            <p className="text-[14px] font-semibold text-white/80 mt-4 leading-[1.5]">
              {locale === "fr"
                ? (settings.animaVideoPremiereFr || d.videos.premiere.title.fr)
                : locale === "uk"
                ? (settings.animaVideoPremiereUk || d.videos.premiere.title.uk)
                : (settings.animaVideoPremiereEn || d.videos.premiere.title.en)}
            </p>
          </div>
          <div>
            <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
              <iframe
                src={`https://www.youtube.com/embed/${d.videos.rehearsal.id}`}
                title={d.videos.rehearsal.title[textLocale(locale)]}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
            <p className="text-[14px] font-semibold text-white/80 mt-4 leading-[1.5]">
              {locale === "fr"
                ? (settings.animaVideoRehearsalFr || d.videos.rehearsal.title.fr)
                : locale === "uk"
                ? (settings.animaVideoRehearsalUk || d.videos.rehearsal.title.uk)
                : (settings.animaVideoRehearsalEn || d.videos.rehearsal.title.en)}
            </p>
          </div>
        </div>
      </section>

      {/* ===== 6. FESTIVAL ===== */}
      {/* All texts editable in Notion Site Settings → keys: anima_festival_* */}
      <section className="py-24 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
        <div className="mb-2 text-[11px] tracking-[5px] uppercase text-brand-red font-semibold">
          {locale === "fr" ? "Festival" : locale === "uk" ? "Фестиваль" : "Festival"}
        </div>
        <h2
          className="text-3xl text-brand-white mb-4"
          style={{ fontFamily: "NAMU-1400, serif" }}
        >
          {settings.animaFestivalName || d.festival.name}
        </h2>
        <p className="text-lg text-brand-grey mb-2">
          {locale === "fr"
            ? (settings.animaFestivalSubtitleFr || d.festival.fullName.fr)
            : locale === "uk"
            ? (settings.animaFestivalSubtitleUk || d.festival.fullName.uk)
            : (settings.animaFestivalSubtitleEn || d.festival.fullName.en)}
        </p>
        <p className="text-sm text-brand-dark-grey mb-8">
          {locale === "fr"
            ? (settings.animaFestivalDatesFr || d.festival.dates.fr)
            : locale === "uk"
            ? (settings.animaFestivalDatesUk || d.festival.dates.uk)
            : (settings.animaFestivalDatesEn || d.festival.dates.en)}
          {" · "}
          {locale === "fr"
            ? (settings.animaFestivalVenueFr || d.festival.venue.fr)
            : locale === "uk"
            ? (settings.animaFestivalVenueUk || d.festival.venue.uk)
            : (settings.animaFestivalVenueEn || d.festival.venue.en)}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-10 mb-12 items-start">
          <div className="pt-1">
            <p className="text-[15px] text-[#999] leading-[1.7] mb-6">
              {locale === "fr"
                ? (settings.animaFestivalDescriptionFr || d.festival.description.fr)
                : locale === "uk"
                ? (settings.animaFestivalDescriptionUk || d.festival.description.uk)
                : (settings.animaFestivalDescriptionEn || d.festival.description.en)}
            </p>
            <p className="text-[15px] text-[#999] leading-[1.7]">
              {locale === "fr"
                ? (settings.animaFestivalOrganizersFr || d.festival.organizers.fr)
                : locale === "uk"
                ? (settings.animaFestivalOrganizersUk || d.festival.organizers.uk)
                : (settings.animaFestivalOrganizersEn || d.festival.organizers.en)}
            </p>
          </div>

          {/* Festival program image — slightly larger, right-aligned with text top */}
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#111]">
            <ZoomableImage
              src={d.festival.programImage}
              alt={locale === "fr" ? "Programme du KMATOB-FEST 2014" : locale === "uk" ? "Програма КМАТОБ-ФЕСТ 2014" : "KMATOB-FEST 2014 program"}
              fill
              className="object-contain"
              fit="contain"
            />
          </div>
        </div>

      </section>

      {/* ===== 7. ABOUT LITSO → NEWSPAPER BIRDS (історія, лишається) ===== */}
      {/* Тексти локальні: Notion anima_litso_* ще несе назву компанії (прибрано 29.09.2026) */}
      <section className="py-24 px-6 md:px-16 max-w-[800px] mx-auto border-b border-[#1a1a1a]">
        <div className="mb-2 text-[11px] tracking-[5px] uppercase text-brand-red font-semibold">
          LITSO → NEWSPAPER BIRDS
        </div>
        <h2
          className="text-3xl text-brand-white mb-8"
          style={{ fontFamily: "NAMU-1400, serif" }}
        >
          {locale === "fr"
            ? "De LITSO à Newspaper Birds"
            : locale === "uk"
            ? "Від LITSO до Newspaper Birds"
            : "From LITSO to Newspaper Birds"}
        </h2>
        <p className="text-[15px] text-[#999] leading-[1.8]">
          {locale === "fr"
            ? d.litsoCompany.fr
            : locale === "uk"
            ? d.litsoCompany.uk
            : d.litsoCompany.en}
        </p>
      </section>

      {/* ===== 8. POSTER GALLERY ===== */}
      {/* URLs editable in Notion Site Settings → keys: anima_poster_1 … anima_poster_4 */}
      {(() => {
        const posters = [
          settings.animaPoster1 || work.image || "/images/works/anima/poster-v3.jpg",
          settings.animaPoster2 || "/images/works/anima/poster-premiere.jpg",
          settings.animaPoster3,
          settings.animaPoster4,
        ].filter(Boolean) as string[];
        return (
          <section className="py-24 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
            <div className="mb-8 text-[11px] tracking-[5px] uppercase text-brand-red font-semibold">
              {locale === "fr" ? "Affiches" : locale === "uk" ? "Афіші" : "Posters"}
            </div>
            <div className={`grid gap-4 grid-cols-2 ${posters.length >= 3 ? "md:grid-cols-4" : "md:grid-cols-2"}`}>
              {posters.map((src, i) => (
                <div key={i} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-[#111]">
                  <ZoomableImage
                    src={src}
                    alt="ANIMA"
                    fill
                    className="object-cover"
                    fit="contain"
                    group={posters}
                    groupIndex={i}
                  />
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* ===== 9. BOOKING CTA — programmers, producers, festival directors ===== */}
      <section
        className="py-28 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `linear-gradient(135deg, ${ANIMA_BG} 0%, ${ANIMA_ACCENT}14 100%)` }}
      >
        <div className="max-w-[800px] mx-auto text-center">
          <div className="mb-6 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ANIMA_ACCENT }}>
            {locale === "fr"
              ? (settings.animaCtaLabelFr || "Programmation · Production")
              : locale === "uk"
              ? (settings.animaCtaLabelUk || "Програмування · Продюсування")
              : (settings.animaCtaLabelEn || "Programming · Production")}
          </div>
          <h2
            className="text-[clamp(36px,5vw,68px)] text-white mb-6 leading-[1.0]"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            {locale === "fr"
              ? (settings.animaCtaTitleFr || "Disponible pour les scènes internationales")
              : locale === "uk"
              ? (settings.animaCtaTitleUk || "Відкрита до міжнародної сцени")
              : (settings.animaCtaTitleEn || "Available for International Stages")}
          </h2>
          <p className="text-[15px] text-white/40 mb-10 leading-[1.85] max-w-[540px] mx-auto">
            {locale === "fr"
              ? (settings.animaCtaTextFr || "ANIMA est disponible pour des tournées internationales, une programmation en festival et des coproductions. Producteurs, programmateurs et directeurs de festivals sont invités à entamer le dialogue.")
              : locale === "uk"
              ? (settings.animaCtaTextUk || "ANIMA доступна для міжнародних гастролей, фестивального програмування та копродукції. Запрошуємо продюсерів, програмних директорів та організаторів фестивалів до діалогу.")
              : (settings.animaCtaTextEn || "ANIMA is available for international touring, festival programming and co-production. Producers, programmers and festival directors are welcome to start a conversation.")}
          </p>
          <a
            href="https://wa.me/33743791841"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex max-w-full items-center gap-3 sm:gap-5 px-6 sm:px-12 py-6 text-white transition-all duration-300 hover:brightness-110 mb-6"
            style={{ backgroundColor: ANIMA_ACCENT, fontFamily: "NAMU-1400, serif" }}
          >
            <span className="text-[13px] tracking-[4px] uppercase font-semibold sm:whitespace-nowrap break-words hyphens-auto">
              {locale === "fr"
                ? (settings.animaCtaBtnFr || "Contacter le chorégraphe")
                : locale === "uk"
                ? (settings.animaCtaBtnUk || "Написати хореографу")
                : (settings.animaCtaBtnEn || "Contact the choreographer")}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
              className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>
          <p className="text-[11px] tracking-[2px] text-white/20 uppercase">art_om@me.com</p>
        </div>
      </section>

      {/* ===== CTA + Navigation ===== */}
      <WorkFooter slug="anima" locale={locale} />
    </article>
  );
}

/* ─── FIREBIRD-specific page ─── */
async function FirebirdPage({ work, locale, t }: { work: NonNullable<ReturnType<typeof getWorkBySlug>>; locale: Locale; t: Record<string, string> }) {
  const lang = locale;
  const settings = await getSiteSettings();
  const FIREBIRD_URL = settings.firebirdUrl;
  const MOTHER_IMG = settings.firebirdImage;
  const firebirdYear = settings.firebirdYear || "2026";
  const firebirdMusicLabel = settings.firebirdMusic || "Igor Stravinsky";
  const firebirdTitle = locale === "fr" ? (settings.firebirdTitleFr || "L'Oiseau de feu") : locale === "uk" ? (settings.firebirdTitleUk || "Жар-Птиця") : (settings.firebirdTitleEn || "Firebird");
  const firebirdSubtitle = locale === "fr" ? (settings.firebirdSubtitleFr || work.subtitle.fr) : locale === "uk" ? (settings.firebirdSubtitleUk || work.subtitle.uk) : (settings.firebirdSubtitleEn || work.subtitle.en);
  const firebirdDesc = locale === "fr" ? (settings.firebirdDescriptionFr || work.description.fr) : locale === "uk" ? (settings.firebirdDescriptionUk || work.description.uk) : (settings.firebirdDescriptionEn || work.description.en);

  // FIREBIRD palette — ultramarine blue only (matching ICARE / Stravinsky era)
  const FB_BG   = "#010508";   // near-black, cold indigo-night
  const FB_BLUE = "#0F2760";   // midnight ultramarine — Stravinsky / Roerich night sky

  return (
    <article className="pt-24 relative" style={{ background: FB_BG }}>
      {/* Ultramarine atmospheric glow — full viewport width */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "80vh", background: `radial-gradient(ellipse 80% 100% at 20% 0%, ${FB_BLUE}50 0%, transparent 65%)`, zIndex: 0 }}
      />

      {/* ===== HERO ===== */}
      <section className="relative px-6 md:px-16 py-24 max-w-[1200px] mx-auto border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>

        <Link
          href={`/${lang}#works`}
          className="inline-block mb-8 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors"
        >
          ← {t["work.back"]}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">

          {/* Poster — Roerich "Mother of the World" (non-clickable) */}
          <div className="relative aspect-[3/4] rounded-lg overflow-hidden" style={{ background: "#020610" }}>
            <Image
              src={MOTHER_IMG}
              alt={locale === "fr" ? "N. Roerich — La Mère du Monde, 1924" : locale === "uk" ? "М. Реріх — Мати Світу, 1924" : "N. Roerich — Mother of the World, 1924"}
              fill
              className="object-cover"
              priority
            />
            {/* dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            {/* image caption bottom — editable via Notion Site Settings → firebird_caption */}
            <p className="absolute bottom-4 left-5 text-[10px] text-white/40 tracking-[1px]">
              {locale === "fr" ? settings.firebirdCaptionFr : locale === "uk" ? settings.firebirdCaptionUk : settings.firebirdCaptionEn}
            </p>
          </div>

          {/* Info */}
          <div>
            <div className="mb-2 text-[11px] tracking-[3px] uppercase font-semibold" style={{ color: FB_BLUE }}>
              {firebirdYear} · {firebirdMusicLabel}
            </div>

            <h1
              className="text-[clamp(48px,8vw,80px)] leading-[1.05] text-brand-white mb-2"
              style={{ fontFamily: "NAMU-1400, serif" }}
            >
              {firebirdTitle}
            </h1>
            <p
              className="text-xl text-brand-grey mb-8"
              style={{ fontFamily: "NAMU-Pro, sans-serif" }}
            >
              {firebirdSubtitle}
            </p>

            <p className="text-[16px] text-[#aaa] leading-[1.8] mb-10">
              {firebirdDesc}
            </p>

            {/* Branded CTA — link to full concept site */}
            <a
              href={FIREBIRD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-4 w-full md:w-auto text-white transition-all duration-300 hover:brightness-110 px-8 py-5 rounded-sm"
              style={{ backgroundColor: FB_BLUE }}
            >
              <span
                className="text-[13px] tracking-[4px] uppercase font-semibold"
                style={{ fontFamily: "NAMU-1400, serif" }}
              >
                {locale === "fr" ? settings.firebirdBtnFr : locale === "uk" ? settings.firebirdBtnUk : settings.firebirdBtnEn}
              </span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="flex-none group-hover:translate-x-1 transition-transform duration-300"
              >
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* ===== REFERENCE VIDEO — NYCB (editable via Notion → firebird_ref_video / firebird_ref_label / firebird_ref_title) ===== */}
      {settings.firebirdRefVideoId && (
        <section className="py-20 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
          <div className="mb-8 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: FB_BLUE }}>
            {locale === "fr" ? settings.firebirdRefLabelFr : locale === "uk" ? settings.firebirdRefLabelUk : settings.firebirdRefLabelEn}
          </div>
          <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
            <iframe
              src={`https://www.youtube.com/embed/${settings.firebirdRefVideoId}`}
              title={locale === "fr" ? settings.firebirdRefTitleFr : locale === "uk" ? settings.firebirdRefTitleUk : settings.firebirdRefTitleEn}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
          <p className="text-[13px] text-white/40 mt-4 leading-[1.5]">
            {locale === "fr" ? settings.firebirdRefTitleFr : locale === "uk" ? settings.firebirdRefTitleUk : settings.firebirdRefTitleEn}
          </p>
        </section>
      )}

      {/* ===== CTA + Navigation ===== */}
      <WorkFooter slug="firebird" locale={locale} />
    </article>
  );
}

/* ─── ICARE pitch page — world premiere of Markevitch's L'Envol d'Icare ─── */
async function IcarePage({
  work,
  locale,
  t,
}: {
  work: NonNullable<ReturnType<typeof getWorkBySlug>>;
  locale: Locale;
  t: Record<string, string>;
}) {
  const lang = locale;
  const uk = locale === "uk";
  const fr = locale === "fr";
  const de = locale === "de";
  const settings = localizeSettings(await getSiteSettings(), locale);

  // ICARE brand palette
  const ULTRA = "#1B45B5"; // Paris cerulean — Markevitch composed ICARE in Paris, 1932
  const RED   = "#C8102E"; // Heart Red
  const OCHRE = "#D4A017"; // Ochre Star

  // Matisse — Icare (Jazz, 1947). Hosted in /public for reliability.
  // Override via Notion icare_image setting (Cloudinary URL).
  const MATISSE_SRC = (settings.icareImage && !settings.icareImage.includes("artic.edu"))
    ? settings.icareImage
    : "/images/matisse-icare.jpg";

  const scoreVideoId = work.videos?.[0]?.id ?? "";

  const movements = [
    {
      num: "I", timeEn: "0:00", durEn: "2′09″",
      en: "Prelude", uk: "Прелюдія",
      descEn: "The world before wings. Silence that holds all possible flights.",
      descUk: "Світ до крил. Тиша, що містить усі можливі польоти.",
    },
    {
      num: "II", timeEn: "2:09", durEn: "2′51″",
      en: "Youth Games", uk: "Юнацькі ігри",
      descEn: "The body discovering its own language. Joy without gravity.",
      descUk: "Тіло відкриває свою мову. Радість без тяжіння.",
    },
    {
      num: "III", timeEn: "5:00", durEn: "3′46″",
      en: "Icarus Studies Birds", uk: "Ікар вивчає птахів",
      descEn: "Observation becomes obsession. The first understanding: flight is possible.",
      descUk: "Спостереження стає одержимістю. Перше усвідомлення: політ можливий.",
    },
    {
      num: "IV", timeEn: "8:46", durEn: "4′22″",
      en: "Wings Attached", uk: "Кріплення крил",
      descEn: "The technical and the sacred. Wax and feather. When instrument becomes destiny.",
      descUk: "Технічне і священне. Віск і пір'я. Коли інструмент стає долею.",
    },
    {
      num: "V", timeEn: "13:08", durEn: "5′18″",
      en: "Flight", uk: "Політ",
      descEn: "The longest movement. The fullest freedom. This is the purpose of everything before.",
      descUk: "Найдовша частина. Найповніша свобода. Це ціль усього, що було до.",
    },
    {
      num: "VI", timeEn: "18:26", durEn: "2′08″",
      en: "The Fall", uk: "Падіння",
      descEn: "The briefest movement. Not punishment — transformation. The body returns to its element.",
      descUk: "Найкоротша частина. Не покарання — трансформація. Тіло повертається до свого елементу.",
    },
    {
      num: "VII", timeEn: "20:34", durEn: "6′56″",
      en: "Death / Illumination", uk: "Смерть / Осяяння",
      descEn: "Icarus does not end. He becomes light. The final movement is the longest — meaning requires time to arrive.",
      descUk: "Ікар не зникає. Він стає світлом. Фінальна частина найдовша — смислу потрібен час.",
    },
  ];

  return (
    <article className="pt-24 relative" style={{ background: "#060810" }}>
      {/* Cerulean atmospheric glow — article level, never clipped */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "85vh", background: `radial-gradient(ellipse 80% 100% at 70% 0%, ${ULTRA}50 0%, transparent 68%)`, zIndex: 0 }}
      />

      {/* ===== 1. HERO ===== */}
      <section className="relative min-h-[85vh] flex items-center px-6 md:px-16 py-20 border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>
        <div className="relative z-10 w-full max-w-[1200px] mx-auto">
          <Link
            href={`/${lang}#works`}
            className="inline-block mb-10 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors"
          >
            ← {t["work.back"]}
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-[5fr_6fr] gap-12 items-start">

            {/* Left: Matisse Icarus */}
            <div className="relative aspect-[3/4] rounded-sm overflow-hidden">
              <IcareImage src={MATISSE_SRC} />
              {/* edge vignettes */}
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to right, #0A0A0A 0%, transparent 25%, transparent 75%, #0A0A0A 100%)" }}
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to bottom, transparent 55%, #0A0A0A 100%)" }}
              />
              <p className="absolute bottom-4 left-5 text-[10px] tracking-[1px] text-white/20">
                Henri Matisse — Icare, Jazz, 1947
              </p>
            </div>

            {/* Right: title block */}
            <div>
              {/* World premiere badge */}
              <div className="flex items-center gap-3 mb-6">
                <span className="inline-block w-2 h-2 rounded-full flex-none" style={{ backgroundColor: RED }} />
                <span className="text-[11px] tracking-[5px] uppercase" style={{ color: OCHRE }}>
                  {fr ? settings.icareHeroLabelFr : uk ? settings.icareHeroLabelUk : settings.icareHeroLabelEn}
                </span>
              </div>

              {/* Title */}
              <h1
                className="text-[clamp(72px,11vw,140px)] leading-[0.88] text-white mb-8"
                style={{ fontFamily: "NAMU-1400, serif", letterSpacing: "-3px" }}
              >
                ICARE
              </h1>

              <p className="text-[16px] text-white/50 mb-3" style={{ fontFamily: "NAMU-Pro, sans-serif" }}>
                {fr ? settings.icareHeroSubtitleFr : uk ? settings.icareHeroSubtitleUk : settings.icareHeroSubtitleEn}
              </p>
              <p className="text-[15px] text-white/65 mb-10 leading-[1.7] max-w-[460px]">
                {fr ? settings.icareHeroTaglineFr : uk ? settings.icareHeroTaglineUk : settings.icareHeroTaglineEn}
              </p>

              {/* Spec chips */}
              <div className="flex flex-wrap gap-2 mb-10">
                {([
                  { en: "27 min",          uk: "27 хвилин",       fr: "27 min",             de: "27 Min." },
                  { en: "One act",         uk: "Одна дія",        fr: "Un acte",            de: "Ein Akt" },
                  { en: "Ensemble of Five",uk: "Ensemble of Five",fr: "Ensemble of Five",   de: "Ensemble of Five" },
                  { en: "Chamber music",   uk: "Камерна музика",  fr: "Musique de chambre", de: "Kammermusik" },
                ] as { en: string; uk: string; fr: string; de: string }[]).map((chip) => (
                  <span
                    key={chip.en}
                    className="text-[10px] tracking-[2px] uppercase px-3 py-1.5"
                    style={{ border: `1px solid ${ULTRA}55`, color: "#777" }}
                  >
                    {de ? chip.de : fr ? chip.fr : uk ? chip.uk : chip.en}
                  </span>
                ))}
              </div>

              {/* Primary CTA */}
              <a
                href="https://wa.me/33743791841"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 px-8 py-4 text-white transition-all duration-300 hover:brightness-110"
                style={{ backgroundColor: ULTRA, fontFamily: "NAMU-1400, serif" }}
              >
                <span className="text-[12px] tracking-[4px] uppercase font-semibold">
                  {fr ? settings.icareCtaBtnFr : uk ? settings.icareCtaBtnUk : settings.icareCtaBtnEn}
                </span>
                <svg
                  width="18" height="18" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.5"
                  className="flex-none transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <path d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. THE UNFINISHED MISSION ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ULTRA }}>
            {de ? "Die unvollendete Mission" : fr ? "La mission inaccomplie" : uk ? "Нездійснена місія" : "The Unfinished Mission"}
          </div>
          <h2
            className="text-[clamp(28px,4vw,52px)] text-white mb-12 max-w-[720px]"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            {fr ? settings.icareMissionTitleFr : uk ? settings.icareMissionTitleUk : settings.icareMissionTitleEn}
          </h2>

          {/* 3-column timeline */}
          <div className="grid grid-cols-1 md:grid-cols-3 mb-16">
            {([
              { year: "1932", accent: ULTRA,         en: settings.icareMission1932En, uk: settings.icareMission1932Uk, fr: settings.icareMission1932Fr },
              { year: "93",   accent: `${ULTRA}44`,  en: settings.icareMission93En,   uk: settings.icareMission93Uk,   fr: settings.icareMission93Fr   },
              { year: "2026", accent: RED,            en: settings.icareMission2026En, uk: settings.icareMission2026Uk, fr: settings.icareMission2026Fr },
            ] as { year: string; accent: string; en: string; uk: string; fr: string }[]).map((card) => (
              <div
                key={card.year}
                className="pl-8 py-8 pr-6 border-l-2 border-b md:border-b-0 border-[#1a1a1a]"
                style={{ borderLeftColor: card.accent }}
              >
                <div
                  className="text-[52px] font-light text-white/10 mb-4 leading-none"
                  style={{ fontFamily: "NAMU-1400, serif" }}
                >
                  {card.year}
                </div>
                <p className="text-[14px] text-white/70 leading-[1.7]">
                  {fr ? card.fr : uk ? card.uk : card.en}
                </p>
              </div>
            ))}
          </div>

          {/* Central quote — large, centered */}
          <div className="text-center py-12 border-t border-[#1a1a1a] mt-8">
            <p
              className="text-[clamp(24px,3.5vw,52px)] text-white/85 italic leading-[1.3] mb-6 max-w-[900px] mx-auto"
              style={{ fontFamily: "NAMU-Pro, sans-serif" }}
            >
              &ldquo;{fr ? settings.icareQuoteFr : uk ? settings.icareQuoteUk : settings.icareQuoteEn}&rdquo;
            </p>
            <p className="text-[11px] tracking-[4px] uppercase text-white/45">
              — {fr ? settings.icareQuoteCiteFr : uk ? settings.icareQuoteCiteUk : settings.icareQuoteCiteEn}
            </p>
          </div>
        </div>
      </section>

      {/* ===== 3. CONCEPT — 3 PILLARS ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ULTRA }}>
            {de ? "Konzept" : fr ? "Concept" : uk ? "Концепція" : "Concept"}
          </div>
          <h2
            className="text-[clamp(28px,4vw,52px)] text-white mb-3"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            {fr ? settings.icareConceptTitleFr : uk ? settings.icareConceptTitleUk : settings.icareConceptTitleEn}
          </h2>
          <p className="text-[15px] text-white/65 mb-12 max-w-[600px] leading-[1.7]">
            {fr ? settings.icareConceptDescFr : uk ? settings.icareConceptDescUk : settings.icareConceptDescEn}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {([
              { num: "I",   en: settings.icarePillar1TitleEn, uk: settings.icarePillar1TitleUk, fr: settings.icarePillar1TitleFr, descEn: settings.icarePillar1DescEn, descUk: settings.icarePillar1DescUk, descFr: settings.icarePillar1DescFr },
              { num: "II",  en: settings.icarePillar2TitleEn, uk: settings.icarePillar2TitleUk, fr: settings.icarePillar2TitleFr, descEn: settings.icarePillar2DescEn, descUk: settings.icarePillar2DescUk, descFr: settings.icarePillar2DescFr },
              { num: "III", en: settings.icarePillar3TitleEn, uk: settings.icarePillar3TitleUk, fr: settings.icarePillar3TitleFr, descEn: settings.icarePillar3DescEn, descUk: settings.icarePillar3DescUk, descFr: settings.icarePillar3DescFr },
            ] as { num: string; en: string; uk: string; fr: string; descEn: string; descUk: string; descFr: string }[]).map((pillar) => (
              <div
                key={pillar.num}
                className="p-8"
                style={{ background: `${ULTRA}0a`, border: `1px solid ${ULTRA}25` }}
              >
                <div
                  className="text-[40px] font-light mb-5 leading-none"
                  style={{ color: OCHRE, fontFamily: "NAMU-1400, serif" }}
                >
                  {pillar.num}
                </div>
                <h3
                  className="text-[17px] text-white mb-4"
                  style={{ fontFamily: "NAMU-1400, serif" }}
                >
                  {fr ? pillar.fr : uk ? pillar.uk : pillar.en}
                </h3>
                <p className="text-[14px] text-white/70 leading-[1.7]">
                  {fr ? pillar.descFr : uk ? pillar.descUk : pillar.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 4. THE SCORE + VIDEO ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ULTRA }}>
            {de ? "Die Partitur" : fr ? "La partition" : uk ? "Партитура" : "The Score"}
          </div>
          <h2
            className="text-[clamp(28px,4vw,52px)] text-white mb-4"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            L&apos;Envol d&apos;Icare
          </h2>
          <p className="text-[15px] text-white/70 mb-2 leading-[1.6]">
            {fr ? settings.icareScoreSubtitleFr : uk ? settings.icareScoreSubtitleUk : settings.icareScoreSubtitleEn}
          </p>
          <p className="text-[15px] text-white/65 mb-10 max-w-[580px] leading-[1.7]">
            {fr ? settings.icareScoreDescFr : uk ? settings.icareScoreDescUk : settings.icareScoreDescEn}
          </p>

          {scoreVideoId ? (
            <>
              <div className="aspect-video rounded-sm overflow-hidden bg-[#111]">
                <iframe
                  src={`https://www.youtube.com/embed/${scoreVideoId}`}
                  title={
                    de
                      ? "Ensemble of Five — Igor Markevitch, L'Envol d'Icare"
                      : fr
                      ? "Ensemble of Five — Igor Markevitch, L'Envol d'Icare"
                      : uk
                      ? "Ensemble of Five — Ігор Маркевич, Політ Ікара"
                      : "Ensemble of Five — Igor Markevitch, L'Envol d'Icare"
                  }
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            </>
          ) : (
            <div
              className="aspect-video rounded-sm flex items-center justify-center"
              style={{ background: `${ULTRA}08`, border: `1px dashed ${ULTRA}30` }}
            >
              <div className="text-center px-6">
                <p
                  className="text-[10px] tracking-[4px] uppercase mb-4"
                  style={{ color: `${ULTRA}80` }}
                >
                  {de ? "Aufnahme in Vorbereitung" : fr ? "Enregistrement à venir" : uk ? "Відео незабаром" : "Score recording forthcoming"}
                </p>
                <p
                  className="text-[28px] text-white/10"
                  style={{ fontFamily: "NAMU-1400, serif" }}
                >
                  Ensemble of Five
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== 5. BOOKING CTA ===== */}
      <section
        className="py-28 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `linear-gradient(135deg, #0A0A0A 0%, ${ULTRA}16 100%)` }}
      >
        <div className="max-w-[800px] mx-auto text-center">
          <div className="mb-6 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ULTRA }}>
            {de ? "Buchung" : fr ? "Diffusion" : uk ? "Бронювання" : "Booking"}
          </div>
          <h2
            className="text-[clamp(36px,5vw,68px)] text-white mb-6 leading-[1.0]"
            style={{ fontFamily: "NAMU-1400, serif" }}
          >
            {fr ? settings.icareCtaTitleFr : uk ? settings.icareCtaTitleUk : settings.icareCtaTitleEn}
          </h2>
          <p className="text-[15px] text-white/40 mb-10 leading-[1.85] max-w-[520px] mx-auto">
            {fr ? settings.icareCtaTextFr : uk ? settings.icareCtaTextUk : settings.icareCtaTextEn}
          </p>
          <a
            href="https://wa.me/33743791841"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex max-w-full items-center gap-3 sm:gap-5 px-6 sm:px-12 py-6 text-white transition-all duration-300 hover:brightness-110 mb-6"
            style={{ backgroundColor: ULTRA, fontFamily: "NAMU-1400, serif" }}
          >
            <span className="text-[13px] tracking-[4px] uppercase font-semibold sm:whitespace-nowrap break-words hyphens-auto">
              {fr ? settings.icareCtaBtnFr : uk ? settings.icareCtaBtnUk : settings.icareCtaBtnEn}
            </span>
            <svg
              width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="1.5"
              className="flex-none transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>
          <p className="text-[11px] tracking-[2px] text-white/20 uppercase">
            art_om@me.com
          </p>
        </div>
      </section>

      {/* ===== Navigation ===== */}
      <WorkFooter slug="icare" locale={locale} />
    </article>
  );
}

/* ─── MERCY page — pandemic-born work, Max Richter Voices ─── */
async function MercyPage({
  locale,
  t,
}: {
  work: NonNullable<ReturnType<typeof getWorkBySlug>>;
  locale: Locale;
  t: Record<string, string>;
}) {
  const lang = locale;
  const uk = locale === "uk";
  const fr = locale === "fr";
  const settings = await getSiteSettings();

  const ROSE   = "#C4001E";   // deep crimson — Max Richter Voices album palette
  const BLUSH  = "#F07090";   // warm blush accent

  // Parse video: supports Vimeo URLs, YouTube IDs, and full YouTube URLs
  function buildVideoSrc(val: string): string {
    if (!val) return "";
    const vimeoM = val.match(/vimeo\.com\/(\d+)/);
    if (vimeoM) return `https://player.vimeo.com/video/${vimeoM[1]}`;
    if (val.startsWith("http")) return val;
    return `https://www.youtube.com/embed/${val}`;
  }

  return (
    <article className="pt-24 relative" style={{ background: "#0A0608" }}>
      {/* Rose atmospheric glow — full viewport width */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "85vh", background: `radial-gradient(ellipse 70% 100% at 70% 0%, ${ROSE}50 0%, transparent 70%)`, zIndex: 0 }}
      />

      {/* ===== 1. HERO ===== */}
      <section className="relative min-h-[82vh] flex items-center px-6 md:px-16 py-20 border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>
        <div className="relative z-10 w-full max-w-[1200px] mx-auto">
          <Link href={`/${lang}#works`}
            className="inline-block mb-10 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors">
            ← {t["work.back"]}
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-[5fr_6fr] gap-12 items-start">
            {/* Left: cover image or gradient placeholder */}
            <div className="relative aspect-[3/4] rounded-sm overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${ROSE}CC 0%, #7A0022 50%, #1A0008 100%)` }}
            >
              {settings.mercyImage ? (
                <Image src={settings.mercyImage} alt="Mercy" fill className="object-cover" priority />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <p className="text-[11px] tracking-[6px] uppercase text-white/15">Mercy</p>
                  <p className="text-[9px] tracking-[2px] uppercase text-white/10">Max Richter · Voices</p>
                </div>
              )}
              <div className="absolute inset-0"
                style={{ background: "linear-gradient(to bottom, transparent 55%, #0A0608 100%)" }}
              />
            </div>

            {/* Right: title + meta */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="inline-block w-2 h-2 rounded-full flex-none" style={{ backgroundColor: ROSE }} />
                <span className="text-[11px] tracking-[5px] uppercase" style={{ color: BLUSH }}>
                  {fr ? settings.mercyHeroLabelFr : uk ? settings.mercyHeroLabelUk : settings.mercyHeroLabelEn}
                </span>
              </div>

              <h1 className="text-[clamp(72px,11vw,140px)] leading-[0.88] text-white mb-8"
                style={{ fontFamily: "NAMU-1400, serif", letterSpacing: "-3px" }}>
                Mercy
              </h1>

              <p className="text-[16px] text-white/50 mb-3" style={{ fontFamily: "NAMU-Pro, sans-serif" }}>
                {fr ? settings.mercyHeroSubtitleFr : uk ? settings.mercyHeroSubtitleUk : settings.mercyHeroSubtitleEn}
              </p>
              <p className="text-[15px] text-white/35 mb-10 leading-[1.7] max-w-[460px]">
                {fr ? settings.mercyHeroTaglineFr : uk ? settings.mercyHeroTaglineUk : settings.mercyHeroTaglineEn}
              </p>

              {/* Chips — editable in Notion Mercy DB: mercy_chip_1 … mercy_chip_4 */}
              <div className="flex flex-wrap gap-2 mb-10">
                {([
                  { en: settings.mercyChip1En, uk: settings.mercyChip1Uk, fr: settings.mercyChip1Fr },
                  { en: settings.mercyChip2En, uk: settings.mercyChip2Uk, fr: settings.mercyChip2Fr },
                  { en: settings.mercyChip3En, uk: settings.mercyChip3Uk, fr: settings.mercyChip3Fr },
                  { en: settings.mercyChip4En, uk: settings.mercyChip4Uk, fr: settings.mercyChip4Fr },
                ] as { en: string; uk: string; fr: string }[]).filter(c => c.en || c.uk).map((chip, i) => (
                  <span key={i} className="text-[10px] tracking-[2px] uppercase px-3 py-1.5"
                    style={{ border: `1px solid ${ROSE}55`, color: "#777" }}>
                    {fr ? chip.fr : uk ? chip.uk : chip.en}
                  </span>
                ))}
              </div>

              <a href="https://wa.me/33743791841" target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 px-8 py-4 text-white transition-all duration-300 hover:brightness-110"
                style={{ backgroundColor: ROSE, fontFamily: "NAMU-1400, serif" }}>
                <span className="text-[12px] tracking-[4px] uppercase font-semibold">
                  {fr ? settings.mercyCtaBtnFr : uk ? settings.mercyCtaBtnUk : settings.mercyCtaBtnEn}
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                  className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
                  <path d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. VIDEO — right after hero, only shown if mercy_video_1 set in Notion ===== */}
      {settings.mercyVideo1Id && (
        <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
          <div className="max-w-[1200px] mx-auto">
            <div className="mb-8 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ROSE }}>
              {fr ? "Vidéo" : uk ? "Відео" : "Video"}
            </div>
            <div className="aspect-video rounded-sm overflow-hidden bg-[#111]">
              <iframe
                src={buildVideoSrc(settings.mercyVideo1Id)}
                title={fr ? settings.mercyVideo1Fr : uk ? settings.mercyVideo1Uk : settings.mercyVideo1En}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen className="w-full h-full"
              />
            </div>
            {(settings.mercyVideo1En || settings.mercyVideo1Uk) && (
              <p className="text-[13px] text-white/35 mt-4 leading-[1.5]">
                {fr ? settings.mercyVideo1Fr : uk ? settings.mercyVideo1Uk : settings.mercyVideo1En}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ===== 3. THE STORY ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
        <div className="max-w-[800px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ROSE }}>
            {fr ? "L'histoire" : uk ? "Передісторія" : "The Story"}
          </div>
          <h2 className="text-[clamp(28px,4vw,52px)] text-white mb-8 leading-[1.1] break-words"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.mercyIntroTitleFr : uk ? settings.mercyIntroTitleUk : settings.mercyIntroTitleEn}
          </h2>
          <p className="text-[16px] text-white/55 leading-[1.9] break-words overflow-wrap-anywhere">
            {fr ? settings.mercyIntroBodyFr : uk ? settings.mercyIntroBodyUk : settings.mercyIntroBodyEn}
          </p>
        </div>
      </section>

      {/* ===== 4. CONTEXT — MAX RICHTER CHAIN ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `${ROSE}06` }}>
        <div className="max-w-[800px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ROSE }}>
            {fr ? "Contexte" : uk ? "Контекст" : "Context"}
          </div>
          <h2 className="text-[clamp(28px,4vw,52px)] text-white mb-8 leading-[1.1] break-words"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.mercyContextTitleFr : uk ? settings.mercyContextTitleUk : settings.mercyContextTitleEn}
          </h2>
          <p className="text-[16px] text-white/55 leading-[1.9] break-words">
            {fr ? settings.mercyContextBodyFr : uk ? settings.mercyContextBodyUk : settings.mercyContextBodyEn}
          </p>
        </div>
      </section>

      {/* ===== 5. BOOKING CTA ===== */}
      <section className="py-28 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `linear-gradient(135deg, #0A0608 0%, ${ROSE}12 100%)` }}>
        <div className="max-w-[800px] mx-auto text-center">
          <div className="mb-6 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: ROSE }}>
            {fr ? "Contact" : uk ? "Запит" : "Enquiries"}
          </div>
          <h2 className="text-[clamp(36px,5vw,68px)] text-white mb-6 leading-[1.0]"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.mercyCtaTitleFr : uk ? settings.mercyCtaTitleUk : settings.mercyCtaTitleEn}
          </h2>
          <p className="text-[15px] text-white/40 mb-10 leading-[1.85] max-w-[520px] mx-auto">
            {fr ? settings.mercyCtaTextFr : uk ? settings.mercyCtaTextUk : settings.mercyCtaTextEn}
          </p>
          <a href="https://wa.me/33743791841" target="_blank" rel="noopener noreferrer"
            className="group inline-flex max-w-full items-center gap-3 sm:gap-5 px-6 sm:px-12 py-6 text-white transition-all duration-300 hover:brightness-110 mb-6"
            style={{ backgroundColor: ROSE, fontFamily: "NAMU-1400, serif" }}>
            <span className="text-[13px] tracking-[4px] uppercase font-semibold sm:whitespace-nowrap break-words hyphens-auto">
              {fr ? settings.mercyCtaBtnFr : uk ? settings.mercyCtaBtnUk : settings.mercyCtaBtnEn}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
              className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>
          <p className="text-[11px] tracking-[2px] text-white/20 uppercase">art_om@me.com</p>
        </div>
      </section>

      <WorkFooter slug="mercy" locale={locale} />
    </article>
  );
}

/* ─── HUMANS page — Roerich cosmogony, sacred cycle ─── */
async function HumansPage({
  locale,
  t,
}: {
  work: NonNullable<ReturnType<typeof getWorkBySlug>>;
  locale: Locale;
  t: Record<string, string>;
}) {
  const lang = locale;
  const uk = locale === "uk";
  const fr = locale === "fr";
  const settings = await getSiteSettings();

  const INDIGO = "#28186A";   // deep space indigo — Roerich cosmogony
  const VIOLET = "#7B3FD4";   // cosmic violet
  const GOLD   = "#C89A14";   // sacred gold — muted, like old icon gilding

  return (
    <article className="pt-24 relative" style={{ background: "#070511" }}>
      {/* Violet atmospheric glow — article level so it's never clipped */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "80vh", background: `radial-gradient(ellipse 75% 100% at 65% 0%, ${INDIGO}55 0%, transparent 70%)`, zIndex: 0 }}
      />

      {/* ===== 1. HERO ===== */}
      <section className="relative min-h-[82vh] flex items-center px-6 md:px-16 py-20 border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>
        <div className="relative z-10 w-full max-w-[1200px] mx-auto">
          <Link href={`/${lang}#works`}
            className="inline-block mb-10 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors">
            ← {t["work.back"]}
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-[5fr_6fr] gap-12 items-start">
            {/* Left: cover image or cosmic gradient */}
            <div className="relative aspect-[3/4] rounded-sm overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${INDIGO} 0%, #0E0830 50%, #080612 100%)` }}
            >
              {settings.humansImage ? (
                <Image src={settings.humansImage} alt="Humans" fill className="object-cover" priority />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-28 h-28 rounded-full opacity-15"
                    style={{ background: `radial-gradient(circle, ${GOLD} 0%, ${VIOLET} 60%, transparent 100%)` }}
                  />
                  <p className="text-[11px] tracking-[6px] uppercase text-white/15">Humans</p>
                </div>
              )}
              <div className="absolute inset-0"
                style={{ background: "linear-gradient(to bottom, transparent 55%, #080612 100%)" }}
              />
            </div>

            {/* Right: title + meta */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="inline-block w-2 h-2 rounded-full flex-none" style={{ backgroundColor: GOLD }} />
                <span className="text-[11px] tracking-[5px] uppercase" style={{ color: GOLD }}>
                  {fr ? settings.humansHeroLabelFr : uk ? settings.humansHeroLabelUk : settings.humansHeroLabelEn}
                </span>
              </div>

              <h1 className="text-[clamp(72px,11vw,140px)] leading-[0.88] text-white mb-8"
                style={{ fontFamily: "NAMU-1400, serif", letterSpacing: "-3px" }}>
                Humans
              </h1>

              <p className="text-[16px] text-white/50 mb-3" style={{ fontFamily: "NAMU-Pro, sans-serif" }}>
                {fr ? settings.humansHeroSubtitleFr : uk ? settings.humansHeroSubtitleUk : settings.humansHeroSubtitleEn}
              </p>
              <p className="text-[15px] text-white/35 mb-10 leading-[1.7] max-w-[460px]">
                {fr ? settings.humansHeroTaglineFr : uk ? settings.humansHeroTaglineUk : settings.humansHeroTaglineEn}
              </p>

              {/* Chips — editable in Notion Humans DB: humans_chip_1 … humans_chip_4 */}
              <div className="flex flex-wrap gap-2 mb-10">
                {([
                  { en: settings.humansChip1En, uk: settings.humansChip1Uk, fr: settings.humansChip1Fr },
                  { en: settings.humansChip2En, uk: settings.humansChip2Uk, fr: settings.humansChip2Fr },
                  { en: settings.humansChip3En, uk: settings.humansChip3Uk, fr: settings.humansChip3Fr },
                  { en: settings.humansChip4En, uk: settings.humansChip4Uk, fr: settings.humansChip4Fr },
                ] as { en: string; uk: string; fr: string }[]).filter(c => c.en || c.uk).map((chip, i) => (
                  <span key={i} className="text-[10px] tracking-[2px] uppercase px-3 py-1.5"
                    style={{ border: `1px solid ${VIOLET}55`, color: "#777" }}>
                    {fr ? chip.fr : uk ? chip.uk : chip.en}
                  </span>
                ))}
              </div>

              <a href="https://wa.me/33743791841" target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 px-8 py-4 text-white transition-all duration-300 hover:brightness-110"
                style={{ backgroundColor: VIOLET, fontFamily: "NAMU-1400, serif" }}>
                <span className="text-[12px] tracking-[4px] uppercase font-semibold">
                  {fr ? settings.humansCtaBtnFr : uk ? settings.humansCtaBtnUk : settings.humansCtaBtnEn}
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                  className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
                  <path d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. VIDEO — only shown if humans_video_1 set in Notion ===== */}
      {settings.humansVideo1Id && (
        <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
          <div className="max-w-[1200px] mx-auto">
            <div className="mb-8 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: GOLD }}>
              {fr ? "Vidéo" : uk ? "Відео" : "Video"}
            </div>
            <div className="aspect-video rounded-sm overflow-hidden bg-[#111]">
              <iframe
                src={`https://www.youtube.com/embed/${settings.humansVideo1Id}`}
                title={fr ? settings.humansVideo1Fr : uk ? settings.humansVideo1Uk : settings.humansVideo1En}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen className="w-full h-full"
              />
            </div>
            {(settings.humansVideo1En || settings.humansVideo1Uk) && (
              <p className="text-[13px] text-white/35 mt-4 leading-[1.5]">
                {fr ? settings.humansVideo1Fr : uk ? settings.humansVideo1Uk : settings.humansVideo1En}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ===== 3. CONCEPT ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]">
        <div className="max-w-[800px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: GOLD }}>
            {fr ? "Concept" : uk ? "Концепція" : "Concept"}
          </div>
          <h2 className="text-[clamp(28px,4vw,52px)] text-white mb-8 leading-[1.1]"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.humansIntroTitleFr : uk ? settings.humansIntroTitleUk : settings.humansIntroTitleEn}
          </h2>
          <p className="text-[16px] text-white/50 leading-[1.9]">
            {fr ? settings.humansIntroBodyFr : uk ? settings.humansIntroBodyUk : settings.humansIntroBodyEn}
          </p>
        </div>
      </section>

      {/* ===== 4. THE MYTH ===== */}
      <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `${INDIGO}08` }}>
        <div className="max-w-[800px] mx-auto">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: GOLD }}>
            {fr ? "Le mythe" : uk ? "Міф" : "The Myth"}
          </div>
          <h2 className="text-[clamp(28px,4vw,52px)] text-white mb-8 leading-[1.1]"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.humansMythTitleFr : uk ? settings.humansMythTitleUk : settings.humansMythTitleEn}
          </h2>
          <p className="text-[16px] text-white/50 leading-[1.9]">
            {fr ? settings.humansMythBodyFr : uk ? settings.humansMythBodyUk : settings.humansMythBodyEn}
          </p>
        </div>
      </section>

      {/* ===== 5. BOOKING CTA ===== */}
      <section className="py-28 px-6 md:px-16 border-b border-[#1a1a1a]"
        style={{ background: `linear-gradient(135deg, #080612 0%, ${INDIGO}22 100%)` }}>
        <div className="max-w-[800px] mx-auto text-center">
          <div className="mb-6 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: GOLD }}>
            {fr ? "Contact" : uk ? "Запит" : "Enquiries"}
          </div>
          <h2 className="text-[clamp(36px,5vw,68px)] text-white mb-6 leading-[1.0]"
            style={{ fontFamily: "NAMU-1400, serif" }}>
            {fr ? settings.humansCtaTitleFr : uk ? settings.humansCtaTitleUk : settings.humansCtaTitleEn}
          </h2>
          <p className="text-[15px] text-white/40 mb-10 leading-[1.85] max-w-[520px] mx-auto">
            {fr ? settings.humansCtaTextFr : uk ? settings.humansCtaTextUk : settings.humansCtaTextEn}
          </p>
          <a href="https://wa.me/33743791841" target="_blank" rel="noopener noreferrer"
            className="group inline-flex max-w-full items-center gap-3 sm:gap-5 px-6 sm:px-12 py-6 text-white transition-all duration-300 hover:brightness-110 mb-6"
            style={{ backgroundColor: VIOLET, fontFamily: "NAMU-1400, serif" }}>
            <span className="text-[13px] tracking-[4px] uppercase font-semibold sm:whitespace-nowrap break-words hyphens-auto">
              {fr ? settings.humansCtaBtnFr : uk ? settings.humansCtaBtnUk : settings.humansCtaBtnEn}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
              className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>
          <p className="text-[11px] tracking-[2px] text-white/20 uppercase">art_om@me.com</p>
        </div>
      </section>

      <WorkFooter slug="humans" locale={locale} />
    </article>
  );
}

/* ─── Generic work page (for non-ANIMA works) ─── */
async function GenericWorkPage({
  work,
  locale,
  t,
}: {
  work: NonNullable<ReturnType<typeof getWorkBySlug>>;
  locale: Locale;
  t: Record<string, string>;
}) {
  const settings = localizeSettings(await getSiteSettings(), locale);
  const s = work.slug;
  const uk = locale === "uk";
  const fr = locale === "fr";
  const de = locale === "de";

  // Returns Notion-overridden caption for a video at position `idx`, falling back to works.ts title
  const getVideoCaption = (idx: number): string => {
    const v = work.videos?.[idx];
    if (!v) return "";
    type Cap = { en: string; uk: string; fr: string };
    const caps: Record<string, Cap[]> = {
      "the-ants":  [{ en: settings.theAntsVideo1En,  uk: settings.theAntsVideo1Uk,  fr: settings.theAntsVideo1Fr  },
                    { en: settings.theAntsVideo2En,  uk: settings.theAntsVideo2Uk,  fr: settings.theAntsVideo2Fr  }],
      "mozart25":  [{ en: settings.mozart25Video1En, uk: settings.mozart25Video1Uk, fr: settings.mozart25Video1Fr },
                    { en: settings.mozart25Video2En, uk: settings.mozart25Video2Uk, fr: settings.mozart25Video2Fr }],
      "adios":     [{ en: settings.adiosVideo1En,    uk: settings.adiosVideo1Uk,    fr: settings.adiosVideo1Fr    },
                    { en: settings.adiosVideo2En,    uk: settings.adiosVideo2Uk,    fr: settings.adiosVideo2Fr    }],
      "carmen":    [{ en: settings.carmenVideo1En,   uk: settings.carmenVideo1Uk,   fr: settings.carmenVideo1Fr   }],
    };
    const cap = caps[s]?.[idx];
    if (!cap) return v.title[locale];
    return (fr ? cap.fr : uk ? cap.uk : cap.en) || v.title[locale];
  };

  // Per-work Notion overrides — lookup map covers all 4 fully-editable works
  type WorkOv = { titleEn: string; titleUk: string; titleFr: string; subtitleEn: string; subtitleUk: string; subtitleFr: string; descEn: string; descUk: string; descFr: string; year: string; music: string };
  const workOverrides: Record<string, WorkOv> = {
    "the-ants": { titleEn: settings.theAntsTitleEn,   titleUk: settings.theAntsTitleUk,   titleFr: settings.theAntsTitleFr,   subtitleEn: settings.theAntsSubtitleEn,   subtitleUk: settings.theAntsSubtitleUk,   subtitleFr: settings.theAntsSubtitleFr,   descEn: settings.theAntsDescriptionEn,   descUk: settings.theAntsDescriptionUk,   descFr: settings.theAntsDescriptionFr,   year: settings.theAntsYear,   music: settings.theAntsMusic },
    "mozart25": { titleEn: settings.mozart25TitleEn,  titleUk: settings.mozart25TitleUk,  titleFr: settings.mozart25TitleFr,  subtitleEn: settings.mozart25SubtitleEn,  subtitleUk: settings.mozart25SubtitleUk,  subtitleFr: settings.mozart25SubtitleFr,  descEn: settings.mozart25DescriptionEn,  descUk: settings.mozart25DescriptionUk,  descFr: settings.mozart25DescriptionFr,  year: settings.mozart25Year,  music: settings.mozart25Music },
    "adios":    { titleEn: settings.adiosTitleEn,     titleUk: settings.adiosTitleUk,     titleFr: settings.adiosTitleFr,     subtitleEn: settings.adiosSubtitleEn,     subtitleUk: settings.adiosSubtitleUk,     subtitleFr: settings.adiosSubtitleFr,     descEn: settings.adiosDescriptionEn,     descUk: settings.adiosDescriptionUk,     descFr: settings.adiosDescriptionFr,     year: settings.adiosYear,     music: settings.adiosMusic },
    "carmen":   { titleEn: settings.carmenTitleEn,    titleUk: settings.carmenTitleUk,    titleFr: settings.carmenTitleFr,    subtitleEn: settings.carmenSubtitleEn,    subtitleUk: settings.carmenSubtitleUk,    subtitleFr: settings.carmenSubtitleFr,    descEn: settings.carmenDescriptionEn,    descUk: settings.carmenDescriptionUk,    descFr: settings.carmenDescriptionFr,    year: settings.carmenYear,    music: settings.carmenMusic },
  };
  const ov = workOverrides[s];

  const displayTitle       = (fr ? ov?.titleFr : uk ? ov?.titleUk     : ov?.titleEn)     || work.title[locale];
  const displaySubtitle    = (fr ? ov?.subtitleFr : uk ? ov?.subtitleUk  : ov?.subtitleEn)  || work.subtitle[locale];
  const displayDescription = (fr ? ov?.descFr : uk ? ov?.descUk      : ov?.descEn)      || work.description[locale];
  const displayYear        = ov?.year  || work.year;
  const displayMusic       = ov?.music || work.music;

  // Per-work atmospheric palette — bg color, glow color, accent color for labels/CTA
  type WorkTheme = { bg: string; glow: string; accent: string };
  const workThemes: Record<string, WorkTheme> = {
    "the-ants": { bg: "#070401", glow: "#B8451A",  accent: "#C44A00" },  // terra amber — earth, Vivaldi, antiquity
    "mozart25": { bg: "#020810", glow: "#1E52A0",  accent: "#1E52A0" },  // French blue — Rococo, classical
    "adios":    { bg: "#080808", glow: "#8C7E72",  accent: "#B0A090" },  // warm pearl — departure, melancholy
    "carmen":   { bg: "#010804", glow: "#1A6040",  accent: "#1A6B3C" },  // forest emerald — flamenco tension
  };
  const theme = workThemes[s] ?? { bg: "#0A0A0A", glow: "#C8102E", accent: "#C8102E" };

  return (
    <article className="pt-24 relative" style={{ background: theme.bg }}>
      {/* Atmospheric glow — full viewport width, fades from top-left */}
      <div
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "75vh", background: `radial-gradient(ellipse 80% 100% at 15% 0%, ${theme.glow}55 0%, transparent 65%)`, zIndex: 0 }}
      />

      {/* ── HEADER: title + description side by side ── */}
      <section className="relative px-6 md:px-16 py-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]" style={{ zIndex: 1 }}>
        <Link
          href={`/${locale}#works`}
          className="inline-block mb-8 text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors"
        >
          ← {t["work.back"]}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-12 items-start">
          {/* Left: title */}
          <div>
            <div className="mb-2 text-[11px] tracking-[3px] uppercase font-semibold" style={{ color: theme.accent }}>
              {displayYear} · {displayMusic}
            </div>
            <h1
              className="text-[clamp(40px,6vw,80px)] leading-[1.05] text-brand-white mb-3"
              style={{ fontFamily: "NAMU-1400, serif" }}
            >
              {displayTitle}
            </h1>
            <p className="text-lg text-brand-grey">
              {displaySubtitle}
            </p>
          </div>

          {/* Right: description */}
          <div className="md:pt-8">
            <p className="text-[16px] text-[#aaa] leading-[1.8]">
              {displayDescription}
            </p>
          </div>
        </div>
      </section>

      {/* ── PHOTO SLIDER — full width, right after header.
           Skipped for works that show gallery photos beside the video instead. ── */}
      {work.gallery && work.gallery.length > 0 && !(work.videos?.length === 1) && (() => {
        // Per-work thumbnail object-position overrides
        const thumbPositions: Record<string, Record<number, string>> = {
          "adios": { 1: "top" },
        };
        const overrides = thumbPositions[s] ?? {};
        const positions = work.gallery!.map((_, i) => overrides[i] ?? "center");
        return <PhotoSlider photos={work.gallery!} objectPositions={positions} />;
      })()}

      {/* ── VIDEO ── */}
      {work.videos && work.videos.length > 0 ? (
        <section className="py-20 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
          <div className="mb-2 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: theme.accent }}>
            {fr ? "Vidéo" : locale === "uk" ? "Відео" : "Video"}
          </div>

          {/* Single video + gallery photos side by side (e.g. Carmen) */}
          {work.videos.length === 1 && work.gallery && work.gallery.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 items-start">
              {/* Left: video */}
              <div>
                <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
                  <iframe
                    src={`https://www.youtube.com/embed/${work.videos[0].id}`}
                    title={getVideoCaption(0)}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
                <p className="text-[14px] font-semibold text-white/80 mt-4 leading-[1.5]">{getVideoCaption(0)}</p>
              </div>
              {/* Right: photos stacked, same lightbox/zoom/swipe as rest of site */}
              <div className="flex flex-col gap-4">
                {work.gallery.map((src, i) => (
                  <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#111]">
                    <ZoomableImage
                      src={src}
                      alt={`Photo ${i + 1}`}
                      fill
                      className="object-cover"
                      fit="contain"
                      group={work.gallery!}
                      groupIndex={i}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Multiple videos — original grid layout */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              {work.videos.map((video, idx) => (
                <div key={video.id}>
                  <div className="aspect-video rounded-lg overflow-hidden bg-[#111]">
                    <iframe
                      src={`https://www.youtube.com/embed/${video.id}`}
                      title={getVideoCaption(idx)}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                  <p className="text-[14px] font-semibold text-white/80 mt-4 leading-[1.5]">{getVideoCaption(idx)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="py-20 px-6 md:px-16 max-w-[1200px] mx-auto border-b border-[#1a1a1a]">
          <div className="aspect-[21/9] bg-[#0d0d0d] border border-[#1a1a1a] rounded-lg flex items-center justify-center">
            <div className="text-center px-6">
              <p className="text-[11px] tracking-[4px] uppercase text-brand-red/50 mb-3">
                {fr ? "Projet en développement" : locale === "uk" ? "Проєкт у розробці" : "Project in development"}
              </p>
              <span className="text-3xl text-brand-grey/20" style={{ fontFamily: "NAMU-1400, serif" }}>
                {work.title[locale]}
              </span>
              <p className="text-[13px] text-brand-dark-grey/60 mt-4 leading-[1.6]">
                {fr
                  ? "Vidéos et contenus disponibles prochainement"
                  : locale === "uk"
                  ? "Відео та матеріали з'являться найближчим часом"
                  : "Video and materials coming soon"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── PREMIERE CTA — shown for the-ants, mozart25, carmen ── */}
      {(s === "the-ants" || s === "mozart25" || s === "carmen") && (() => {
        type Texts = { titleEn: string; titleUk: string; titleFr: string; textEn: string; textUk: string; textFr: string; btnEn: string; btnUk: string; btnFr: string };
        const map: Record<string, Texts> = {
          "the-ants": { titleEn: settings.theAntsPremiereTitleEn, titleUk: settings.theAntsPremiereTitleUk, titleFr: settings.theAntsPremiereTitleFr, textEn: settings.theAntsPremiereTextEn, textUk: settings.theAntsPremiereTextUk, textFr: settings.theAntsPremiereTextFr, btnEn: settings.theAntsPremiereBtnEn, btnUk: settings.theAntsPremiereBtnUk, btnFr: settings.theAntsPremiereBtnFr },
          "mozart25": { titleEn: settings.mozart25PremiereTitleEn, titleUk: settings.mozart25PremiereTitleUk, titleFr: settings.mozart25PremiereTitleFr, textEn: settings.mozart25PremiereTextEn, textUk: settings.mozart25PremiereTextUk, textFr: settings.mozart25PremiereTextFr, btnEn: settings.mozart25PremiereBtnEn, btnUk: settings.mozart25PremiereBtnUk, btnFr: settings.mozart25PremiereBtnFr },
          "carmen":   { titleEn: settings.carmenPremiereTitleEn,  titleUk: settings.carmenPremiereTitleUk,  titleFr: settings.carmenPremiereTitleFr,  textEn: settings.carmenPremiereTextEn,  textUk: settings.carmenPremiereTextUk,  textFr: settings.carmenPremiereTextFr,  btnEn: settings.carmenPremiereBtnEn,  btnUk: settings.carmenPremiereBtnUk,  btnFr: settings.carmenPremiereBtnFr  },
        };
        const p = map[s];
        return (
          <section className="py-24 px-6 md:px-16 border-b border-[#1a1a1a]" style={{ background: `${theme.bg}` }}>
            <div className="max-w-[800px] mx-auto text-center">
              <div className="mb-4 text-[11px] tracking-[5px] uppercase font-semibold" style={{ color: theme.accent }}>
                {de ? "Buchung" : fr ? "Diffusion" : uk ? "Бронювання" : "Booking"}
              </div>
              <h2
                className="text-[clamp(32px,5vw,60px)] text-brand-white mb-6 leading-[1.05]"
                style={{ fontFamily: "NAMU-1400, serif" }}
              >
                {fr ? p.titleFr : uk ? p.titleUk : p.titleEn}
              </h2>
              <p className="text-[15px] text-[#999] mb-10 leading-[1.8] max-w-[520px] mx-auto">
                {fr ? p.textFr : uk ? p.textUk : p.textEn}
              </p>
              <a
                href="https://wa.me/33743791841"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex max-w-full items-center gap-3 sm:gap-5 px-6 sm:px-12 py-6 text-white transition-all duration-300 hover:brightness-110 rounded-sm"
                style={{ backgroundColor: theme.accent, fontFamily: "NAMU-1400, serif" }}
              >
                <span className="text-[13px] tracking-[4px] uppercase font-semibold sm:whitespace-nowrap break-words hyphens-auto">
                  {fr ? p.btnFr : uk ? p.btnUk : p.btnEn}
                </span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                  className="flex-none transition-transform duration-200 group-hover:translate-x-0.5">
                  <path d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </section>
        );
      })()}

      <WorkFooter slug={work.slug} locale={locale} />
    </article>
  );
}

/* ─── Per-work accent colors — source of truth for MarqueeCTA theming ─── */
const WORK_ACCENTS: Record<string, string> = {
  "the-ants": "#C44A00",   // terra amber
  "mozart25": "#1E52A0",   // French blue
  "anima":    "#8B0A1A",   // deep burgundy
  "adios":    "#A09288",   // warm ash
  "carmen":   "#1A6B3C",   // emerald
  "firebird": "#0F2760",   // midnight ultramarine
  "icare":    "#1B45B5",   // Paris cerulean
  "mercy":    "#C4001E",   // deep crimson
  "humans":   "#7B3FD4",   // violet
};

/* ─── Work Footer: CTA strip only (prev/next nav removed) ─── */
async function WorkFooter({ slug, locale }: { slug: string; locale: Locale }) {
  const [allWorks, rawSettings] = await Promise.all([getWorks(), getSiteSettings()]);
  const settings = localizeSettings(rawSettings, locale);

  const currentIndex = allWorks.findIndex((w) => w.slug === slug);
  const nextWork =
    currentIndex < allWorks.length - 1 ? allWorks[currentIndex + 1] : null;

  // CTA source = next work; if last, loop to first
  const ctaWork = nextWork ?? allWorks[0];
  const ctaTitle = ctaWork?.title[locale] ?? "";
  // Some works have dark photos that don't suit image-fill — list them here
  const noImageFillSlugs = ["mozart25"];
  const ctaImage =
    ctaWork && !noImageFillSlugs.includes(ctaWork.slug)
      ? (ctaWork.image ?? "")
      : "";
  const ctaHref = ctaWork
    ? pathLang(locale, `/works/${ctaWork.slug}`)
    : `/${locale}#works`;

  // Accent = current page's palette color (the strip belongs to THIS page)
  const accentColor = WORK_ACCENTS[slug] ?? "#C8102E";

  return (
    <MarqueeCTA
      locale={locale}
      workTitle={ctaTitle}
      workImage={ctaImage || undefined}
      href={ctaHref}
      textEn={settings.ctaTextEn}
      textUk={settings.ctaTextUk}
      textFr={settings.ctaTextFr}
      accentColor={accentColor}
    />
  );
}

/* ─── Main Page Component ─── */
export default async function WorkPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  /* Німецькою — лише ICARE і (за прапорцем) MOZART25; решта творів веде на EN. */
  if (lang === "de" && !hasDePage(`/works/${slug}`)) redirect(pathLang("en", `/works/${slug}`));
  const locale = lang as Locale;
  const t = await getDictionary(locale);

  // Dynamic: try Notion first, fallback to static
  const allWorks = await getWorks();
  const work = allWorks.find((w) => w.slug === slug) || getWorkBySlug(slug);

  if (!work) notFound();

  if (slug === "anima") {
    return <AnimaPage work={work} locale={locale} t={t} />;
  }

  if (slug === "firebird") {
    /* Нова сторінка Жар-Птиці — чернетка до релізу (@/lib/drafts): у
       продакшені (без прапорця) лишається стара FirebirdPage з кнопкою на surge. */
    if (DRAFT_FIREBIRD) {
      return (
        <>
          <JsonLd data={firebirdJsonLd(textLocale(locale))} />
          <FirebirdLanding locale={locale} />
        </>
      );
    }
    return <FirebirdPage work={work} locale={locale} t={t} />;
  }

  if (slug === "icare") {
    return <IcarePage work={work} locale={locale} t={t} />;
  }

  if (slug === "mercy") {
    return <MercyPage work={work} locale={locale} t={t} />;
  }

  if (slug === "humans") {
    return <HumansPage work={work} locale={locale} t={t} />;
  }

  return <GenericWorkPage work={work} locale={locale} t={t} />;
}
