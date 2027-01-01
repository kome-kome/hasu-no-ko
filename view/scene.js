// 物語を進める画面。せりふ → 教える → せりふ → 使ってみる、のくり返し。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  const { h, ja, icon } = V;
  let run = 0; // 画面を離れたら、前の流れを止める

  const frame = (st, bar) => {
    V.play = h('div.play');
    V.show(h('main.scene', h('header.bar', bar), st.el, V.play));
  };
  const voiceOf = (who) => (who === 'me' || !who ? {} : { pitch: V.CAST[who].pitch });

  // せりふを1つ出し、「つぎへ」を待つ。below は、せりふの下に足すもの
  function talk(st, l, below) {
    return new Promise((done) => {
      st.speaker(l.who);
      if (l.mood || l.who === 'me') st.mood(l.mood || 'talk');
      const name = l.who === 'me' ? '{name}' : l.who ? V.CAST[l.who].name : '';
      const m = V.viToggle(l.vi);
      const go = () => { V.voice.stop(); done(); };
      const next = h('button.main', { onclick: go }, ja('つぎへ'), icon('next'));
      V.play.replaceChildren(h(`div.talk${l.who ? '' : '.told'}`,
        name && h('p.name', ja(name)), h('p.words', ja(l.ja)), m.body, below,
        h('div.row', m.button, V.voice.ready() && l.who && h('button.quiet', { onclick: () => V.voice.say(R.plain(l.ja, V.name()), voiceOf(l.who)) }, icon('sound'), ja('聞[き]く')), next)));
      next.focus({ preventScroll: true });
    });
  }

  // 進み具合。10のつぼみが、1問ごとに咲く
  function buds(n) {
    return h('div.buds', { role: 'img', 'aria-label': `10問のうち${n}問おわり` }, Array.from({ length: 10 }, (_, i) => h(`i${i < n ? '.open' : ''}`)));
  }

  async function play() {
    const mine = ++run, save = V.save, alive = () => mine === run;
    const st = V.stage({ bg: R.partAt(save).bg, who: R.partAt(save).with });
    let rose = false;
    const bar = [V.iconButton('home', '部屋へもどる', () => { run += 1; V.voice.stop(); V.go('room'); }), h('div.where')];
    frame(st, bar);
    const head = () => bar[1].replaceChildren(h('span', ja(`${save.at.ep + 1}話[わ] ${D.eps[save.at.ep].title}`)), buds(save.at.scene * 2 + save.at.part));

    while (save.at) {
      const part = R.partAt(save), s = R.questionAt(save), first = save.at.part === 0;
      head();
      st.scene(part.bg); st.guest(part.with); st.mood('calm');
      for (const l of part.before) { await talk(st, l); if (!alive()) return; }
      st.speaker(''); st.mood('puzzled');
      const result = await V.board(s, { want: part.want, action: first ? '{name}に教[おし]える' : 'これで言[い]ってみる', onReact: (m, good) => { st.mood(m); if (good) st.cheer(); } });
      if (!alive()) return;
      if (R.answered(save, s, result, V.today()) === 'up') rose = true;
      const ep = save.at.ep, got = save.at.got, before = R.stageOf(save);
      const rest = part.after, step = R.advance(save);
      V.store();
      for (const l of rest) { await talk(st, l); if (!alive()) return; }
      if (rose && step !== 'part') { rose = false; await levelUp(); if (!alive()) return; }
      if (step === 'end') { V.go('ending', { ep, got, grew: R.stageOf(save) > before }); return; }
    }
  }
  const levelUp = () => {
    V.sound.play('bloom');
    return V.sheet('むずかしい言[い]い方[かた]が、できるようになった！', h('div.rise', h('div', { svg: V.hasu({ stage: R.stageOf(V.save), mood: 'happy' }) }), h('p', ja(`つぎからは、${R.LEVELS[V.save.lv].name} の言[い]い方[かた]が出[で]るよ。`)), h('p', V.vi('Bạn đã dùng được cách nói khó hơn rồi! Từ giờ câu sẽ khó hơn một chút.'))), [['つづける', true, 'main']]);
  };

  // 朝のひとこと: 忘れかけた文を、3つずつ助ける。予定の文が残っていれば、続けるかを聞く
  const more = (left) => V.sheet('まだ、忘[わす]れかけた文[ぶん]があるよ。つづける？', h('p', V.vi('Vẫn còn câu sắp quên. Bạn muốn tiếp tục không?')), [['部屋[へや]へ', false], [`あと${Math.min(left, R.PER_ROUND)}文[ぶん]`, true, 'main']]);
  async function morning() {
    const mine = ++run, save = V.save;
    const st = V.stage({ bg: 'room', who: '' });
    const where = h('div.where');
    frame(st, [V.iconButton('home', '部屋へもどる', () => { run += 1; V.voice.stop(); V.go('room'); }), where]);
    let fine = true, left = 0, silent = false; // silent: 「今は聞けない」を押したので、もう聞く形を出さない
    const grew = new Set(), asked = new Set(), onReact = (m, good) => { st.mood(m); if (good) st.cheer(); };
    do {
      const set = R.morningSet(save, V.today());
      for (const [i, { id, form, extra }] of set.entries()) {
        const s = D.byId[id];
        where.replaceChildren(h('span', ja(`朝[あさ]のひとこと ${i + 1} / ${set.length}${extra ? ' おさらい' : ''}`)));
        let r = null;
        if (form === 'say' || (form !== 'line' && !silent && V.voice.ready())) {
          st.speaker(form === 'say' ? '' : 'me'); st.mood(form === 'say' ? 'puzzled' : 'talk');
          r = await V.quiz[form](s, { onReact });
          if (mine !== run) return;
          if (r.mute) { silent = true; r = null; }
        }
        if (!r) { // 並べる形。声を聞けないときも、これにする
          await talk(st, { who: 'me', ja: `おはよう……。えっと、「${s.cards[0].replace(/、$/, '')}……」 その次[つぎ]、なんだっけ？`, vi: 'Chào buổi sáng… Ừm, sau từ đó là gì nhỉ?', mood: 'puzzled' });
          if (mine !== run) return;
          r = await V.board(s, { want: ['前[まえ]に教[おし]えた文[ぶん]を、思[おも]い出[だ]させてあげよう。', ''], action: '思[おも]い出[だ]させる', onReact });
          if (mine !== run) return;
        }
        const before = R.bloomOf(save.words[id]);
        if (!extra) R.recalled(save, id, V.today(), r.tries === 1);
        if (R.bloomOf(save.words[id]) > before) grew.add(id);
        if (r.tries !== 1) fine = false;
        V.store();
      }
      save.morning = V.today();
      V.store();
      // 3文が終わってから、その文の漢字を1つずつ。答えのふりがなを見た直後には出さない。結果は残さない
      const words = R.kanjiSet(set.map((x) => x.id), asked);
      for (const [i, q] of words.entries()) {
        where.replaceChildren(h('span', ja(`漢字[かんじ]の読[よ]み ${i + 1} / ${words.length}`)));
        st.speaker('me'); st.mood('puzzled');
        await V.quiz.yomi(q, { onReact });
        if (mine !== run) return;
      }
      left = R.dueAll(save, V.today()).length;
    } while (left && await more(left));
    const all = fine && !left;
    await talk(st, { who: 'me', ja: all ? 'ぜんぶ思[おも]い出[だ]した！ ありがとう！' : '思[おも]い出[だ]せた。もう忘[わす]れないようにするね。', vi: all ? 'Nhớ lại hết rồi! Cảm ơn nhé!' : 'Nhớ ra rồi. Từ giờ sẽ cố không quên.', mood: 'happy' }, grew.size > 0 && V.grown([...grew]));
    if (mine === run) V.go('room');
  }

  // 1話のおわり
  function ending({ ep, got, grew }) {
    const st = V.stage({ bg: grew && R.stageOf(V.save) === 2 ? 'hanabi' : 'park', who: '', mood: 'happy' });
    V.sound.play('bloom');
    st.cheer();
    V.play = h('div.play');
    const last = ep + 1 >= D.eps.length;
    V.play.append(h('div.talk.end',
      h('h1', ja(`${ep + 1}話[わ] おわり`)),
      grew && h('p.grew', ja(R.stageOf(V.save) === 2 ? '{name}が、はじめて満開[まんかい]になりました！' : '{name}の花[はな]が、少[すこ]し開[ひら]きました！')),
      h('p', ja(`{name}が、${got.length}の文[ぶん]をおぼえました。`)),
      h('ul.lines', got.map((id) => D.byId[id]).filter(Boolean).map((s) => V.wordRow(s))),
      h('div.row', last || !D.eps[ep + 1] ? null : h('button.main', { onclick: () => { R.startEp(V.save, ep + 1); V.store(); V.go('scene'); } }, ja(`${ep + 2}話[わ]へ`), icon('next')), h(`button.${last ? 'main' : 'quiet'}`, { onclick: () => V.go('room') }, icon('home'), ja('部屋[へや]へ')))));
    V.show(h('main.scene', h('header.bar', V.iconButton('home', '部屋へもどる', () => V.go('room')), h('div.where')), st.el, V.play));
  }
  Object.assign(V, { frame, buds });
  V.screens = { ...(V.screens || {}), scene: play, morning, ending };
})(window);
