export type Locale = "en" | "uk" | "fr" | "de";
export const defaultLocale: Locale = "en";
/** Мови, для яких є повні тексти всього сайту (німецька — лише 4 сторінки). */
export type TextLocale = Exclude<Locale, "de">;
export const textLocale = (l: Locale): TextLocale => (l === "de" ? "en" : l);

export const locales: Locale[] = ["en", "uk", "fr", "de"];

const dictionaries: Record<Locale, () => Promise<Record<string, string>>> = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  uk: () => import("@/dictionaries/uk.json").then((m) => m.default),
  fr: () => import("@/dictionaries/fr.json").then((m) => m.default),
  de: () => import("@/dictionaries/de.json").then((m) => m.default),
};

export async function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}

export function hasLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}
