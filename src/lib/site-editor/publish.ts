import { applyEdits, detectLiteralKind, directEdit, escapeForContext, type Edit } from "./apply";
import { deeplEnabled, deeplTranslate } from "./deepl";
import { contextWindow, locate, type SourceFile } from "./locate";
import { makeGitHub } from "./github";
import { planPatch, type Excerpt, type Lang, type PatchPlan } from "./translate";

export const LANGS: Lang[] = ["uk", "en", "fr"];

/** Files that hold visible copy. cv-data.ts is generated from design/cv/copy.json,
 *  so it is not searched: edits to copy.json are mirrored into it (same JSON text). */
const CV_JSON = "design/cv/copy.json";
const CV_TS = "src/lib/cv-data.ts";
const FR_EXCEPTIONS = "src/content/fr-exceptions.json";

export function isCopyFile(p: string): boolean {
  if (p === CV_JSON) return true;
  if (p === CV_TS || p === FR_EXCEPTIONS) return false;
  if (p.startsWith("src/lib/site-editor/")) return false;
  if (/^src\/(content|dictionaries)\/[^/]+\.json$/.test(p)) return true;
  if (/^src\/lib\/[^/]+\.ts$/.test(p)) return true;
  if (/^src\/(app|components)\/.+\.tsx$/.test(p)) return true;
  return false;
}

export interface Change { old: string; new: string }
export interface ChangeResult {
  old: string;
  new: string;
  status: "applied" | "not-found" | "ambiguous" | "error";
  where?: string[];
  translated?: string[];
  /** Рядок-доказ: «Переклад: DeepL» / «Переклад: Claude (…)» / «Без перекладу». */
  engine?: string;
  note?: string;
}

// A short label ("Одноактний балет") legitimately lives in many places; the model
// picks the right one by page path, so allow more matches with narrower windows.
const MAX_MATCHES = 16;
const norm = (s: string) => s.replace(/[\s  ]+/g, " ").trim();

type JsonPath = (string | number)[];

function leaves(v: unknown, path: JsonPath = [], out: [JsonPath, string][] = []) {
  if (typeof v === "string") out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, [...path, i], out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) leaves(x, [...path, k], out);
  return out;
}

function getAt(v: unknown, path: JsonPath): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), v);
}

/** Where the other-language versions of a JSON string sit: a language segment
 *  (`en` → `uk`), a key suffix (`aboutBioEn` → `aboutBioUk`), or the sibling
 *  dictionary file (`dictionaries/en.json` → `uk.json`). */
function jsonSiblings(file: SourceFile, oldText: string, all: Map<string, SourceFile>): Excerpt[] {
  let data: unknown;
  try { data = JSON.parse(file.content); } catch { return []; }
  const target = norm(oldText);
  const hits = leaves(data).filter(([, v]) => norm(v).includes(target));
  const out: Excerpt[] = [];
  const add = (f: SourceFile | undefined, path: JsonPath) => {
    if (!f) return;
    let d: unknown;
    try { d = JSON.parse(f.content); } catch { return; }
    const val = getAt(d, path);
    if (typeof val !== "string" || !val) return;
    const raw = JSON.stringify(val).slice(1, -1);
    const at = f.content.indexOf(raw);
    if (at < 0) return;
    const w = contextWindow(f.content, at, at + raw.length, 2);
    out.push({ path: f.path, startLine: w.startLine, text: w.before + w.match + w.after });
  };
  for (const [path] of hits.slice(0, 3)) {
    path.forEach((seg, i) => {
      if (typeof seg !== "string") return;
      if ((LANGS as string[]).includes(seg))
        for (const l of LANGS) if (l !== seg) add(file, [...path.slice(0, i), l, ...path.slice(i + 1)]);
      const m = /^(.*)(En|Uk|Fr)$/.exec(seg);
      if (m && i === path.length - 1)
        for (const s of ["En", "Uk", "Fr"]) if (s !== m[2]) add(file, [...path.slice(0, i), m[1] + s]);
    });
    const dict = /^(.*\/)(en|uk|fr)\.json$/.exec(file.path);
    if (dict) for (const l of LANGS) if (l !== dict[2]) add(all.get(`${dict[1]}${l}.json`), path);
  }
  return out;
}

export function excerptsFor(oldText: string, files: SourceFile[]) {
  const matches = locate(oldText, files);
  const byPath = new Map(files.map((f) => [f.path, f]));
  const excerpts: Excerpt[] = [];
  for (const m of matches.slice(0, MAX_MATCHES)) {
    const f = byPath.get(m.path)!;
    const w = contextWindow(f.content, m.start, m.end, matches.length > 4 ? 8 : 25);
    excerpts.push({ path: m.path, startLine: w.startLine, text: w.before + w.match + w.after });
    if (m.path.endsWith(".json")) excerpts.push(...jsonSiblings(f, oldText, byPath));
  }
  const seen = new Set<string>();
  const unique = excerpts.filter((e) => {
    const k = `${e.path}:${e.startLine}:${e.text.length}`;
    return seen.has(k) ? false : (seen.add(k), true);
  });
  return { matches, excerpts: unique };
}


/** Replaces one matched literal; a little context keeps `find` unique in the file. */
function matchEdit(m: { path: string; start: number; end: number }, newText: string, files: Record<string, string>): Edit {
  const content = files[m.path];
  const kind = detectLiteralKind(content, m.start, m.path);
  const raw = content.slice(m.start, m.end);
  // Prefer the bare literal (no neighbours, so edits in sibling languages never collide).
  if (content.indexOf(raw) === content.lastIndexOf(raw))
    return { path: m.path, find: raw, replace: escapeForContext(newText, kind) };
  const from = Math.max(0, m.start - 40), to = Math.min(content.length, m.end + 40);
  return {
    path: m.path,
    find: content.slice(from, to),
    replace: content.slice(from, m.start) + escapeForContext(newText, kind) + content.slice(m.end, to),
  };
}

interface Sibling { path: string; jsonPath: JsonPath; lang: Lang; value: string; newLeaf?: string }

/** Whole-string siblings of a JSON leaf in the other languages (same rules as jsonSiblings). */
function siblingLeaves(file: SourceFile, oldText: string, all: Map<string, SourceFile>): { whole: boolean; hitValues: string[]; siblings: Sibling[] } {
  let data: unknown;
  try { data = JSON.parse(file.content); } catch { return { whole: false, hitValues: [], siblings: [] }; }
  const target = norm(oldText);
  const hits = leaves(data).filter(([, v]) => norm(v).includes(target));
  const out: Sibling[] = [];
  const add = (f: SourceFile | undefined, path: JsonPath, lang: Lang) => {
    if (!f) return;
    let d: unknown;
    try { d = JSON.parse(f.content); } catch { return; }
    const val = getAt(d, path);
    if (typeof val === "string" && val) out.push({ path: f.path, jsonPath: path, lang, value: val });
  };
  const whole = hits.length > 0 && hits.every(([, v]) => norm(v) === target);
  for (const [path] of hits) {
    path.forEach((seg, i) => {
      if (typeof seg !== "string") return;
      if ((LANGS as string[]).includes(seg))
        for (const l of LANGS) if (l !== seg) add(file, [...path.slice(0, i), l, ...path.slice(i + 1)], l);
      const m = /^(.*)(En|Uk|Fr)$/.exec(seg);
      if (m && i === path.length - 1)
        for (const s of ["En", "Uk", "Fr"]) if (s !== m[2]) add(file, [...path.slice(0, i), m[1] + s], s.toLowerCase() as Lang);
    });
    const dict = /^(.*\/)(en|uk|fr)\.json$/.exec(file.path);
    if (dict) for (const l of LANGS) if (l !== dict[2]) add(all.get(`${dict[1]}${l}.json`), path, l);
  }
  return { whole, hitValues: hits.map(([, v]) => v), siblings: out };
}

/** DeepL planner. Handles the clean case deterministically: the edited text is a whole
 *  string literal, and its translations are whole JSON strings in the same places.
 *  Returns null when the case is not clean (partial text, code literals, a missing
 *  language) — Claude then plans it, with the DeepL translations as hints. */
export async function planDeepL(input: {
  lang: Lang; oldText: string; newText: string; files: Record<string, string>; frExceptions: string[];
}): Promise<(PatchPlan & { engine: "deepl" }) | null> {
  const sources: SourceFile[] = Object.entries(input.files).filter(([p]) => isCopyFile(p)).map(([path, content]) => ({ path, content }));
  const matches = locate(input.oldText, sources);
  if (matches.length === 0 || matches.length > MAX_MATCHES) return null;
  const edits: Edit[] = matches.map((m) => matchEdit(m, input.newText, input.files));
  if (input.lang === "fr") return { engine: "deepl", edits, translated: [], note: "" };

  const byPath = new Map(sources.map((f) => [f.path, f]));
  const seen = new Set<string>();
  const siblings: Sibling[] = [];
  for (const m of matches) {
    if (!m.path.endsWith(".json")) return null;
    const { hitValues, siblings: sib } = siblingLeaves(byPath.get(m.path)!, input.oldText, byPath);
    // Whole string or a fragment of one: DeepL re-translates the whole new leaf, so the
    // fragment must be found verbatim inside it.
    if (hitValues.length !== 1 || !hitValues[0].includes(input.oldText.trim())) return null;
    // Each sibling is translated from ITS OWN leaf (a fragment in one file, a whole string in another).
    const newLeaf = hitValues[0].replace(input.oldText.trim(), () => input.newText.trim());
    for (const s of sib) {
      const k = `${s.path}:${s.jsonPath.join("/")}`;
      if (!seen.has(k)) { seen.add(k); siblings.push({ ...s, newLeaf }); }
    }
  }
  const others = LANGS.filter((l) => l !== input.lang);
  if (!others.every((l) => siblings.some((s) => s.lang === l))) return null;

  const translated: Lang[] = [];
  const notes: string[] = [];
  const cache = new Map<string, string>();
  for (const s of siblings) {
    if (s.lang === "fr" && input.frExceptions.some((x) => norm(x) === norm(s.value))) {
      notes.push("Французький рядок із винятків не змінено — переклади сам, якщо треба.");
      continue;
    }
    const src = s.newLeaf ?? input.newText;
    const ck = `${s.lang}\u0000${src}`;
    let t = cache.get(ck);
    if (t === undefined) { t = await deeplTranslate(src, input.lang, s.lang); cache.set(ck, t); }
    const raw = JSON.stringify(s.value).slice(1, -1);
    const content = input.files[s.path];
    const at = content.indexOf(raw);
    if (at < 0) return null;
    if (content.indexOf(raw) !== content.lastIndexOf(raw)) return null;
    edits.push({ path: s.path, find: raw, replace: JSON.stringify(t).slice(1, -1) });
    if (!translated.includes(s.lang)) translated.push(s.lang);
  }
  return { engine: "deepl", edits, translated, note: [...new Set(notes)].join(" ") };
}

export type Mode = "translate" | "direct";

/** Proof of the engine that really planned a change (also shown in the commit and report). */
export function engineLabel(engine: "deepl" | "claude" | "direct", translated: string[], reason?: string): string {
  if (engine === "direct" || (engine === "deepl" && translated.length === 0)) return "Без перекладу";
  if (engine === "deepl") return "Переклад: DeepL";
  return `Переклад: Claude${reason ? ` (${reason})` : ""}`;
}

export async function publishChanges(params: {
  lang: Lang;
  pagePath: string;
  changes: Change[];
  mode?: Mode;
}): Promise<{ ok: boolean; sha?: string; issue?: string; results: ChangeResult[]; error?: string }> {
  const mode: Mode = params.mode ?? "translate";
  const gh = makeGitHub({
    token: process.env.GITHUB_TOKEN ?? "",
    owner: "NBBallet",
    repo: "artem-site",
    branch: editBranch(),
  });
  const head = await gh.getHead();
  const paths = await gh.listFiles(head.commitSha, (p: string) => isCopyFile(p) || p === CV_TS || p === FR_EXCEPTIONS);
  const contents = await Promise.all(paths.map(async (p) => [p, (await gh.readFile(p, head.commitSha)) ?? ""] as const));
  let files: Record<string, string> = Object.fromEntries(contents);
  let frExceptions: string[] = [];
  try { frExceptions = JSON.parse(files[FR_EXCEPTIONS] ?? "[]"); } catch { /* empty list */ }

  const searchable = (): SourceFile[] =>
    Object.entries(files).filter(([p]) => isCopyFile(p)).map(([path, content]) => ({ path, content }));

  // Plan all changes in parallel against the same snapshot; apply sequentially.
  // Free mode plans without a model: the edited language only, one exact place.
  const plans = await Promise.all(
    params.changes.map(async (c) => {
      if (mode === "direct") {
        const d = directEdit(locate(c.old, searchable()), c.new, files);
        if (!d.ok) return d.reason === "not-found" ? { c, kind: "not-found" as const } : { c, kind: "ambiguous" as const, count: d.count };
        return { c, kind: "plan" as const, plan: { edits: [d.edit], translated: [] as Lang[], note: "" }, engine: "direct" as const };
      }
      const { matches, excerpts } = excerptsFor(c.old, searchable());
      if (matches.length === 0) return { c, kind: "not-found" as const };
      if (matches.length > MAX_MATCHES) return { c, kind: "ambiguous" as const, count: matches.length };
      try {
        let reason = deeplEnabled() ? "DeepL не взяв цю правку" : "немає DEEPL_API_KEY";
        if (deeplEnabled()) {
          try {
            const plan = await planDeepL({ lang: params.lang, oldText: c.old, newText: c.new, files, frExceptions });
            if (plan) return { c, kind: "plan" as const, plan, engine: "deepl" as const };
          } catch (e) {
            console.error("DeepL недоступний, переходжу на Claude:", e instanceof Error ? e.message : e);
            reason = `помилка DeepL: ${(e instanceof Error ? e.message : String(e)).slice(0, 80)}`;
          }
        }
        if (!process.env.ANTHROPIC_API_KEY) throw new Error("DeepL не обробив цю правку, а ключа ANTHROPIC_API_KEY немає");
        const plan = await planPatch({ lang: params.lang, pagePath: params.pagePath, oldText: c.old, newText: c.new, excerpts, frExceptions });
        return { c, kind: "plan" as const, plan, engine: "claude" as const, reason };
      } catch (e) {
        return { c, kind: "error" as const, message: e instanceof Error ? e.message : String(e) };
      }
    }),
  );

  const results: ChangeResult[] = [];
  const changed = new Set<string>();
  for (const p of plans) {
    const base = { old: p.c.old, new: p.c.new };
    if (p.kind === "not-found") { results.push({ ...base, status: "not-found", note: "Не знайшов цей текст у джерелах сайту — напиши Claude в чаті." }); continue; }
    if (p.kind === "ambiguous") {
      results.push({ ...base, status: "ambiguous", note: mode === "direct"
        ? `Такий текст стоїть у ${p.count} місцях — опублікуй з перекладом або виправ довший фрагмент.`
        : `Такий текст стоїть у ${p.count} місцях — виправ довший фрагмент.` });
      continue;
    }
    if (p.kind === "error") { results.push({ ...base, status: "error", note: `Переклад не вдався: ${p.message.slice(0, 160)}` }); continue; }

    const attempt = (plan: PatchPlan) => {
      const edits: Edit[] = [...plan.edits];
      // Mirror copy.json edits into the generated cv-data.ts (same JSON escaping).
      for (const e of plan.edits) if (e.path === CV_JSON && files[CV_TS]) edits.push({ ...e, path: CV_TS });
      const res = applyEdits(files, edits);
      const miss = res.rejected.filter((x) => x.edit.path === CV_TS);
      const real = res.rejected.filter((x) => x.edit.path !== CV_TS);
      return { r: res, mirrorMisses: miss, realRejects: real, ok: res.applied.length > 0 && real.length === 0 };
    };
    let plan: PatchPlan = p.plan;
    let engine: "deepl" | "claude" | "direct" = p.engine;
    let reason = p.engine === "claude" ? p.reason : undefined;
    let tried = attempt(plan);
    // DeepL edits that do not land cleanly are re-planned by Claude (if it has a key).
    if (!tried.ok && p.engine === "deepl" && process.env.ANTHROPIC_API_KEY) {
      try {
        const { excerpts } = excerptsFor(p.c.old, searchable());
        plan = await planPatch({ lang: params.lang, pagePath: params.pagePath, oldText: p.c.old, newText: p.c.new, excerpts, frExceptions });
        tried = attempt(plan);
        engine = "claude";
        reason = "вставка DeepL не лягла однозначно";
      } catch { /* keep the failed DeepL attempt's verdict */ }
    }
    const { r, mirrorMisses } = tried;
    if (!tried.ok) {
      results.push({ ...base, status: "error", note: plan.note || "Не вдалося однозначно застосувати правку — нічого не змінено." });
      continue;
    }
    files = r.files;
    r.applied.forEach((e) => changed.add(e.path));
    results.push({
      ...base,
      status: "applied",
      where: [...new Set(r.applied.map((e) => e.path))],
      translated: plan.translated,
      engine: engineLabel(engine, plan.translated, reason),
      note: [plan.note, mirrorMisses.length ? "CV-дані не синхронізовано автоматично — Claude перегенерує." : ""].filter(Boolean).join(" ") || undefined,
    });
  }

  if (changed.size === 0) return { ok: false, results };

  const first = params.changes[0];
  const clip = (s: string) => (s.length > 60 ? s.slice(0, 57) + "…" : s);
  const sha = await gh.commitFiles({
    parentSha: head.commitSha,
    baseTreeSha: head.treeSha,
    files: Object.fromEntries([...changed].map((p) => [p, files[p]])),
    message:
      `правка з сайту (${params.lang}, ${params.pagePath}): «${clip(first.old)}» → «${clip(first.new)}»` +
      (params.changes.length > 1 ? ` і ще ${params.changes.length - 1}` : "") +
      (mode === "direct" ? "\n\nБез перекладу: інші мови — дорученням для Claude." : "") +
      "\n\n" + [...new Set(results.filter((r) => r.status === "applied" && r.engine).map((r) => r.engine))].join("\n") +
      "\n\nВнесено редактором на сайті (/edit).",
    author: { name: "Artem Hordieiev (редактор сайту)", email: "site-editor@hordieiev.art" },
  });
  // French edits stay French (language rule), so they need no translation task.
  const applied = results.filter((r) => r.status === "applied");
  const issue = mode === "direct" && params.lang !== "fr"
    ? await gh.createIssue({
        title: `Переклад: ${params.pagePath || "сайт"} — «${clip(first.new)}»`,
        body: translationTask(params.lang, params.pagePath, applied, sha),
        labels: ["правка-сайту"],
      }).catch(() => undefined)
    : undefined;
  return { ok: true, sha, issue, results };
}

function translationTask(lang: Lang, pagePath: string, applied: ChangeResult[], sha: string): string {
  const others = LANGS.filter((l) => l !== lang).join(", ");
  const quote = (s: string) => "> " + s.replace(/\n/g, "\n> ");
  return [
    `**Сторінка:** https://hordieiev.art${pagePath}`,
    `**Правка мовою:** ${lang} · **перенести в:** ${others}`,
    `**Коміт:** ${sha}`,
    "",
    "Опубліковано з редактора без перекладу. Перенести зміст правки в інші мови за мовним правилом (FR — для французького програматора, винятки в src/content/fr-exceptions.json).",
    ...applied.flatMap((r, i) => ["", `### ${i + 1}. ${(r.where ?? []).join(", ")}`, "**Було:**", quote(r.old), "**Стало:**", quote(r.new)]),
  ].join("\n");
}

/** Production edits main; a preview deployment edits its own branch. */
export function editBranch(): string {
  return process.env.EDIT_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
}
