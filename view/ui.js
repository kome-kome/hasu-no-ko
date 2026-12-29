// 画面を組み立てる道具。文字は必ず要素として入れ、HTML としては読ませない (付けた名前が混ざるため)。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules;

  // h('button.main', {onclick}, '文字', 要素…)
  function h(spec, attrs, ...kids) {
    const [tag, ...cls] = spec.split('.'), el = document.createElement(tag || 'div');
    if (cls.length) el.className = cls.join(' ');
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'svg') el.innerHTML = v; // 自分で描いた絵だけを渡す
      else el.setAttribute(k, v === true ? '' : v);
    }
    if (tag === 'button' && !el.hasAttribute('type')) el.type = 'button';
    for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
    return el;
  }
  // ふりがな付きの日本語
  function ja(src) {
    const f = h('span.ja', { lang: 'ja' });
    for (const p of R.parse(src, V.name().replace(/ /g, '\u00a0'))) f.append(p.r ? h('ruby', p.t, h('rt', p.r)) : p.t);
    return f;
  }
  // できあがった文。行がカードの切れ目でだけ変わるように、カードごとに包む
  const whole = (s) => s.cards.map((t, i) => h('span.word', ja(i === s.cards.length - 1 ? R.join([t]) : t)));
  const vi = (src) => h('span.vi', { lang: 'vi' }, src.split('{name}').join(V.name()));
  const icon = (id) => h('span.ic', { svg: V.ICON[id] });
  const iconButton = (id, label, onclick, cls = '') => h(`button.round${cls}`, { onclick, 'aria-label': label, title: label }, icon(id));

  // ベトナム語を出し入れするボタン。見たことを onshow で知らせる
  function viToggle(text, { onshow, label = 'Tiếng Việt' } = {}) {
    const body = h('p.vi-body', { hidden: true, 'aria-live': 'polite' }, vi(text));
    const button = h('button.vi-button', { lang: 'vi', 'aria-expanded': 'false', onclick: () => {
      body.hidden = !body.hidden;
      button.setAttribute('aria-expanded', String(!body.hidden));
      if (body.hidden) return;
      body.scrollIntoView({ block: 'nearest' }); // 下に隠れて、何も起きないように見えるのを防ぐ
      if (onshow) onshow();
    } }, label);
    return { button, body };
  }

  // 画面の上半分の絵。町の人と蓮の子が立つ
  function stage({ bg, who, mood = 'calm' }) {
    const guest = h('div.guest', { svg: V.cast(who) }), child = h('div.child');
    const el = h('div.stage', h('div.back', { svg: V.place(bg) }), guest, child);
    const set = (m) => { child.innerHTML = V.hasu({ stage: R.stageOf(V.save), mood: m }); };
    set(mood);
    el.classList.toggle('alone', !who);
    return {
      el, mood: set,
      scene: (id) => { el.querySelector('.back').innerHTML = V.place(id); },
      guest: (id) => { guest.innerHTML = V.cast(id); el.classList.toggle('alone', !id); },
      speaker: (id) => { guest.classList.toggle('talking', !!id && id !== 'me'); child.classList.toggle('talking', id === 'me'); },
      cheer: () => { child.classList.remove('cheer'); void child.offsetWidth; child.classList.add('cheer'); },
    };
  }

  // 重ねて出す小さな画面。閉じるまで待つ
  function sheet(title, body, buttons) {
    return new Promise((done) => {
      const box = h('dialog.sheet', { 'aria-label': title ? R.plain(title, V.name()) : 'お知らせ' }, title && h('h2', ja(title)), body);
      const close = (v) => { box.close(); box.remove(); done(v); };
      box.append(h('div.row', buttons.map(([label, value, cls = 'quiet']) => h(`button.${cls}`, { onclick: () => close(value) }, typeof label === 'string' ? ja(label) : label))));
      box.addEventListener('cancel', (e) => { e.preventDefault(); close(null); });
      document.body.append(box);
      box.showModal();
    });
  }
  Object.assign(V, { h, ja, vi, whole, icon, iconButton, viToggle, stage, sheet });
})(window);
