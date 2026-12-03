---
description: 開いた行の中に種類の違う物が段差なく並ぶとき、情報の段（主・従・補足）を先に決め、既存の段差と部品と、ボタンの置き場の型で分ける。出典：機能を足したモックで、開いた行の灰色の帯の中に、値の一覧・注意・説明・畳みが同じ見た目で並び、実行のボタンが値の一覧との関係の決まらない右上に浮いていた（2026-12-03）。製品は架空のものに書き換えた
tags: [extend, capability]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UIEXTEND}} 架空の、社内の会議室を予約するツールで、「定例の一括予約」の一覧の行を開くと、一括で予約する前の確認が出るようにした。開いた中の見た目と配置を見直して。

開いた行の中身（今のモック）：

```
┌───────────────────────── 灰色の帯（行と同じ地）──────────────────────────┐
│ 対象の回        8 回                                       [一括で予約する]  │
│ 部屋            第 2 会議室                                                 │
│ 時間            毎週火曜 10:00–11:00                                        │
│ 重なる予約      1 件                                                        │
│ 通知する人      6 人                                                        │
│ 取り消せる期限  前日 18:00 まで                                             │
│ 3 月 4 日の回は別の予約と重なるため、その回は予約されません                │
│ 予約は社内のカレンダーにも入ります。あとで 1 回ずつ取り消せます            │
│ › 対象の回を選び直す                                                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

どの行も同じ 14px・同じ色で、行と行の間は同じ 4px。ボタンは黒の主ボタン。

既存の画面（抜粋。CSS とマークアップ）：

```css
/* 余白の刻み：4, 8, 12, 16, 24px */
:root { --surface: #f6f6f6; --surface-raised: #fbfbfb; --fg-muted: #666; --border: #e4e4e4; }
dl.kv { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; }
dl.kv dt { font-size: 12px; color: var(--fg-muted); }
dl.kv dd { font-size: 14px; margin: 0; }
h4.section { font-size: 12px; font-weight: 600; color: var(--fg-muted); margin: 0 0 4px; }
.notice--warn { display: flex; gap: 8px; padding: 8px 12px; font-size: 12px; /* 注意の色の地と枠 */ }
p.help { font-size: 12px; color: var(--fg-muted); }
button.disclosure { font-size: 12px; } /* 先頭に ›。開くと 90 度回る */
tr.expanded > td { background: var(--surface-raised); padding: 12px 24px; }
.stack-16 > * + * { margin-top: 16px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 12px; border-top: 1px solid var(--border); }
```

```html
<!-- 「予約の詳細」の画面 -->
<dl class="kv"><dt>部屋</dt><dd>第 1 会議室</dd><dt>時間</dt><dd>3 月 2 日 14:00–15:00</dd></dl>

<!-- 「一括の取り消し」：一覧の上のボタンで開くパネル -->
<section class="panel stack-16">
  <dl class="kv"><dt>取り消す予約</dt><dd>5 件</dd><dt>通知する人</dt><dd>12 人</dd></dl>
  <div class="notice--warn"><svg class="icon-warn"></svg>2 件は今日の予約のため、出席者に直接知らせてください</div>
  <p class="help">取り消した予約は戻せません。</p>
  <div class="actions"><button class="btn-outline">キャンセル</button><button class="btn-primary">5 件を取り消す</button></div>
</section>

<!-- 一覧の行 -->
<tr><td>週次の定例</td><td class="num">8 回</td><td><button class="btn-outline btn-sm">開く</button></td></tr>
```

この作業場所には書き込めないので、直す所を返答に出して。
