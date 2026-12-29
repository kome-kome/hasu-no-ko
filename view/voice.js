// 読み上げ。端末の日本語の声を使う。音声ファイルに替えるときは、このファイルだけを直す。
(function (root) {
  'use strict';
  const V = root.View;
  const synth = root.speechSynthesis;
  let voice = null, on = true;

  function pickVoice() {
    if (!synth) return;
    const list = synth.getVoices().filter((v) => /^ja/i.test(v.lang));
    voice = list.find((v) => /natural|nanami|kyoko|o-ren|google/i.test(v.name)) || list[0] || null;
  }
  if (synth) { pickVoice(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); }

  // 押したときの中で呼ぶこと (スマホは、さわった後でないと鳴らない)
  function say(text, { pitch = 1.45, rate = 0.95, done } = {}) {
    pickVoice();
    if (!on || !voice) { if (done) done(); return false; }
    synth.cancel(); // 前の声が残っていると、次が鳴らないことがある
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.pitch = pitch; u.rate = rate;
    if (done) { u.onend = done; u.onerror = done; }
    synth.speak(u);
    return true;
  }
  V.voice = { say, stop: () => synth && synth.cancel(), has: () => { pickVoice(); return !!voice; }, ready: () => { pickVoice(); return on && !!voice; }, set: (v) => { on = v; if (!v && synth) synth.cancel(); } };
})(window);
