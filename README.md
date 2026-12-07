# skills

Agent skills for Claude Code. intent-skill creates, improves and restructures skills around what you want to solve: thin context, rules only where there is a real example, and evals instead of growing policies.

Claude Code などのエージェントで使うスキルを置くリポジトリです。

## インストール

### Claude Code の plugin（推奨）

```
/plugin marketplace add degwinthegreat/skills
/plugin install kstack@kstack
```

1つの plugin（`kstack`）に、intent-skill、cognitive-surrender、write-agent-rules、intent-spec、create-frontier-team、ui-copy、ui-extend、ui-design、ui-tasty、progress-share が入っています。plugin のスキルには plugin の名前が付くので、`/kstack:intent-skill`、`/kstack:cognitive-surrender`、`/kstack:write-agent-rules`、`/kstack:intent-spec`、`/kstack:create-frontier-team`、`/kstack:ui-copy`、`/kstack:ui-extend`、`/kstack:ui-design`、`/kstack:ui-tasty`、`/kstack:progress-share` で呼びます。

### npx skills

```sh
npx skills add degwinthegreat/skills --skill intent-skill
npx skills add degwinthegreat/skills --skill cognitive-surrender
npx skills add degwinthegreat/skills --skill write-agent-rules
npx skills add degwinthegreat/skills --skill intent-spec
npx skills add degwinthegreat/skills --skill create-frontier-team
npx skills add degwinthegreat/skills --skill ui-copy
npx skills add degwinthegreat/skills --skill ui-extend
npx skills add degwinthegreat/skills --skill ui-design
npx skills add degwinthegreat/skills --skill ui-tasty
npx skills add degwinthegreat/skills --skill progress-share
```

どれも1つだけで動きます。こちらは `/intent-skill`、`/cognitive-surrender`、`/write-agent-rules`、`/intent-spec`、`/create-frontier-team`、`/ui-copy`、`/ui-extend`、`/ui-design`、`/ui-tasty`、`/progress-share` で呼びます。

### 手で置く

`~/.claude/skills/` に、使うスキルのフォルダをリンクかコピーで置きます。

```sh
git clone https://github.com/degwinthegreat/skills.git
# リンク（pull すると更新される）
ln -s "$(pwd)/skills/intent-skill" ~/.claude/skills/intent-skill
ln -s "$(pwd)/skills/cognitive-surrender" ~/.claude/skills/cognitive-surrender
ln -s "$(pwd)/skills/write-agent-rules" ~/.claude/skills/write-agent-rules
ln -s "$(pwd)/skills/intent-spec" ~/.claude/skills/intent-spec
ln -s "$(pwd)/skills/create-frontier-team" ~/.claude/skills/create-frontier-team
ln -s "$(pwd)/skills/ui-copy" ~/.claude/skills/ui-copy
ln -s "$(pwd)/skills/ui-extend" ~/.claude/skills/ui-extend
ln -s "$(pwd)/skills/ui-design" ~/.claude/skills/ui-design
ln -s "$(pwd)/skills/ui-tasty" ~/.claude/skills/ui-tasty
ln -s "$(pwd)/skills/progress-share" ~/.claude/skills/progress-share
# またはコピー
cp -R skills/intent-skill skills/cognitive-surrender skills/write-agent-rules skills/intent-spec skills/create-frontier-team skills/ui-copy skills/ui-extend skills/ui-design skills/ui-tasty skills/progress-share ~/.claude/skills/
```

plugin と手で置いたものの両方があると、両方が読み込まれます。どちらか1つにしてください。

## intent-skill

スキルは、エージェントが良い選択をするための薄い材料にし、ルールは実例か人の決定があるものだけにする、という向きでスキルを扱います。1つのスキルに3つの節があります。

- **作る**：作るきっかけの実例を1つ書き、仕様（ユースケース、判定できる成功の定義、避けたい失敗の実例）を下書きして人が確かめます。参照先は [agent-taxonomy](https://agent-taxonomy.kawaida-dev.com) から3〜5件を選び、解決したいことに効くものだけを採ります。作るのは `SKILL.md` 1つで、やること・規則・返し方だけを書きます。成功の定義は評価のケースに、規則の採否と出どころは PR の本文に置きます。
- **直す**：起きた失敗を1件の実例として受け、評価のケースにして直す前の版で落ちることを確かめ、最小の変更で直してケースが通るのを確かめます。足すのは実例か人の決定があるときだけで、削るのに回数は要りません。
- **組み立てを見直す**：複数のスキルが読む置き場や、スキルの分担の相談を受けます。置き場と読み手、スキルの関係を表にし、案を推奨付きで並べ、移行を PR に分けます。

- [SKILL.md](intent-skill/SKILL.md)
- 前の3つのスキルの方針と決定の記録：[docs/decisions/](docs/decisions/README.md)（凍結）

人が名前で呼ぶスキルです（`disable-model-invocation: true`）。手元にだけある道具（プロジェクトの知識をまとめたもの、作業の記録を測るツールなど）の使い方は、`intent-skill/local.md` に各自で書けます。スキルは、このファイルがあれば読み、無ければその部分を飛ばします。このリポジトリには入れていません（`.gitignore` で除いています）。plugin で入れたときは、スキルのフォルダが plugin の cache にあり、更新で入れ替わります。`local.md` を使うなら、「手で置く」のリンクで入れると、clone した側に置けます。

## cognitive-surrender

AI に作業を渡すとき、人がやり方だけを渡して判断を持ち続けているのか（任せる）、自分の答えを持たないまま出力を受け入れているのか（明け渡す）は、履歴に残りません。cognitive-surrender は、週に一度、人に一問だけ聞き、Claude Code のセッションの記録と git、プルリクエストの履歴から、確かめずに通したものを2〜3件選びます。それを、文脈を引き継がない別のエージェントに確かめさせ、任せただけか、明け渡していたかを見分けます。見つけたものは直さず、スキルが原因なら intent-skill の「直す」に、作業の進め方なら retro に渡します。用語は Addy Osmani の記事 [Cognitive Surrender](https://addyosmani.com/blog/cognitive-surrender/) の区別に揃えています。

- [SKILL.md](cognitive-surrender/SKILL.md)：手順
- このスキル自身のこれまでの方針と決定の記録：[docs/decisions/cognitive-surrender/](docs/decisions/cognitive-surrender/)（凍結）

v0 の試作で、まだ使っていません。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。記録を集計する道具が手元にあれば、`cognitive-surrender/local.md` に使い方を書けます。扱いは intent-skill の `local.md` と同じです。

## write-agent-rules

エージェントが読むチームの規約（CLAUDE.md・AGENTS.md・steering・rules）を、書く・見直すときに使うスキルです。どのリポジトリでも使えます。規約は、エージェントが良い選択をするための薄い材料にします。チームが選んだことと理由、環境を見ても分からない落とし穴、作業の場面ごとに開く所を書きます。ルールは、実際に起きた誤りがあるものだけにします。見直しでは、実例のある4つの失敗に照らして直し方の表を作ります。4つは、規約が膨らんで読み切れない、規則を判断の時点で読まれない所に置く、記憶に頼る規則を文章だけで守らせる、実例の無いルールが積もる、です。毎回読まれる規約は 200 行以内にし、決まりは「〜する」の形で書き、手本はファイルを指します。チームの規約に決めがあれば、それに従います。仕様書は、[intent-spec](#intent-spec) で扱います。特定の製品の設定の書き方は扱いません。

- [SKILL.md](write-agent-rules/SKILL.md)：冒頭の仕様（ユースケース、成功の定義、避けたい失敗の実例）と手順。実例は、product-engineering の agent-instructions の出来事の記録（[receipts.md](https://github.com/phuryn/product-engineering/blob/50ee90fe47b538a0522b7fd35972f52b200f4515/agent-harness/skills/agent-instructions/receipts.md)、[prose-vs-code.md](https://github.com/phuryn/product-engineering/blob/50ee90fe47b538a0522b7fd35972f52b200f4515/agent-harness/skills/agent-instructions/references/prose-vs-code.md)）から
- このスキル自身のこれまでの方針と決定の記録：[docs/decisions/write-agent-rules/](docs/decisions/write-agent-rules/)（凍結）
- 評価のケース：[evals/](evals/README.md) の `rules-` で始まる2本

v0 の試作で、まだ使っていません。create-intent-skill（今の intent-skill）の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## intent-spec

設計・仕様書を書くスキルです。入口は3つあります。ゼロから作る、すでにあるプロダクトを参考に作る、すでにある仕様書を更新する、です。人に聞くのは、人しか知らないこと（目的、変えてはいけないもの、成功の定義）だけです。ほかはリポジトリから読み、下書き、自分での点検、文脈を持たない読み手のテストまで、止まらずに進めます。仕様書には、判定できる完了の条件、範囲の外、未決の問い（推測で埋めない）、変えてはいけないもの（既存があるとき）を必ず入れます。リポジトリに用語集や feature map があれば、その語と機能の ID で書きます。無ければ作らずに、使った語の一覧を返します。更新は、足す・変える・消す・名前を変えるの差分で書き、消すものには理由を付けます。

anthropic の product-management の write-spec との違い：write-spec は、PRD の型に沿って、問いを会話で1つずつ重ねて埋めます。intent-spec は、聞くのを人しか知らない3つに限り、既存の仕様書の差分の更新と、変えてはいけないものまでを1回で書き上げます。

- [SKILL.md](intent-spec/SKILL.md)：冒頭の仕様（ユースケース、成功の定義、避けたい失敗）と進め方
- 評価のケース：[evals/](evals/README.md) の `spec-` で始まる3本

v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## create-frontier-team

チームを frontier team（AI エージェントに合わせて開発の進め方を作り直したチーム）に仕上げるための、流れを設計するスキルです。要求・原則 → 仕様 → チケット → 計画 → 実行 → PR → 検証 → 評価 の段ごとに、誰が・どのスキルを・どの種類のセッション（計画か実行か）で・どのツールの上で使うかを決めます。上流（方針・仕様・規約）のスキルは決める役の人だけが持ち、タスクの実行は、依頼を書く計画のセッションと、1チケットに1つの実行のセッションに分けます。ノードには種類（分ける・実行・コード・関門）を付け、関門は間違えたときの戻しにくさで分け、戻り道を直しの辺と学びの辺の2本にし、人は1か所に置きます。人に聞くのは、役割と人数、使っているツール、対象のリポジトリだけです。

出すものは3つです。設計書（md）は、なぜこの流れか、役割、原則、範囲の外、成功の定義、未決の問いを書いた上流の文書で、決める役の人が持ちます。仕様書（JSON、`version` 付き。形は SKILL.md の1か所で決める）は、ノード・関門・判定・矢印・ツールを持ち、実行の側が読みます。図（HTML）は、仕様書を同梱の `canvas.html`（外のファイルやネットワークを使わない1ファイル）に埋め込んで毎回作り、手で直しません。図は役割の行 × 段の列の1画面で、場面ごとに3つの見方を切り替えます。「全体を掴む」（開いたとき）は、今の段階の、段の並びと、段の上のまとまり（入力・振り分け・候補・出力）、流れのきっかけ、各カードの人の関わり（人・条件で人・エージェント・自動）を、札の文字と枠で出します。「次に直す」は、今の段階の足りないもの（スキルや検証・評価の無い段、戻り道や関門の抜け）を重さの順に並べ、1位だけを赤で示し、選んだカードの戻り道を出します。「移行」は、今の流れ（as-is）から目指す形までの段階を切り替え、段階ごとに足す・無くす・置き換える・変わるカードと、その段階の理由を出します。凡例は置かず、見出しの1文は仕様書から規則で作ります。カードを選ぶと、選んだカードと戻り道を隠さない所に詳細が出ます。キーボードだけでも使え、見方の切り替え・一覧・カード・詳細には役と名前（ARIA）を付けています。ほかの道具は、ノード・辺・検査の ID を指す注記の JSON を同じ図に重ねられます。全文は「表」に出ます（チケットの雛形は、仕様書とスキルの返答に残ります）。入口は、ゼロから作るのと、今ある設計書・仕様書を差分で更新するのの2つです。ツールはロゴを使わず、名前で表します。

架空のチーム「そらまめ」の仕様書（[docs/specs/frontier-canvas/soramame.json](docs/specs/frontier-canvas/soramame.json)）を、見方「全体を掴む」で描いたものです。

![create-frontier-team の出力の例](docs/images/create-frontier-team/canvas.png)

- [SKILL.md](create-frontier-team/SKILL.md)：冒頭の仕様（作るきっかけ、ユースケース、成功の定義、避けたい失敗）、判断の材料、進め方
- [canvas.html](create-frontier-team/canvas.html)：決まった描画。見せ方は[図の設計書](docs/specs/frontier-canvas.md)で決め、[tests/canvas/](tests/canvas/run.mjs) の試験（`node tests/canvas/run.mjs`、headless の Chrome を使う）で確かめる
- 評価のケース：[evals/](evals/README.md) の `frontier-` で始まる6本

v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## ui-copy

画面の文言（見出し・ボタン・説明文・空の状態・エラー・札）を書く・直すスキルです。AI が作ったモックには、札やカードに毎回作るレポートのような文、「〜した方がよさそう」のような推量の語尾、「関門」のような作った語、製品に無い操作のボタン、「生成中」のような進み具合の作り話が入りがちです。ui-copy は、書く前にそのリポジトリの UI の文字列を集めて既存の語と調子に寄せ、状態と製品にある次の操作が分かる形にします。規則は Web の画面づくりのガイドライン（Vercel の Web Interface Guidelines など）から、文言に効くものを選んでいます。材料で決まらない基準や操作は作らず、問いとして返します。

- [SKILL.md](ui-copy/SKILL.md)：集めるもの、規則、返し方
- 評価のケース：[evals/](evals/README.md) の `copy-` で始まる7本（成功の定義はここに置く）

v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## ui-extend

既存の製品の画面に機能を足すときのスキルです。機能を足し続けると、足した所だけがその場で決めた色・大きさ・余白になり、表の見出しが折れて列がそろわない、注意がその画面だけの文字色になる、開いた行の中に種類の違う物が段差なく並ぶ、といった場当たりの見た目になりがちです。ui-extend は、足す前にその製品の既存の画面から型（部品、余白の刻み、文字の段、色の役割、表と一覧の作り、状態の出し方、ボタンの置き場）を集め、情報の段（主・従・補足）を決めてから、型の組み合わせで作ります。足した後は、隣の既存の画面と並べて撮り、そろっていない所を直します。型が無い所は作らずに問いとして返します。文言は ui-copy で扱います。

- [SKILL.md](ui-extend/SKILL.md)：集めるもの、規則、返し方
- 評価のケース：[evals/](evals/README.md) の `extend-` で始まる4本（成功の定義はここに置く）

v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## ui-design

サイトの見た目の方向を決めるスキルです。ui-design は、聞く前に既存の画面・コード・DESIGN.md を読み、新しいサイトなら渡された材料（中身、ブランドの決まり、変えてはいけないもの）を読みます。次に、ページごとに利用者のニーズを「誰が、どんなときに、何をしたい」の1文で書き、見た目より先に、中身をまとまりに分けて視線の順を決めます。既存の画面があれば撮って、まとまり・視線の順・段の強さを、証拠を添えて診断します。そのうえで、まとまりと中身は同じまま方向だけを変えた動くモックを2〜3案出し、人に選ばせます。スキルは案を選びません。選ばれた案は、直しを頼まれれば磨きます。選んだ方向は [DESIGN.md の形式](https://github.com/google-labs-code/design.md)（frontmatter のトークンと公式の節順）で書きます。既存の画面が無い新しいサイトでも、作り直し・情報設計の診断・既存の DESIGN.md への型の差分追加にも使えます。

- [SKILL.md](ui-design/SKILL.md)：集めるもの、進め方、返し方
- 評価のケース：[evals/](evals/README.md) の `design-` で始まる3本（成功の定義はここに置く）

## ui-tasty

ui-design が決めた DESIGN.md を正にして、ページを作る・作り直す・足すスキルです。値は DESIGN.md からコードの1か所に入れ、まとまりと視線の順は DESIGN.md のとおりに組み、画面状態（空・読み込み・エラー・長文）と操作状態（hover・focus 等）まで作ります。作ったページは選ばれた案のモックと並べて撮り、DESIGN.md とのずれを直します。DESIGN.md に無い型が要るときは作らずに聞き、DESIGN.md は書き換えずに ui-design の差分更新へ戻す提案として返します。

UI 系 4 スキルの使い分け：

| やりたいこと | 使うスキル |
| --- | --- |
| 新規サイト・作り直しの方向決め、情報設計の診断、DESIGN.md の作成・差分追加 | `ui-design` |
| DESIGN.md を正にしてページを作る・作り直す・足す | `ui-tasty` |
| DESIGN.md が無く、既存製品の型をそのまま使って機能や画面を足す・統一感を見直す | `ui-extend` |
| 見出し・ボタン・空・エラーなどの文言を書く・直す | `ui-copy` |

- [SKILL.md](ui-tasty/SKILL.md)：集めるもの、規則、返し方
- 評価のケース：[evals/](evals/README.md) の `tasty-` で始まる3本（成功の定義はここに置く）

ui-design と ui-tasty は v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## progress-share

調べ・試し・作り・運用の途中経過（生煮えの状態）を、読み手が5分で筋と相談事項を判断できる1枚の進捗共有資料（Markdown）にまとめるスキルです。題だけで何の資料かが分かるようにし、冒頭の1文を2〜3案から選んで「何を目指し、今どの段か」を短く言い切ります（太字にはしません）。本文は空白を除いて2,500字までに絞ります。判断を変えない数値の細部・一覧表・次の段の運用・案の枝は `<details>` で畳まずに退避ファイル（`cut.md` 等）へ移し、分かったこととまだ分からないことを分けて書きます。前回の共有があるときは、冒頭近くで前回からの変化と前回の相談への答えを閉じ、前の決定との整合を保ちます。相談は読み手が決めることに絞り（書き手が決められることは出さない）、決めてほしいことが無い回は「相談：なし」と明記します。PR の本文（ja-pr）や画面の文言（ui-copy）ではなく、途中経過を読み手に渡す資料に使います。

- [SKILL.md](progress-share/SKILL.md)：集めるもの、規則、構成の目安、確かめること、返し方
- 評価のケース：[evals/](evals/README.md) の `progress-` で始まる6本（成功の定義はここに置く）

v0 の試作で、まだ使っていません。intent-skill の「作る」の手順で作りました。人が名前で呼ぶスキルです（`disable-model-invocation: true`）。ほかのスキルのファイルを読まないので、1つだけでも入れられます。

## 方針と決定の記録

これまで各スキルのフォルダにあった `policy.md`・`decisions.md` と共有の方針は、[docs/decisions/](docs/decisions/README.md) に移して凍結しました。スキルの実行では読みません。これからの変更の理由は、PR の本文とコミットに書きます。

## 評価

スキルの評価のケースを [evals/](evals/README.md) に置いています（`claude plugin eval` の形）。plugin で入れたときも、スキルの実行では読みません。

## agent-taxonomy との関係

intent-skill は、スキルを作るときの参照先を [agent-taxonomy](https://agent-taxonomy.kawaida-dev.com) から探します。サイトの [llms.txt](https://agent-taxonomy.kawaida-dev.com/llms.txt) から参照先のスキルを選び、ルールの置き場所は [/principles の「Writing a skill」](https://agent-taxonomy.kawaida-dev.com/principles/#authoring)の手順で決めます。intent-skill の正本は、このリポジトリです。

サイトが使えないときは、参照先のスキルを3〜5件、使う人が自分で挙げれば足ります。残りの手順はそのまま動きます。

## ライセンス

[MIT](LICENSE)
