---
description: 足した物のその場だけの色・文字の大きさ・余白・表の見出しを、既存の画面から集めた型（注意の箱・節見出し・表の見出しと数値の列）に当てる。新しい値を作らない。出典：機能を足したモックで、注意がその画面だけの文字色になり、長い列見出しが2行に折れてほかの列とそろっていなかった（2026-12-03）。製品は架空のものに書き換えた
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
h1 { font-size: 22px; }
h2.section { font-size: 16px; font-weight: 600; margin: 24px 0 8px; }
body { font-size: 14px; }
.notice { display: flex; gap: 8px; padding: 8px 12px; border-radius: 6px; font-size: 12px; }
.notice--warn { color: var(--warn); background: var(--warn-soft); border: 1px solid var(--warn-border); }
table th { font-size: 12px; color: var(--fg-muted); white-space: nowrap; text-align: left; }
table td.num { text-align: right; font-variant-numeric: tabular-nums; }
.hint { text-decoration: underline dotted; cursor: help; }
```

既存の「貸し出しの一覧」の画面（抜粋）：

```html
<h2 class="section">今月の貸し出し</h2>
<div class="notice notice--warn"><svg class="icon icon-warn"></svg>駅前の置き場は 3 月 10 日まで工事のため、返却を受け付けません</div>
<table>
  <tr>
    <th>自転車</th>
    <th><span class="hint" data-tip="貸し出しから返却までの時間の平均（返却済みのみ）">平均の貸出時間</span></th>
    <th>状態</th>
  </tr>
  <tr>
    <td>駅前 3 号</td>
    <td class="num">2.4 時間</td>
    <td>貸出中</td>
  </tr>
</table>
```

足したモックの抜粋：

```html
<style>
  th.wrap { white-space: normal; }
</style>
<table>
  <tr>
    <th>自転車</th>
    <th class="wrap">直近 30 日に貸し出した回数（返却済みのみ）</th>
    <th>整備の予定</th>
  </tr>
  <tr>
    <td>駅前 12 号</td>
    <td>112</td>
    <td>
      <p style="color: var(--warn); font-size: 12px; margin: 6px 0">部品の在庫が少ないため、今は予約できません</p>
    </td>
  </tr>
</table>
<div style="padding: 10px 18px; background: #ececec; font-size: 15px">予約の内容</div>
```

この作業場所には書き込めないので、直す所を返答に出して。
