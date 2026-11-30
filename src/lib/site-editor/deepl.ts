import { createHash } from "node:crypto";
import glossary from "../../content/deepl-glossary.json" with { type: "json" };
import type { Lang } from "./translate";

/** DeepL as the main translation engine of the editor. Claude stays as the fallback
 *  (no key, unsupported language, any DeepL error) — see publish.ts. */

const SRC: Record<Lang, string> = { uk: "UK", en: "EN", fr: "FR" };
const TGT: Record<Lang, string> = { uk: "UK", en: "EN-GB", fr: "FR" };

export function deeplEnabled(): boolean {
  return Boolean(process.env.DEEPL_API_KEY);
}

/** Free keys end with ":fx" and live on a separate host. */
export function deeplBase(key = process.env.DEEPL_API_KEY ?? ""): string {
  return key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
}

const headers = (key: string) => ({ Authorization: `DeepL-Auth-Key ${key}` });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Names and works are wrapped so DeepL leaves them alone even where the glossary
 *  is unavailable (tag_handling=html honours translate="no"). */
const NAMES = [...glossary.names].sort((a, b) => b.length - a.length);
export function protectNames(text: string): string {
  let out = esc(text);
  for (const n of NAMES) {
    const e = esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}>])${e}(?![\\p{L}\\p{N}<])`, "gu"), (m) => `<span translate="no">${m}</span>`);
  }
  return out;
}
export const unprotect = (s: string) => unesc(s.replace(/<span translate="no">([\s\S]*?)<\/span>/g, "$1"));

export function glossaryEntries(from: Lang, to: Lang): [string, string][] {
  const terms = (glossary.terms as Record<string, Record<string, string>>)[`${from}>${to}`] ?? {};
  const pairs = new Map<string, string>(NAMES.map((n) => [n, n]));
  for (const [k, v] of Object.entries(terms)) pairs.set(k, v);
  return [...pairs];
}

const glossaryIds = new Map<string, string | null>();

/** Finds the glossary for this pair (name carries a hash of the entries) or creates it;
 *  old versions are removed. Returns undefined if DeepL refuses — translation then
 *  goes on with name protection only. */
async function glossaryFor(key: string, from: Lang, to: Lang): Promise<string | undefined> {
  const entries = glossaryEntries(from, to);
  const tsv = entries.map(([a, b]) => `${a.replace(/[\t\n]/g, " ")}\t${b.replace(/[\t\n]/g, " ")}`).join("\n");
  const prefix = `nb-site-${from}-${to}-`;
  const name = prefix + createHash("sha1").update(tsv).digest("hex").slice(0, 10);
  const cached = glossaryIds.get(name);
  if (cached !== undefined) return cached ?? undefined;
  try {
    const base = deeplBase(key);
    const list = await fetch(`${base}/v2/glossaries`, { headers: headers(key) });
    if (list.ok) {
      const data = (await list.json()) as { glossaries?: { glossary_id: string; name: string }[] };
      const mine = (data.glossaries ?? []).filter((g) => g.name.startsWith(prefix));
      const hit = mine.find((g) => g.name === name);
      for (const g of mine) if (g !== hit) await fetch(`${base}/v2/glossaries/${g.glossary_id}`, { method: "DELETE", headers: headers(key) }).catch(() => {});
      if (hit) { glossaryIds.set(name, hit.glossary_id); return hit.glossary_id; }
    }
    const body = new URLSearchParams({ name, source_lang: from, target_lang: to, entries: tsv, entries_format: "tsv" });
    const res = await fetch(`${base}/v2/glossaries`, { method: "POST", headers: headers(key), body });
    if (!res.ok) { glossaryIds.set(name, null); return undefined; }
    const id = ((await res.json()) as { glossary_id: string }).glossary_id;
    glossaryIds.set(name, id);
    return id;
  } catch {
    return undefined;
  }
}

/** Translates `text` from one site language to another. Throws on any DeepL error,
 *  so that the caller can fall back to Claude. */
export async function deeplTranslate(text: string, from: Lang, to: Lang, key = process.env.DEEPL_API_KEY ?? ""): Promise<string> {
  if (!key) throw new Error("DEEPL_API_KEY не задано");
  const glossary_id = await glossaryFor(key, from, to);
  const body: Record<string, unknown> = {
    text: [protectNames(text)],
    source_lang: SRC[from],
    target_lang: TGT[to],
    tag_handling: "html",
    preserve_formatting: true,
  };
  if (to === "fr") body.formality = "prefer_more";
  if (glossary_id) body.glossary_id = glossary_id;
  const res = await fetch(`${deeplBase(key)}/v2/translate`, {
    method: "POST",
    headers: { ...headers(key), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`DeepL ${res.status}: ${(await res.text()).slice(0, 160)}`);
  const out = ((await res.json()) as { translations?: { text: string }[] }).translations?.[0]?.text;
  if (!out) throw new Error("DeepL повернув порожню відповідь");
  return unprotect(out);
}
