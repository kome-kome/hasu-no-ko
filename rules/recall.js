// 朝のひとこと。教えた文を、1日・3日・7日・14日・30日あけて思い出す。思い出すたびに、手がかりが減っていく。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const GAPS = [1, 3, 7, 14, 30], PER_ROUND = 3;
  // 何回目の復習かで決まる形: 並べる / 聞いて意味を選ぶ / 聞いて並べる / 見ないで言う
  const FORMS = ['line', 'mean', 'hear', 'say', 'say'];

  const pad = (n) => String(n).padStart(2, '0');
  const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function addDays(day, n) {
    const [y, m, d] = day.split('-').map(Number);
    return dayOf(new Date(y, m - 1, d + n));
  }
  const dayNo = (day) => Date.parse(`${day}T00:00:00Z`) / 864e5; // 日付を、1日に1つ増える数にする

  // 教えた文を覚える。すでに覚えた文を教え直したときは、間違えた場合だけ予定を戻す
  // top は、いちばん進んだ所。間違えて step が戻っても、減らない
  function learned(save, id, day, missed) {
    const old = save.words[id];
    if (old && !missed) return;
    save.words[id] = { step: 0, top: old ? old.top : 0, due: addDays(day, GAPS[0]), miss: missed ? 1 : 0 };
  }
  function recalled(save, id, day, ok) {
    const w = save.words[id];
    w.step = ok ? w.step + 1 : 0;
    w.top = Math.max(w.top, w.step);
    w.miss = ok ? 0 : 1;
    w.due = w.step < GAPS.length ? addDays(day, GAPS[w.step]) : null; // 30日後も言えたら、予定はおしまい
  }
  // 今日までに思い出したい文を、全部。間違えた文が先、次に予定の早い順
  const dueAll = (save, day) => Object.entries(save.words)
    .filter(([id, w]) => D.byId[id] && w.due && w.due <= day)
    .sort(([, a], [, b]) => b.miss - a.miss || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map(([id]) => id);
  // そのうちの、1回ぶん。答えた文の予定は必ず次の日より先になるので、続けても同じ日に2度は出ない
  const dueToday = (save, day) => dueAll(save, day).slice(0, PER_ROUND);

  // 1回ぶんの問題 [{id, form, extra}]。その日の1回目は、予定の文が足りなければ、おさらい (extra) でうめる。
  // おさらいは、予定を動かさない。日付で順ぐりに選ぶので、予定の無い日が続いても、毎日ちがう文になる
  function morningSet(save, day) {
    const set = dueToday(save, day).map((id) => ({ id, form: FORMS[save.words[id].step], extra: false }));
    if (save.morning === day) return set;
    const touched = (w) => w.due === addDays(day, GAPS[w.step]); // 今日教えたか、今日思い出した文
    const rest = Object.entries(save.words).filter(([id, w]) => D.byId[id] && !set.some((q) => q.id === id) && !touched(w));
    const need = Math.min(PER_ROUND - set.length, rest.length), no = dayNo(day);
    for (let i = 0; i < need; i++) {
      const [id, w] = rest[(no * PER_ROUND + i) % rest.length];
      set.push({ id, form: FORMS[Math.min(1 + (no + i) % PER_ROUND, w.step)], extra: true }); // まだ通っていない難しい形は、出さない
    }
    return set;
  }

  // 意味を選ぶ問題の、選ぶもの [{vi, right}]。同じ段の、別の場面の訳を2つ混ぜる。訳が似ている文は使わない
  const split = new Map(); // 同じ訳を何度もくらべるので、分けた結果を取っておく
  const wordsOf = (vi) => { if (!split.has(vi)) split.set(vi, new Set(vi.toLowerCase().match(/[\p{L}\d]+/gu))); return split.get(vi); };
  function alike(a, b) {
    const x = wordsOf(a), y = wordsOf(b), both = [...x].filter((w) => y.has(w)).length;
    return both / (x.size + y.size - both) >= 0.5;
  }
  function choices(s, random = Math.random) {
    const pool = Object.values(D.byId).filter((o) => o.lv === s.lv && o.at !== s.at && !alike(o.vi, s.vi)), out = [{ vi: s.vi, right: true }];
    while (out.length < 3) {
      const o = pool.splice(Math.floor(random() * pool.length), 1)[0];
      if (out.every((c) => c.vi !== o.vi)) out.push({ vi: o.vi, right: false });
    }
    out.splice(Math.floor(random() * 3), 0, out.shift()); // 正しい訳の場所を、ばらばらにする
    return out;
  }

  // 開いた日を残す。1か月を1つの数にして、1日なら1、2日なら2、3日なら4…を足す (引き継ぎコードを長くしないため)
  function came(save, day) {
    const month = day.slice(0, 7), had = save.days[month] || 0;
    save.days[month] = had | 1 << Number(day.slice(8)) - 1;
    return save.days[month] !== had; // はじめて開いた日なら true
  }
  const cameDays = (save, month) => Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => (save.days[month] || 0) >> d - 1 & 1);
  const cameCount = (save) => Object.keys(save.days).reduce((n, month) => n + cameDays(save, month).length, 0);

  // 池の花。0 葉, 1 つぼみ, 2 咲きかけ, 3 満開。top で決めるので、間違えても休んでも小さくならない
  const bloomOf = (w) => Math.min(w.top, 3);
  const isSleepy = (w, day) => !!w.due && w.due <= day; // 思い出す日が来た花
  Object.assign(R, { GAPS, PER_ROUND, FORMS, dayOf, addDays, learned, recalled, dueAll, dueToday, morningSet, choices, came, cameDays, cameCount, bloomOf, isSleepy });
})(typeof window !== 'undefined' ? window : globalThis);
