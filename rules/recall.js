// 朝のひとこと。教えた文を、1日・3日・7日あけて思い出す。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const GAPS = [1, 3, 7], PER_ROUND = 3;

  const pad = (n) => String(n).padStart(2, '0');
  const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function addDays(day, n) {
    const [y, m, d] = day.split('-').map(Number);
    return dayOf(new Date(y, m - 1, d + n));
  }

  // 教えた文を覚える。すでに覚えた文を教え直したときは、間違えた場合だけ予定を戻す
  function learned(save, id, day, missed) {
    const old = save.words[id];
    if (old && !missed) return;
    save.words[id] = { step: 0, due: addDays(day, GAPS[0]), miss: missed ? 1 : 0 };
  }
  function recalled(save, id, day, ok) {
    const w = save.words[id];
    w.step = ok ? w.step + 1 : 0;
    w.miss = ok ? 0 : 1;
    w.due = w.step < GAPS.length ? addDays(day, GAPS[w.step]) : null; // 7日後も言えたら、おしまい
  }
  // 今日までに思い出したい文を、全部。間違えた文が先、次に予定の早い順
  const dueAll = (save, day) => Object.entries(save.words)
    .filter(([id, w]) => D.byId[id] && w.due && w.due <= day)
    .sort(([, a], [, b]) => b.miss - a.miss || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map(([id]) => id);
  // そのうちの、1回ぶん。答えた文の予定は必ず次の日より先になるので、続けても同じ日に2度は出ない
  const dueToday = (save, day) => dueAll(save, day).slice(0, PER_ROUND);
  Object.assign(R, { GAPS, PER_ROUND, dayOf, addDays, learned, recalled, dueAll, dueToday });
})(typeof window !== 'undefined' ? window : globalThis);
