/**
 * Абзац «Who is Artem Hordieiev» (EN) і «Qui est Artem Hordieiev» (FR).
 * Основа — українські речення, правлені Артемом (поле uk); EN і FR — переклад. Речення зібрані з речень і фактів src/lib/cv-data.ts; ключ-джерело
 * стоїть у `src`. Нічого не додано від себе. Показується лише за прапорцем
 * DRAFT_WHO_IS (src/lib/drafts.ts), до затвердження Артемом.
 */
export const WHO_IS = {
  uk: {
    // Джерело: український абзац Артема (канва CrSwjns7UV5E8nVChw8NBK, 30.11.2026). EN і FR перекладено з нього.
    title: "Who is Artem Hordieiev",
    sentences: [
      "Артем Гордєєв — український хореограф; базується у Франції з 2026 року.",
      "У професії з 2007 року; режисуру балету вивчав у Київському національному університеті театру, кіно і телебачення імені І. К. Карпенка-Карого, 2011–2015.",
      "Його балет «АНІМА» — дипломна робота — вперше показано 12 квітня 2014 року в Київській Опері.",
      "2014–2018: робота з Complexions; артист трупи у «Великому Гетсбі» в хореографії Дуайта Родена — Київ, 2014, і Париж, Folies Bergère, жовтень 2017.",
      "50+ постановок: від прямого ефіру й державних церемоній до сцени; гастролі в 14+ країнах.",
      "Серед них — церемонія відкриття III Водного форуму в Душанбе, 11 червня 2024 року; уряд Таджикистану спільно з ООН.",
      "Нині працює над балетом ICARE на музику Ігоря Маркевича «L'Envol d'Icare» (1932); світова прем'єра запланована в сезоні 2027–2028.",
    ],
    alsoWritten: "Також пишеться: Artem Gordeev, Artem Gordeyev.",
  },
  en: {
    title: "Who is Artem Hordieiev",
    sentences: [
      "Artem Hordieiev is a Ukrainian choreographer based in France since 2026.",
      "He has worked since 2007 and studied ballet direction at the Karpenko-Kary National University of Theatre, Film and Television in Kyiv, 2011–2015.",
      "His ballet ANIMA premiered at the Kyiv Opera on 12 April 2014 as his graduation piece.",
      "From 2014 to 2018 he worked with Complexions and danced in The Great Gatsby, choreographed by Dwight Rhoden, in Kyiv and at the Folies Bergère in Paris in October 2017.",
      "He has made 50+ productions, from live television and state ceremonies to stage work, and toured in 14+ countries.",
      "They include the opening ceremony of the 3rd Water Forum in Dushanbe on 11 June 2024, with the Government of Tajikistan and the UN.",
      "His current project is the ballet ICARE, to Igor Markevitch's L'Envol d'Icare (1932), with a world premiere planned for the 2027–2028 season.",
    ],
    alsoWritten: "Also written: Artem Gordeev, Artem Gordeyev.",
  },
  fr: {
    title: "Qui est Artem Hordieiev",
    sentences: [
      "Artem Hordieiev est un chorégraphe ukrainien, installé en France depuis 2026.",
      "Il est en activité depuis 2007 et a étudié la mise en scène de ballet à l'Université nationale Karpenko-Kary du théâtre, du cinéma et de la télévision, à Kyiv, de 2011 à 2015.",
      "Son ballet ANIMA a été créé à l'Opéra de Kyiv le 12 avril 2014, comme spectacle de fin d'études.",
      "De 2014 à 2018, il a travaillé avec Complexions et dansé dans Gatsby le Magnifique, chorégraphié par Dwight Rhoden, à Kyiv puis aux Folies Bergère à Paris, en octobre 2017.",
      "Il compte plus de 50 productions, de la télévision en direct et des cérémonies d'État à la scène, et des tournées dans plus de 14 pays.",
      "Parmi elles, la cérémonie d'ouverture du 3e Forum international de l'eau à Douchanbé, le 11 juin 2024, avec le gouvernement du Tadjikistan et l'ONU.",
      "Son projet actuel est le ballet ICARE, sur L'Envol d'Icare (1932) d'Igor Markevitch, dont la création mondiale est prévue pour la saison 2027–2028.",
    ],
    alsoWritten: "Également orthographié : Artem Gordeev, Artem Gordeyev.",
  },
} as const;
