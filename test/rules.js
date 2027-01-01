// 計算のテスト: 正誤、段、話の進み、復習、保存。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data, { test, eq, ok, none, fakeStorage } = root.Kit;
  const make = (cards, heads, decoys = []) => ({ cards, heads: R.readHeads(heads, cards.length), decoys });
  const saveAt = (lv) => { const s = R.newSave('ハナ'); s.lv = lv; R.startEp(s, 0); return s; };

  test('ふりがな: 漢字と読みに分け、名前を入れる', () => {
    eq(R.parse('引[ひ]っ越[こ]した{name}', 'ハナ'), [{ t: '引', r: 'ひ' }, { t: 'っ' }, { t: '越', r: 'こ' }, { t: 'したハナ' }]);
    eq(R.plain('大家[おおや]さん'), '大家さん'); eq(R.kana('大家[おおや]さん'), 'おおやさん'); eq(R.bare('大家[おおや]さんの家'), ['家']);
    eq(R.join(['いいです', 'か']), 'いいですか。'); eq(R.join(['いいの？']), 'いいの？');
  });
  test('正誤: かかり受けが崩れていなければ、順番がちがっても通じる', () => {
    const s = make(['明日', '病院に', '行くので', '休みます'], '3233'.slice(0, 3), []);
    const say = (t) => R.judge(s, t.split(' ')).kind;
    eq(say('明日 病院に 行くので 休みます'), 'ok'); eq(say('病院に 行くので 明日 休みます'), 'ok');
    eq(say('病院に 明日 行くので 休みます'), 'order', 'かかり受けが交差する'); eq(say('行くので 病院に 明日 休みます'), 'order');
    eq(say('明日 休みます 病院に 行くので'), 'end'); eq(say('明日 休みます'), 'short');
  });
  test('正誤: 順番がちがうときは、動かすカードの場所を返す', () => {
    const s = make(['明日', '病院に', '行くので', '休みます'], '323'), move = (t) => R.judge(s, t.split(' ')).move;
    eq(move('病院に 明日 行くので 休みます'), [1], '明日'); eq(move('明日 休みます 病院に 行くので'), [1], '文の終わり'); eq(move('明日 病院に 休みます 行くので'), [2], 'となりなら、文の終わりの方');
    eq(move('休みます 行くので 病院に 明日'), [0, 2], '2枚'); eq(move('明日 病院に 行くので 休みます'), undefined, '通じるとき');
  });
  test('正誤: どの文のどんな並びでも、印の付いたカードだけを動かせば通じる。1枚ずらしただけなら、印も1枚', () => {
    const seen = new Set(), bad = [];
    for (const s of Object.values(D.byId)) {
      const n = s.cards.length, rights = R.allOrders(s), key = n + JSON.stringify(rights); if (seen.has(key)) continue; seen.add(key); // 形が同じ文は、1回でよい
      const all = R.allOrders({ cards: s.cards, heads: [Array(n - 1).fill(n - 1)] }).flatMap((o) => o.map((_, i) => [...o.slice(i), ...o.slice(0, i)]));
      const slid = new Set(rights.flatMap((o) => o.flatMap((c, i) => o.map((_, j) => { const r = o.filter((x) => x !== c); r.splice(j, 0, c); return r.join(''); }))));
      for (const o of all) {
        const { kind, move } = R.judge(s, o.map((i) => s.cards[i])); if (kind === 'ok') continue;
        const stay = o.filter((_, i) => !move.includes(i)).join('');
        if (!move.length || !rights.some((r) => r.filter((c) => stay.includes(c)).join('') === stay) || (move.length === 1) !== slid.has(o.join(''))) bad.push(`${s.id} ${o.join('')}`);
      }
    }
    none(bad, '印');
  });
  test('正誤: かかり方を書かない文は、並びが1通り', () => { const s = make(['a', 'b', 'c', 'd']); eq(R.allOrders(s), [[0, 1, 2, 3]]); });
  test('正誤: かかり方が何通りかある文は、どれでも通じる', () => { const s = make(['a', 'b', 'c', 'd'], '233/133'); eq(R.allOrders(s).map((o) => o.map((i) => 'abcd'[i]).join('')), ['abcd', 'acbd', 'bacd', 'cabd']); });
  test('正誤: ちがう言葉があれば、その言葉と勘違いを返す', () => {
    const s = make(['音を', '出す'], '', [{ t: '音が', slip: ['え？', 'Hả?'] }]);
    eq(R.judge(s, ['音が', '出す']), { kind: 'decoy', card: '音が', slip: ['え？', 'Hả?'] });
  });

  const run = (lv, points) => { const s = R.newSave('ハナ'); s.lv = lv; let move = null; for (const p of points) move = R.graded(s, p) || move; return [s.lv, move, s.recent.length]; };
  const mix = (good, all = 10) => Array.from({ length: all }, (_, i) => (i < good ? 1 : 0));
  test('段: 10問中8問で上がり、5〜7問でそのまま、4問で下がる', () => {
    eq(run(2, mix(8)), [3, 'up', 0]); eq(run(2, mix(7)), [2, null, 10]); eq(run(2, mix(5)), [2, null, 10]); eq(run(2, mix(4)), [1, 'down', 0]);
  });
  test('段: 10問たまるまでは動かない。N1より上、N5より下へは行かない', () => {
    eq(run(2, mix(9, 9)), [2, null, 9]); eq(run(6, mix(10)), [6, null, 10]); eq(run(0, mix(0)), [0, null, 10]);
  });
  test('段: ヒントを見た正解は0.5問ぶん、2回目からは0', () => {
    eq([R.score(1, false), R.score(1, true), R.score(2, false), R.score(2, true)], [1, 0.5, 0, 0]);
    eq(run(2, Array(10).fill(0.5)), [2, null, 10]);
  });
  test('段: 選んだ段から始まり、読み直せる。選ばなければN3前半', () => {
    eq(R.LEVELS[R.newSave('ハナ').lv].id, 'N3a'); eq(R.STARTS.map((lv) => R.LEVELS[lv].id), ['N5', 'N4', 'N3a', 'N2a', 'N1']);
    for (const lv of R.STARTS) { const st = fakeStorage(), s = R.newSave('ハナ', lv); R.startEp(s, 0); eq(R.questionAt(s).lv, lv, '1問目'); R.storeSave(st, s); eq(R.loadSave(st, 1), { status: 'ok', save: s }); }
  });
  test('段: 選び直すと、次の場面から変わる。前の正解率は引きつがない', () => {
    const s = saveAt(4), r = { tries: 1, hinted: false }; s.recent = Array(9).fill(0); R.setLevel(s, 0); eq([s.lv, s.recent], [0, []]);
    eq(R.questionAt(s).lv, 4, '教える'); R.answered(s, R.questionAt(s), r, '2027-01-01'); R.advance(s); eq(R.questionAt(s).lv, 4, '使ってみる'); R.answered(s, R.questionAt(s), r, '2027-01-01'); R.advance(s); eq(R.questionAt(s).lv, 0, '次の場面');
  });

  const playAll = (s, point) => {
    let n = 0; const seen = new Set();
    for (let ep = 0; ep < D.eps.length; ep++) {
      R.startEp(s, ep);
      while (s.at) { const q = R.questionAt(s); ok(q && q.cards.length > 1, '問題がある'); seen.add(q.lv); R.answered(s, q, point(n), '2027-01-01'); R.advance(s); if (++n > 500) throw new Error('終わらない'); }
    }
    return [n, s.done, seen];
  };
  test('物語: どの段から始めても、全部正解でも全部間違いでも、最後まで進む', () => {
    const all = D.eps.length * R.SCENES * 2;
    for (let lv = 0; lv < 7; lv++) for (const r of [{ tries: 1, hinted: false }, { tries: 2, hinted: false }, { tries: 1, hinted: true }]) eq(playAll(saveAt(lv), () => r).slice(0, 2), [all, D.eps.length]);
  });
  test('物語: 途中で段が変わっても、同じ場面の2問は同じ段', () => {
    const s = saveAt(2); s.recent = Array(9).fill(1);
    R.answered(s, R.questionAt(s), { tries: 1, hinted: false }, '2027-01-01'); eq(s.lv, 3);
    R.advance(s); eq(R.questionAt(s).lv, 2, '使ってみる'); R.answered(s, R.questionAt(s), { tries: 1, hinted: false }, '2027-01-01'); R.advance(s); eq(R.questionAt(s).lv, 3, '次の場面');
  });
  test('物語: 終えた話の数で、姿が変わる', () => { const s = R.newSave('ハナ'); eq([0, 1, 2, 3, 4].map((n) => { s.done = n; return R.stageOf(s); }), [0, 0, 1, 1, 2]); });

  const ids = Object.keys(D.byId);
  test('復習: 教えた日には出ず、翌日に3文ずつ出る。続けると残りが出て、同じ日に同じ文は2度出ない', () => {
    const s = R.newSave('ハナ'), day = '2027-01-01', out = []; ids.slice(0, 5).forEach((id) => R.learned(s, id, '2026-12-31', false));
    eq(R.dueToday(s, '2026-12-31'), []); eq([R.dueToday(s, day).length, R.dueAll(s, day).length], [3, 5], '年をまたぐ');
    for (const n of [3, 2, 0]) { const now = R.dueToday(s, day); eq(now.length, n); now.forEach((id, i) => { out.push(id); R.recalled(s, id, day, i > 0); }); s.morning = day; }
    eq([...out].sort(), ids.slice(0, 5).sort());
  });
  // 1日1話で、朝のひとことを残りも全部続け、全問正解したときの、日ごとの記録。days 日ぶん進め、見る関数 see(日の番号, 日付, その日の1回目の問題) を呼ぶ
  const live = (days, see, lv = 2) => {
    const s = saveAt(lv); let day = '2027-01-01'; s.at = null;
    for (let n = 1; n <= days; n++, day = R.addDays(day, 1)) {
      see(n, day, R.morningSet(s, day), s);
      for (let set = R.morningSet(s, day); set.length; set = R.morningSet(s, day)) { for (const q of set) if (!q.extra) R.recalled(s, q.id, day, true); s.morning = day; }
      if (s.done < D.eps.length) { R.startEp(s, s.done); while (s.at) { R.answered(s, R.questionAt(s), { tries: 1, hinted: false }, day); R.advance(s); } }
    }
    return s;
  };
  test('復習: 残りも続ければ、予定の日に必ず出る。1日1話で全問正解なら、59日目に終わる', () => {
    const late = []; let last = 0;
    const s = live(70, (n, day, set, now) => { const due = R.dueAll(now, day); if (due.length) last = n; for (const id of due) if (now.words[id].due !== day) late.push(id); });
    none(late, '遅れた文'); eq([Object.keys(s.words).length, last, Object.values(s.words).every((w) => w.due === null && w.top === 5)], [40, 59, true]);
  });
  test('朝のひとこと: 2日目から90日目まで、毎日3文ある。同じ日に同じ文は出ず、前の日と同じ3文にもならない', () => {
    const bad = []; let before = '', extras = 0;
    live(90, (n, day, set) => {
      const ids = set.map((q) => q.id), now = [...ids].sort().join(); extras += set.filter((q) => q.extra).length;
      if (ids.length !== (n === 1 ? 0 : 3) || new Set(ids).size !== ids.length || (n > 1 && now === before)) bad.push(`${n}日目 (${now})`);
      before = now;
    });
    none(bad, 'おかしな日'); ok(extras > 90, `おさらいが少ない (${extras})`);
  });
  test('朝のひとこと: 教えた文が少ない日は、あるだけ出す。今日教えた文と、今日思い出した文は出ない。2回目からは、おさらいでうめない', () => {
    const s = R.newSave('ハナ'), day = '2027-01-02', idsOf = () => R.morningSet(s, day).map((q) => [q.id, q.extra]); eq(idsOf(), [], '教える前');
    R.learned(s, ids[0], '2027-01-01', false); R.learned(s, ids[1], day, false); eq(idsOf(), [[ids[0], false]], '1文だけ');
    R.recalled(s, ids[0], day, true); eq(idsOf(), [], '今日の分だけ'); s.words[ids[0]].due = '2027-01-09'; eq(idsOf(), [[ids[0], true]], 'おさらい'); s.morning = day; eq(idsOf(), [], '2回目');
  });
  test('朝のひとこと: 思い出すたびに難しい形になり、間違えると最初の形に戻る。おさらいは、まだ通っていない形を出さない', () => {
    const s = R.newSave('ハナ'), forms = []; let day = '2027-01-01'; R.learned(s, ids[0], day, false);
    while (s.words[ids[0]].due) { day = s.words[ids[0]].due; forms.push(R.morningSet(s, day)[0].form); R.recalled(s, ids[0], day, true); }
    eq([forms, day], [['line', 'mean', 'hear', 'say', 'say'], '2027-02-25']);
    R.recalled(s, ids[0], day, false); eq(R.morningSet(s, R.addDays(day, 1))[0], { id: ids[0], form: 'line', extra: false });
    const seen = new Set(), bad = []; live(90, (n, d, set, now) => { for (const q of set) if (q.extra) { const at = R.FORMS.indexOf(q.form); seen.add(q.form); if (at < 1 || at > now.words[q.id].step) bad.push(`${n}日目 ${q.form}`); } });
    none(bad, '難しすぎる形'); eq([...seen].sort(), ['hear', 'mean', 'say']);
  });
  test('復習: 間違えた文が先。言えたら3日後・7日後・14日後・30日後、その次でおしまい。間違えたら翌日', () => {
    const s = R.newSave('ハナ'); ids.slice(0, 4).forEach((id, i) => R.learned(s, id, '2027-01-01', i === 3)); eq(R.dueToday(s, '2027-01-02')[0], ids[3]);
    const w = s.words[ids[0]]; for (const next of ['2027-01-05', '2027-01-12', '2027-01-26', '2027-02-25', null]) { R.recalled(s, ids[0], w.due, true); eq(w.due, next); }
    R.recalled(s, ids[1], '2027-01-02', false); eq(s.words[ids[1]], { step: 0, top: 0, due: '2027-01-03', miss: 1 });
  });
  test('復習: 間違えても、教え直しても、いちばん進んだ所 (top) は減らない', () => {
    const s = R.newSave('ハナ'), w = () => [s.words[ids[0]].step, s.words[ids[0]].top]; R.learned(s, ids[0], '2027-01-01', false);
    R.recalled(s, ids[0], '2027-01-02', true); R.recalled(s, ids[0], '2027-01-05', true); eq(w(), [2, 2]); R.recalled(s, ids[0], '2027-01-12', false); eq(w(), [0, 2], '間違えた');
    R.recalled(s, ids[0], '2027-01-13', true); eq(w(), [1, 2], '1回言えた'); R.learned(s, ids[0], '2027-01-14', true); eq(w(), [0, 2], '教え直した');
  });
  test('意味を選ぶ: どの文でも、選ぶものは3つともちがい、正しい訳は1つ。場所は決まっていない', () => {
    const bad = [], at = new Set();
    for (const s of Object.values(D.byId)) { const c = R.choices(s); at.add(c.findIndex((x) => x.right)); if (c.length !== 3 || new Set(c.map((x) => x.vi)).size !== 3 || c.filter((x) => x.right).map((x) => x.vi).join() !== s.vi) bad.push(s.id); }
    none(bad, 'おかしな文'); eq([...at].sort(), [0, 1, 2]);
    const near = Object.values(D.byId).filter((s) => ['2-4-N5-A', '3-2-N5-B'].includes(s.id)); // 訳の言葉が半分同じ文
    eq(near.length, 2); for (let i = 0; i < 200; i++) ok(!R.choices(near[0]).some((c) => c.vi === near[1].vi), '訳が似た文が混ざる');
  });
  test('開いた日: 1か月を1つの数で残す。同じ日は1回だけ。31日も残せる', () => {
    const s = R.newSave('ハナ'); eq(['2027-01-01', '2027-01-03', '2027-01-03', '2027-01-31', '2027-02-01'].map((d) => R.came(s, d)), [true, true, false, true, true]); eq(s.days, { '2027-01': 1 + 4 + 2 ** 30, '2027-02': 1 });
    for (let d = 1; d <= 31; d++) R.came(s, `2027-03-${String(d).padStart(2, '0')}`); eq(s.days['2027-03'], 2 ** 31 - 1); const st = fakeStorage(); R.storeSave(st, s); eq(R.loadSave(st, 1).save, s);
  });
  test('復習: 覚えた文を教え直しても、間違えなければ予定は変わらない', () => { const s = R.newSave('ハナ'); R.learned(s, ids[0], '2027-01-01', false); R.learned(s, ids[0], '2027-01-09', false); eq(s.words[ids[0]].due, '2027-01-02'); R.learned(s, ids[0], '2027-01-09', true); eq(s.words[ids[0]].due, '2027-01-10'); });

  const used = () => { const s = saveAt(3); for (let i = 0; i < 7; i++) { R.answered(s, R.questionAt(s), { tries: 1 + (i % 2), hinted: false }, '2027-01-01'); R.advance(s); } s.opts.ruby = false; return s; };
  test('けいこ: 文法は、穴うめと並べるが半分ずつ。終えると、次は形が入れかわる。言葉は、いつも穴うめ', () => {
    const s = R.newSave('ハナ'), forms = (u) => R.lesson(s, u).map((q) => q.form).join(), b = R.unitOf('N5-b01'), k = R.unitOf('N5-k01'), fill = Array(10).fill('fill').join();
    eq(R.lesson(s, b).map((q) => q.id), b.ids); eq([forms(b), forms(k)], ['fill,line,fill,line,fill,line,fill,line,fill,line', fill]); R.finished(s, b, 7); R.finished(s, k, 10); eq([forms(b), forms(k)], ['line,fill,line,fill,line,fill,line,fill,line,fill', fill]);
    R.finished(s, b, 4); eq(s.keiko, { 'N5-b01': 7, 'N5-k01': 10 }, 'いちばん良かった点'); R.finished(s, b, 9); eq(s.keiko['N5-b01'], 9); eq([R.nextUnit(b).id, R.nextUnit(R.unitOf('N5-b13'))], ['N5-b02', null], '次のまとまり');
  });
  test('けいこ: 選ぶものは4つで、正しいカードは1つ。場所は決まっていない', () => {
    const at = new Set(), bad = []; for (const s of Object.values(D.byId)) if (s.unit) { const o = R.options(s); at.add(o.findIndex((x) => x.right)); if (o.length !== 4 || o.filter((x) => x.right).map((x) => x.t).join() !== s.cards[s.blank]) bad.push(s.id); }
    none(bad, 'おかしな文'); eq([...at].sort(), [0, 1, 2, 3]);
  });
  test('けいこ: 間違えた文だけが、次の日の朝のひとことに出る。物語の段は動かない', () => {
    const s = R.newSave('ハナ'), day = '2027-01-01', u = R.unitOf('N5-b02'); u.ids.forEach((id, i) => R.practiced(s, id, day, i === 3)); eq(Object.keys(s.words), [u.ids[3]]); eq([s.lv, s.recent], [R.newSave('ハナ').lv, []]);
    eq(R.morningSet(s, day), [], 'その日'); eq(R.morningSet(s, '2027-01-02'), [{ id: u.ids[3], form: 'line', extra: false }], '次の日'); R.recalled(s, u.ids[3], '2027-01-02', true); R.practiced(s, u.ids[3], '2027-01-03', false); eq(s.words[u.ids[3]].step, 1, '正解しても、予定は動かない');
  });
  test('けいこ: 点は記録と引き継ぎコードに残る。けいこの無い、1.7.0 までの記録も読める。おかしな点は読まない', () => {
    const st = fakeStorage(), s = used(); s.keiko = { 'N5-b01': 8, 'N3a-k10': 0 }; R.storeSave(st, s); eq(R.loadSave(st, 1).save, s); eq(R.fromCode(R.toCode(s)), s);
    const { keiko, ...old } = used(), was = fakeStorage({ [R.KEY]: JSON.stringify(old) }), got = R.loadSave(was, 1); eq(got, { status: 'ok', save: { ...old, keiko: {} } }); eq(was.keys(), [R.KEY], '控えは要らない'); eq(R.fromCode(R.toCode(old)), { ...old, keiko: {} });
    for (const k of [[], null, { x: 1 }, { 'N5-b01': 11 }, { 'N5-b01': 1.5 }, { 'N5-b01': '8' }]) eq(R.loadSave(fakeStorage({ [R.KEY]: JSON.stringify({ ...old, keiko: k }) }), 1).status, 'broken', JSON.stringify(k));
  });

  test('保存: 読み直すと、同じ所から続けられる', () => { const st = fakeStorage(), s = used(); R.storeSave(st, s); eq(R.loadSave(st, 1), { status: 'ok', save: s }); eq(R.loadSave(fakeStorage(), 1).status, 'empty'); });
  test('開いた日: 印を付けた日と、合計が分かる', () => {
    const s = R.newSave('ハナ'); eq([R.cameDays(s, '2027-01'), R.cameCount(s)], [[], 0]); for (const d of ['2027-01-01', '2027-01-15', '2027-01-31', '2027-02-28']) R.came(s, d);
    eq([R.cameDays(s, '2027-01'), R.cameDays(s, '2027-02'), R.cameDays(s, '2027-03'), R.cameCount(s)], [[1, 15, 31], [28], [], 4]);
  });
  test('池: 思い出すたびに育ち、早くて12日目に満開。間違えても休んでも小さくならず、思い出す日が来たらねむそうになる', () => {
    const s = R.newSave('ハナ'), id = ids[0], w = () => s.words[id], seen = []; let day = '2027-01-01'; R.learned(s, id, day, false); eq([R.bloomOf(w()), R.isSleepy(w(), day)], [0, false], '教えた日');
    while (w().due) { day = w().due; ok(R.isSleepy(w(), day) && !R.isSleepy(w(), R.addDays(day, -1)), `${day} にねむくなる`); R.recalled(s, id, day, true); seen.push([day, R.bloomOf(w()), R.isSleepy(w(), day)]); }
    eq(seen.slice(0, 3), [['2027-01-02', 1, false], ['2027-01-05', 2, false], ['2027-01-12', 3, false]]); eq(seen.slice(3).map((x) => x[1]), [3, 3]); ok(!R.isSleepy(w(), '2030-01-01'), '全部終わった花は、ずっと起きている');
    R.recalled(s, id, day, false); eq([R.bloomOf(w()), R.isSleepy(w(), '2027-12-31')], [3, true], '間違えて、長く休んだあと');
  });
  const readings = [...new Map(Object.values(D.byId).flatMap((s) => s.cards.flatMap((c) => R.parse(c).filter((p) => p.r && R.leavesOf(p.r).length > 1).map((p) => [`${p.t}[${p.r}]`, p])))).values()];
  const dice = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647; // 毎回同じ目が出るさいころ
  test('漢字の読み: 読みを葉に分け、まぎらわしい葉を選ぶ', () => {
    eq(['びょういん', 'いっかい', 'きょう', 'こころ'].map(R.leavesOf), [['びょ', 'う', 'い', 'ん'], ['い', 'っ', 'か', 'い'], ['きょ', 'う'], ['こ', 'こ', 'ろ']]);
    const has = (r) => R.slips(R.leavesOf(r)).strong.map((d) => d.t + d.kind[0]).sort();
    eq(has('きょう'), ['おl', 'きよs', 'ぎょv'].sort()); eq(has('いっかい'), ['がv', 'つs'].sort()); eq(has('せいかつ'), ['えl', 'がv', 'ぜv', 'うl', 'づv'].sort()); eq(has('しっぱい'), ['じv', 'つs', 'ばv'].sort());
  });
  test('漢字の読み: 2文字以上の読みの全部で、正しい葉から読みが作れ、余分な葉を混ぜた並びは、どれも不正解になる', () => {
    ok(readings.length > 200, `少ない (${readings.length})`); const bad = [];
    for (const { t, r } of readings) for (const seed of [1, 22, 333, 4444]) {
      const leaves = R.leavesOf(r), q = { t, r, leaves, extras: R.extras(leaves, dice(seed)) }, more = q.extras.map((d) => d.t), name = `${t}[${r}] ${more}`;
      if (leaves.length < 2 || leaves.join('') !== r || R.judgeYomi(q, leaves).kind !== 'ok') bad.push(`${name} 正しい葉`);
      if (new Set(more).size !== 2 || more.some((x) => leaves.includes(x)) || q.extras.some((d) => !['voice', 'small', 'long'].includes(d.kind))) bad.push(`${name} 余分な葉`);
      const walk = (made, rest, mixed) => (made === r ? mixed : rest.some((x, i) => r.startsWith(made + x) && walk(made + x, rest.filter((_, j) => j !== i), mixed || more.includes(x)))); // 余分な葉を使って、正しい読みが作れるか
      if (walk('', [...leaves, ...more], false)) bad.push(`${name} 余分な葉でも正解`);
      for (const d of q.extras) leaves.forEach((_, i) => { const out = R.judgeYomi(q, leaves.map((x, j) => (i === j ? d.t : x))); if (out.kind !== 'decoy' || out.t !== d.t || out.slip !== d.kind) bad.push(`${name} ${i}枚目`); });
      if (R.judgeYomi(q, leaves.slice(1)).kind !== 'short' || R.judgeYomi(q, []).kind !== 'short') bad.push(`${name} 足りない`);
      const back = [...leaves].reverse(); if (R.judgeYomi(q, back).kind !== (back.join('') === r ? 'ok' : 'order')) bad.push(`${name} 逆さ`);
    }
    none(bad, '読み');
  });
  test('漢字の読み: 文ごとに1つずつ出し、同じ漢字は2回出さない。葉が1枚の漢字だけの文では、出さない', () => {
    const all = Object.values(D.byId), bad = [], short = all.filter((s) => !s.unit).filter((s) => !s.cards.some((c) => R.parse(c).some((p) => p.r && R.leavesOf(p.r).length > 1)));
    eq(R.kanjiSet(short.map((s) => s.id)), []); ok(short.length > 0 && short.length < 40, `出ない文が ${short.length}`);
    for (const s of all) for (const seed of [5, 66, 777]) for (const q of R.kanjiSet([s.id], new Set(), dice(seed))) {
      const same = R.parse(q.card).filter((p) => p.t === q.t); if (q.s !== s || !s.cards.includes(q.card) || same.length !== 1 || same[0].r !== q.r) bad.push(`${s.id} ${q.t}`);
    }
    none(bad, '選んだ漢字');
    const asked = new Set(), got = R.kanjiSet(all.map((s) => s.id), asked, dice(8)).map((q) => q.t); eq([new Set(got).size, asked.size], [got.length, got.length], '同じ漢字'); ok(!R.kanjiSet(all.map((s) => s.id), asked).some((q) => got.includes(q.t)), '前に出した漢字');
  });
  // 1.4.1 までの記録 (rev 1)。days と top が無い
  const rev1 = (o) => JSON.stringify({ rev: 1, name: 'Hoa Sen', lv: 3, recent: [1, 0.5, 0], done: 1, at: null, words: {}, morning: '', opts: { ruby: false, voice: true, sfx: true }, ...o });
  test('保存: 前の形の記録を、途中でも、全部終わっていても、朝のひとことの前でも、読みこめる', () => {
    const at = { ep: 1, scene: 2, part: 1, lv: 3, got: [ids[0]] }, half = { [ids[0]]: { step: 0, due: '2027-01-11', miss: 1 }, [ids[1]]: { step: 2, due: '2027-01-15', miss: 0 } };
    const read = (o) => { const text = rev1(o), st = fakeStorage({ [R.KEY]: text }), { status, save } = R.loadSave(st, 1); eq(status, 'ok'); eq(st.getItem(`${R.OLD}1`), text, '直す前の控え'); eq([save.rev, save.name, save.lv, save.recent, save.opts.ruby, save.days], [2, 'Hoa Sen', 3, [1, 0.5, 0], false, {}]); ok(R.isValid(save), '形'); eq(R.fromCode(R.toCode(save)), save, '引き継ぎ'); return save; };
    const a = read({ at, words: half, morning: '2027-01-10' }); eq([a.at, a.words], [at, { [ids[0]]: { step: 0, due: '2027-01-11', miss: 1, top: 0 }, [ids[1]]: { step: 2, due: '2027-01-15', miss: 0, top: 2 } }], '途中');
    const b = read({ done: 4, words: Object.fromEntries(ids.slice(0, 40).map((id) => [id, { step: 3, due: null, miss: 0 }])), morning: '2027-01-15' }); eq([b.done, Object.keys(b.words).length], [4, 40]); eq(b.words[ids[0]], { step: 3, due: '2027-01-29', miss: 0, top: 3 }, '全部終わり'); eq(R.morningSet(b, '2027-01-20').length, 3, '次の日から、おさらいがある');
    const c = read({ words: { [ids[0]]: { step: 0, due: '2027-01-02', miss: 0 } } }); eq(c.words, { [ids[0]]: { step: 0, due: '2027-01-02', miss: 0, top: 0 } }, '朝のひとことの前');
  });
  test('保存: 前の形の引き継ぎコードも読める。今の形なら、控えは残さない', () => {
    const now = JSON.parse(rev1({ words: { [ids[0]]: { step: 1, due: '2027-01-05', miss: 0 } } })), save = R.fromCode(R.toCode(now)); eq([save.rev, save.words[ids[0]].top, save.days], [2, 1, {}]);
    const st = fakeStorage(); R.storeSave(st, save); R.loadSave(st, 1); eq(st.keys(), [R.KEY]);
    const full = fakeStorage({ [R.KEY]: JSON.stringify(now) }); full.setItem = () => { throw new Error('空きが無い'); }; eq(R.loadSave(full, 1).status, 'ok', '控えを書けなくても読める');
  });
  test('保存: 壊れていたら、元の中身を別の名前で残す', () => {
    for (const text of ['{', 'null', '{"rev":1}', JSON.stringify({ ...used(), lv: 9 }), rev1({ lv: 9 }), JSON.stringify({ ...used(), days: { '2027-01': 0 } }), JSON.stringify({ ...used(), words: { [ids[0]]: { step: 2, top: 1, due: null, miss: 0 } } }), JSON.stringify({ ...used(), at: { ep: 99, scene: 0, part: 0, lv: 0, got: [] } }), JSON.stringify({ ...used(), name: '<b>' })]) {
      const st = fakeStorage({ [R.KEY]: text }); eq(R.loadSave(st, 5), { status: 'broken', save: null }, text.slice(0, 20)); eq(st.getItem(`${R.BROKEN}5`), text); eq(st.getItem(R.KEY), null);
    }
  });
  test('保存: 名前は、印になる文字を取って8文字まで', () => { eq([R.cleanName(' ハナ '), R.cleanName('<b>{name}[a]'), R.cleanName('あいうえおかきくけこ'), R.cleanName('   ')], ['ハナ', 'bnamea', 'あいうえおかきく', '']); });
  test('保存: どんな名前を付けても、読み直せる', () => {
    const names = ['Hoa Sen Nhỏ', 'Bé Hương Sen', 'Nguyễn Ánh', 'Nguye\u0302\u0303n', 'は な こ さ ん ', '🌸🌸🌸🌸 🌸🌸🌸🌸', 'a{b c d}e f g h', '　ハナ　'];
    none(names.filter((n) => { const st = fakeStorage(); R.storeSave(st, R.newSave(R.cleanName(n))); return R.loadSave(st, 0).status !== 'ok'; }), '読み直せない');
  });
  test('引き継ぎコード: 出して読むと、同じ記録に戻る。空白や改行が混ざってもよい', () => {
    const s = used(); s.name = 'Hương🌸'; const code = R.toCode(s); eq(R.fromCode(code), s); eq(R.fromCode(` ${code.slice(0, 40)}\n${code.slice(40)} `), s); ok(/^[\w-]+$/.test(code), 'コピーしやすい文字だけ');
  });
  test('引き継ぎコード: 壊れたコードは読まない', () => {
    const code = R.toCode(used()), bad = ['', 'HASU1-', 'こんにちは', code.slice(0, -1), `${code}A`, code.replace('HASU1', 'HASU2'), code.slice(0, 60) + (code[60] === 'a' ? 'b' : 'a') + code.slice(61)];
    none(bad.filter((c) => R.fromCode(c) !== null), '読めてしまった');
  });
})(window);
