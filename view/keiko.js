// けいこ。まとまりの一覧と、10問の練習。物語とは別に、段ごとの文法と言葉を練習する。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  const { h, ja, vi, icon } = V;
  let run = 0; // 画面を離れたら、前の流れを止める
  let seen = null; // 一覧で見ていた段。練習から戻ったとき、同じ段を開く

  const KINDS = [['b', '文法[ぶんぽう]', 'Ngữ pháp'], ['k', '言葉[ことば]', 'Từ vựng']];
  const nameOf = (u) => (u.title ? ja(u.title) : u.items.map((g, i) => h('span', ja(g), i < u.items.length - 1 && '、'))); // 1つの文法の途中では、行を変えない
  const open = (u) => { seen = u.lv; V.go('drill', u); };

  function keiko() {
    run += 1;
    const save = V.save, has = R.LEVELS.map((_, lv) => lv).filter((lv) => D.units.some((u) => u.lv === lv)), body = h('div.units');
    const tabs = h('div.row.tabs', { role: 'group', 'aria-label': '段' }, has.map((lv) => h('button.quiet.small', { onclick: () => draw(lv), 'data-lv': String(lv) }, R.LEVELS[lv].name)));
    const row = (u) => {
      const best = save.keiko[u.id];
      return h('li', h(`button.ep.unit${best === undefined ? '' : '.done'}`, { onclick: () => open(u) },
        h('span.no', String(u.no)), h('span.t.names', nameOf(u), u.vi && h('small', vi(u.vi))), best !== undefined && h('span.score', { 'aria-label': `いちばん良い点 10問のうち${best}問` }, `${best} / 10`)));
    };
    function draw(lv) {
      seen = lv;
      for (const b of tabs.children) b.setAttribute('aria-pressed', String(Number(b.dataset.lv) === lv));
      body.replaceChildren(...KINDS.map(([kind, j, v]) => [D.units.filter((u) => u.lv === lv && u.kind === kind), j, v]).filter(([list]) => list.length)
        .map(([list, j, v]) => h('section', h('h2', ja(j), vi(v), h('span.lv', `${list.filter((u) => u.id in save.keiko).length} / ${list.length}`)), h('ol.eps', list.map(row)))));
    }
    V.page('ことばのけいこ',
      h('div', h('p', ja('1つが10問[もん]です。間違[まちが]えた文[ぶん]は、次[つぎ]の日[ひ]から「朝[あさ]のひとこと」に出[で]ます。')), h('p.note', vi('Mỗi bài có 10 câu. Câu nào sai sẽ được ôn lại từ ngày hôm sau.'))), tabs, body);
    draw(has.includes(seen) ? seen : has.includes(save.lv) ? save.lv : has[0]);
  }

  async function drill(u) {
    const mine = ++run, save = V.save, missed = [];
    const st = V.stage({ bg: 'room', who: '' }), where = h('div.where'), onReact = (m, good) => { st.mood(m); if (good) st.cheer(); };
    V.frame(st, [V.iconButton('back', '一覧へもどる', () => { V.voice.stop(); V.go('keiko'); }), where]);
    for (const [i, { id, form }] of R.lesson(save, u).entries()) {
      const s = D.byId[id];
      where.replaceChildren(h('span', ja(`けいこ ${R.LEVELS[u.lv].name}　${i + 1} / ${u.ids.length}`)), V.buds(i));
      st.mood('puzzled');
      const r = form === 'fill' ? await V.quiz.fill(s, { onReact }) : await V.board(s, { want: s.want, action: 'これで どう？', onReact, shown: true });
      if (mine !== run) return;
      if (r.tries > 1) missed.push(id);
      R.practiced(save, id, V.today(), r.tries > 1); // とちゅうでやめても、間違えた文は残るように、1問ごとに書く
      V.store();
    }
    result(u, missed, st);
  }

  function result(u, missed, st) {
    const save = V.save, right = u.ids.length - missed.length, next = R.nextUnit(u), all = !missed.length;
    R.finished(save, u, right);
    V.store();
    st.mood('happy'); st.cheer();
    V.sound.play('bloom');
    V.frame(st, [V.iconButton('back', '一覧へもどる', () => V.go('keiko')), h('div.where', h('span', ja('けいこ おわり')))]);
    V.play.append(h('div.talk.end',
      h('h1', ja(`10問[もん]のうち ${right}問[もん]、通[つう]じた！`)),
      h('p', ja(all ? 'ぜんぶ通[つう]じた！ すごい！' : '間違[まちが]えた文[ぶん]は、明日[あした]の「朝[あさ]のひとこと」で、もう一度[いちど]出[で]るよ。')),
      h('p.note', vi(all ? 'Đúng hết rồi! Giỏi quá!' : 'Những câu sai sẽ xuất hiện lại trong phần ôn tập từ ngày mai.')),
      !all && h('ul.lines', missed.map((id) => V.wordRow(D.byId[id]))),
      h('div.row', next && h('button.main', { onclick: () => open(next) }, ja('つぎのけいこ'), icon('next')), h('button.quiet', { onclick: () => open(u) }, ja('もう一度[いちど]')), h(`button.${next ? 'quiet' : 'main'}`, { onclick: () => V.go('keiko') }, ja('一覧[いちらん]へ')))));
  }
  V.screens = { ...(V.screens || {}), keiko, drill };
})(window);
