// 朝のひとことの、聞く形・言う形と、漢字の読み。けいこの、穴うめ。終わると {tries} を返す (1なら思い出せた)。「今は聞けない」を押したら {mute: true}
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules;
  const { h, ja, vi, icon } = V;

  // 声を聞くところ。開いたときに1回鳴らす。スマホで鳴らないことがあるので、いつでも押せるようにしておく
  function listen(s, mute) {
    let heard = false;
    const play = (rate) => () => { heard = true; V.speak(s, rate); };
    const box = h('div.listen',
      h('button.quiet.hear', { onclick: play(0.95) }, icon('sound'), ja('聞[き]く')), h('button.quiet', { onclick: play(0.6) }, ja('ゆっくり')),
      h('button.link.mute', { onclick: () => { heard = true; V.voice.stop(); mute(); } }, ja('今[いま]は聞[き]けない'), vi('Không nghe được')));
    setTimeout(() => { if (!heard && box.isConnected) play(0.95)(); }, 400);
    return box;
  }
  const ask = (j, v) => h('div.want.only', h('p', { tabindex: '-1' }, ja(j)), h('p.why', vi(v)));
  function open(panel) {
    V.play.replaceChildren(panel);
    V.play.scrollTop = 0;
    panel.querySelector('[tabindex]').focus({ preventScroll: true });
  }
  const toNext = (go) => h('button.main', { onclick: () => { V.voice.stop(); go(); } }, ja('つぎへ'), icon('next'));

  // 声を聞いて、意味を3つから選ぶ。3つしかないので、選べるのは1回だけ
  const mean = (s, { onReact }) => new Promise((done) => {
    const panel = h('div.board'), pick = (c) => {
      onReact(c.right ? 'happy' : 'talk', c.right);
      if (!c.right) V.sound.play('oops');
      V.answer(panel, s, {
        good: c.right, verdict: c.right ? 'わかってくれた！' : 'ほんとうは、こういう意味[いみ]だよ', known: true, report: true,
        under: [h('p.vi-body', vi(s.vi)), !c.right && h('p.mine', h('span', ja('さっき選[えら]んだ意味[いみ]')), vi(c.vi))],
        buttons: [toNext(() => done({ tries: c.right ? 1 : 2 }))],
      });
    };
    panel.append(ask('{name}が言[い]った文[ぶん]は、どんな意味[いみ]？', 'Câu {name} vừa nói có nghĩa là gì?'), listen(s, () => done({ mute: true })),
      h('div.picks', R.choices(s).map((c) => h('button.pick', { onclick: () => pick(c) }, vi(c.vi)))));
    open(panel);
  });

  // 文の空いた所に入るものを、4つから選ぶ。JLPT と同じ形。選べるのは1回だけ
  const fill = (s, { onReact }) => new Promise((done) => {
    const mean = V.viToggle(s.vi), panel = h('div.board.fill'), pick = (c) => {
      onReact(c.right ? 'happy' : 'talk', c.right);
      if (!c.right) V.sound.play('oops');
      V.answer(panel, s, {
        good: c.right, verdict: c.right ? '通[つう]じた！' : 'こう言[い]うと、通[つう]じるよ', why: !c.right, report: true,
        under: !c.right && h('p.mine', h('span', ja('さっき選[えら]んだ言葉[ことば]')), ja(c.t)),
        buttons: [toNext(() => done({ tries: c.right ? 1 : 2 }))],
      });
    };
    const hole = h('span.hole', { role: 'img', 'aria-label': '空いた所' });
    panel.append(h('div.want', h('p', { tabindex: '-1' }, ja('空[あ]いた所[ところ]に入[はい]るのは、どれ？')), mean.button, mean.body),
      h('p.whole', V.whole(s).map((w, i) => (i !== s.blank ? w : i < s.cards.length - 1 ? hole : [hole, R.join([s.cards[i]]).slice(s.cards[i].length)]))), // 文の終わりが空くときは、「。」だけ残す
      h('div.picks', R.options(s).map((c) => h('button.pick', { onclick: () => pick(c) }, ja(c.t)))));
    V.play.parentNode.classList.add('tight');
    open(panel);
  });

  // 聞いた文を並べる。聞いた順とちがっても、通じる並びならよい
  const hear = (s, { onReact }) => V.board(s, { want: ['{name}が言[い]った文[ぶん]を、聞[き]いて並[なら]べてね。', ''], action: 'これで どう？', onReact, ear: (mute) => listen(s, mute) });

  // 場面と意味だけを見て、声に出して言う。録音はせず、言えたかどうかは自分で決める
  const say = (s, { onReact }) => new Promise((done) => {
    const meaning = () => h('p.vi-body', vi(s.vi));
    const end = (ok) => () => { V.voice.stop(); if (ok) V.sound.play('good'); onReact(ok ? 'happy' : 'talk', ok); done({ tries: ok ? 1 : 2 }); };
    const panel = h('div.board.say', ask('こんなとき、何[なん]て言[い]う？ 声[こえ]に出[だ]して、言[い]ってみて。', 'Lúc này bạn sẽ nói thế nào? Hãy thử nói thành tiếng.'),
      h('div.cue', h('p', ja(s.want[0])), meaning()),
      h('div.foot', h('button.main', { onclick: () => V.answer(panel, s, {
        verdict: 'くらべてみて。言[い]えた？', note: 'Hãy so sánh. Bạn đã nói được chưa?', known: true, report: true, under: meaning(),
        buttons: [h('button.quiet.yet', { onclick: end(false) }, ja('まだ')), h('button.main', { onclick: end(true) }, ja('言[い]えた'), icon('check'))],
      }) }, ja('言[い]ってみた'))));
    open(panel);
  });

  // 漢字の読みを、かなの葉で並べる。2回間違えたら、正しい読みを見せる
  const SLIP = {
    voice: ['「か」と「が」のような、音[おと]のちがいに気[き]をつけて。', 'Chú ý sự khác nhau như giữa “か” và “が”.'],
    small: ['小[ちい]さい字[じ]に、気[き]をつけて。', 'Chú ý chữ nhỏ (っ, ゃ, ゅ, ょ).'],
    long: ['のばす音[おと]に、気[き]をつけて。', 'Chú ý âm dài.'],
    short: ['もう少[すこ]し、葉[は]がいるみたい。', 'Hình như còn thiếu chữ.'],
    order: ['おしい！ 順番[じゅんばん]がちがうみたい。', 'Gần đúng rồi! Hình như sai thứ tự.'],
  };
  // カード全体を見せ、読みを聞く漢字だけ、ふりがなを「？」にする
  function asked(q) {
    const card = ja(q.card), ruby = [...card.querySelectorAll('ruby')].find((r) => r.firstChild.textContent === q.t);
    ruby.className = 'asked';
    ruby.querySelector('rt').textContent = '？';
    return h('p.card', card);
  }
  const yomi = (q, { onReact }) => new Promise((done) => {
    let tries = 0;
    const { line, parts, foot, draw, react, wilt } = V.tray(V.mix(q.leaves, q.extras.map((d) => d.t)), ['並べた読み', 'かなの葉']);
    const finish = (good) => {
      onReact(good ? 'happy' : 'talk', good);
      V.answer(panel, q.s, {
        good, verdict: good ? '読[よ]めた！' : 'こう読[よ]むよ', report: false,
        // ふりがなを消している人にも見えるように、読みは大きな字で書く
        under: [h('p.reading', { lang: 'ja' }, h('b', q.t), ' ', h('span', q.r)), !good && h('p.mine', h('span', ja('さっき並[なら]べた読[よ]み')), line.map((c) => c.t).join(''))],
        buttons: [toNext(() => done({ tries }))],
      });
    };
    const check = () => {
      const out = R.judgeYomi(q, line.map((c) => c.t));
      if (out.kind === 'short') { react(SLIP.short); onReact('puzzled'); return; } // 足りないだけなら、間違いに数えない
      tries += 1;
      if (out.kind === 'ok') { finish(true); return; }
      V.sound.play('oops');
      if (tries >= 2) { finish(false); return; }
      onReact('puzzled');
      react(SLIP[out.slip || out.kind]);
      wilt(out.t);
      draw();
    };
    foot.append(h('button.main', { onclick: check }, ja('これで どう？')));
    const panel = h('div.board.yomi', ask('色[いろ]の付[つ]いた漢字[かんじ]は、何[なん]て読[よ]む？', 'Chữ Hán được tô màu đọc thế nào?'), asked(q), parts);
    V.play.parentNode.classList.add('tight');
    open(panel);
  });
  V.quiz = { mean, fill, hear, say, yomi };
})(window);
