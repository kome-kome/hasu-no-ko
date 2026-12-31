// カードを並べて、文を教える所。池に浮かぶ葉をつんで、茎に並べる。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules;
  const { h, ja, vi, icon } = V;

  // 間違いの種類ごとの、蓮の子の反応
  const REACT = {
    decoy: ['あれ……？ 何[なに]かちがう言葉[ことば]が、まざっているみたい。', 'Ơ…? Hình như có từ nào đó không đúng.'],
    end: ['文[ぶん]が、とちゅうで終[お]わっちゃった……？\n色[いろ]のちがう葉[は]を、引[ひ]っぱって動[うご]かしてみて。', 'Câu bị dừng giữa chừng rồi…? Hãy thử kéo những chiếc lá khác màu sang chỗ khác nhé. Trong tiếng Nhật, động từ hoặc phần kết luận đứng ở cuối câu.'],
    order: ['言葉[ことば]の順番[じゅんばん]が、こんがらがっちゃった……。\n色[いろ]のちがう葉[は]を、引[ひ]っぱって動[うご]かしてみて。', 'Thứ tự các từ bị rối rồi… Hãy thử kéo những chiếc lá khác màu sang chỗ khác nhé. Từ bổ nghĩa luôn đứng ngay trước từ mà nó bổ nghĩa.'],
    short: ['もう少[すこ]し、言葉[ことば]がいるみたい。', 'Hình như còn thiếu từ.'],
  };
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // onReact(mood) で、舞台の蓮の子の顔を変える。終わると {tries, hinted} を返す
  function board(s, { want, action, onReact }) {
    return new Promise((done) => {
      let tries = 0, hinted = false, over = false;
      const cards = shuffle([...s.cards.map((t) => ({ t })), ...s.decoys.map((d) => ({ t: d.t, decoy: true }))]);
      if (cards.length === s.cards.length + s.decoys.length && cards.slice(0, s.cards.length).every((c, i) => c.t === s.cards[i])) cards.push(cards.shift()); // はじめから答えの順にならないように
      const line = [];
      const stem = h('div.stem', { 'aria-label': '並べた言葉', role: 'group' }), pond = h('div.pond', { 'aria-label': '言葉のカード', role: 'group' });
      const foot = h('div.foot'), say = h('div.react', { 'aria-live': 'polite' });
      const mean = V.viToggle(want[1] ? `${want[1]}\n→ ${s.vi}` : s.vi, { onshow: () => { if (!over && !tries) hinted = true; } });
      const ask = h('div.want', h('p', { tabindex: '-1' }, ja(want[0])), mean.button, mean.body);

      const leaf = (c, i, onclick) => h(`button.leaf${c.wilt ? '.wilt' : c.move ? '.move' : ''}`, { onclick, disabled: c.wilt, title: c.move && '場所がちがう', style: `--tilt:${((i * 37) % 7) - 3}deg;--wait:${(i * 0.37) % 2}s` }, ja(c.t));
      function draw(focus) {
        stem.replaceChildren(...line.map((c, i) => leaf(c, i, () => { V.sound.play('drop'); line.splice(i, 1); draw('stem'); })));
        if (!line.length) stem.append(h('span.empty', ja('葉[は]をさわって、ここに並[なら]べよう')));
        pond.replaceChildren(...cards.map((c, i) => (line.includes(c) ? h('span.gap', ja(c.t)) : leaf(c, i, () => { V.sound.play('pick'); line.push(c); draw('pond'); }))));
        if (focus) { const b = (focus === 'stem' ? stem : pond).querySelector('button:not(:disabled)') || foot.querySelector('button'); if (b && b.matches && document.activeElement === document.body) b.focus({ preventScroll: true }); }
      }
      const speak = (rate) => V.voice.say(R.plain(R.join(s.cards), V.name()), { rate });

      function react([jaText, viText], extra) {
        say.replaceChildren(h('p.said', ja(jaText)), h('p.why', vi(viText)), ...(extra || []));
        V.play.parentNode.classList.add('tight'); // 解説のぶん、絵を小さくしてカードを見えるようにする
        setTimeout(reveal, 380); // 絵が縮みおわってから測る
      }
      // 背の低い画面で解説が隠れたら、解説の全部と、葉の頭が見える所まで送る。並べた葉に印があるときは、その葉を隠さない
      function reveal() {
        const top = V.play.getBoundingClientRect().top, r = say.getBoundingClientRect(), hidden = r.bottom + 56 - foot.getBoundingClientRect().top;
        if (hidden > 0) V.play.scrollBy({ top: Math.min(hidden, (line.some((c) => c.move) ? stem.getBoundingClientRect() : r).top - top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      function check() {
        const out = R.judge(s, line.map((c) => c.t));
        if (out.kind === 'ok') { tries += 1; finish(true); return; }
        if (out.kind === 'short') { react(REACT.short); onReact('puzzled'); return; } // 足りないだけなら、間違いに数えない
        tries += 1;
        V.sound.play('oops');
        if (tries >= 2) { finish(false, out.move); return; }
        const slip = out.kind === 'decoy' && out.slip;
        onReact(slip ? 'flustered' : 'puzzled');
        react(slip || REACT[out.kind], [h('p.why', vi(s.tip))]);
        for (const i of out.move || []) line[i].move = true; // 並べ直すあいだも、印を残す
        for (const c of [...line]) if (c.decoy) { line.splice(line.indexOf(c), 1); if (c.t === out.card) c.wilt = true; }
        draw();
      }
      // 通じた (good) か、2回間違えて正しい文を見せるとき。順番の間違いなら、自分の並べ方 (move は動かすカード) も見せる
      function finish(good, move) {
        over = true;
        V.play.parentNode.classList.remove('tight');
        onReact(good ? 'happy' : 'talk', good);
        if (good) V.sound.play('good');
        const whole = h('p.whole', V.whole(s));
        const chant = h('button.quiet', { onclick: () => together(whole, chant) }, icon('mouth'), ja('いっしょに言[い]う'));
        const why = V.viToggle(s.tip, { label: 'Giải thích' });
        const mean2 = V.viToggle(s.vi);
        const next = h('button.main', { onclick: () => { V.voice.stop(); done({ tries, hinted }); } }, ja('つぎへ'), icon('next'));
        panel.classList.add('over', good ? 'good' : 'shown');
        panel.replaceChildren(
          h('p.verdict', { role: 'status' }, ja(good ? '通[つう]じた！' : 'こう言[い]うと、通[つう]じるよ')), whole,
          move ? h('p.mine', h('span', ja('さっき並[なら]べた文[ぶん]')), line.map((c, i) => h(`span.word${move.includes(i) ? '.move' : ''}`, { title: move.includes(i) && '場所がちがう' }, ja(c.t)))) : '',
          h('div.row.tools', V.voice.ready() && h('button.quiet', { onclick: () => speak(0.9) }, icon('sound'), ja('聞[き]く')), chant, mean2.button, why.button),
          mean2.body, why.body, h('div.row', next));
        if (!good) { why.button.click(); }
        if (move) V.play.scrollTop = 0; // 解説を開くと下へ送られるので、2つの文を見比べられる所へ戻す
        next.focus({ preventScroll: true });
        setTimeout(() => speak(0.95), good ? 420 : 100);
      }
      // 言葉を1つずつ光らせて、いっしょに言えるようにする。声は録らない
      function together(whole, button) {
        const words = [...whole.querySelectorAll('.word')], len = s.cards.map((t) => R.kana(t, V.name()).length), total = len.reduce((a, b) => a + b, 0);
        const spoke = speak(0.7), ms = total * (spoke ? 215 : 240) + 300;
        button.classList.add('on');
        let at = spoke ? 150 : 0;
        words.forEach((w, i) => { const span = (len[i] / total) * ms; setTimeout(() => w.classList.add('lit'), at); setTimeout(() => w.classList.remove('lit'), at + span); at += span; });
        setTimeout(() => button.classList.remove('on'), at);
      }

      V.drag(stem, (from, to) => { V.sound.play('pick'); line.splice(to, 0, ...line.splice(from, 1)); draw(); });
      foot.append(h('button.main', { onclick: check }, ja(action)));
      const panel = h('div.board', ask, stem, say, pond, foot);
      draw();
      V.play.replaceChildren(panel);
      V.play.scrollTop = 0;
      ask.firstChild.focus({ preventScroll: true }); // キーボードと読み上げソフトが、問題文から始められるように
    });
  }
  V.board = board;
})(window);
