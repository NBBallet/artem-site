import { notFound } from "next/navigation";
import { hasLocale, getDictionary, locales, type Locale } from "@/lib/i18n";
import Navbar from "@/components/Navbar";
import DossierNavbar from "@/components/DossierNavbar";
import { DRAFT_MOST, DRAFT_DOSSIER } from "@/lib/drafts";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = await getDictionary(lang as Locale);

  return (
    <>
      {DRAFT_MOST || DRAFT_DOSSIER ? (
        <DossierNavbar lang={lang as Locale} t={t} />
      ) : (
        <Navbar lang={lang as Locale} t={t} />
      )}
      <main className="flex-1">{children}</main>
      <footer className="site-footer border-t border-line-2 py-12 px-6 text-center">
        <p className="t-mono t-meta-c text-[12px] tracking-[1.6px]">
          &copy; {new Date().getFullYear()} {t["footer.copyright"]}
        </p>
      </footer>
    </>
  );
}
