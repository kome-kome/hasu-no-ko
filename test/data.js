// 文のデータのテスト。書きもらしと、答えが分かれてしまう文を見つける。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data, { test, eq, ok, none } = root.Kit;
  const all = Object.values(D.byId), story = all.filter((s) => !s.unit), keiko = all.filter((s) => s.unit), lines = D.eps.flatMap((e) => e.scenes.flatMap((s) => s.parts.flatMap((p) => [...p.before, ...p.after])));

  test('データ: 4話 × 5場面 × 7段 × 2問 = 280文がそろっている', () => {
    eq(D.eps.length, 4, '話'); none(D.eps.filter((e) => e.scenes.length !== R.SCENES).map((e) => e.title), '場面の数');
    none(D.eps.flatMap((e) => e.scenes.flatMap((s, i) => s.parts.flatMap((p, j) => R.LEVELS.filter((_, lv) => !p.set[lv]).map((l) => `${e.no}-${i + 1}-${l.id}-${'AB'[j]}`)))), '無い文'); eq(story.length, 280);
  });
  test('データ: どの文にも、文法・訳・解説・まぎらわしいカードがある', () => { none(all.filter((s) => !s.g || !s.vi || !s.tip || !s.decoys.length || s.decoys.some((d) => !d.t)).map((s) => s.id), '足りない文'); });
  test('データ: 「教える」文には、勘違いのせりふと訳がある', () => { none(story.filter((s) => s.id.endsWith('A') && !s.decoys.some((d) => d.slip && d.slip[0] && d.slip[1])).map((s) => s.id), '無い文'); });
  test('データ: 漢字には、全部ふりがながある', () => {
    const texts = [...all.flatMap((s) => [s.g, ...s.cards, ...s.decoys.flatMap((d) => [d.t, d.slip ? d.slip[0] : ''])]), ...lines.map((l) => l.ja), ...D.eps.flatMap((e) => [e.title, ...e.scenes.flatMap((s) => [s.title, ...s.parts.map((p) => p.want[0])])])];
    none(texts.filter((t) => R.bare(t).length).map((t) => `${t} (${R.bare(t)})`), 'ふりがなの無い漢字');
  });
  test('データ: カードが重ならない。まぎらわしいカードが、答えと同じにならない', () => { none(all.filter((s) => { const t = [...s.cards, ...s.decoys.map((d) => d.t)].map((x) => R.plain(x)); return new Set(t).size !== t.length; }).map((s) => s.id), '重なる文'); });
  test('データ: かかり方の数が合い、書いてある順で必ず通じる', () => { none(all.filter((s) => s.heads.some((h) => h.length !== s.cards.length - 1 || !R.allOrders({ cards: s.cards, heads: [h] }).length) || R.judge(s, s.cards).kind !== 'ok').map((s) => s.id), '合わない文'); });
  test('データ: カードは3〜6枚。上の段ほど、まぎらわしいカードが多い', () => {
    none(all.filter((s) => s.cards.length < 3 || s.cards.length > 6).map((s) => `${s.id}(${s.cards.length})`), '枚数'); const n = [1, 1, 2, 2, 2, 3, 3];
    none(all.filter((s) => s.decoys.length !== n[s.lv]).map((s) => `${s.id}(${s.decoys.length})`), 'まぎらわしいカードの数');
  });
  test('データ: せりふには全部訳があり、町の人と背景の絵がある', () => {
    none(lines.filter((l) => !l.ja || !l.vi || (l.who && l.who !== 'me' && !root.View.CAST[l.who]) || (l.mood && !root.View.MOODS.includes(l.mood))).map((l) => l.ja || '(空)'), 'せりふ');
    none(D.eps.flatMap((e) => e.scenes.flatMap((s) => s.parts.filter((p) => !root.View.PLACES.includes(p.bg) || (p.with && !root.View.CAST[p.with]) || !p.want[0] || !p.want[1]).map(() => s.title))), '場面');
  });
  test('データ: 訳と解説は、文字化けや書きかけが無い', () => { none([...all.flatMap((s) => [[s.id, s.vi], [s.id, s.tip]]), ...lines.map((l) => [l.ja, l.vi])].filter(([, v]) => /undefined|TODO|\uFFFD|\s{2,}/.test(v)).map(([id]) => id), 'おかしな文字'); });
  test('データ: 同じ文が2度出ない', () => { const seen = new Map(); none(all.filter((s) => { const t = R.plain(s.cards.join('')), had = seen.has(t); seen.set(t, s.id); return had; }).map((s) => s.id), '同じ文'); });
  const levels = R.LEVELS.map((l, lv) => ({ id: l.id, lv, bun: D.units.filter((u) => u.lv === lv && u.kind === 'b'), kotoba: D.units.filter((u) => u.lv === lv && u.kind === 'k') }));
  test('けいこ: 足すと決めた文法が、全部、決めた順にある。1つに2文ずつ', () => {
    for (const l of levels) eq(l.bun.map((u) => u.items.map((g) => R.plain(g)).join('、')), root.Kit.LIST[l.id] || [], l.id);
    none(D.units.filter((u) => u.kind === 'b' && (u.items.length !== 5 || u.ids.length !== 10)).map((u) => u.id), '5項目 × 2文でない');
  });
  test('けいこ: 言葉は、段ごとに10の題 × 10語。同じ言葉は2度出ない。空けた所に、その言葉がある', () => {
    none(levels.filter((l) => l.kotoba.length && l.kotoba.length !== 10).map((l) => l.id), '題の数'); none(D.units.filter((u) => u.kind === 'k' && (u.items.length !== 10 || u.ids.length !== 10 || !u.title || !u.vi)).map((u) => u.id), '10語でない');
    const seen = new Map(), twice = []; for (const u of D.units) if (u.kind === 'k') u.items.forEach((g, i) => { const t = R.plain(g); if (seen.has(t)) twice.push(`${t} (${seen.get(t)}, ${u.ids[i]})`); seen.set(t, u.ids[i]); }); none(twice, '2度出る言葉');
    const has = (s) => { const card = R.plain(s.cards[s.blank]), word = R.plain(s.g), yomi = R.kana(s.g); return [word, yomi].some((w) => { const a = w === yomi ? R.kana(s.cards[s.blank]) : card; return a.startsWith(w.slice(0, Math.max(1, w.length - 1))); }); };
    none(keiko.filter((s) => s.unit.includes('-k') && !has(s)).map((s) => `${s.id} ${R.plain(s.g)} / ${R.plain(s.cards[s.blank])}`), '空けた所にない言葉');
  });
  test('けいこ: 空ける所は1つ。選ぶものは4つともちがい、どのカードとも重ならない', () => {
    none(keiko.filter((s) => s.blank < 0 || s.cards.some((c) => c.includes('*')) || s.others.some((c) => c.includes('*'))).map((s) => s.id), '空ける所'); none(keiko.filter((s) => s.others.length !== 3).map((s) => s.id), 'ちがうカードの数');
    none(keiko.filter((s) => { const t = [...s.cards, ...s.others].map((c) => R.plain(c)); return new Set(t).size !== t.length || t.some((c) => !c || /^\s|\s$/.test(c)); }).map((s) => s.id), '重なる'); none(keiko.filter((s) => { const end = (c) => /、$/.test(c), stop = (c) => /。$/.test(c), c = s.cards[s.blank]; return s.others.some((o) => end(o) !== end(c) || stop(o) !== stop(c)); }).map((s) => s.id), '点の付き方で、答えが分かる');
  });
  test('けいこ: ふりがなが、漢字の前や後ろで切れていない。訳には、曲がったしるしを使う', () => {
    none(keiko.filter((s) => [s.g, ...s.cards, ...s.others].some((c) => /[\[\]]/.test(R.plain(c)) || /[ぁ-んァ-ヶー]\[/.test(c))).map((s) => s.id), 'ふりがなの書き方'); none(keiko.filter((s) => /["']/.test(s.vi + s.tip)).map((s) => s.id), 'まっすぐな引用符');
  });
  test('引っぱる: 放した場所から、何番目に入るかが決まる', () => {
    const box = (left, right, top) => ({ left, right, top, bottom: top + 48 }), at = (x, y) => root.View.dropAt([box(20, 100, 0), box(110, 200, 0), box(20, 140, 58)], x, y); // 1行目に2枚、2行目に1枚
    eq([at(30, 20), at(90, 20), at(180, 20)], [0, 1, 2], '1行目'); eq([at(30, 80), at(130, 80)], [2, 3], '2行目'); eq(at(30, 53), 2, '行の間');
    eq([at(30, -90), at(180, -90)], [0, 2], '上へはみ出す'); eq([at(30, 400), at(300, 400)], [2, 3], '下へはみ出す');
  });
  test('新しい版: 部屋にいるときだけ、1つの版で1回だけ入れかえる', () => {
    const can = (o) => root.View.canSwap({ ready: 'hasu-no-ko-1.5.0', version: '1.4.0', at: 'room', asking: false, tried: null, ...o });
    eq(can({}), true, '部屋'); eq(can({ tried: 'hasu-no-ko-1.4.0' }), true, '前の版で試したあと'); eq(can({ version: '1.5.0' }), false, '同じ版'); eq(can({ ready: '' }), false, '取りこむ前');
    none(['start', 'scene', 'morning', 'ending', 'book', 'settings', undefined].filter((at) => can({ at })), '部屋の外で変わる'); eq(can({ asking: true }), false, '確認の窓'); eq(can({ tried: 'hasu-no-ko-1.5.0' }), false, '試したあと');
  });
  test('知らせる: フォームに、番号と今の訳が入る。付けた名前は入らない', () => {
    const V = root.View, form = V.FORM, name = V.name; V.name = () => 'ハナコ';
    try {
      V.FORM = 'https://docs.google.com/forms/d/e/x/viewform?usp=pp_url&entry.1=NO&entry.2=NOW';
      const urls = all.map((s) => V.reportUrl(s.id, R.join(s.cards), s.vi, `※ ${s.tip}`)), one = new URL(urls[all.findIndex((s) => s.id === '1-1-N3a-A')]).searchParams;
      eq([one.get('usp'), one.get('entry.1')], ['pp_url', '1-1-N3a-A']); eq(one.get('entry.2').split('\n').slice(0, 2), ['きのう引っ越してきたばかりの{name}です。', 'Cháu là {name}, vừa mới chuyển đến hôm qua ạ.']);
      none(urls.filter((u) => decodeURIComponent(u).includes('ハナコ')), '名前が入る'); none(urls.filter((u) => u.length > 6000).map((u) => u.length), '長すぎる');
    } finally { V.FORM = form; V.name = name; }
  });
  test('知らせる: 公開する前に、フォームの URL が書いてある', () => { ok(/^https:\/\/docs\.google\.com\/forms\/(u\/\d+\/)?d\/e\/[\w-]+\/viewform\?/.test(root.View.FORM), 'view/report.js の FORM に、事前入力したリンクがありません'); const v = [...new URL(root.View.FORM).searchParams.values()]; ok(v.includes('NO') && v.includes('NOW'), 'NO と NOW の欄がありません'); });
  ok(true, '');
})(window);
