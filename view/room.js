// はじめの画面と、蓮の子の部屋。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  const { h, ja, vi, icon } = V;

  // はじめて開いたとき: 追加の案内 → 名前
  function start() {
    const child = h('div.hello', { svg: V.hasu({ mood: 'shy' }) });
    const title = h('h1.title', h('span', 'はすの子と'), h('span', 'ことば'));
    const body = h('div.play');
    const naming = () => {
      const input = h('input', { type: 'text', id: 'name', maxlength: R.NAME_MAX, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' });
      const error = h('p.error', { id: 'name-error', 'aria-live': 'polite' });
      input.setAttribute('aria-describedby', 'name-error');
      const form = h('form.talk', { onsubmit: (e) => {
        e.preventDefault();
        const name = R.cleanName(input.value);
        if (!name) { error.replaceChildren(ja('名前[なまえ]を入[い]れてね。 '), vi('Hãy nhập tên nhé.')); input.focus(); return; }
        V.save = R.newSave(name);
        R.startEp(V.save, 0);
        V.store();
        V.apply();
        V.go('scene');
      } },
      h('p.words', ja('この子[こ]に、名前[なまえ]を付[つ]けてください。')), h('p', vi('Hãy đặt tên cho bé sen này.')),
      h('label', { for: 'name' }, ja(`名前[なまえ] (${R.NAME_MAX}文字[もじ]まで)`), ' ', vi(`Tên (tối đa ${R.NAME_MAX} ký tự)`)), input, error,
      h('div.row', h('button.main', { type: 'submit' }, ja('はじめる'), icon('next'))),
      h('div.row', h('button.link', { type: 'button', onclick: () => V.transfer(true) }, ja('前[まえ]の記録[きろく]がある人[ひと]'))));
      body.replaceChildren(form);
    };
    const first = () => body.replaceChildren(h('div.talk',
      h('p.words', ja(V.install.inside ? 'Safari か Chrome で開[ひら]くと、記録[きろく]がなくなりません。' : 'ホーム画面[がめん]に追加[ついか]してから、はじめよう。')),
      h('p', vi(V.install.inside ? 'Hãy mở bằng Safari hoặc Chrome để không bị mất dữ liệu.' : 'Hãy thêm vào màn hình chính rồi bắt đầu. Có thể chơi cả khi không có mạng.')),
      V.install.guide(), h('div.row', V.install.quick(), h('button.quiet', { onclick: naming }, ja('このまま はじめる')))));
    V.show(h('main.start', h('div.cover', h('div.back', { svg: V.place('park') }), title, child), body));
    if (V.install.phone && !V.install.added()) first(); else naming();
  }

  function room() {
    const save = V.save, due = R.dueToday(save, V.today()).length, doneAll = save.done >= D.eps.length;
    const st = V.stage({ bg: 'room', who: '', mood: 'calm' });
    const known = Object.keys(save.words).filter((id) => D.byId[id]);
    const bubble = h('p.bubble', { 'aria-live': 'polite' }, ja(due ? 'おはよう。教[おし]えてもらった言[い]い方[かた]、ちょっと忘[わす]れちゃった……。' : known.length ? 'さわると、おぼえた言葉[ことば]を話[はな]すよ。' : 'はじめまして……。'));
    let last = '';
    const chat = h('button.poke', { 'aria-label': `${save.name}に話しかける`, onclick: () => {
      if (!known.length) return;
      const pool = known.filter((id) => id !== last), id = (pool.length ? pool : known)[Math.floor(Math.random() * (pool.length || known.length))], s = D.byId[id];
      last = id;
      st.mood('talk'); st.cheer();
      bubble.replaceChildren(ja(R.join(s.cards)));
      V.voice.say(R.plain(R.join(s.cards), save.name));
    } });
    st.el.append(bubble, chat);

    const next = R.nextEp(save), going = save.at;
    const main = going
      ? h('button.main', { onclick: () => V.go('scene') }, ja(`${going.ep + 1}話[わ]の つづき`), icon('next'))
      : h('button.main', { onclick: () => { R.startEp(save, doneAll ? 0 : next); V.store(); V.go('scene'); } }, ja(doneAll ? '1話[わ]から、今[いま]の言[い]い方[かた]で' : `${next + 1}話[わ]を はじめる`), icon('next'));
    const eps = h('ol.eps', D.eps.map((ep, i) => {
      const open = i <= save.done, again = i < save.done;
      return h('li', h(`button.ep${again ? '.done' : ''}`, { disabled: !open, onclick: async () => {
        if (going && going.ep !== i && !(await V.sheet('とちゅうの話[はなし]は、はじめからになるよ。いい？', h('p', vi('Truyện đang đọc dở sẽ bắt đầu lại từ đầu. Bạn đồng ý không?')), [['やめる', false], ['はじめる', true, 'main']]))) return;
        if (!going || going.ep !== i) { R.startEp(save, i); V.store(); }
        V.go('scene');
      } }, h('span.no', String(i + 1)), h('span.t', ja(open ? ep.title : 'まだ ひみつ'), open && h('small', vi(ep.vi))), again && icon('check')));
    }));
    V.play = h('div.play', h('div.talk',
      due ? h('div.row.first', h('button.main', { onclick: () => V.go('morning') }, ja(`朝[あさ]のひとこと (${due}文[ぶん])`), icon('next'))) : null,
      h(`div.row.first${due ? '.second' : ''}`, main), eps));
    if (due) main.className = 'quiet';
    V.show(h('main.scene.room', h('header.bar', h('div.where', h('span', save.name)), V.iconButton('book', 'ことば帳', () => V.go('book')), V.iconButton('gear', '設定', () => V.go('settings'))), st.el, V.play));
  }
  V.screens = { ...(V.screens || {}), start, room };
})(window);
