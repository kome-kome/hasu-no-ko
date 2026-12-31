// 並べた葉を引っぱって、文の途中へ動かす。動かさずに放したときは、いつものボタンとして働く。
(function (root) {
  'use strict';
  const V = root.View;
  const NEAR = 8; // これより小さい動きは、さわっただけとみなす

  // (x, y) で放したら、前から何番目に入るか。boxes は、動かす葉をのぞいた葉の場所を、並び順に入れたもの
  function dropAt(boxes, x, y) {
    const at = Math.min(Math.max(y, boxes[0].top), boxes[boxes.length - 1].bottom); // 上や下へはみ出しても、いちばん近い行に入れる
    return boxes.filter((b) => b.bottom < at || (b.top <= at && (b.left + b.right) / 2 < x)).length;
  }

  // move(from, to) で、from 番目の葉を to 番目へ動かすように知らせる
  function drag(stem, move) {
    let dragged = false;
    // 引っぱって放したときの click で、葉が池へ戻らないようにする。キーボードの click (detail が 0) は止めない
    stem.addEventListener('click', (e) => { if (dragged && e.detail) e.stopPropagation(); dragged = false; }, true);
    stem.addEventListener('pointerdown', (e) => {
      dragged = false;
      const leaf = e.target.closest('.leaf'), leaves = [...stem.querySelectorAll('.leaf')], from = leaves.indexOf(leaf);
      if (!leaf || e.button || !e.isPrimary || leaves.length < 2) return;
      const others = leaves.filter((l) => l !== leaf), mark = V.h('i.here'), off = new AbortController();
      let to = -1; // 引っぱり始めるまでは -1
      const on = (type, f) => leaf.addEventListener(type, f, { signal: off.signal, passive: false });
      leaf.setPointerCapture(e.pointerId);

      on('pointermove', (m) => {
        const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY;
        if (to < 0) { if (Math.hypot(dx, dy) < NEAR) return; leaf.classList.add('held'); stem.append(mark); }
        leaf.style.translate = `${dx}px ${dy}px`;
        const boxes = others.map((l) => l.getBoundingClientRect()), base = stem.getBoundingClientRect();
        to = dropAt(boxes, m.clientX, m.clientY);
        // 入る場所の線は、次の葉の左に出す。行のおわりなら、前の葉の右に出す
        const next = boxes[to], after = !next || next.top > m.clientY && to > 0, b = after ? boxes[to - 1] : next;
        mark.style.cssText = `left:${(after ? b.right + 1 : b.left - 5) - base.left}px;top:${b.top - base.top}px;height:${b.height}px`;
      });
      // 引っぱる間の指の動きを、ブラウザに渡さない。渡すと、はじくように放したあと、次に葉をさわった1回が効かないことがある
      on('touchmove', (t) => { if (to >= 0) t.preventDefault(); });
      const end = (done) => () => {
        off.abort(); mark.remove(); leaf.classList.remove('held'); leaf.style.translate = '';
        if (to < 0) return;
        dragged = true;
        if (done && to !== from) move(from, to);
      };
      on('pointerup', end(true));
      on('pointercancel', end(false));
    });
  }
  Object.assign(V, { dropAt, drag });
})(window);
