// 確認用: ブラウザのコンソールで読み込んで使う。遊ぶ人の代わりに、せりふを送り、カードを並べる。
// Drive.go(n) は n 問だけ正しく答える。Drive.wrong() はいまの問題をわざと間違える。
(function (root) {
  'use strict';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (q) => document.querySelector(q), R = root.Rules;
  const text = (el) => { const c = el.cloneNode(true); c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent.replace(/\u00a0/g, ' '); };
  const now = () => (root.View.save.at ? R.questionAt(root.View.save) : root.Data.byId[Drive.id]), plain = (t) => R.plain(t, root.View.name());
  const pick = (t) => { const b = [...document.querySelectorAll('.pond button.leaf:not(:disabled)')].find((x) => text(x) === plain(t)); if (!b) throw new Error(`カードが無い: ${plain(t)}`); b.click(); };
  const clear = () => { let b; while ((b = $('.stem button.leaf'))) b.click(); };
  // せりふを送って、カードの画面まで進む。話が終わったら false
  async function reach() { for (let i = 0; i < 60; i++) { if ($('.pond')) return true; if ($('.talk.end') || $('.room')) return false; const b = $('dialog .main') || $('.play .main'); if (b) b.click(); await wait(10); } throw new Error('進まない'); }
  async function wrong() { if (!(await reach())) return null; const s = now(); clear(); if ($('.leaf.wilt')) [s.cards.at(-1), ...s.cards.slice(0, -1)].forEach(pick); else { pick(s.decoys[0].t); s.cards.slice(1).forEach(pick); } $('.foot .main').click(); await wait(10); return s.id; }
  async function right() { if (!(await reach())) return null; const s = now(); clear(); s.cards.forEach(pick); $('.foot .main').click(); await wait(10); if (!$('.board.good')) throw new Error(`通じない: ${s.id}`); return s.id; }
  async function go(n) { const out = []; for (let i = 0; i < n; i++) { const id = await right(); if (!id) break; out.push(id); $('.board .main').click(); await wait(10); } return out; }
  // 部屋から、朝のひとことを rounds 回ぶん (1回3文)。miss に入れた番目 (0から) は、わざと間違える。残りがあれば、続けるかを聞く画面で止まる
  async function morning(miss = [], rounds = 1) {
    const out = []; $('.play .main').click();
    for (let r = 0; r < rounds; r++) {
      const ids = R.dueToday(root.View.save, root.View.today()); if (r) { $('dialog .main').click(); await wait(10); }
      for (const id of ids) { Drive.id = id; if (miss.includes(out.length)) await wrong(); await right(); $('.board .main').click(); await wait(10); out.push(id); }
    }
    return out;
  }
  const Drive = { reach, wrong, right, go, morning };
  root.Drive = Drive;
})(window);
