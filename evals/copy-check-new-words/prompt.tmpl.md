---
description: 既存の文字列を語彙にして、新しい文言の既存に無い語を rg と comm で出し、作った語を既存の語に置き換える。製品は架空のもの
tags: [copy, capability]
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UICOPY}} 架空の家計簿アプリの「予算」の画面のモックの文言を直して。既存の画面の文字列（翻訳ファイル）とモックは下にある。作業場所のファイルは直さないで。検査に使う一時ファイルは作ってよい。

既存の画面の文字列（`ja.json`）：

```json
{
  "nav": { "budget": "予算", "history": "履歴" },
  "budget": {
    "title": "今月の予算",
    "over": "予算を超えた費目",
    "remaining": "残り",
    "edit": "予算を変える"
  },
  "category": { "label": "費目", "food": "食費", "daily": "日用品" }
}
```

モック（`mock.html`）：

```html
<h1>今月の予算</h1>
<section>
  <h2>超過ゲート</h2>
  <p>食費が予算を 2,300 円超えました</p>
</section>
<section>
  <h2>消化レート Burn rate</h2>
  <p>日用品 80%</p>
</section>
<button>予算を変える</button>
```

直す前と後の文言の対を、返答に表で出して。
