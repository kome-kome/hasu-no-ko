// 新しい版が届いたら、部屋にいるときに入れかえる。話や設定の途中では変えず、部屋へ戻ったときに変える。
(function (root) {
  'use strict';
  const V = root.View;
  const PREFIX = 'hasu-no-ko-', TRIED = PREFIX + 'swap'; // PREFIX は sw.js と同じもの

  // いま読みこみ直してよいか。ready は、端末に取りこみ終えた版の名前 (まだ無ければ '')
  const canSwap = ({ ready, version, at, asking, tried }) => !!ready && ready !== PREFIX + version && at === 'room' && !asking && tried !== ready;

  // 「取りこみ終えた」という合図は、画面の用意より先に出ることがある。合図には頼らず、sw.js の書き置きと版をくらべる
  async function swap() {
    const note = await caches.match('now', { cacheName: PREFIX + 'now' }), ready = note ? await note.text() : '';
    if (!canSwap({ ready, version: V.VERSION, at: V.at, asking: !!document.querySelector('dialog[open]'), tried: sessionStorage.getItem(TRIED) })) return;
    sessionStorage.setItem(TRIED, ready); // 1つの版で1回だけ。新旧が混ざって届いても、読みこみ直しをくり返さない
    location.reload();
  }

  let on = false;
  V.swap = () => { if (on) swap().catch(() => {}); };
  V.watchNew = () => {
    on = true;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      // ブラウザに任せると、開いて1秒ほどたつまで探しに行かない。すぐ閉じる人には、いつまでも届かない
      const look = () => reg.update().then(() => { if (reg.installing) reg.installing.addEventListener('statechange', V.swap); else V.swap(); }).catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); // ホーム画面のアプリは、戻っただけでは読みこみ直さない
      look();
    }).catch(() => {});
  };
  V.canSwap = canSwap;
})(window);
