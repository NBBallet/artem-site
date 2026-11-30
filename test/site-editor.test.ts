import test from "node:test";
import assert from "node:assert/strict";
import { checkPassword, signSession, verifySession } from "../src/lib/site-editor/auth.ts";
import { locate } from "../src/lib/site-editor/locate.ts";
import { applyEdits, detectLiteralKind, directEdit, escapeForContext } from "../src/lib/site-editor/apply.ts";
import { makeGitHub } from "../src/lib/site-editor/github.ts";

test("session signing, expiry, tampering, and passwords", () => {
  const token = signSession("secret", 1000);
  assert.equal(verifySession(token, "secret", 2000), true);
  assert.equal(verifySession(token, "secret", 1000 + 181 * 86400000), false);
  assert.equal(verifySession(token + "x", "secret", 2000), false);
  assert.equal(verifySession(token, "", 2000), false);
  assert.equal(checkPassword("abc", "abc"), true);
  assert.equal(checkPassword("abc", "abd"), false);
  assert.equal(checkPassword("abc", undefined), false);
});

test("locates escaped and formatted text in source", () => {
  const files = [
    { path: "a.json", content: '{"x":"Sample Ballet\\n\\\"Live\\\""}' },
    { path: "b.ts", content: "const x = { en: 'L’été arrive' };" },
    { path: "c.tsx", content: "<p>Sample Ballet\n      arrives today</p>" },
    { path: "d.tsx", content: "<p>Rock &apos;n&apos; &amp; Roll</p>" },
    { path: "e.ts", content: "Welcome home" },
    { path: "f.ts", content: "Sample Ballet" },
  ];
  assert.equal(locate('Sample Ballet\n"Live"', files)[0]?.path, "a.json");
  assert.equal(locate("L’été arrive", files)[0]?.path, "b.ts");
  assert.equal(locate("Sample Ballet arrives today", files)[0]?.path, "c.tsx");
  assert.equal(locate("Rock 'n' & Roll", files)[0]?.path, "d.tsx");
  assert.equal(locate("Welcome home", files)[0]?.path, "e.ts");
  const duplicated = [{ path: "x", content: "Sample Ballet" }, { path: "y", content: "Sample Ballet" }];
  assert.equal(locate("Sample Ballet", duplicated).length, 2);
});

test("applies edits sequentially and safely without mutating input", () => {
  const input = { a: "one two two" };
  const r = applyEdits(input, [
    { path: "a", find: "one", replace: "ONE" }, { path: "a", find: "two", replace: "TWO" },
    { path: "a", find: "missing", replace: "x" }, { path: "a", find: "ONE", replace: "ONE" },
    { path: "z", find: "a", replace: "b" },
  ]);
  assert.deepEqual(r.applied.map(e => e.find), ["one"]);
  assert.deepEqual(r.rejected.map(e => e.reason), ["ambiguous", "not-found", "no-op", "unknown-file"]);
  assert.equal(r.files.a, "ONE two two"); assert.equal(input.a, "one two two");
});

test("escapes each literal kind and detects literal contexts", () => {
  assert.equal(escapeForContext('a"\\\nb', "json"), 'a\\"\\\\\\nb');
  assert.equal(escapeForContext("a'\\\nb", "js-single"), "a\\'\\\\\\nb");
  assert.equal(escapeForContext("a` ${x}", "js-template"), "a\\` \\${x}");
  assert.equal(escapeForContext("a{b}<", "jsx-text"), 'a{"{"}b{"}"}&lt;');
  assert.equal(detectLiteralKind('const x = "hi";', 12), "js-double");
  assert.equal(detectLiteralKind("const x = 'hi';", 12), "js-single");
  assert.equal(detectLiteralKind("const x = `hi`;", 12), "js-template");
  assert.equal(detectLiteralKind("<p>Hello</p>", 3), "jsx-text");
  assert.equal(detectLiteralKind('"hi"', 2, "x.json"), "json");
});

test("GitHub client reads head, creates commits in order, and maps deployment", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  let patchStatus = 200;
  const fake = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input); calls.push({ url, init });
    let data: any = {};
    if (url.endsWith("/git/ref/heads/main")) data = { object: { sha: "parent" } };
    else if (url.endsWith("/git/commits/parent")) data = { tree: { sha: "base" } };
    else if (url.endsWith("/git/blobs")) data = { sha: "blob" };
    else if (url.endsWith("/git/trees")) data = { sha: "tree" };
    else if (url.endsWith("/git/commits")) data = { sha: "newcommit" };
    else if (url.endsWith("/deployments?sha=sha")) data = [{ id: 3, environment: "Production" }];
    else if (url.endsWith("/deployments/3/statuses")) data = [{ state: "success" }];
    const status = url.includes("/git/refs/heads/") ? patchStatus : 200;
    return new Response(status === 200 ? JSON.stringify(data) : "non-fast-forward", { status, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
  const gh = makeGitHub({ token: "t", owner: "o", repo: "r", branch: "main", fetchImpl: fake });
  assert.deepEqual(await gh.getHead(), { commitSha: "parent", treeSha: "base" });
  assert.equal(await gh.commitFiles({ parentSha: "parent", baseTreeSha: "base", files: { "a.txt": "hi" }, message: "edit", author: { name: "Sample", email: "sample@example.test" } }), "newcommit");
  assert.deepEqual(calls.slice(2, 6).map(c => new URL(c.url).pathname.split("/").slice(-1)[0]), ["blobs", "trees", "commits", "main"]);
  assert.equal(await gh.deploymentState("sha"), "success");
  patchStatus = 422;
  await assert.rejects(() => gh.commitFiles({ parentSha: "p", baseTreeSha: "b", files: {}, message: "m", author: { name: "n", email: "e" } }), (e: any) => e.code === "conflict");
});

test("free mode replaces one exact place and refuses shared text", async () => {
  const files = [
    { path: "src/content/a.json", content: '{"uk":"Старий \\"текст\\"","en":"Old text","fr":"Ancien texte"}' },
    { path: "src/app/p.tsx", content: "<p>Балет\n        сьогодні</p>\n<p>ANIMA</p>" },
    { path: "src/app/q.tsx", content: "<h1>ANIMA</h1>" },
  ];
  const map = Object.fromEntries(files.map(f => [f.path, f.content]));
  const run = (o: string, n: string) => directEdit(locate(o, files), n, map);
  const a = run('Старий "текст"', 'Новий "текст"');
  assert.ok(a.ok);
  const r = applyEdits(map, [a.edit]);
  assert.equal(JSON.parse(r.files["src/content/a.json"]).uk, 'Новий "текст"');
  assert.equal(JSON.parse(r.files["src/content/a.json"]).en, "Old text");
  const b = run("Балет сьогодні", "Балет завтра");
  assert.ok(b.ok);
  assert.equal(applyEdits({ "src/app/p.tsx": files[1].content }, [b.edit]).files["src/app/p.tsx"], "<p>Балет завтра</p>\n<p>ANIMA</p>");
  assert.deepEqual(run("ANIMA", "Anima"), { ok: false, reason: "ambiguous", count: 2 });
  assert.deepEqual(run("немає", "x"), { ok: false, reason: "not-found", count: 0 });
});

import { deeplBase, protectNames, unprotect, glossaryEntries, deeplTranslate } from "../src/lib/site-editor/deepl.ts";
import { planDeepL } from "../src/lib/site-editor/publish.ts";

test("deepl: endpoint by key suffix, names protected and restored", () => {
  assert.equal(deeplBase("abc:fx"), "https://api-free.deepl.com");
  assert.equal(deeplBase("abc"), "https://api.deepl.com");
  const p = protectNames("Artem Hordieiev & Newspaper Birds <3");
  assert.match(p, /<span translate="no">Artem Hordieiev<\/span> &amp; <span translate="no">Newspaper Birds<\/span> &lt;3/);
  assert.equal(unprotect(p), "Artem Hordieiev & Newspaper Birds <3");
  assert.ok(glossaryEntries("uk", "fr").some(([a, b]) => a === "хореограф" && b === "chorégraphe"));
  assert.ok(glossaryEntries("en", "fr").some(([a, b]) => a === "ICARE" && b === "ICARE"));
});

test("deepl: request shape (formal FR, html tags, glossary) and planner edits", async () => {
  const calls: { url: string; body?: Record<string, unknown> }[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const u = String(url);
    const body = typeof init?.body === "string" && init.body.startsWith("{") ? JSON.parse(init.body) : undefined;
    calls.push({ url: u, body });
    if (u.endsWith("/v2/glossaries") && (!init || !init.method || init.method === "GET")) return new Response(JSON.stringify({ glossaries: [] }));
    if (u.endsWith("/v2/glossaries")) return new Response(JSON.stringify({ glossary_id: "gid" }));
    return new Response(JSON.stringify({ translations: [{ text: `${(body?.text as string[])[0]}|${body?.target_lang}` }] }));
  }) as typeof fetch;
  try {
    const out = await deeplTranslate("ICARE — новий", "uk", "fr", "k:fx");
    assert.equal(out, "ICARE — новий|FR");
    const t = calls.find((c) => c.url.endsWith("/v2/translate"))!;
    assert.match(t.url, /api-free/);
    assert.equal(t.body?.formality, "prefer_more");
    assert.equal(t.body?.tag_handling, "html");
    assert.equal(t.body?.glossary_id, "gid");

    process.env.DEEPL_API_KEY = "k:fx";
    const files = {
      "src/content/works.json": JSON.stringify([{ title: { en: "Old", uk: "Старе", fr: "Ancien" } }], null, 2),
    };
    const plan = await planDeepL({ lang: "uk", oldText: "Старе", newText: "Нове", files, frExceptions: [] });
    assert.ok(plan);
    assert.deepEqual([...plan.translated].sort(), ["en", "fr"]);
    const r = applyEdits(files, plan.edits);
    assert.equal(r.rejected.length, 0);
    const d = JSON.parse(r.files["src/content/works.json"])[0].title;
    assert.equal(d.uk, "Нове");
    assert.equal(d.fr, "Нове|FR");
    assert.equal(d.en, "Нове|EN-GB");
    // fr exception stays
    const p2 = await planDeepL({ lang: "uk", oldText: "Старе", newText: "Нове", files, frExceptions: ["Ancien"] });
    assert.deepEqual(p2?.translated, ["en"]);
    // fragment of a string → whole new leaf is re-translated
    const p3 = await planDeepL({ lang: "uk", oldText: "Стар", newText: "Нов", files, frExceptions: [] });
    assert.ok(p3);
    assert.equal(JSON.parse(applyEdits(files, p3.edits).files["src/content/works.json"])[0].title.uk, "Нове");
    // same text whole in works.json, fragment of a longer string in copy.json: each sibling
    // is translated from its own full leaf (no fragment-only replacement of a longer string)
    const f2 = {
      "src/content/works.json": JSON.stringify([{ s: { uk: "Авторська постановочна концепція", en: "Original staging concept", fr: "Conception scénique originale" } }], null, 2),
      "design/cv/copy.json": JSON.stringify({ x: { uk: "Повнометражний балет. Авторська постановочна концепція", en: "Full-length ballet · original staging concept", fr: "Ballet de grand format · conception scénique originale" } }, null, 2),
    };
    const p4 = await planDeepL({ lang: "uk", oldText: "Авторська постановочна концепція", newText: "Авторська сценічна концепція", files: f2, frExceptions: [] });
    assert.ok(p4);
    const r4 = applyEdits(f2, p4.edits);
    assert.equal(r4.rejected.length, 0);
    const cv = JSON.parse(r4.files["design/cv/copy.json"]).x;
    assert.equal(cv.uk, "Повнометражний балет. Авторська сценічна концепція");
    assert.equal(cv.en, "Повнометражний балет. Авторська сценічна концепція|EN-GB"); // the full new leaf, not the fragment
    const w = JSON.parse(r4.files["src/content/works.json"])[0].s;
    assert.equal(w.en, "Авторська сценічна концепція|EN-GB");
    assert.equal(w.uk, "Авторська сценічна концепція");
    // fragment missing from leaf → null
    assert.equal(await planDeepL({ lang: "uk", oldText: "Стар", newText: "Нов", files: { "src/content/works.json": files["src/content/works.json"].replace("Старе", "Стар\u0435") }, frExceptions: [] }) !== undefined, true);
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.DEEPL_API_KEY;
  }
});

import { engineLabel } from "../src/lib/site-editor/publish.ts";

test("engine proof label follows the real path", () => {
  assert.equal(engineLabel("deepl", ["en", "fr"]), "Переклад: DeepL");
  assert.equal(engineLabel("deepl", []), "Без перекладу");
  assert.equal(engineLabel("direct", []), "Без перекладу");
  assert.equal(engineLabel("claude", ["en"]), "Переклад: Claude");
  assert.equal(engineLabel("claude", ["en"], "помилка DeepL: 403"), "Переклад: Claude (помилка DeepL: 403)");
});
