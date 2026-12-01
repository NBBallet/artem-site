"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale } from "@/lib/i18n";
import { DRAFT_DOSSIER } from "@/lib/drafts";
import { FONT } from "@/lib/brand";

interface NavbarProps {
  lang: Locale;
  t: Record<string, string>;
}

const LANG_LABEL: Record<Locale, string> = { en: "EN", uk: "UA", fr: "FR" };
/** Display order of the switcher (routing order lives in @/lib/i18n). */
const LANG_ORDER: Locale[] = ["en", "fr", "uk"];

/** Шапка прототипу MOZART25 (прапорці DRAFT_MOST / DRAFT_DOSSIER; див. layout.tsx). */
export default function DossierNavbar({ lang, t }: NavbarProps) {
  const pathname = usePathname();
  const onCv = pathname.startsWith(`/${lang}/cv`);
  const onDossier = pathname.startsWith(`/${lang}/dossier`);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-black/92 backdrop-blur-[12px] border-b border-line-2 px-4 sm:px-6 md:px-10 py-3 flex items-center justify-between">
      <Link
        href={`/${lang}`}
        className="text-[12px] sm:text-sm tracking-[0.5px] sm:tracking-[4px] whitespace-nowrap shrink min-w-0 text-brand-grey hover:text-brand-red transition-colors"
        style={{ fontFamily: FONT.display }}
      >
        <span className="sm:hidden">A. HORDIEIEV</span>
        <span className="hidden sm:inline">ARTEM HORDIEIEV</span>
      </Link>
      <div className="flex items-center gap-2 sm:gap-4 shrink-0 ml-3">
        {/* Один заклик — досьє (сторінка повернення /dossier, noindex). Решта
            пунктів меню прибрано: на сайті все йде через MOZART25. */}
        {DRAFT_DOSSIER && (
          <Link
            href={`/${lang}/dossier`}
            aria-current={onDossier ? "page" : undefined}
            className="nb-btn nb-btn-sm text-[11px] tracking-[1px] sm:tracking-[2px] uppercase px-2.5 sm:px-3.5 py-1.5 rounded-sm whitespace-nowrap bg-brand-red text-brand-white hover:bg-brand-white hover:text-brand-red transition-colors"
          >
            <span className="sm:hidden">Dossier</span>
            <span className="hidden sm:inline">{lang === "fr" ? "Demander le dossier" : "Request the dossier"}</span>
          </Link>
        )}
        <Link
          href={`/${lang}/cv`}
          aria-current={onCv ? "page" : undefined}
          className="text-[11px] tracking-[1px] sm:tracking-[2px] uppercase px-1 py-1.5 text-brand-grey hover:text-brand-red transition-colors"
        >
          {t["nav.cv"]}
        </Link>
        <div className="nb-langs flex items-center gap-1 border border-brand-red/30 rounded overflow-hidden">
          {LANG_ORDER.map((locale) => {
            const isActive = locale === lang;
            const path = pathname.replace(`/${lang}`, `/${locale}`);
            return isActive ? (
              <span
                key={locale}
                className="text-[11px] tracking-[1px] sm:tracking-[2px] uppercase text-brand-white bg-brand-red/30 px-2 sm:px-3 py-1"
              >
                {LANG_LABEL[locale]}
              </span>
            ) : (
              <Link
                key={locale}
                href={path}
                className="text-[11px] tracking-[1px] sm:tracking-[2px] uppercase text-brand-red hover:text-brand-white transition-colors px-2 sm:px-3 py-1"
              >
                {LANG_LABEL[locale]}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
