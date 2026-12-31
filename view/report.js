// 訳の間違いを知らせてもらうリンク。文の番号と今の訳が入った Google フォームを開く。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules;
  // フォームの「事前入力したリンク」。番号の欄に NO、今の訳の欄に NOW と入れて取ったもの
  V.FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScWI4jHnKGoGT97etElyCM6PSRFRWGqQw4YvBL6LCkpETUh6w/viewform?usp=pp_url&entry.1008850799=NO&entry.500593061=NOW';

  // 遊ぶ人が付けた名前は送らない。{name} のまま入れる
  function reportUrl(id, ja, ...vi) {
    const url = new URL(V.FORM), fill = { NO: id, NOW: [R.plain(ja, '{name}'), ...vi].join('\n') };
    for (const [key, v] of [...url.searchParams]) if (v in fill) url.searchParams.set(key, fill[v]);
    return url.href;
  }
  const report = (...args) => V.FORM && V.h('a.report', { href: reportUrl(...args), target: '_blank', rel: 'noopener noreferrer', lang: 'vi' }, 'Báo lỗi dịch');
  Object.assign(V, { reportUrl, report });
})(window);
