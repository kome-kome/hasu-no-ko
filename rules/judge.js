// 並べたカードが、通じる文になっているかを決める。
// 文は「どのカードが、どのカードにかかるか」(heads) を持つ。日本語は、かかる側が前にあり、
// かかり受けが交差しなければ、順番を入れかえても通じる。だから、並びの一覧ではなく、この決まりで見る。
(function (root) {
  'use strict';
  const R = root.Rules;

  // heads を書いていない文は、となりへ順にかかる (並びは1通り)
  const chain = (n) => Array.from({ length: n - 1 }, (_, i) => i + 1);
  // '233/133' のように書くと、かかり方が何通りかある文になる
  // 前のカードの番号も書ける。'12345/13425' なら、2と3を入れかえた並びだけを足す
  const readHeads = (text, n) => (text ? text.split('/').map((s) => [...s].map(Number)) : [chain(n)]);

  // order: カードの番号を、並べた順に入れたもの
  function flows(order, heads) {
    const n = order.length, pos = [];
    order.forEach((card, i) => { pos[card] = i; });
    if (pos[n - 1] !== n - 1) return false; // 文の終わりは動かせない
    const under = (k, h) => { while (k !== undefined && k !== h) k = heads[k]; return k === h; };
    for (let i = 0; i < n - 1; i++) {
      if (pos[i] >= pos[heads[i]]) return false;
      for (let p = pos[i] + 1; p < pos[heads[i]]; p++) if (!under(order[p], heads[i])) return false;
    }
    return true;
  }

  // picked: 並べたカードの文字。kind は 'ok' / 'decoy' (ちがう言葉) / 'short' (足りない) / 'end' (終わりがちがう) / 'order'
  // 'end' と 'order' には、動かすカードが前から何番目か (move) が付く
  function judge(s, picked) {
    const wrong = picked.find((t) => !s.cards.includes(t));
    if (wrong !== undefined) return { kind: 'decoy', card: wrong, slip: (s.decoys.find((d) => d.t === wrong) || {}).slip || null };
    if (picked.length < s.cards.length) return { kind: 'short' };
    const order = picked.map((t) => s.cards.indexOf(t));
    if (s.heads.some((h) => flows(order, h))) return { kind: 'ok' };
    return { kind: order[order.length - 1] === s.cards.length - 1 ? 'order' : 'end', move: toMove(s, order) };
  }

  // いちばん少ない枚数を動かして、通じる並びにするとき、動かすカードはどれか。
  // となり同士の入れかえのように、どれを動かしてもよいときは、文の終わりのカード、前に書いてあるカードの順に選ぶ
  function toMove(s, order) {
    const at = order.map((_, i) => i), end = order.length - 1;
    let best = null;
    for (const right of allOrders(s)) {
      const rank = order.map((card) => right.indexOf(card));
      for (let bits = 0; bits < 1 << order.length; bits++) { // 動かすカードの選び方を、全部ためす
        const move = at.filter((i) => bits >> i & 1), stay = at.filter((i) => !(bits >> i & 1));
        if (stay.some((i, k) => k && rank[stay[k - 1]] > rank[i])) continue;
        const cards = move.map((i) => order[i]).sort(), key = [move.length, cards.includes(end) ? 0 : 1, ...cards].join('');
        if (!best || key < best.key) best = { key, move };
      }
    }
    return best.move;
  }

  // 通じる並びを全部出す (確かめるときに使う)
  function allOrders(s) {
    const n = s.cards.length, out = [];
    const walk = (done, rest) => {
      if (!rest.length) { if (s.heads.some((h) => flows(done, h))) out.push(done); return; }
      rest.forEach((c, i) => walk([...done, c], [...rest.slice(0, i), ...rest.slice(i + 1)]));
    };
    walk([], [...Array(n).keys()]);
    return out;
  }
  Object.assign(R, { readHeads, flows, judge, allOrders });
})(typeof window !== 'undefined' ? window : globalThis);
