// 効果音。ファイルを使わず、その場で作る。
(function (root) {
  'use strict';
  const V = root.View;
  let ac = null, out = null, on = true;

  function wake() {
    const C = root.AudioContext || root.webkitAudioContext;
    if (!C) return false;
    if (!ac) { ac = new C(); out = ac.createGain(); out.gain.value = 0.22; out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  function tone(f, to, at, len, vol = 1, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + len + 0.02);
  }
  const PLAY = {
    pick: () => tone(420, 980, 0, 0.09, 0.7), // 葉をつむ、水の音
    drop: () => tone(760, 330, 0, 0.11, 0.6),
    good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.085, 0.28, 0.6, 'triangle')),
    oops: () => { tone(330, 262, 0, 0.2, 0.6, 'triangle'); tone(262, 208, 0.17, 0.28, 0.6, 'triangle'); },
    bloom: () => [523, 659, 784, 988, 1175, 1319].forEach((f, i) => tone(f, f * 1.003, i * 0.12, 0.7, 0.45, 'triangle')),
  };
  V.sound = { play: (id) => { if (on && wake()) PLAY[id](); }, set: (v) => { on = v; } };
})(window);
