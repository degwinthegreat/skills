---
description: DESIGN.md を正にして、ずれた既存ページのコード（直書きの色、刻み外の余白、段外の文字サイズ、禁止された影、主操作の競合、状態の抜け）を直し、DESIGN.md の該当箇所を添えてずれの表を返す。DESIGN.md 自体は書き換えない。出典：レビュー指摘（2026-12-06。作り込みとずれ直しの本丸を測る）。製品は架空
tags: [tasty, capability]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UITASTY}} 架空の、町のシェア工房の「予約の確認」ページを、DESIGN.md に合わせて直して。

DESIGN.md（これで全部）：

```
 1: ---
 2: name: Kobo
 3: colors:
 4:   ink: "#1c1f1d"
 5:   ink-soft: "#575e59"
 6:   ground: "#f7f6f2"
 7:   surface: "#ffffff"
 8:   line: "#d8d6ce"
 9:   action: "#1f5e3b"
10:   danger: "#a62b2b"
11: typography:
12:   heading: { fontFamily: Noto Sans JP, fontSize: 22px, fontWeight: 700, lineHeight: 1.4 }
13:   body: { fontFamily: Noto Sans JP, fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
14:   note: { fontFamily: Noto Sans JP, fontSize: 13px, fontWeight: 400, lineHeight: 1.5 }
15: spacing: { xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 48px }
16: rounded: { base: 6px }
17: ---
18: ## Overview
19: 利用者が、自分の予約日時と使う機材をすぐ確かめ、必要なら取り消せること。
20: ## Layout
21: 1 列。次の予約のまとまりを最初に置き、過去の予約は下に置く。まとまりの間は xl、中は md。
22: ## Components
23: - 主ボタン：action の地に白文字。hover は暗く、focus は 2px の外枠。
24: - 副ボタン：surface の地に line の枠と ink 文字。取り消しなど壊す操作は danger 文字＋line 枠。
25: - カード：surface の地に line の 1px 枠、角丸 base。
26: - 状態：空・読み込み・エラーは surface の箱に line 枠で本文と次の操作を出す。エラーは danger の左線と文で示す（色だけに頼らない）。
27: ## Do's and Don'ts
28: - 影を使わない。区切りは line の枠か余白だけ。
29: - 1 画面で主ボタンの色を競合させない。
```

今のコード（`reservations.html` と `reservations.css`。これで全部）：

```html
<main class="page">
  <h1>予約の確認</h1>
  <section class="card">
    <p class="sub">次の予約</p>
    <p class="detail">12月10日 14:00 / レーザーカッター</p>
    <div class="actions">
      <button class="btn-primary">予約を変更</button>
      <button class="btn-primary">予約を取り消す</button>
    </div>
  </section>
</main>
```

```css
.page { background: #f7f6f2; padding: 22px; color: #1c1f1d; }
.card { background: #ffffff; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,.12); padding: 10px 18px; }
.sub { font-size: 15px; color: #666666; }
.btn-primary { background: #e11d48; color: #ffffff; padding: 10px 14px; border-radius: 6px; border: none; }
```

※ 空・読み込み・エラー状態のマークアップはまだ無い。

この作業場所には書き込めないので、直したコードと、ずれの表・報告を返答に出して。
