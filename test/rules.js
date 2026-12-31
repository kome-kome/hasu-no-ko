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
  test('復習: 残りも続ければ、予定の日に必ず出る。1日1話で全問正解なら、15日目に終わる', () => {
    const s = R.newSave('ハナ'), late = []; let day = '2027-01-01', n = 0;
    for (; n < 99 && (s.done < D.eps.length || Object.values(s.words).some((w) => w.due)); n++, day = R.addDays(day, 1)) {
      for (let now = R.dueToday(s, day); now.length; now = R.dueToday(s, day)) for (const id of now) { if (s.words[id].due !== day) late.push(id); R.recalled(s, id, day, true); }
      if (s.done < D.eps.length) { R.startEp(s, s.done); while (s.at) { R.answered(s, R.questionAt(s), { tries: 1, hinted: false }, day); R.advance(s); } }
    }
    none(late, '遅れた文'); eq([Object.keys(s.words).length, n], [40, 15]);
  });
  test('復習: 間違えた文が先。言えたら3日後・7日後、その次でおしまい。間違えたら翌日', () => {
    const s = R.newSave('ハナ'); ids.slice(0, 4).forEach((id, i) => R.learned(s, id, '2027-01-01', i === 3)); eq(R.dueToday(s, '2027-01-02')[0], ids[3]);
    const w = s.words[ids[0]]; R.recalled(s, ids[0], '2027-01-02', true); eq(w.due, '2027-01-05'); R.recalled(s, ids[0], '2027-01-05', true); eq(w.due, '2027-01-12'); R.recalled(s, ids[0], '2027-01-12', true); eq(w.due, null);
    R.recalled(s, ids[1], '2027-01-02', false); eq(s.words[ids[1]], { step: 0, due: '2027-01-03', miss: 1 });
  });
  test('復習: 覚えた文を教え直しても、間違えなければ予定は変わらない', () => { const s = R.newSave('ハナ'); R.learned(s, ids[0], '2027-01-01', false); R.learned(s, ids[0], '2027-01-09', false); eq(s.words[ids[0]].due, '2027-01-02'); R.learned(s, ids[0], '2027-01-09', true); eq(s.words[ids[0]].due, '2027-01-10'); });

  const used = () => { const s = saveAt(3); for (let i = 0; i < 7; i++) { R.answered(s, R.questionAt(s), { tries: 1 + (i % 2), hinted: false }, '2027-01-01'); R.advance(s); } s.opts.ruby = false; return s; };
  test('保存: 読み直すと、同じ所から続けられる', () => { const st = fakeStorage(), s = used(); R.storeSave(st, s); eq(R.loadSave(st, 1), { status: 'ok', save: s }); eq(R.loadSave(fakeStorage(), 1).status, 'empty'); });
  test('保存: 壊れていたら、元の中身を別の名前で残す', () => {
    for (const text of ['{', 'null', '{"rev":1}', JSON.stringify({ ...used(), lv: 9 }), JSON.stringify({ ...used(), at: { ep: 99, scene: 0, part: 0, lv: 0, got: [] } }), JSON.stringify({ ...used(), name: '<b>' })]) {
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
