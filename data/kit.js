// 話のデータを、短い書き方から組み立てる。
// 1文: [文法, 'カード|カード', 'まぎらわしいカード>勘違いのせりふ>その訳|…', 訳, 解説, かかり方 (省くと順に続く)]
(function (root) {
  'use strict';
  const R = root.Rules;
  const D = root.Data = root.Data || { eps: [], units: [], byId: {} };

  function sentence(id, lv, row) {
    const [g, cards, decoys, vi, tip, heads] = row, list = cards.split('|'), links = R.readHeads(heads, list.length);
    // どのカードからも、かかる先をたどれば最後のカードに着くこと。輪になっていると、判定が終わらない
    for (const h of links) list.forEach((_, i) => { let k = i; for (let n = 0; n < list.length && k !== list.length - 1; n++) k = h[k]; if (k !== list.length - 1 || h.length !== k) throw new Error(`${id} のかかり方 '${heads}' が正しくありません`); });
    return {
      id, lv, g, vi, tip, cards: list, heads: links,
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

  // けいこの文。1行: ['カード|*空けるカード|…', 'ちがうカード|ちがうカード|ちがうカード', 訳, かかり方]。ちがうカードは、どれも空けた所に入るもの
  // 1つの項目は [文法か言葉, 解説, 行…]。文法は2行、言葉は1行。まとまりは、文法が5項目、言葉が10語で、どちらも10文になる
  // 番号は並び順で決まり、遊ぶ人の記録に残る。足すときは、途中に入れず、新しいまとまりを末尾に足す
  const SHOWN = [1, 1, 2, 2, 2, 3, 3]; // 並べる形で混ぜる、ちがうカードの数。物語と同じ
  const WANT = ['この意味[いみ]の文[ぶん]を、作[つく]ってね。', ''];
  function unit(kind, lvId, title, vi, items) {
    const lv = R.LEVELS.findIndex((l) => l.id === lvId), no = D.units.filter((u) => u.lv === lv && u.kind === kind).length + 1, id = `${lvId}-${kind}${String(no).padStart(2, '0')}`;
    const ids = items.flatMap(([g, tip, ...rows], i) => rows.map(([cards, others, mean, heads], j) => {
      const key = `${id}-${i + 1}${rows.length > 1 ? 'AB'[j] : ''}`, list = cards.split('|'), wrong = others.split('|');
      const s = sentence(key, lv, [g, cards.replace('*', ''), wrong.slice(0, SHOWN[lv]).join('|'), mean, tip, heads]);
      D.byId[key] = { ...s, blank: list.findIndex((c) => c[0] === '*'), others: wrong, want: WANT, at: id, unit: id };
      return key;
    }));
    D.units.push({ id, kind, lv, no, title, vi, items: items.map((x) => x[0]), ids });
  }
  D.bun = (lvId, list) => list.forEach((items) => unit('b', lvId, '', '', items)); // 文法
  D.kotoba = (lvId, list) => list.forEach(([title, vi, ...items]) => unit('k', lvId, title, vi, items)); // 言葉

  // その段の文。まだ無い段は、いちばん近い段の文を使う
  D.pick = (part, lv) => part.set[lv] || part.set[Object.keys(part.set).map(Number).sort((a, b) => Math.abs(a - lv) - Math.abs(b - lv))[0]];
})(typeof window !== 'undefined' ? window : globalThis);
