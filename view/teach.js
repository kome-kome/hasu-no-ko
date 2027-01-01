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
  // 正しい葉 right と、余分な葉 extra を混ぜる。はじめから答えの順にならないようにする
  function mix(right, extra) {
    const cards = shuffle([...right.map((t) => ({ t })), ...extra.map((t) => ({ t, decoy: true }))]);
    if (cards.slice(0, right.length).every((c, i) => c.t === right[i])) cards.push(cards.shift());
    return cards;
  }

  const speak = (s, rate) => V.voice.say(R.plain(R.join(s.cards), V.name()), { rate });
  // 言葉を1つずつ光らせて、いっしょに言えるようにする。声は録らない
  function together(s, whole, button) {
    const words = [...whole.querySelectorAll('.word')], len = s.cards.map((t) => R.kana(t, V.name()).length), total = len.reduce((a, b) => a + b, 0);
    const spoke = speak(s, 0.7), ms = total * (spoke ? 215 : 240) + 300;
    button.classList.add('on');
    let at = spoke ? 150 : 0;
    words.forEach((w, i) => { const span = (len[i] / total) * ms; setTimeout(() => w.classList.add('lit'), at); setTimeout(() => w.classList.remove('lit'), at + span); at += span; });
    setTimeout(() => button.classList.remove('on'), at);
  }

  // 答えの画面。正しい文・声・訳・解説を出す。under は文のすぐ下に出すもの、buttons は最後の行。
  // known: 意味がもう出ているので、訳のボタンは要らない。why: 解説を開いておく。report: 訳の間違いを知らせるリンクを出す
  function answer(panel, s, { good, verdict, note, under, known, why, report, buttons }) {
    V.play.parentNode.classList.remove('tight');
    if (good) V.sound.play('good');
    const whole = h('p.whole', V.whole(s)), mean = !known && V.viToggle(s.vi), tip = V.viToggle(s.tip, { label: 'Giải thích' });
    const chant = h('button.quiet', { onclick: () => together(s, whole, chant) }, icon('mouth'), ja('いっしょに言[い]う'));
    const head = h('p.verdict', { role: 'status', tabindex: '-1' }, ja(verdict));
    panel.className = `board over ${good ? 'good' : 'shown'}`;
    panel.replaceChildren(...[head, note && h('p.why', vi(note)), whole, under,
      h('div.row.tools', V.voice.ready() && h('button.quiet', { onclick: () => speak(s, 0.9) }, icon('sound'), ja('聞[き]く')), chant, mean && mean.button, tip.button),
      mean && mean.body, tip.body, report && V.report(s.id, R.join(s.cards), s.vi, `※ ${s.tip}`), h('div.row', buttons)].flat().filter(Boolean));
    if (why) tip.button.click();
    if (under) V.play.scrollTop = 0; // 解説を開くと下へ送られるので、くらべるものが見える所へ戻す
    (buttons.length > 1 ? head : buttons[0]).focus({ preventScroll: true }); // ボタンが2つなら、どちらかを選んだことにならないように
    setTimeout(() => { if (panel.isConnected) speak(s, 0.95); }, good ? 420 : 100);
  }

  // 葉を並べる所 (茎と池) と、蓮の子の返事。文を並べるときと、漢字の読みを並べるときに使う。line は、並べた葉を前から順に入れたもの
  function tray(cards, names) {
    const line = [], foot = h('div.foot'), say = h('div.react', { 'aria-live': 'polite' });
    const stem = h('div.stem', { 'aria-label': names[0], role: 'group' }), pond = h('div.pond', { 'aria-label': names[1], role: 'group' });
    const leaf = (c, i, onclick) => h(`button.leaf${c.wilt ? '.wilt' : c.move ? '.move' : ''}`, { onclick, disabled: c.wilt, title: c.move && '場所がちがう', style: `--tilt:${((i * 37) % 7) - 3}deg;--wait:${(i * 0.37) % 2}s` }, ja(c.t));
    function draw(focus) {
      stem.replaceChildren(...line.map((c, i) => leaf(c, i, () => { V.sound.play('drop'); line.splice(i, 1); draw('stem'); })));
      if (!line.length) stem.append(h('span.empty', ja('葉[は]をさわって、ここに並[なら]べよう')));
      pond.replaceChildren(...cards.map((c, i) => (line.includes(c) ? h('span.gap', ja(c.t)) : leaf(c, i, () => { V.sound.play('pick'); line.push(c); draw('pond'); }))));
      if (focus) { const b = (focus === 'stem' ? stem : pond).querySelector('button:not(:disabled)') || foot.querySelector('button'); if (b && b.matches && document.activeElement === document.body) b.focus({ preventScroll: true }); }
    }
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
    // 余分な葉を、茎から池へ戻す。t の葉は、しおれて使えなくなる
    const wilt = (t) => { for (const c of [...line]) if (c.decoy) { line.splice(line.indexOf(c), 1); if (c.t === t) c.wilt = true; } };
    V.drag(stem, (from, to) => { V.sound.play('pick'); line.splice(to, 0, ...line.splice(from, 1)); draw(); });
    draw();
    return { line, parts: [stem, say, pond, foot], foot, draw, react, wilt };
  }

  // onReact(mood) で、舞台の蓮の子の顔を変える。終わると {tries, hinted} を返す。
  // ear は、聞いて並べるときに、声を聞くところを作るもの。「今は聞けない」なら {mute: true} を返す。shown なら、意味をはじめから見せる
  function board(s, { want, action, onReact, ear, shown }) {
    return new Promise((done) => {
      let tries = 0, hinted = false, over = false;
      const { line, parts, foot, draw, react, wilt } = tray(mix(s.cards, s.decoys.map((d) => d.t)), ['並べた言葉', '言葉のカード']);
      const mean = V.viToggle(want[1] ? `${want[1]}\n→ ${s.vi}` : s.vi, { onshow: () => { if (!over && !tries) hinted = true; } });
      const ask = h('div.want', h('p', { tabindex: '-1' }, ja(want[0])), mean.button, mean.body);
      if (shown) mean.button.click();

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
        wilt(out.card);
        draw();
      }
      // 通じた (good) か、2回間違えて正しい文を見せるとき。順番の間違いなら、自分の並べ方 (move は動かすカード) も見せる
      function finish(good, move) {
        over = true;
        onReact(good ? 'happy' : 'talk', good);
        answer(panel, s, {
          good, verdict: good ? '通[つう]じた！' : 'こう言[い]うと、通[つう]じるよ', why: !good,
          under: move && h('p.mine', h('span', ja('さっき並[なら]べた文[ぶん]')), line.map((c, i) => h(`span.word${move.includes(i) ? '.move' : ''}`, { title: move.includes(i) && '場所がちがう' }, ja(c.t)))),
          buttons: [h('button.main', { onclick: () => { V.voice.stop(); done({ tries, hinted }); } }, ja('つぎへ'), icon('next'))],
        });
      }

      foot.append(h('button.main', { onclick: check }, ja(action)));
      const small = (on) => V.play.parentNode.classList.toggle('tight', on); // 聞くところや、開いた意味のぶん、はじめから絵を小さくして、葉が全部見えるようにする
      const panel = h('div.board', ask, ear && ear(() => { small(false); done({ mute: true }); }), parts);
      if (ear || shown) small(true);
      V.play.replaceChildren(panel);
      V.play.scrollTop = 0;
      ask.firstChild.focus({ preventScroll: true }); // キーボードと読み上げソフトが、問題文から始められるように
    });
  }
  Object.assign(V, { board, tray, mix, answer, speak });
})(window);
