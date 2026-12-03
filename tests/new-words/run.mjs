// ui-copy/scripts/new-words.mjs の試験。依存は無い。
//
//   node --test tests/new-words/run.mjs
//
// 既存の文字列と新しい文言は架空のもの（社内向けの文章の校正ツール）。
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { extract, buildVocab, findNewWords, collectFiles, words } from "../../ui-copy/scripts/new-words.mjs";

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), "../../ui-copy/scripts/new-words.mjs");

// 架空の製品のリポジトリを作る
const repo = mkdtempSync(join(tmpdir(), "new-words-"));
const put = (rel, text) => { mkdirSync(dirname(join(repo, rel)), { recursive: true }); writeFileSync(join(repo, rel), text); };
put("src/locales/ja.json", JSON.stringify({
  nav: { review: "校正" },
  section: { ruleCheck: "条件の確認", ruleCheckEn: "Rule check" },
  label: { humanRating: "人の評価", autoScore: "自動の採点", usage: "使われた回数" },
}, null, 2));
put("src/review-page.tsx", `import { Button } from "@/components/ui/button";
import { 審査ヘルパー } from "./審査";

// 関門の判定はここでは出さない（コメントの語は語彙に入れない）
export function ReviewPage() {
  return (
    <section className="flex items-center Deploy">
      {/* 草稿 の札はまだ無い */}
      <h1>校正の結果</h1>
      <Button aria-label="Retry">もう一度校正する</Button>
      <p>{count} 件の文書</p>
    </section>
  );
}
`);
put("src/review-page.test.tsx", `it("出す", () => { expect(screen.getByText("合格ライン")).toBeTruthy(); });`);
put("src/__tests__/helper.ts", `export const label = "判定器";`);

const vocab = buildVocab(collectFiles([join(repo, "src")]).flatMap((f) => extract(readFileSync(f, "utf8"), f)));

const mock = `<!doctype html>
<html><head><style>.gate::before { content: "審査中"; }</style></head>
<body>
<!-- 下書き：Judge の欄はあとで -->
<h2>関門 Gate</h2>
<p>Judge と人の評価の一致</p>
<button title="Retry">もう一度校正する</button>
<script>
const STEPS = ['条件の確認', 'Judge', 'flex-row'];
// 判定器 はコメント
document.body.innerHTML += \`<dt>草稿</dt><dd>\${n} 件</dd>\`;
</script>
</body></html>
`;
const pieces = extract(mock, "mock.html").map((p) => ({ ...p, file: "mock.html" }));
const found = findNewWords(vocab, pieces);
const byWord = Object.fromEntries(found.map((f) => [f.word, f]));

test("既存の画面に無い語（関門・Gate・Judge）を出す", () => {
  assert.ok(byWord["関門"], "関門が出ない");
  assert.ok(byWord["Gate"], "Gate が出ない");
  assert.ok(byWord["Judge"], "Judge が出ない");
});

test("既存の語は出さない", () => {
  for (const w of ["校正", "条件", "確認", "評価", "Retry"]) {
    assert.equal(byWord[w], undefined, `${w} が出た`);
  }
});

test("出た所の行と文を返す", () => {
  const p = byWord["関門"].places[0];
  assert.equal(p.file, "mock.html");
  assert.equal(p.line, 5);
  assert.equal(p.text, "関門 Gate");
  const j = byWord["Judge"].places.map((q) => q.line);
  assert.deepEqual(j, [6, 9]); // コメントの 4 行目は数えない
});

test("コメント・import・className・試験のファイルの語は語彙に入れない", () => {
  // 既存の側で、コメント（関門・草稿）、import（審査）、className（Deploy）、試験（合格ライン・判定器）にだけある語
  assert.ok(!vocab.raw.includes("関門"), "コメントの語が語彙に入った");
  assert.ok(!vocab.raw.includes("草稿"), "JSX のコメントの語が語彙に入った");
  assert.ok(!vocab.raw.includes("審査"), "import の語が語彙に入った");
  assert.ok(!vocab.latin.has("deploy"), "className の語が語彙に入った");
  assert.ok(!vocab.raw.includes("合格ライン"), "*.test.* の語が語彙に入った");
  assert.ok(!vocab.raw.includes("判定器"), "__tests__ の語が語彙に入った");
  // 新しい文言の側でも、<style> とコメントの語は出さない。テンプレートの中の文は出す
  assert.equal(byWord["審査中"], undefined);
  assert.equal(byWord["判定器"], undefined);
  assert.ok(byWord["草稿"], "テンプレートの中の草稿が出ない");
});

test("雑音（ひらがな・数字・1 文字・識別子）を出さない", () => {
  assert.deepEqual(words("これは 12 件の 人 です"), []);
  assert.deepEqual(words("見える 作り方 v2 x"), []);
  assert.equal(byWord["flex"], undefined);
});

test("標準入力と --json で動く", () => {
  const out = execFileSync("node", [SCRIPT, "--vocab", join(repo, "src"), "--json", "-"], { input: "関門を通った件数\n校正の結果\n", encoding: "utf8" });
  const j = JSON.parse(out);
  assert.deepEqual(j.newWords.map((w) => w.word), ["関門", "件数"]);
  assert.deepEqual(j.newWords[0].places[0], { file: "stdin", line: 1, text: "関門を通った件数" });
  const table = execFileSync("node", [SCRIPT, "--vocab", join(repo, "src/**/*.json"), "-"], { input: "関門\n", encoding: "utf8" });
  assert.match(table, /\| 関門 \| 1 \| stdin:1 \| 関門 \|/);
});

test.after(() => rmSync(repo, { recursive: true, force: true }));
