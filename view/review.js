// すべての文と訳の一覧。ベトナム語が分かる人に、番号で直すところを教えてもらうためのページ。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  V.name = () => 'ハナ'; // {name} の所には、例の名前を入れる
  const { h, ja, vi } = V, box = document.getElementById('review');
  const item = (id, ...body) => h('div.item', h('div.id', id), h('div.body', body));
  const who = (id) => (id === 'me' ? '蓮[はす]の子[こ]' : id ? V.CAST[id].name : '地[じ]の文[ぶん]');

  const lineRow = (id, l) => item(id, h('p.g', ja(who(l.who))), h('p.jp', ja(l.ja)), h('p.sub', vi(l.vi)), V.report(id, l.ja, l.vi));
  const wordRow = (s) => item(s.id,
    h('p.g', ja(s.g), ` ${R.LEVELS[s.lv].name}`), h('p.jp', s.unit ? V.whole(s).map((w, i) => (i === s.blank ? h('mark', w) : w)) : V.whole(s)), h('p.sub', vi(s.vi)), h('p.sub', vi(`※ ${s.tip}`)),
    s.unit ? h('p.bad', '× ', s.others.map((t, i) => [i > 0 && '　', ja(t)])) : s.decoys.map((d) => h('p.bad', '× ', ja(d.t), d.slip && ' → ', d.slip && ja(d.slip[0]), d.slip && ' ', d.slip && vi(d.slip[1]))),
    V.report(s.id, R.join(s.cards), s.vi, `※ ${s.tip}`));

  function list(epNo, lv) {
    const ep = D.eps[Number(epNo)], out = [h('h2', ja(`${ep.no}話[わ] ${ep.title}`), ' ', vi(ep.vi))];
    ep.scenes.forEach((sc, i) => sc.parts.forEach((p, j) => {
      const at = `${ep.no}-${i + 1}-${'AB'[j]}`, set = Object.values(p.set).filter((s) => lv === '' || s.lv === Number(lv));
      out.push(h('section.part', h('h3', ja(`${ep.no}-${i + 1} ${sc.title} (${j ? '使[つか]ってみる' : '教[おし]える'})`)),
        p.before.map((l, n) => lineRow(`${at}-s${n + 1}`, l)),
        item(`${at}-want`, h('p.g', ja('言[い]いたいこと')), h('p.jp', ja(p.want[0])), h('p.sub', vi(p.want[1])), V.report(`${at}-want`, ...p.want)),
        set.map(wordRow),
        p.after.map((l, n) => lineRow(`${at}-e${n + 1}`, l))));
    }));
    return out;
  }
  // けいこの文。色の付いた所が、穴うめで空くところ。× は、いっしょに出るちがうカード
  const KINDS = { b: 'けいこ 文法', k: 'けいこ 言葉' };
  const units = (kind, lv) => [h('h2', KINDS[kind]), ...D.units.filter((u) => u.kind === kind && (lv === '' || u.lv === Number(lv)))
    .map((u) => h('section.part', h('h3', `${R.LEVELS[u.lv].name} ${u.no}　`, ja(u.title || u.items.join('、')), ' ', vi(u.vi)), u.ids.map((id) => wordRow(D.byId[id]))))];
  const epPick = h('select', D.eps.map((e, i) => h('option', { value: String(i) }, `${e.no}話`)), Object.entries(KINDS).map(([k, name]) => h('option', { value: k }, name)));
  const lvPick = h('select', h('option', { value: '' }, 'すべて'), R.LEVELS.map((l, i) => h('option', { value: String(i) }, l.name)));
  const body = h('div');
  const draw = () => body.replaceChildren(...(epPick.value in KINDS ? units : list)(epPick.value, lvPick.value));
  epPick.addEventListener('change', draw); lvPick.addEventListener('change', draw);

  box.append(
    h('p', h('a', { href: './index.html' }, ja('ゲームへもどる'))),
    h('h1', ja('すべての文[ぶん]と訳[やく]')),
    h('div', h('p', ja('ベトナム語[ご]の訳[やく]は、確認中[かくにんちゅう]です。おかしい所[ところ]があれば、その文[ぶん]の「Báo lỗi dịch」をおして、直[なお]した文[ぶん]を教[おし]えてください。')),
      h('p', vi('Bản dịch tiếng Việt đang được kiểm tra. Nếu thấy chỗ nào lạ, hãy nhấn “Báo lỗi dịch” ở câu đó và cho biết cách sửa.'))),
    h('div.chooser', h('label', '話・けいこ / Truyện, luyện tập', epPick), h('label', '段 / Độ khó', lvPick)), body);
  draw();
})(window);
