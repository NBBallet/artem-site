import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n";
import { DRAFT_DOSSIER } from "@/lib/drafts";
import { buildMetadata } from "@/lib/seo";
import { COPY, DOSSIER_PDF, EMAIL, type DossierLang } from "@/lib/dossier-copy";
import { ReplyForm, VideoFacade } from "@/components/DossierInteractive";
import DossierAnalytics from "@/components/DossierAnalytics";

/* Сторінка повернення для директора (чернетка, 30.11.2026): див. src/lib/drafts.ts.
   Українська версія показує англійський текст: мови сторінки — EN і FR. */

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "fr" }, { lang: "uk" }];
}

function pick(lang: string): DossierLang {
  return lang === "fr" ? "fr" : "en";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const l: Locale = hasLocale(lang) ? lang : "en";
  const c = COPY[pick(lang)];
  return buildMetadata({ lang: l, path: "/dossier", title: c.metaTitle, description: c.metaDesc, noindex: true });
}

export default async function DossierPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang) || !DRAFT_DOSSIER) notFound();
  const l = pick(lang);
  const c = COPY[l];
  const plex = { fontFamily: "'IBM Plex Sans', sans-serif" } as const;

  return (
    <div className="min-h-screen bg-[#1D1D1B] text-[#EDE3DD] pt-[64px]" style={plex}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500&display=swap"
      />
      <DossierAnalytics />
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 md:px-10 pb-16">
        <section className="grid gap-6 md:gap-10 md:grid-cols-[1.35fr_1fr] md:items-center md:min-h-[calc(100vh-64px)] py-4 md:py-8">
          <div>
            <VideoFacade lang={l} />
            <p className="mt-3 text-[13px] text-[#B9B2AE]">{c.videoCaption}</p>
          </div>
          <div>
            <h1
              className="text-[#FBD9C9] leading-[1.05] text-[44px] md:text-[56px]"
              style={{ fontFamily: "NAMU-1400, serif" }}
            >
              {c.titleA} {c.titleB}
            </h1>
            <p className="mt-2 text-[15px] text-[#F5A57C]">{c.meta}</p>
            <p className="mt-5 text-[17px] font-light leading-relaxed">{c.lead}</p>
            <p className="mt-3 text-[17px] font-light leading-relaxed">{c.p1}</p>
            <p className="mt-4 text-[14px] text-[#B9B2AE]">{c.credit}</p>
            {DOSSIER_PDF ? (
              <a
                href={DOSSIER_PDF}
                className="mt-6 inline-block rounded-full px-6 py-3 text-[15px] font-medium bg-[#FBD9C9] text-[#1D1D1B]"
              >
                {c.dossier}
              </a>
            ) : (
              <span className="mt-6 inline-block rounded-full px-6 py-3 text-[15px] font-medium border border-dashed border-[#FBD9C9] text-[#FBD9C9]">
                {c.dossier} {c.dossierPending}
              </span>
            )}
          </div>
        </section>

        <section className="bg-[#3C3C3B] rounded-lg p-6 md:p-10 grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <div>
            <h2 className="text-[#FBD9C9] text-[30px]" style={{ fontFamily: "NAMU-1400, serif" }}>
              {c.replyTitle}
            </h2>
            <p className="mt-4 text-[15px] text-[#EDE3DD]">
              {c.orMail}{" "}
              <a className="text-[#F5A57C] underline-offset-4 underline" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            </p>
          </div>
          <ReplyForm lang={l} />
        </section>

        <p className="mt-8 text-[12px] leading-relaxed text-[#B9B2AE] max-w-[720px]">{c.notice}</p>
      </div>
    </div>
  );
}
