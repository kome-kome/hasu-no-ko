// けいこ。まとまり (10問) の問題と形を決め、いちばん良かった点を残す。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;

  const unitOf = (id) => D.units.find((u) => u.id === id);
  // まとまりの問題 [{id, form}]。文法は、1文目が穴うめ、2文目が並べる。一度終えたまとまりは、形を入れかえる。言葉は、いつも穴うめ
  function lesson(save, unit) {
    const again = unit.id in save.keiko;
    return unit.ids.map((id, i) => ({ id, form: unit.kind === 'k' || (i % 2 === 0) !== again ? 'fill' : 'line' }));
  }
  // 穴うめの、選ぶもの [{t, right}]。正しいカードの場所は、ばらばらにする
  function options(s, random = Math.random) {
    const out = s.others.map((t) => [random(), { t, right: false }]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    out.splice(Math.floor(random() * (out.length + 1)), 0, { t: s.cards[s.blank], right: true });
    return out;
  }
  // 間違えた文だけ、次の日からの朝のひとことに入れる。物語の段は動かさない
  function practiced(save, id, day, missed) { if (missed) R.learned(save, id, day, true); }
  function finished(save, unit, right) { save.keiko[unit.id] = Math.max(save.keiko[unit.id] || 0, right); }
  const nextUnit = (unit) => { const same = D.units.filter((u) => u.lv === unit.lv && u.kind === unit.kind); return same[same.indexOf(unit) + 1] || null; };
  Object.assign(R, { unitOf, lesson, options, practiced, finished, nextUnit });
})(typeof window !== 'undefined' ? window : globalThis);
