// 話の進み。save.at は {ep, scene, part}。どの段でも、同じ道を通る。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const SCENES = 5, BLOOM = [0, 2, 4]; // 終えた話の数で、姿が変わる

  const stageOf = (save) => BLOOM.filter((n) => save.done >= n).length - 1; // 0 つぼみ, 1 咲きかけ, 2 満開
  const partAt = (save) => D.eps[save.at.ep].scenes[save.at.scene].parts[save.at.part];
  // 場面のとちゅうで段が変わっても、その場面の2問は同じ段にそろえる
  const questionAt = (save) => D.pick(partAt(save), save.at.lv);

  function startEp(save, ep) { save.at = { ep, scene: 0, part: 0, lv: save.lv, got: [] }; }

  // 1問の結果を記録する。段が動いたら 'up' / 'down' を返す
  function answered(save, s, { tries, hinted }, day) {
    R.learned(save, s.id, day, tries > 1);
    if (!save.at.got.includes(s.id)) save.at.got.push(s.id);
    return R.graded(save, R.score(tries, hinted));
  }

  // 1問終えて先へ。'part' / 'scene' / 'end' (その話が終わった) を返す
  function advance(save) {
    const at = save.at;
    if (at.part === 0) { at.part = 1; return 'part'; }
    if (at.scene + 1 < D.eps[at.ep].scenes.length) { save.at = { ep: at.ep, scene: at.scene + 1, part: 0, lv: save.lv, got: at.got }; return 'scene'; }
    save.done = Math.max(save.done, at.ep + 1);
    save.at = null;
    return 'end';
  }
  const nextEp = (save) => Math.min(save.done, D.eps.length - 1);
  Object.assign(R, { SCENES, stageOf, partAt, questionAt, startEp, answered, advance, nextEp });
})(typeof window !== 'undefined' ? window : globalThis);
