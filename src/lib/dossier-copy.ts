/**
 * Тексти сторінки повернення /[lang]/dossier (30.11.2026).
 * Про твір — слово в слово з design/icare/copy.json (en/fr) і works.ts;
 * нових текстів про творчість тут немає. Лише службові рядки (кнопки, поля,
 * повідомлення про вимір) нові — їх затверджує Артем разом з канвою.
 */
export type DossierLang = "en" | "fr";

export const DOSSIER_PDF = ""; // [ДОСЬЄ] — поки плейсхолдер; шлях на кшталт /dossier/icare-en.pdf
export const EMAIL = "art_om@me.com";
export const VIDEO_ID = "BOpf7s2eqVs";
export const POSTER = "/images/matisse-icare.jpg";

export const COPY: Record<
  DossierLang,
  {
    metaTitle: string;
    metaDesc: string;
    titleA: string;
    titleB: string;
    meta: string;
    lead: string;
    p1: string;
    credit: string;
    videoCaption: string;
    play: string;
    dossier: string;
    dossierPending: string;
    replyTitle: string;
    nameLabel: string;
    houseLabel: string;
    answerLabel: string;
    yes: string;
    later: string;
    no: string;
    submit: string;
    orMail: string;
    subject: string;
    answerLines: { yes: string; later: string; no: string };
    notice: string;
  }
> = {
  en: {
    metaTitle: "L'Envol d'Icare — Artem Hordieiev",
    metaDesc: "L'Envol d'Icare, Igor Markevitch (1932). Video, dossier and a one-line reply.",
    titleA: "L'Envol",
    titleB: "d'Icare",
    meta: "Igor Markevitch · 1932 · 27 minutes",
    lead: "A score that Serge Lifar commissioned from Igor Markevitch in 1932 for the Paris Opera. Almost a hundred years later, it has yet to be staged.",
    p1: "Our Icarus holds the whole universe in his heart — the flight, the sun, the father and the fall are one.",
    credit: "Concept & choreography — Artem Hordieiev",
    videoCaption:
      "L'Envol d'Icare — Igor Markevitch conducting the Belgian National Orchestra (complete)",
    play: "Play the video",
    dossier: "Dossier (PDF)",
    dossierPending: "[ДОСЬЄ]",
    replyTitle: "Reply in one line",
    nameLabel: "Your name",
    houseLabel: "Your house",
    answerLabel: "Your answer",
    yes: "Yes",
    later: "Later",
    no: "No",
    submit: "Write the reply",
    orMail: "Or write directly to",
    subject: "L'Envol d'Icare",
    answerLines: {
      yes: "Yes — let's talk.",
      later: "Later — please write again.",
      no: "No, thank you.",
    },
    notice:
      "This page measures visits without cookies. The link in your letter carries a short code so that we know which house opened it; nothing else about you is recorded. To opt out, write to the address above.",
  },
  fr: {
    metaTitle: "L'Envol d'Icare — Artem Hordieiev",
    metaDesc: "L'Envol d'Icare, Igor Markevitch (1932). Vidéo, dossier et réponse en une ligne.",
    titleA: "L'Envol",
    titleB: "d'Icare",
    meta: "Igor Markevitch · 1932 · 27 minutes",
    lead: "Une partition que Serge Lifar a commandée à Igor Markevitch en 1932 pour l'Opéra de Paris. Près de cent ans plus tard, elle n'a toujours pas été portée à la scène.",
    p1: "Notre Icare porte l'univers entier dans son cœur : le vol, le soleil, le père et la chute ne font qu'un.",
    credit: "Conception et chorégraphie — Artem Hordieiev",
    videoCaption:
      "L'Envol d'Icare — Igor Markevitch dirigeant l'Orchestre national de Belgique (version complète)",
    play: "Lancer la vidéo",
    dossier: "Dossier (PDF)",
    dossierPending: "[ДОСЬЄ]",
    replyTitle: "Répondre en une ligne",
    nameLabel: "Votre nom",
    houseLabel: "Votre maison",
    answerLabel: "Votre réponse",
    yes: "Oui",
    later: "Plus tard",
    no: "Non",
    submit: "Rédiger la réponse",
    orMail: "Ou écrivez directement à",
    subject: "L'Envol d'Icare",
    answerLines: {
      yes: "Oui — parlons-en.",
      later: "Plus tard — merci de me réécrire.",
      no: "Non, merci.",
    },
    notice:
      "Cette page mesure les visites sans cookies. Le lien de votre courrier porte un court code qui permet de savoir quelle maison l'a ouvert ; rien d'autre sur vous n'est enregistré. Pour vous y opposer, écrivez à l'adresse ci-dessus.",
  },
};
