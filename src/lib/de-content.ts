/**
 * Німецькі тексти 4 сторінок (30.11.2026): головна, MOZART25, ICARE, CV.
 *
 * Це переклад ЧИННИХ англійських текстів сайту (як вони стоять у
 * продакшені з Notion на 30.11.2026), без нових фраз і без зміни змісту.
 * У Notion німецьких колонок немає, тому німецька живе тут, у репозиторії:
 * `localizeSettings` підставляє її на місце EN-полів налаштувань, і сторінки
 * рендерять її тією самою гілкою, що англійську. Правити німецьку = правити
 * цей файл (і CV — design/cv/copy.json → "de"); Notion її не змінює.
 *
 * Копія для вичитки (три проходи §7-БІС):
 * CHORÉGRAPHE/_довідка/Стратегія/Семантичне ядро/DE-тексти 4 сторінок — чернетка.md
 */
import type { Locale } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/settings";

const DE_SETTINGS: Partial<Record<keyof SiteSettings, string>> = {
  /* ── Головна ── */
  heroTaglineEn: "Tanz über das, was wir wirklich sind",
  heroRoleEn: "Choreograf / Künstlerischer Leiter",
  aboutNameEn: "Artem Hordieiev",
  aboutBioEn:
    "Schafft zeitgenössische Produktionen, in denen musikalische Struktur auf die Wahrheit des menschlichen Körpers trifft — des Ballettkörpers. Arbeitet an der Schnittstelle der kraftvollen ukrainischen choreografischen Schule und der europäischen Bühne, mit einer kühnen eigenen visuellen Sprache.",
  aboutCollabLabelEn: "ZUSAMMENARBEIT UKRAINE – VEREINIGTE STAATEN",
  aboutCollabNamesEn: "Dwight Rhoden · Desmond Richardson",
  aboutCollabSubtitleEn:
    "Mentoren und Lehrer. Complexions Contemporary Ballet, New York. Eine zentrale Zusammenarbeit.",
  aboutCollabLeadEn:
    "Gastkünstler in einem Projekt des Complexions Contemporary Ballet aus New York.",
  aboutCollabP1En:
    "Dwight Rhoden und Desmond Richardson — ehemalige Erste Solisten des Alvin Ailey American Dance Theater, Gründer des Complexions Contemporary Ballet (1994) und Schöpfer der Technik, die seinen Namen trägt. Ihre Schule ist das Fundament von Artem Hordieievs choreografischem Stil.",
  aboutCollabP2En:
    "Aus dieser Begegnung der amerikanischen und der ukrainischen Schule entstand „The Great Gatsby“ nach F. Scott Fitzgerald: eine internationale Besetzung mit Stars des Mariinsky-Theaters. Entstanden in Kyjiw, danach aufgeführt in Berlin, Paris und Genf und auf Tourneen in großen europäischen Städten.",
  cvCtaTitleEn: "Digitaler Lebenslauf",
  cvCtaTextEn:
    "Möchten Sie mehr über meinen künstlerischen Weg erfahren und darüber, wie wir zusammenarbeiten könnten? Alles, was Sie für Spielplangestaltung und Buchung brauchen, finden Sie hier.",
  cvCtaBtnEn: "CV öffnen",
  contactTitleEn: "Kontakt",
  contactSubtitleEn: "Für Kooperationen und Presseanfragen.",
  ctaTextEn:
    "SCHLIESSEN SIE SICH DER COMMUNITY AN · Werden Sie Teil der künstlerischen Familie von Artem Hordieiev · Buchen Sie eine Vorstellung · Arbeiten Sie mit uns zusammen",

  /* ── ICARE ── */
  icareHeroLabelEn: "Uraufführung · 2026",
  icareHeroSubtitleEn: "Nach der Partitur von Igor Markevitch, 1932",
  icareHeroTaglineEn:
    "Die allererste Inszenierung eines Balletts, das dreiundneunzig Jahre lang darauf wartete, zum Leben erweckt zu werden.",
  icareMissionTitleEn: "93 Jahre Warten. Eine Uraufführung für unsere Zeit.",
  icareMission1932En:
    "Igor Markevitch komponierte L'Envol d'Icare für die Pariser Oper, im Auftrag von Serge Lifar. Lifar bewunderte die Partitur — „Die Musik war bewundernswert, die Idee, sie mit Tanz zu verbinden, verführerisch, aber ich hatte das klare Gefühl, dass es mir nie gelingen würde, meinen Rhythmus mit dem von Markevitch in Einklang zu bringen“ — und die Premiere wurde um Jahrzehnte verschoben.",
  icareMission93En:
    "Jahre der Stille. Die Partitur wartete auf die Bühne. Sie wurde konzertant aufgeführt, von Markevitch und später von seinen Schülern, doch nie wurde eine choreografische Fassung inszeniert.",
  icareMission2026En:
    "Artem Hordieiev schafft die erste vollständige Bühnenproduktion des Werks. Die Uraufführung folgt dreiundneunzig Jahre später.",
  icareQuoteEn:
    "Ikarus stürzte nicht ab, weil er leichtsinnig oder unbedacht war. Von Anfang an entschied er sich zu fliegen — bewusst.",
  icareQuoteCiteEn: "Artem Hordieiev, Choreograf",
  icareConceptTitleEn: "Drei Achsen des Konzepts",
  icareConceptDescEn:
    "Die Inszenierung entfaltet sich in drei philosophischen Schritten, die zusammen eine eigene Bühnensprache bilden.",
  icarePillar1TitleEn: "Eine Art, die Dinge zu betrachten",
  icarePillar1DescEn:
    "Ein Ereignis im Leben ist weder positiv noch negativ; an sich ist es neutral. Erst unsere Haltung gibt ihm eine Rolle, eine Farbe, eine Absicht. Das erinnert an die Stoiker, die lehrten, dass das Einzige, was wirklich in unserer Macht liegt, unsere Haltung zu dem ist, was geschieht.",
  icarePillar2TitleEn: "Deutung des Ikarusflugs",
  icarePillar2DescEn:
    "Die SONNE öffnet ihre Türen für einen „neuen“ Ikarus des einundzwanzigsten Jahrhunderts, denn er hat nicht innegehalten: Er nahm die Herausforderung so an, wie sie ist. Er ließ sich von der Sonne versengen und vom Mond kühlen. Der Körper als Instrument des Willens: nicht der Verstand, keine Waffe — der Körper selbst vollzieht den Durchbruch. An die Stelle des ewigen Strebens der Menschheit nach dem Unmöglichen tritt ein Mensch, der das Unmögliche vollbringt, als bewusste Wahl. Wie der ukrainische Widerstand.",
  icarePillar3TitleEn: "Matisse + Syntax des Körpers",
  icarePillar3DescEn:
    "Der Ikarus von Matisse als grundlegend andere, alternative Ikonografie. Nicht ein Mensch, der auf die Sonne zufliegt, sondern ein Mensch, der die Sonne IST. Es kann das Schlussbild der Produktion werden.",
  icareScoreSubtitleEn: "Igor Markevitch, Paris, 1932",
  icareScoreDescEn:
    "Dauer: 27 Minuten. Aufgeführt vom Belgischen Nationalorchester.",
  icareCtaTitleEn: "Verfügbar für die Uraufführung",
  icareCtaTextEn:
    "ICARE ist offen für Gespräche mit Theatern, Festivals und Produktionshäusern — den wichtigsten Partnern für die weltweit erste Inszenierung.",
  icareCtaBtnEn: "Choreografen kontaktieren",

  /* ── MOZART 25 ── */
  mozart25TitleEn: "Mozart 25",
  mozart25SubtitleEn: "Ballett in einem Akt",
  mozart25DescriptionEn:
    "Ein Eintauchen in die komplexe, widersprüchliche Innenwelt des großen Komponisten. Wir sehen mit eigenen Augen, wie die Kräfte des Schattens Amadeus' künstlerische Visionen antrieben und wie seine Konflikte mit der kirchlichen Aristokratie den Künstler zwangen, die Treppe seines musikalischen Weges immer weiter, immer höher hinaufzusteigen.",
  mozart25Year: "2019",
  mozart25Music: "Wolfgang Amadeus Mozart / Sinfonie Nr. 25",
  mozart25Video1En:
    "Bühnenworkshop zur Choreografie des Balletts. Erster Akt. Teaser.",
  mozart25Video2En:
    "Eine längere, vollständigere Fassung des choreografischen Textes.",
  mozart25PremiereTitleEn: "Verfügbar für internationale Bühnen",
  mozart25PremiereTextEn:
    "Mozart 25 steht für Festivalaufführungen, internationale Tourneen und Koproduktionen zur Verfügung. Nehmen Sie Kontakt auf, um die Spielplangestaltung zu besprechen.",
  mozart25PremiereBtnEn: "Diese Produktion buchen",
};

/** Налаштування сайту для мови: для de німецькі тексти стають на місце EN. */
export function localizeSettings(s: SiteSettings, locale: Locale): SiteSettings {
  if (locale !== "de") return s;
  return { ...s, ...DE_SETTINGS } as SiteSettings;
}

/**
 * Німецькі підписи творів ICARE і MOZART 25 (картки на головній, шапки
 * сторінок). Решта творів у німецькій версії лишається англійською.
 */
export const DE_WORKS: Record<
  string,
  { title: string; subtitle: string; description: string; videos?: string[] }
> = {
  icare: {
    title: "ICARE",
    subtitle: "Uraufführung · Ballett in einem Akt",
    description:
      "Die weltweit erste Inszenierung von Igor Markevitchs L'Envol d'Icare — 1932 in Paris komponiert, 93 Jahre lang unaufgeführt. Keine Warnung. Eine Feier der bewussten Entscheidung zu fliegen.",
    videos: [
      "L'Envol d'Icare — Igor Markevitch dirigiert das Belgische Nationalorchester (vollständig)",
    ],
  },
  mozart25: {
    title: "Mozart 25",
    subtitle: "Ballett in einem Akt",
    description:
      "Ein Eintauchen in die komplexe, widersprüchliche Innenwelt des großen Komponisten. Wir sehen mit eigenen Augen, wie die Kräfte des Schattens Amadeus' künstlerische Visionen antrieben und wie seine Konflikte mit der kirchlichen Aristokratie den Künstler zwangen, die Treppe seines musikalischen Weges immer weiter, immer höher hinaufzusteigen.",
    videos: [
      "Bühnenworkshop zur Choreografie des Balletts. Erster Akt. Teaser.",
      "Eine längere, vollständigere Fassung des choreografischen Textes.",
    ],
  },
};
