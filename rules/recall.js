// 朝のひとこと。教えた文を、1日・3日・7日あけて思い出す。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const GAPS = [1, 3, 7], PER_DAY = 3;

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
  // 今日の3文。間違えた文が先、次に予定の早い順
  function dueToday(save, day) {
    if (save.morning === day) return [];
    return Object.entries(save.words)
      .filter(([id, w]) => D.byId[id] && w.due && w.due <= day)
      .sort(([, a], [, b]) => b.miss - a.miss || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
      .slice(0, PER_DAY).map(([id]) => id);
  }
  Object.assign(R, { GAPS, PER_DAY, dayOf, addDays, learned, recalled, dueToday });
})(typeof window !== 'undefined' ? window : globalThis);
