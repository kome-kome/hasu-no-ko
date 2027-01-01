// 朝のひとことの、聞く形と言う形。終わると {tries} を返す (1なら思い出せた)。「今は聞けない」を押したら {mute: true}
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
  V.quiz = { mean, hear, say };
})(window);
