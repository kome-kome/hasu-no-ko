// 圏外で使うファイルの一覧が、本当に読むファイルと合っているか。最後に結果を出す。
(function (root) {
  'use strict';
  const { ok, none, show } = root.Kit;
  const text = async (p) => { const r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw new Error(`${p} が開けません (${r.status})`); return r.text(); };
  const refs = (html) => [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => m[1]);

  show([
    ['ファイル: sw.js の一覧と、画面が読むファイルが一致する', async () => {
      const sw = await text('./sw.js'), listed = JSON.parse(sw.match(/const FILES = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
      const manifest = JSON.parse(await text('./manifest.webmanifest')), pages = [...refs(await text('./index.html')), ...refs(await text('./review.html')), ...manifest.icons.map((i) => i.src.replace('./', '')), 'index.html', 'review.html'];
      none([...new Set(pages)].filter((p) => !listed.includes(`./${p}`)), '一覧に無い'); none(listed.filter((p) => p !== './' && !pages.includes(p.slice(2))), '使っていない');
      for (const p of listed) { const r = await fetch(p, { cache: 'no-store' }); ok(r.ok, `${p} が開けません`); }
    }],
    ['ファイル: test.html は、本体と同じデータと計算を読んでいる', async () => { const a = refs(await text('./index.html')).filter((p) => /^(data|rules)\//.test(p)), b = refs(await text('./test.html')); none(a.filter((p) => !b.includes(p)), 'テストで読んでいない'); }],
    ['ファイル: 外のサイトを読まない', async () => { for (const p of ['./index.html', './review.html', './view/style.css', './sw.js']) none([...(await text(p)).matchAll(/(?:src|href|url\(|import)[=("' ]+(https?:\/\/[^"') ]+)/g)].map((m) => m[1]), p); }],
  ]);
})(window);
