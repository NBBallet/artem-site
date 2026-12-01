# Плейсхолдери і текстові рядки для канви — MOZART25 (гілка site/mozart25-osnova)

Файл · ключ/константа · поточний текст · сторінка. «ПЛЕЙСХОЛДЕР» = на сайті сіре «текст Артема».

## A. Плейсхолдери «текст Артема»

| Файл | Ключ | Поточний текст | Сторінка |
|---|---|---|---|
| src/app/[lang]/most/page.tsx:29 | секція start, `.slogan` | ПЛЕЙСХОЛДЕР «слоган · Артем перепише» | /en/most |
| src/app/[lang]/most/page.tsx:~60 | секція cv, `.lead` | ПЛЕЙСХОЛДЕР «текст Артема» | /en/most |
| src/lib/most-data.ts | mostWorks[mozart25].pala.caption | null → «підпис · текст Артема» | /en/most/mozart25 |
| src/lib/most-data.ts | mostWorks[mozart25].predella[0..6].caption (mass, line, reach, floor, row, group, wings) | null ×7 → «текст Артема» | /en/most/mozart25 |

Заглушок «матеріал Артема» (кадр) на MOZART25 немає: усі src справжні.

## B. Факти MOZART25 (одне місце: `M25_FACTS` у src/lib/most-data.ts; читають /most і /dossier)

| Ключ | EN | FR |
|---|---|---|
| M25_FACTS.{en,fr}.form | One-act ballet | Ballet en un acte |
| .music | Mozart, Symphony No. 25 in G minor, K. 183 | Mozart, Symphonie n° 25 en sol mineur, K. 183 |
| .actOne | Act One staged, 13 min | Acte I réglé, 13 min |
| .fullForm | full form about 25 min, 13–14 dancers, planned | forme complète d’environ 25 min, 13–14 danseurs, en projet |

Рядок фактів на /dossier = усі чотири через « · ». Зміст «Act One / Acte I» не змінено (на канві варіант A: «La première partie, 13 min, réglée» — не внесено).

## C. Інші рядки /en/most і /en/most/mozart25 (src/lib/most-data.ts, mozart25)

| Ключ | Текст |
|---|---|
| title | Mozart 25 |
| meta | = form · music (EN) |
| stops[0..2] | form · «Act One staged · 13 min» · «Full form about 25 min · 13–14 dancers, planned» |
| facts | Form · Music · Act One («staged, 13 min») · Full form |
| watch.label / watch.href | Watch the teaser / https://www.youtube.com/watch?v=nEAiHrquJ74 |
| pala.alt, predella[].alt | alt-тексти кадрів (Mozart 25, a dancer in mid-air тощо) |
| src/app/[lang]/most/page.tsx | «Artem Hordieiev», «Choreographer», «Works», «CV», «Open the CV», «Request the dossier» |
| src/app/[lang]/most/[slug]/page.tsx | «Request the dossier» (заклик у кінці) |
| src/components/most/Bridge.tsx | «Straight to the work», aria «Three facts» |
| src/components/DossierNavbar.tsx | «Request the dossier» / «Demander le dossier» (мобільний «Dossier»), «A. HORDIEIEV» на мобільному |

## D. /en/dossier і /fr/dossier (src/lib/dossier-copy.ts → COPY.{en,fr}.*)

| Ключ | EN | FR |
|---|---|---|
| metaTitle | MOZART25 — Artem Hordieiev | MOZART25 — Artem Hordieiev |
| metaDesc | MOZART25, one-act ballet to Mozart. Video, dossier and a one-line reply. | MOZART25, ballet en un acte sur Mozart. Vidéo, dossier et réponse en une ligne. |
| titleA / titleB | MOZART25 / (порожньо) | те саме |
| meta | factsLine (див. B) | factsLine (див. B) |
| nextWork | Next work: L'Envol d'Icare (Markevitch, 1932) | Prochaine œuvre : L'Envol d'Icare (Markevitch, 1932) |
| videoCaption | MOZART25 — Act One, teaser | MOZART25 — Acte I, teaser |
| play | Play the video | Lancer la vidéo |
| dossier | Dossier (PDF) | Dossier (PDF) |
| replyTitle | Reply in one line | Répondre en une ligne |
| nameLabel / houseLabel / answerLabel | Your name / Your house / Your answer | Votre nom / Votre maison / Votre réponse |
| yes / later / no | Yes / Later / No | Oui / Plus tard / Non |
| submit | Write the reply | Rédiger la réponse |
| orMail | Or write directly to | Ou écrivez directement à |
| subject | MOZART25 | MOZART25 |
| answerLines.yes | Yes — let's talk. | Oui — parlons-en. |
| answerLines.later | Later — please write again. | Plus tard — merci de me réécrire. |
| answerLines.no | No, thank you. | Non, merci. |
| notice | This page measures visits without cookies. The link in your letter carries a short code so that we know which house opened it; nothing else about you is recorded. To opt out, write to the address above. | Cette page mesure les visites sans cookies. Le lien de votre courrier porte un court code qui permet de savoir quelle maison l'a ouvert ; rien d'autre sur vous n'est enregistré. Pour vous y opposer, écrivez à l'adresse ci-dessus. |

Константи поза COPY: `DOSSIER_PDF.{en,fr}` (/dossier/mozart25-en.pdf, -fr.pdf) · `EMAIL` · `VIDEO_ID` (nEAiHrquJ74) · `POSTER` (M25.flight).
