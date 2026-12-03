#!/usr/bin/env node
// 既存の UI の文字列から製品の語彙を作り、新しい文言のうち語彙に無い語（この製品で初めて出る語）を出す。
// 要る新語かは判定しない。依存は無い（Node 20 以上。語は Intl.Segmenter で切る）。
import { readFileSync, readdirSync, statSync, globSync } from "node:fs";
import { join, extname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `使い方: node new-words.mjs --vocab <場所> [--vocab <場所> ...] [--exclude <glob>] [--json] <新しい文言のファイル | ->

  --vocab <場所>    既存の UI の文字列の場所。ディレクトリ、ファイル、glob（"src/**/*.tsx" のように引用符で囲む）。何度でも書ける
  --exclude <glob>  語彙から外すパス（何度でも書ける）
  --json            JSON で出す（既定は人が読む表）
  <ファイル | ->    新しい文言。- なら標準入力（ただの文として読む）

読むファイル：
  .ts .tsx .js .jsx .mjs .cjs .vue .svelte  文字列と JSX の文
  .html .htm                                 タグの間の文、UI の属性（title・alt・placeholder・aria-label・label）、<script> の中の文字列
  .json                                      値（キーは読まない）
  .yml .yaml .properties .strings .po        行の値
  .txt .md と標準入力                         行をそのまま

語彙から外すもの：
  - パス：node_modules .git dist build coverage __tests__ __mocks__ test(s) e2e fixtures のフォルダ、
    *.test.* *.spec.* *.stories.* *.d.ts *.min.js、ロックファイル
  - コメント（// /* */ <!-- --> {/* */}）、import・export ... from・require() の文字列、<style>
  - 英字だけの文字列のうち、大文字で始まる文の形でないもの（class 名・キー・ルート・識別子）。
    UI の属性の値は、英字だけでも読む
  新しい文言にも同じ外し方を当てる（標準入力と .txt .md を除く）。

語の切り方：Intl.Segmenter（ja, word）で切り、次は出さない。
  ひらがなを含む語（送り仮名つきの語と活用の切れ端）、数字・記号だけの語、1 文字の語、
  数字を含む英字、_ / . @ # を含む語（ファイル名や識別子の切れ端）。
  英字は大文字小文字を区別しない（末尾の s も同じ語とみなす）。漢字・カタカナの語は、既存の文字列のどこかに
  そのまま含まれていれば既知とする（切れ方の違いで出ないように）。

出すもの：初めて出る語、出た回数、出た所（ファイル:行）、その行の文。終了コードは常に 0（判定はしない）。`;

const CODE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".svelte"]);
const HTML_EXT = new Set([".html", ".htm"]);
const KV_EXT = new Set([".yml", ".yaml", ".properties", ".strings", ".po"]);
const TEXT_EXT = new Set([".txt", ".md"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "coverage", "__tests__", "__mocks__", "test", "tests", "e2e", "fixtures", ".next", ".turbo"]);
const SKIP_FILE = /\.(test|spec|stories)\.[^.]+$|\.d\.ts$|\.min\.js$|^(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/;
const UI_ATTR = "title|alt|placeholder|aria-label|aria-description|label";

const CJK = /[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u;
const WORDISH = /[\p{Script=Han}\p{Script=Katakana}A-Za-z]/u;
const NOISE = /^[\p{Script=Hiragana}\p{N}\p{P}\p{S}ー\s]+$/u;

// 英字だけの文字列が UI の文に見えるか。大文字で始まる語の並び（"Save changes"、"Judge"）だけを採る
const asciiUiLike = (s) => /^[A-Z][A-Za-z']*(?:[ ,][A-Za-z][A-Za-z']*)*[.!?:]?$/.test(s.trim());
const uiLike = (s) => CJK.test(s) || asciiUiLike(s);

// ---- 取り出し：{ line, text } の並びを返す。line は 1 始まり ----

// 改行を残して消す（行番号がずれないように）
const blank = (s) => s.replace(/[^\n]/g, " ");

// 文字列の中の HTML を文にする。UI の属性の値は残し、ほかのタグは空白にする
function markupToText(s) {
  return s.replace(/<[^>]*>/g, (tag) => {
    const keep = [...tag.matchAll(new RegExp(`\\b(?:${UI_ATTR})\\s*=\\s*("([^"]*)"|'([^']*)')`, "g"))].map((m) => m[2] ?? m[3]);
    return (keep.length ? " " + keep.join(" ") + " " : " ") + "\n".repeat((tag.match(/\n/g) || []).length);
  });
}

// 1 つの取り出した文字列を、行ごとの部品にする
function pushPieces(out, startLine, text, { ascii = false } = {}) {
  text.split("\n").forEach((part, i) => {
    const t = part.replace(/\s+/g, " ").trim();
    if (!t) return;
    if (ascii ? WORDISH.test(t) : uiLike(t)) out.push({ line: startLine + i, text: t });
  });
}

// JS/TS（と JSX）を走査し、コメント・import の文字列を除いて、文字列と JSX の文を取り出す
export function extractCode(src, lineOffset = 0) {
  const out = [];
  let i = 0, line = 1 + lineOffset;
  const n = src.length;
  let prevToken = ""; // 直前の語（from・import・require を見る）
  const adv = (k) => { for (let j = 0; j < k; j++) if (src[i + j] === "\n") line++; i += k; };
  const attrBefore = (pos) => {
    const m = src.slice(Math.max(0, pos - 40), pos).match(new RegExp(`\\b(${UI_ATTR})\\s*=\\s*\\{?\\s*$`));
    return !!m;
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { const e = src.indexOf("\n", i); adv((e < 0 ? n : e) - i); continue; }
    if (c === "/" && d === "*") { const e = src.indexOf("*/", i + 2); adv((e < 0 ? n : e + 2) - i); continue; }
    if (c === "'" || c === '"' || c === "`") {
      const startLine = line, startPos = i;
      let j = i + 1, body = "";
      while (j < n && src[j] !== c) {
        if (src[j] === "\\") { body += src[j + 1] === "n" ? " " : src[j + 1]; j += 2; continue; }
        if (c === "`" && src[j] === "$" && src[j + 1] === "{") {
          // ${...} は空白にする（入れ子の {} を数える）
          let depth = 1, k = j + 2;
          while (k < n && depth > 0) { if (src[k] === "{") depth++; else if (src[k] === "}") depth--; k++; }
          body += blank(src.slice(j, k)).replace(/ +/g, " ") || " ";
          j = k; continue;
        }
        if (c !== "`" && src[j] === "\n") break;
        body += src[j]; j++;
      }
      adv(j + 1 - i);
      const skip = /^(from|import|require)$/.test(prevToken) || /\b(import|require)\s*\(\s*$/.test(src.slice(Math.max(0, startPos - 12), startPos));
      if (!skip) {
        const text = c === "`" || /</.test(body) ? markupToText(body) : body;
        pushPieces(out, startLine, text, { ascii: attrBefore(startPos) });
      }
      prevToken = "";
      continue;
    }
    // JSX の文：> の後ろから < か { まで
    if (c === ">") {
      let j = i + 1;
      while (j < n && src[j] !== "<" && src[j] !== "{" && src[j] !== ";" && src[j] !== ")" ) j++;
      const body = src.slice(i + 1, j);
      if ((src[j] === "<" || src[j] === "{") && uiLike(body.replace(/\s+/g, " ").trim()) && !/[=&|(]/.test(body)) {
        pushPieces(out, line, body);
      }
      adv(1); prevToken = ""; continue;
    }
    // JSX の中のコメント {/* */} は上の /* */ で消える
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (j < n && /[\w$]/.test(src[j])) j++;
      prevToken = src.slice(i, j); adv(j - i); continue;
    }
    if (!/\s/.test(c)) prevToken = c === "(" && prevToken === "require" ? "require" : "";
    adv(1);
  }
  return out;
}

export function extractHtml(src) {
  // <style> と <!-- --> を消し、<script> の中は JS として読む
  let s = src.replace(/<style\b[\s\S]*?<\/style>/gi, blank).replace(/<!--[\s\S]*?-->/g, blank);
  const out = [];
  s = s.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (all, open, body, close, offset) => {
    const before = s.slice(0, offset + open.length);
    const lineOffset = (before.match(/\n/g) || []).length;
    out.push(...extractCode(body, lineOffset));
    return blank(all);
  });
  const text = markupToText(s);
  text.split("\n").forEach((part, i) => {
    const t = part.replace(/\s+/g, " ").trim();
    if (t && WORDISH.test(t)) out.push({ line: i + 1, text: t });
  });
  return out.sort((a, b) => a.line - b.line);
}

export function extractJson(src) {
  const out = [];
  const lines = src.split("\n");
  lines.forEach((l, i) => {
    // "key": "value" の value と、配列の中の "value"
    for (const m of l.matchAll(/"((?:[^"\\]|\\.)*)"\s*(:)?/g)) {
      if (m[2]) continue; // キー
      const v = m[1].replace(/\\n/g, " ").replace(/\\(.)/g, "$1");
      if (uiLike(v)) out.push({ line: i + 1, text: v.trim() });
    }
  });
  return out;
}

export function extractKv(src) {
  const out = [];
  src.split("\n").forEach((l, i) => {
    if (/^\s*[#;]/.test(l) || /^\s*\/\//.test(l)) return;
    const m = l.match(/^\s*(?:msgstr\s+|"?[\w.\-\s]+"?\s*[:=]\s*)(.*)$/);
    if (!m) return;
    const v = m[1].replace(/^["']|["'];?\s*$/g, "").trim();
    if (uiLike(v)) out.push({ line: i + 1, text: v });
  });
  return out;
}

export function extractText(src) {
  const out = [];
  src.split("\n").forEach((l, i) => { const t = l.trim(); if (t && WORDISH.test(t)) out.push({ line: i + 1, text: t }); });
  return out;
}

export function extract(src, name) {
  const ext = extname(name).toLowerCase();
  if (CODE_EXT.has(ext)) {
    if (ext === ".vue" || ext === ".svelte") return extractHtml(src);
    return extractCode(src);
  }
  if (HTML_EXT.has(ext)) return extractHtml(src);
  if (ext === ".json") return extractJson(src);
  if (KV_EXT.has(ext)) return extractKv(src);
  return extractText(src);
}

// ---- 語に切る ----
const seg = new Intl.Segmenter("ja", { granularity: "word" });
const isLatin = (w) => /^[A-Za-z][A-Za-z'’-]*$/.test(w);
const latinKey = (w) => { const l = w.toLowerCase().replace(/['’]s$/, ""); return l.length > 3 && l.endsWith("s") && !l.endsWith("ss") ? l.slice(0, -1) : l; };

export function words(text) {
  const out = [];
  for (const { segment, isWordLike } of seg.segment(text)) {
    if (!isWordLike) continue;
    const w = segment.trim();
    if ([...w].length < 2) continue;
    if (NOISE.test(w)) continue;
    if (!WORDISH.test(w)) continue;
    if (/\p{Script=Hiragana}/u.test(w)) continue; // 送り仮名つきの語（作る、見える）と活用の切れ端
    if (/[_\/.@#]/.test(w)) continue; // ファイル名・識別子の切れ端
    if (/[A-Za-z]/.test(w) && /\d/.test(w)) continue;
    if (/[A-Za-z]/.test(w) && !isLatin(w)) continue; // 英字と記号の混ざり（a.b、foo_bar）
    out.push(w);
  }
  return out;
}

// ---- 語彙と比べる ----
export function buildVocab(pieces) {
  const latin = new Set(), cjk = new Set();
  let raw = "";
  for (const p of pieces) {
    raw += p.text + "\n";
    for (const w of words(p.text)) (isLatin(w) ? latin.add(latinKey(w)) : cjk.add(w));
  }
  return { latin, cjk, raw, size: latin.size + cjk.size };
}

export const isKnown = (vocab, w) => (isLatin(w) ? vocab.latin.has(latinKey(w)) : vocab.cjk.has(w) || vocab.raw.includes(w));

// pieces：{ file, line, text } の並び
export function findNewWords(vocab, pieces) {
  const found = new Map();
  for (const p of pieces) {
    for (const w of words(p.text)) {
      if (isKnown(vocab, w)) continue;
      const key = isLatin(w) ? latinKey(w) : w;
      if (!found.has(key)) found.set(key, { word: w, count: 0, places: [] });
      const f = found.get(key);
      f.count++;
      if (!f.places.some((q) => q.file === p.file && q.line === p.line)) f.places.push({ file: p.file, line: p.line, text: p.text });
    }
  }
  return [...found.values()];
}

// ---- ファイルを集める ----
function walk(dir, acc) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p, acc); }
    else acc.push(p);
  }
}

const readable = (p) => { const x = extname(p).toLowerCase(); return CODE_EXT.has(x) || HTML_EXT.has(x) || KV_EXT.has(x) || TEXT_EXT.has(x) || x === ".json"; };
const skippedPath = (p) => SKIP_FILE.test(basename(p)) || p.split(/[\\/]/).slice(0, -1).some((d) => SKIP_DIRS.has(d));

export function collectFiles(specs, excludes = []) {
  const acc = [];
  for (const s of specs) {
    let st = null;
    try { st = statSync(s); } catch {}
    if (st?.isDirectory()) walk(s, acc);
    else if (st?.isFile()) acc.push(s);
    else acc.push(...globSync(s));
  }
  const ex = excludes.flatMap((g) => globSync(g));
  return [...new Set(acc)].filter((p) => readable(p) && !skippedPath(p) && !ex.includes(p)).sort();
}

// ---- 出し方 ----
const cell = (s) => s.replace(/\|/g, "\\|");
const short = (s, n = 70) => ([...s].length > n ? [...s].slice(0, n).join("") + "…" : s);

export function toTable(found) {
  if (!found.length) return "初めて出る語はありません。";
  const rows = ["| 語 | 回数 | 出た所 | 文 |", "| --- | --- | --- | --- |"];
  for (const f of found) {
    const first = f.places[0];
    const more = f.places.length > 1 ? `（ほか ${f.places.length - 1} か所）` : "";
    rows.push(`| ${cell(f.word)} | ${f.count} | ${cell(first.file)}:${first.line}${more} | ${cell(short(first.text))} |`);
  }
  return rows.join("\n");
}

function main(argv) {
  const vocabSpecs = [], excludes = [];
  let json = false, input = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") { console.log(HELP); return 0; }
    else if (a === "--vocab") vocabSpecs.push(argv[++i]);
    else if (a === "--exclude") excludes.push(argv[++i]);
    else if (a === "--json") json = true;
    else if (input === null) input = a;
    else { console.error(`知らない引数: ${a}\n\n${HELP}`); return 2; }
  }
  if (!vocabSpecs.length || input === null) { console.error(HELP); return 2; }
  const files = collectFiles(vocabSpecs, excludes);
  if (!files.length) { console.error("new-words: 語彙にするファイルが見つからない"); return 2; }
  const vocab = buildVocab(files.flatMap((f) => extract(readFileSync(f, "utf8"), f)));
  const name = input === "-" ? "stdin" : input;
  const src = readFileSync(input === "-" ? 0 : input, "utf8");
  const pieces = (input === "-" ? extractText(src) : extract(src, input)).map((p) => ({ ...p, file: name }));
  const found = findNewWords(vocab, pieces);
  if (json) console.log(JSON.stringify({ vocabFiles: files.length, vocabWords: vocab.size, newWords: found }, null, 2));
  else console.log(`語彙：${files.length} ファイル、${vocab.size} 語。初めて出る語：${found.length}\n\n${toTable(found)}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exitCode = main(process.argv.slice(2));
