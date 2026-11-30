/**
 * Мова сторінки для <html lang> (18.11.2026) + правила мов (30.11.2026).
 *
 * Кореневий layout не бачить сегмента [lang], тому до 18.11.2026 на всіх
 * сторінках стояло lang="en" — і українська, і французька версії казали
 * пошуковикам і читалкам екрана, що вони англійські. Тут мова береться з
 * першого сегмента адреси й передається layout заголовком x-site-lang.
 *
 * 30.11.2026: німецька (de) — лише 4 сторінки (src/lib/de-pages.ts); будь-який
 * інший /de/... перенаправляється на /en/... (307). Українська (uk) — версія
 * для правок Артема: не індексується, тож усі її відповіді мають заголовок
 * X-Robots-Tag: noindex, nofollow (на додачу до meta robots у сторінок).
 *
 * Працює для сторінок, що рендеряться на запит (головна, твори, CV).
 * Сторінка з `dynamic = "force-static"` збирається без запиту й лишається
 * lang="en" — тому /[lang]/cv з 18.11.2026 не force-static.
 */
import { NextResponse, type NextRequest } from "next/server";
import { hasDePage, stripLang } from "@/lib/de-pages";

const BY_PREFIX: Record<string, string> = {
  en: "en",
  uk: "uk",
  fr: "fr",
  de: "de",
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  const lang = BY_PREFIX[first];
  if (!lang) return NextResponse.next();

  if (lang === "de" && !hasDePage(stripLang(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/de(?=\/|$)/, "/en");
    return NextResponse.redirect(url, 307);
  }

  const headers = new Headers(request.headers);
  headers.set("x-site-lang", lang);
  const res = NextResponse.next({ request: { headers } });
  if (lang === "uk") res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  // лише сторінки: без API, статики, картинок і службових файлів
  matcher: ["/(en|uk|fr|de)", "/(en|uk|fr|de)/:path*"],
};
