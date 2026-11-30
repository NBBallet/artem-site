import type { MetadataRoute } from "next";
import { absoluteUrl, indexablePaths, indexableLocales, localeAlternates, localePath } from "@/lib/seo";

/**
 * /sitemap.xml — публічні сторінки: en і fr, а німецька — лише 4 сторінки
 * (головна, MOZART25, ICARE, CV; MOZART25 de — за прапорцем чернетки). Без uk.
 * hreflang взаємний для пар, що існують.
 * Чернетки (src/lib/drafts.ts) сюди не потрапляють, поки прапорець вимкнений;
 * приховані сторінки (/markevitch-…, /cv-…, /imprimer/…) не перелічуються взагалі.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return indexablePaths().flatMap((path) =>
    indexableLocales(path).map((lang) => ({
      url: absoluteUrl(localePath(lang, path)),
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path === "/cv" ? 0.9 : 0.8,
      alternates: { languages: localeAlternates(lang, path).languages },
    }))
  );
}
