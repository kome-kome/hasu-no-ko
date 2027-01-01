// 池と暦。教えた1文が1つの花になり、思い出すたびに育つ。ことば帳の上に置く。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  const { h, ja, vi } = V;

  const STAGES = [['葉[は]', 'Lá'], ['つぼみ', 'Nụ'], ['咲[さ]きかけ', 'Hé nở'], ['満開[まんかい]', 'Nở rộ']];
  const SLEEPY = ['ねむそう', 'Buồn ngủ'];
  const PAD = '<path d="M100 150L146 118C172 128 188 142 188 156C188 178 150 192 100 192C50 192 12 178 12 156C12 134 50 118 100 118C112 118 122 119 132 121Z" fill="#A9D08A" stroke="#3E6B38" stroke-width="6" stroke-linejoin="round"/>';
  const ZZZ = '<path d="M150 22H178L150 52H178" fill="none" stroke="#12403f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
  // 花1つの絵。ねむそうな花は、どの段でも閉じた形にする (育った段は減らない)
  const flower = (stage, sleepy) => `<svg viewBox="0 0 200 200" aria-hidden="true">${PAD}${stage ? `<g transform="translate(0 66)">${V.blossom(sleepy ? 0 : stage - 1, sleepy)}</g>` : ''}${sleepy ? ZZZ : ''}</svg>`;

  // けいこの文は数が多いので、覚え中のもの (間違えた文) だけを浮かべる
  const wordsAt = (save, lv) => Object.values(D.byId).filter((s) => s.lv === lv && (!s.unit || save.words[s.id])).map((s) => ({ s, w: save.words[s.id] }));
  // はじめに見せる段。今の段に花が無ければ、花がいちばん多い段
  function firstLevel(save) {
    const count = R.LEVELS.map((_, lv) => wordsAt(save, lv).filter((x) => x.w).length);
    return count[save.lv] ? save.lv : count.indexOf(Math.max(...count));
  }

  function pond() {
    const save = V.save, today = V.today(), has = R.LEVELS.map((_, lv) => lv).filter((lv) => wordsAt(save, lv).some((x) => x.w));
    const score = h('p.now'), water = h('div.water', { role: 'group', 'aria-label': '池の花' }), picked = h('div.picked', { 'aria-live': 'polite' });
    const tabs = has.length > 1 && h('div.row.tabs', { role: 'group', 'aria-label': '段' }, has.map((lv) => h('button.quiet.small', { onclick: () => draw(lv), 'data-lv': String(lv) }, R.LEVELS[lv].name)));

    function show(s, stage, sleepy, button) {
      water.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      picked.replaceChildren(
        h('p.stage-name', h('b', ja(STAGES[stage][0])), ' ', vi(STAGES[stage][1]), sleepy && h('span', ja('。ねむそう。「朝[あさ]のひとこと」で思[おも]い出[だ]すと、起[お]きるよ。'), ' ', vi('Hoa đang buồn ngủ. Nhớ lại câu này thì hoa sẽ thức dậy.'))),
        h('ul.lines', V.wordRow(s)));
      V.speak(s, 0.95);
      picked.scrollIntoView({ block: 'nearest' });
    }
    function draw(lv) {
      const all = wordsAt(save, lv);
      if (tabs) for (const b of tabs.children) b.setAttribute('aria-pressed', String(Number(b.dataset.lv) === lv));
      score.replaceChildren(ja(`${R.LEVELS[lv].name}　満開[まんかい] ${all.filter((x) => x.w && R.bloomOf(x.w) === 3).length} / ${all.length}`), h('small', vi('Mỗi câu đã dạy là một bông sen. Mỗi lần nhớ được câu, hoa sẽ lớn lên.')));
      water.replaceChildren(...all.map(({ s, w }, i) => {
        const style = `--x:${((i * 29) % 9) - 4}px;--y:${((i * 17) % 11) - 5}px`; // まっすぐ並ばないように、少しずらす
        if (!w) return h('i.spot', { style });
        const stage = R.bloomOf(w), sleepy = R.isSleepy(w, today);
        const b = h('button.spot', { style, 'aria-pressed': 'false', 'aria-label': `${R.plain(R.join(s.cards), V.name())} ${R.plain(STAGES[stage][0])}${sleepy ? '、ねむそう' : ''}`, svg: flower(stage, sleepy), onclick: () => show(s, stage, sleepy, b) });
        return b;
      }));
      picked.replaceChildren(h('p.note', ja('花[はな]をさわると、その文[ぶん]が聞[き]けるよ。'), ' ', vi('Chạm vào hoa để nghe câu đó.')));
    }
    draw(firstLevel(save));
    const key = ([j, v], svg) => h('li', h('span.key', { svg }), h('span', ja(j), vi(v)));
    return h('section', h('h2', ja('{name}の池[いけ]')), score, tabs, water, picked,
      h('ul.legend', STAGES.map((n, i) => key(n, flower(i, false))), key(SLEEPY, flower(3, true))));
  }

  // 今月の暦。開いた日に印を付ける。休んだ日のことは、何も言わない
  function calendar() {
    const save = V.save, today = V.today(), month = today.slice(0, 7), [y, m] = month.split('-').map(Number), came = R.cameDays(save, month);
    const head = ['日[にち]', '月[げつ]', '火[か]', '水[すい]', '木[もく]', '金[きん]', '土[ど]'], blank = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate();
    return h('section', h('h2', ja(`開[ひら]いた日[ひ]　合計[ごうけい] ${R.cameCount(save)}日[にち]`)), h('p.note', vi('Tổng số ngày bạn đã mở trò chơi')),
      h('p.month', ja(`${y}年[ねん] ${m}月[がつ]`)),
      h('div.cal', { role: 'img', 'aria-label': `${m}月に開いた日: ${came.join('、')}日` }, head.map((d) => h('b', ja(d))), Array.from({ length: blank }, () => h('i')),
        Array.from({ length: last }, (_, i) => h(`span${came.includes(i + 1) ? '.came' : ''}${Number(today.slice(8)) === i + 1 ? '.today' : ''}`, String(i + 1)))));
  }

  // 朝のひとことの終わりに見せる、今日育った花。grown は [文の番号, …]
  // 花が多いと下が隠れるので、文を先に置く
  const grown = (ids) => h('div.grown', h('p', ja(`池[いけ]の花[はな]が、${ids.length}輪[りん]育[そだ]ったよ。`), ' ', vi(`${ids.length} bông sen trong ao đã lớn lên.`)),
    h('div.row', ids.map((id) => h('span.key', { svg: flower(R.bloomOf(V.save.words[id]), false) }))));
  Object.assign(V, { flower, pond, calendar, grown });
})(window);
