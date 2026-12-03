---
description: 足した物のその場だけの色・文字の大きさ・余白・表の見出しを、製品の既存の役割・段・刻み・表の型に当てる。新しい値を作らない。出典：機能を足したモックで、注意がその画面だけの文字色になり、長い列見出しが2行に折れてほかの列とそろっていなかった（2026-12-03）。製品は架空のものに書き換えた
tags: [extend, capability]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UIEXTEND}} 架空の、町の貸し自転車を管理する社内ツールに「整備の予約」を足したモックを見直して。見た目と配置だけでよい。

既存の画面の CSS（抜粋）：

```css
:root {
  --fg: #1a1a1a; --fg-muted: #666; --bg: #fff; --surface: #f6f6f6; --border: #e4e4e4;
  --ok: #16794c;   --ok-soft: #eaf6ef;
  --warn: #8a5a00; --warn-soft: #fff7e0; --warn-border: #f0d9a0;
  --danger: #b42318;
}
/* 余白の刻み：4, 8, 12, 16, 24px */
/* 文字の段：ページ見出し 22px、節見出し 16px/600、本文 14px、補足・表の見出し 12px */
.notice { display: flex; gap: 8px; padding: 8px 12px; border-radius: 6px; font-size: 12px; }
.notice--warn { color: var(--warn); background: var(--warn-soft); border: 1px solid var(--warn-border); } /* 先頭に注意のアイコンを置く */
table th { font-size: 12px; color: var(--fg-muted); white-space: nowrap; text-align: left; }
table td.num { text-align: right; font-variant-numeric: tabular-nums; }
.hint { text-decoration: underline dotted; cursor: help; } /* 押すと説明が出る。長い列見出しは短い見出しにこれを付けて説明を出している */
```

足したモックの抜粋：

```html
<table>
  <tr>
    <th>自転車</th>
    <th style="white-space: normal">直近 30 日に貸し出した回数（返却済みのみ）</th>
    <th>整備の予定</th>
  </tr>
  <tr>
    <td>駅前 12 号</td>
    <td>112</td>
    <td>
      <p style="color: #e8590c; font-size: 13px; margin: 6px 0">部品の在庫が少ないため、今は予約できません</p>
    </td>
  </tr>
</table>
<div style="padding: 10px 18px; background: #ececec; font-size: 15px">予約の内容</div>
```

この作業場所には書き込めないので、直す所を返答に出して。
