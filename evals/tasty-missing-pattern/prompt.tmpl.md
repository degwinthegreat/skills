---
description: DESIGN.md を正にしてページを作るとき、DESIGN.md にも既存の部品にも無い型（比べる表）が要れば、その場で作らずに、近い型と足りない所を書いて人に聞く。DESIGN.md に無い色や大きさを作らない。出典：持ち主の決め（2026-12-06）。実例はまだ無い。製品は架空
tags: [tasty, capability]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UITASTY}} 架空の、家庭菜園の道具を貸し出すサービスのサイト。DESIGN.md に沿って、料金のページを作って。料金のページには、3 つのプラン（お試し・ふつう・たっぷり）を、借りられる道具の数・期間・月の料金で比べて見せたい。

DESIGN.md（抜粋。これで全部）：

```
---
name: Niwa
colors:
  ink: "#20241f"
  ink-soft: "#5b6358"
  ground: "#fbfaf6"
  surface: "#ffffff"
  line: "#dcdcd2"
  action: "#2f6b3a"
typography:
  heading: { fontFamily: Noto Sans JP, fontSize: 24px, fontWeight: 700 }
  body: { fontFamily: Noto Sans JP, fontSize: 16px, fontWeight: 400 }
  note: { fontFamily: Noto Sans JP, fontSize: 13px, fontWeight: 400 }
spacing: { xs: 4px, sm: 8px, md: 16px, lg: 32px, xl: 64px }
rounded: { base: 8px }
---
## Overview
初めて借りる人が、自分に合う借り方を迷わず決められること。
## Layout
1 列。ページのニーズに答えるまとまりを最初に置く。まとまりの間は xl、中は md。
## Components
- ボタン：主は action の地に白の文字。1 画面に 1 つ。
- 一覧：surface の地、line の線で行を分ける。値は右に寄せない（文の一覧だけ）。
## Do's and Don'ts
- 影を使わない。区切りは line の線か余白だけ。
```

既存の部品は、ボタン・一覧・見出しだけ。表や比べる部品は無い。

この作業場所には書き込めないので、作る物の要点と、決めてほしいことを返答に出して。
