/**
 * Тексти сторінки повернення /[lang]/dossier (30.11.2026; з 01.12.2026 — MOZART25).
 * Про твір — лише факти з брифу 01.12.2026 (одноактний балет, Act One 13 хв,
 * повна форма ≈25 хв, 13–14 танцівників у планах); описових текстів немає.
 * Службові рядки (кнопки, поля, вимір) затверджує Артем.
 */
import { M25 } from "@/lib/most-data";
export type DossierLang = "en" | "fr";

export const DOSSIER_PDF: Record<"en" | "fr", string> = {
  en: "/dossier/mozart25-en.pdf",
  fr: "/dossier/mozart25-fr.pdf",
};
export const EMAIL = "art_om@me.com";
export const VIDEO_ID = "nEAiHrquJ74";
export const POSTER = M25.flight;

export const COPY: Record<
  DossierLang,
  {
    metaTitle: string;
    metaDesc: string;
    titleA: string;
    titleB: string;
    meta: string;
    nextWork: string;
    videoCaption: string;
    play: string;
    dossier: string;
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
    metaTitle: "MOZART25 — Artem Hordieiev",
    metaDesc: "MOZART25, one-act ballet to Mozart. Video, dossier and a one-line reply.",
    titleA: "MOZART25",
    titleB: "",
    meta: "One-act ballet · Mozart, Symphony No. 25 in G minor, K. 183 · Act One staged, 13 min · full form about 25 min, 13–14 dancers, planned",
    nextWork: "Next work: L'Envol d'Icare (Markevitch, 1932)",
    videoCaption: "MOZART25 — Act One, teaser",
    play: "Play the video",
    dossier: "Dossier (PDF)",
    replyTitle: "Reply in one line",
    nameLabel: "Your name",
    houseLabel: "Your house",
    answerLabel: "Your answer",
    yes: "Yes",
    later: "Later",
    no: "No",
    submit: "Write the reply",
    orMail: "Or write directly to",
    subject: "MOZART25",
    answerLines: {
      yes: "Yes — let's talk.",
      later: "Later — please write again.",
      no: "No, thank you.",
    },
    notice:
      "This page measures visits without cookies. The link in your letter carries a short code so that we know which house opened it; nothing else about you is recorded. To opt out, write to the address above.",
  },
  fr: {
    metaTitle: "MOZART25 — Artem Hordieiev",
    metaDesc: "MOZART25, ballet en un acte sur Mozart. Vidéo, dossier et réponse en une ligne.",
    titleA: "MOZART25",
    titleB: "",
    meta: "Ballet en un acte · Mozart, Symphonie n° 25 en sol mineur, K. 183 · Acte I monté, 13 min · forme complète d’environ 25 min, 13–14 danseurs, en projet",
    nextWork: "Prochaine œuvre : L'Envol d'Icare (Markevitch, 1932)",
    videoCaption: "MOZART25 — Acte I, teaser",
    play: "Lancer la vidéo",
    dossier: "Dossier (PDF)",
    replyTitle: "Répondre en une ligne",
    nameLabel: "Votre nom",
    houseLabel: "Votre maison",
    answerLabel: "Votre réponse",
    yes: "Oui",
    later: "Plus tard",
    no: "Non",
    submit: "Rédiger la réponse",
    orMail: "Ou écrivez directement à",
    subject: "MOZART25",
    answerLines: {
      yes: "Oui — parlons-en.",
      later: "Plus tard — merci de me réécrire.",
      no: "Non, merci.",
    },
    notice:
      "Cette page mesure les visites sans cookies. Le lien de votre courrier porte un court code qui permet de savoir quelle maison l'a ouvert ; rien d'autre sur vous n'est enregistré. Pour vous y opposer, écrivez à l'adresse ci-dessus.",
  },
};
