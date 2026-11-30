/**
 * Німецька версія сайту (рішення Артема 30.11.2026): спершу 4 сторінки —
 * головна, MOZART25, ICARE, CV. Решта німецької навігації веде на EN-версію.
 *
 * Тут єдине місце, яке знає, які сторінки існують німецькою. Його читають
 * sitemap, hreflang (seo.ts), перемикач мов, посилання в картках творів,
 * proxy (редірект /de/<нема> → /en/<те саме>).
 *
 * MOZART25 німецькою — за власним прапорцем чернетки (drafts.ts).
 */
import { DRAFT_MOZART25_DE } from "@/lib/drafts";

/** Шляхи без мови, що існують німецькою (без урахування чернеток). */
const DE_PATHS = ["", "/cv", "/works/icare", "/works/mozart25"];

/** Чи існує сторінка німецькою зараз (чернетки не рахуються). */
export function hasDePage(path: string): boolean {
  const p = path.replace(/\/$/, "");
  if (!DE_PATHS.includes(p)) return false;
  if (p === "/works/mozart25" && !DRAFT_MOZART25_DE) return false;
  return true;
}

/** Шлях сторінки в мові `lang`; для німецької без перекладу — англійський. */
export function pathLang(lang: string, path: string): string {
  const l = lang === "de" && !hasDePage(path) ? "en" : lang;
  return `/${l}${path}`;
}

/** Шлях без мови з повного шляху: "/de/works/icare" → "/works/icare"; "/de" → "". */
export function stripLang(pathname: string): string {
  return pathname.replace(/^\/(en|fr|de|uk)(?=\/|$)/, "");
}
