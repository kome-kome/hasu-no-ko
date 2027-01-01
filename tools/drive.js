// 確認用: ブラウザのコンソールで読み込んで使う。遊ぶ人の代わりに、せりふを送り、カードを並べる。
// Drive.go(n) は n 問だけ正しく答える。Drive.keiko('N5-b01', [3]) は、けいこを、4問目だけ間違えて終える。Drive.wrong() はいまの問題をわざと間違える。
(function (root) {
  'use strict';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (q) => document.querySelector(q), R = root.Rules;
  const text = (el) => { const c = el.cloneNode(true); c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent.replace(/\u00a0/g, ' '); };
  const now = () => (['morning', 'drill'].includes(root.View.at) ? root.Data.byId[Drive.id] : R.questionAt(root.View.save)), plain = (t) => R.plain(t, root.View.name());
  const pick = (t) => { const b = [...document.querySelectorAll('.pond button.leaf:not(:disabled)')].find((x) => text(x) === plain(t)); if (!b) throw new Error(`カードが無い: ${plain(t)}`); b.click(); };
  const clear = () => { let b; while ((b = $('.stem button.leaf'))) b.click(); };
  // せりふを送って、カードの画面まで進む。話が終わったら false
  async function reach() { for (let i = 0; i < 60; i++) { if ($('.pond, .picks, .say')) return true; if ($('.talk.end') || $('.room')) return false; const b = $('dialog .main') || $('.play .main'); if (b) b.click(); await wait(10); } throw new Error('進まない'); }
  async function wrong() { if (!(await reach())) return null; const s = now(); clear(); if ($('.leaf.wilt')) [s.cards.at(-1), ...s.cards.slice(0, -1)].forEach(pick); else { pick(s.decoys[0].t); s.cards.slice(1).forEach(pick); } $('.foot .main').click(); await wait(10); return s.id; }
  async function right() { if (!(await reach())) return null; const s = now(); clear(); s.cards.forEach(pick); $('.foot .main').click(); await wait(10); if (!$('.board.good')) throw new Error(`通じない: ${s.id}`); return s.id; }
  async function go(n) { const out = []; for (let i = 0; i < n; i++) { const id = await right(); if (!id) break; out.push(id); $('.board .main').click(); await wait(10); } return out; }
  // 朝のひとことの1問。どの形でも答える。bad なら、わざと間違える。答えた形を返す
  async function remember(bad) {
    await reach();
    if ($('.picks')) { const vi = root.View.vi(now().vi).textContent; [...document.querySelectorAll('.pick')].find((b) => (b.textContent === vi) !== bad).click(); await wait(10); $('.board .main').click(); await wait(10); return 'mean'; }
    if ($('.say')) { $('.foot .main').click(); await wait(10); $(bad ? '.yet' : '.board .main').click(); await wait(10); return 'say'; }
    const form = $('.listen') ? 'hear' : 'line'; if (bad) await wrong(); await right(); $('.board .main').click(); await wait(10); return form;
  }
  // 漢字の読みを1つ答える。bad なら、1回わざと間違える。{t, r} を返す
  async function read(ids, bad) {
    const t = $('.asked').firstChild.textContent, r = ids.flatMap((id) => root.Data.byId[id].cards.flatMap((c) => R.parse(c))).find((p) => p.t === t && p.r && p.r.length > 1).r, leaves = R.leavesOf(r);
    if (bad) { leaves.slice(1).forEach(pick); [...document.querySelectorAll('.pond button.leaf')].find((b) => !leaves.includes(text(b))).click(); $('.foot .main').click(); await wait(10); clear(); }
    leaves.forEach(pick); $('.foot .main').click(); await wait(10); if (!$('.board.good')) throw new Error(`読めない: ${t}[${r}]`);
    $('.board .main').click(); await wait(10); return { t, r };
  }
  // 部屋から、朝のひとことを rounds 回ぶん (1回3文)。miss に入れた番目 (0から) は、わざと間違える。残りがあれば、続けるかを聞く画面で止まる。[番号, 形] を返す。漢字の読みは Drive.kanji に入れる
  async function morning(miss = [], rounds = 1) {
    const out = []; Drive.kanji = []; $('.play .main').click();
    for (let r = 0; r < rounds; r++) {
      const set = R.morningSet(root.View.save, root.View.today()); if (r) { $('dialog .main').click(); await wait(10); }
      for (const { id } of set) { Drive.id = id; out.push([id, await remember(miss.includes(out.length))]); }
      while ($('.asked')) Drive.kanji.push(await read(set.map((x) => x.id), miss.includes(r * 3)));
    }
    return out;
  }
  // けいこの1まとまりを、最後まで解く。miss に入れた番目 (0から) は、わざと間違える。[番号, 形] を返す
  async function keiko(unit, miss = []) {
    const out = [], u = R.unitOf(unit), set = R.lesson(root.View.save, u); root.View.go('drill', u);
    for (const [i, { id, form }] of set.entries()) {
      Drive.id = id; const bad = miss.includes(i); await wait(10);
      if (form === 'fill') {
        const s = now(), all = [...document.querySelectorAll('.pick')], names = all.map(text); if (all.length !== 4 || !$('.hole')) throw new Error(`穴うめでない: ${id}`);
        all[names.indexOf(plain(bad ? s.others[0] : s.cards[s.blank]))].click(); await wait(10); if (!!$('.board.good') === bad) throw new Error(`正誤がちがう: ${id}`);
      } else { if (bad) await wrong(); await right(); }
      $('.board .main').click(); await wait(10); out.push([id, form]);
    }
    if (!$('.talk.end')) throw new Error('終わらない'); return out;
  }
  const Drive = { reach, wrong, right, go, remember, read, morning, keiko };
  root.Drive = Drive;
})(window);
