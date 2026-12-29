// はじまり。記録を読み、画面を切りかえる。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules;
  V.VERSION = root.HASU_VERSION;
  const local = ['localhost', '127.0.0.1'].includes(location.hostname), query = new URLSearchParams(location.search);

  // 記録を残せない設定のブラウザでも、遊べるようにする
  function openStorage() {
    try { localStorage.setItem('hasu-no-ko-test', '1'); localStorage.removeItem('hasu-no-ko-test'); return localStorage; } catch (e) {
      const m = new Map();
      return { temporary: true, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
    }
  }
  const storage = openStorage(), app = document.getElementById('app');
  V.save = null;
  V.name = () => (V.save ? V.save.name : '');
  V.today = () => (local && query.get('day')) || R.dayOf(new Date()); // ?day=2027-01-01 は、確かめるとき用
  V.store = () => { try { R.storeSave(storage, V.save); } catch (e) { V.toast('記録[きろく]を残[のこ]せませんでした。端末[たんまつ]の空[あ]きをたしかめてください。', 'Không lưu được. Hãy kiểm tra bộ nhớ trống.'); } };
  V.show = (el) => { app.replaceChildren(el); root.scrollTo(0, 0); };
  V.go = (id, arg) => V.screens[id](arg);
  V.apply = () => {
    const o = V.save ? V.save.opts : { ruby: true, voice: true, sfx: true };
    document.documentElement.classList.toggle('noruby', !o.ruby);
    V.voice.set(o.voice); V.sound.set(o.sfx);
  };
  V.toast = (j, v) => {
    const t = V.h('div.toast', { role: 'status' }, V.ja(j), ' ', V.vi(v));
    document.body.append(t);
    setTimeout(() => t.remove(), 6000);
  };

  const { status, save } = R.loadSave(storage, Date.now());
  V.save = save;
  V.apply();
  V.go(save ? 'room' : 'start');
  if (status === 'broken') V.toast('前[まえ]の記録[きろく]を読[よ]めなかったので、別[べつ]に残[のこ]して、はじめから始[はじ]めます。', 'Không đọc được dữ liệu cũ. Trò chơi sẽ bắt đầu lại từ đầu.');
  if (storage.temporary) V.toast('このブラウザでは、記録[きろく]が残[のこ]りません。', 'Trình duyệt này không lưu được dữ liệu.');

  // 圏外でも開けるようにする。作っている間は古いファイルが残らないよう、localhost では ?app のときだけ
  if ('serviceWorker' in navigator && (!local || query.has('app'))) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
})(window);
