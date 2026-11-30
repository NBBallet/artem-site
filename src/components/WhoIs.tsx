import { DRAFT_WHO_IS } from "@/lib/drafts";
import { WHO_IS } from "@/lib/who-is";
import type { Locale } from "@/lib/i18n";

/** Абзац «хто такий» — за прапорцем чернетки, лише EN і FR. */
export default function WhoIs({ lang }: { lang: Locale }) {
  if (!DRAFT_WHO_IS || (lang !== "en" && lang !== "fr")) return null;
  const w = WHO_IS[lang];
  return (
    <section
      id="who-is"
      aria-labelledby="who-is-title"
      className="py-16 px-6 md:px-16 max-w-[820px] mx-auto"
    >
      <h2 id="who-is-title" className="t-h2 mb-6">
        {w.title}
      </h2>
      <p className="t-lead">{w.sentences.join(" ")}</p>
      <p className="mt-4 text-sm opacity-70">{w.alsoWritten}</p>
    </section>
  );
}
