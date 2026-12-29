// 文字の書き方。漢字[かんじ] でふりがな、{name} で、遊ぶ人が付けた名前。
(function (root) {
  'use strict';
  const R = root.Rules = root.Rules || {};
  const RUBY = /([一-龠々]+)\[([ぁ-んー]+)\]/g;

  // [{t:'漢字', r:'かんじ'}, {t:'かな'}] に分ける
  function parse(src, name = '') {
    const out = [], text = src.split('{name}').join('\u0000');
    let at = 0;
    const plainPart = (s) => { if (s) out.push({ t: s.split('\u0000').join(name) }); };
    for (const m of text.matchAll(RUBY)) {
      plainPart(text.slice(at, m.index));
      out.push({ t: m[1], r: m[2] });
      at = m.index + m[0].length;
    }
    plainPart(text.slice(at));
    return out;
  }
  const plain = (src, name) => parse(src, name).map((p) => p.t).join('');
  const kana = (src, name) => parse(src, name).map((p) => p.r || p.t).join('');
  const bare = (src) => src.replace(RUBY, '').match(/[一-龠々]+/g) || []; // ふりがなの無い漢字

  // カードをつないで1文にする。終わりの印が無ければ「。」を足す
  function join(cards) {
    const s = cards.join('');
    return /[。！？…]$/.test(s) ? s : `${s}。`;
  }
  Object.assign(R, { parse, plain, kana, bare, join });
})(typeof window !== 'undefined' ? window : globalThis);
