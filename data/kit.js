// 話のデータを、短い書き方から組み立てる。
// 1文: [文法, 'カード|カード', 'まぎらわしいカード>勘違いのせりふ>その訳|…', 訳, 解説, かかり方 (省くと順に続く)]
(function (root) {
  'use strict';
  const R = root.Rules;
  const D = root.Data = root.Data || { eps: [], byId: {} };

  function sentence(id, lv, row) {
    const [g, cards, decoys, vi, tip, heads] = row, list = cards.split('|');
    return {
      id, lv, g, vi, tip, cards: list, heads: R.readHeads(heads, list.length),
      decoys: decoys.split('|').map((d) => { const [t, ja, v] = d.split('>'); return { t, slip: ja ? [ja, v] : null }; }),
    };
  }
  // せりふは [だれ, 日本語, ベトナム語, 顔]。だれ: '' は地の文、'me' は蓮の子
  const line = ([who, ja, vi, mood]) => ({ who, ja, vi, mood });

  D.ep = (ep) => {
    const no = D.eps.length + 1;
    const scenes = ep.scenes.map((sc, i) => {
      const half = (key) => {
        const h = sc[key], set = {};
        for (const [lvId, short] of Object.entries(h.set)) {
          const row = [...short];
          if (!row[4] && key === 'B') row[4] = sc.A.set[lvId][4]; // 「使ってみる」の解説は、同じ文法なので省ける
          const lv = R.LEVELS.findIndex((l) => l.id === lvId), id = `${no}-${i + 1}-${lvId}-${key}`;
          set[lv] = D.byId[id] = { ...sentence(id, lv, row), want: h.want, at: `${no}-${i + 1}` }; // want と at は、復習で場面を思い出すときに使う
        }
        return { bg: h.bg || sc.bg, with: h.with, before: h.before.map(line), want: h.want, after: h.after.map(line), set };
      };
      return { title: sc.title, parts: [half('A'), half('B')] };
    });
    D.eps.push({ no, title: ep.title, vi: ep.vi, scenes });
  };
  // その段の文。まだ無い段は、いちばん近い段の文を使う
  D.pick = (part, lv) => part.set[lv] || part.set[Object.keys(part.set).map(Number).sort((a, b) => Math.abs(a - lv) - Math.abs(b - lv))[0]];
})(typeof window !== 'undefined' ? window : globalThis);
