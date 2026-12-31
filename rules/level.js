// 段の上げ下げ。はじめは自分で選び、その後は直近10問の正解率で決める。
(function (root) {
  'use strict';
  const R = root.Rules;
  const LEVELS = [
    { id: 'N5', name: 'N5' }, { id: 'N4', name: 'N4' },
    { id: 'N3a', name: 'N3 前半' }, { id: 'N3b', name: 'N3 後半' },
    { id: 'N2a', name: 'N2 前半' }, { id: 'N2b', name: 'N2 後半' },
    { id: 'N1', name: 'N1' },
  ];
  const LEVEL = { start: 2, window: 10, up: 0.8, down: 0.5 }; // start は、選ばないときの段
  // はじめに選べる段。N3 と N2 は2つに分かれているので、前半から始める
  const STARTS = ['N5', 'N4', 'N3a', 'N2a', 'N1'].map((id) => LEVELS.findIndex((l) => l.id === id));

  // 1回目で通じたら1点。その前にベトナム語の意味を見ていたら0.5点。2回目からは0点
  const score = (tries, hinted) => (tries > 1 ? 0 : hinted ? 0.5 : 1);

  // save.lv と save.recent を書きかえ、'up' / 'down' / null を返す
  function graded(save, point) {
    save.recent = [...save.recent, point].slice(-LEVEL.window);
    if (save.recent.length < LEVEL.window) return null;
    const rate = save.recent.reduce((a, b) => a + b, 0) / LEVEL.window;
    const move = rate >= LEVEL.up ? 1 : rate < LEVEL.down ? -1 : 0;
    const next = Math.max(0, Math.min(LEVELS.length - 1, save.lv + move));
    if (next === save.lv) return null;
    save.lv = next;
    save.recent = [];
    return move > 0 ? 'up' : 'down';
  }
  // 自分で段を選び直す。前の段での正解率は、引きつがない
  function setLevel(save, lv) { save.lv = lv; save.recent = []; }
  Object.assign(R, { LEVELS, LEVEL, STARTS, score, graded, setLevel });
})(typeof window !== 'undefined' ? window : globalThis);
