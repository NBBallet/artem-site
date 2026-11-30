"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale } from "@/lib/i18n";
import { DRAFT_PROGRAMMER } from "@/lib/drafts";
import { hasDePage, stripLang } from "@/lib/de-pages";

interface NavbarProps {
  lang: Locale;
  t: Record<string, string>;
}

const LANG_LABEL: Record<Locale, string> = { en: "EN", uk: "UA", fr: "FR", de: "DE" };
/** Display order of the switcher (routing order lives in @/lib/i18n). */
const LANG_ORDER: Locale[] = ["en", "fr", "de", "uk"];
/* uk — версія для правок Артема, не індексується (30.11.2026): відвідувачам її
   не пропонуємо; перемикач показує UA лише на preview і локально (та коли ти вже на /uk). */
const SHOW_UK =
  process.env.NEXT_PUBLIC_SITE_ENV === "preview" || process.env.NODE_ENV === "development";

export default function Navbar({ lang, t }: NavbarProps) {
  const pathname = usePathname();
  const onCv = pathname.startsWith(`/${lang}/cv`);
  const onPro = pathname.startsWith(`/${lang}/programmer`);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/92 backdrop-blur-[12px] border-b border-[#222] px-4 sm:px-6 md:px-10 py-3 flex items-center justify-between">
      <Link
        href={`/${lang}`}
        className="font-[NAMU-1400] text-sm tracking-[2px] sm:tracking-[4px] text-brand-grey hover:text-brand-red transition-colors"
        style={{ fontFamily: "NAMU-1400, serif" }}
      >
        ARTEM HORDIEIEV
      </Link>
      <div className="flex items-center gap-3 sm:gap-6">
        <a
          href={`/${lang}#works`}
          className="text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors hidden sm:block"
        >
          {t["nav.works"]}
        </a>
        <a
          href={`/${lang}#about`}
          className="text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors hidden sm:block"
        >
          {t["nav.about"]}
        </a>
        {/* Espace pro — професійний розділ для програматорів. ЧЕРНЕТКА: розділ
            ще не затверджений на канвасі, тому в продакшені пункт не рендериться
            і сам маршрут віддає 404 (@/lib/drafts). Ховається на телефоні, як
            «Роботи» і «Про мене»: продюсер відкриває сайт із комп'ютера, а на
            375 px нав уже впритул (див. коментар нижче). */}
        {DRAFT_PROGRAMMER && lang !== "de" && (
          <Link
            href={`/${lang}/programmer`}
            aria-current={onPro ? "page" : undefined}
            className={`text-[11px] tracking-[2px] uppercase transition-colors hidden sm:block ${
              onPro ? "text-brand-red" : "text-brand-grey hover:text-brand-red"
            }`}
          >
            {t["nav.pro"]}
          </Link>
        )}
        {/* CV — головна дія в навігації, тому єдиний тут суцільний фірмовий
            червоний. На наведенні інвертується так само, як кнопка «Завантажити
            PDF» на самій сторінці резюме, а коли ти вже на ній — стає контурним,
            щоб не тиснути на дію, яку вже зроблено. Видима й на телефоні:
            решта пунктів там ховається, а цей веде до головного документа. */}
        <Link
          href={`/${lang}/cv`}
          aria-current={onCv ? "page" : undefined}
          className={`text-[11px] tracking-[2px] uppercase px-2.5 sm:px-3.5 py-1.5 rounded-sm transition-colors ${
            onCv
              ? "border border-brand-red text-brand-red"
              : "bg-brand-red text-brand-white hover:bg-brand-white hover:text-brand-red"
          }`}
        >
          {t["nav.cv"]}
        </Link>
        <a
          href={`/${lang}#contact`}
          className="text-[11px] tracking-[2px] uppercase text-brand-grey hover:text-brand-red transition-colors hidden sm:block"
        >
          {t["nav.contact"]}
        </a>
        <div className="flex items-center gap-1 border border-brand-red/30 rounded overflow-hidden">
          {LANG_ORDER.filter((locale) => {
            if (locale === lang) return true;
            if (locale === "uk") return SHOW_UK;
            /* німецька є лише в 4 сторінок: на інших кнопки DE немає */
            if (locale === "de") return hasDePage(stripLang(pathname));
            return true;
          }).map((locale) => {
            const isActive = locale === lang;
            const path = pathname.replace(`/${lang}`, `/${locale}`);
            return isActive ? (
              <span
                key={locale}
                className="text-[11px] tracking-[2px] uppercase text-brand-white bg-brand-red/30 px-3 py-1"
              >
                {LANG_LABEL[locale]}
              </span>
            ) : (
              <Link
                key={locale}
                href={path}
                className="text-[11px] tracking-[2px] uppercase text-brand-red hover:text-brand-white transition-colors px-3 py-1"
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
