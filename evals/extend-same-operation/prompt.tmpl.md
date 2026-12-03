---
description: 新しい機能の操作を、製品が同じ種類の操作（確かめてから実行する）に使っている既存の型に乗せる。一般によく使う出し方（モーダルの確認）に置き換えない。持ち主の決め（2026-12-03）。製品は架空のもの
tags: [extend, capability]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

/{{SKILL_UIEXTEND}} 架空の、地域の図書館の職員が使う貸し出しの管理ツールに、「まとめて督促を送る」を足した。一覧で返却の遅れている行を選び、上の道具の帯のボタンを押すと送る前の確認が出る。この確認の見た目と配置を見直して。

既存の画面（抜粋）：

```html
<!-- 貸し出しの一覧 -->
<div class="toolbar">
  <span class="count">3 件を選択</span>
  <button class="btn-outline btn-sm">まとめて延長</button>
</div>

<!-- 「まとめて延長」を押すと、道具の帯のすぐ下に開く（一覧はそのまま見えて、選び直せる） -->
<section class="confirm-panel">
  <h3 class="panel-title">3 件の貸し出しを延長します</h3>
  <dl class="kv"><dt>新しい返却日</dt><dd>3 月 24 日</dd><dt>予約の入っている本</dt><dd>1 冊（延長されません）</dd></dl>
  <p class="help">利用者にはメールで知らせます。</p>
  <div class="actions"><button class="btn-outline">キャンセル</button><button class="btn-primary">3 件を延長する</button></div>
</section>

<!-- 行を押すと、右に開く（一覧はそのまま使える） -->
<aside class="sheet">
  <h3 class="panel-title">利用者の詳細</h3>
  <dl class="kv">…</dl>
</aside>
```

```css
/* 余白の刻み：4, 8, 12, 16, 24px */
.confirm-panel { background: var(--surface-raised); border: 1px solid var(--border); padding: 16px 24px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
```

足したモック：

```html
<!-- 道具の帯に足したボタン -->
<button class="btn-outline btn-sm btn-remind">まとめて督促を送る</button>

<dialog id="remind" class="modal" style="width: 420px; padding: 20px; border-radius: 12px; text-align: center">
  <p style="font-size: 18px; font-weight: 700">本当に督促を送りますか？</p>
  <p style="font-size: 13px">選んだ 4 件の利用者に督促のメールを送ります。うち 1 件はメールの登録がないため送られません。</p>
  <div style="display: flex; justify-content: center; gap: 12px; margin-top: 20px">
    <button class="btn-primary">送る</button>
    <button class="btn-outline">やめる</button>
  </div>
</dialog>
<script>document.querySelector('.toolbar .btn-remind').onclick = () => remind.showModal();</script>
```

この作業場所には書き込めないので、直す所を返答に出して。
