// ホーム画面に追加する案内。iPhone の Safari は、7日さわらないと記録を消すので、はじめる前に出す。
(function (root) {
  'use strict';
  const V = root.View;
  const { h, ja, vi, icon } = V;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inside = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Zalo|TikTok|musical_ly|Messenger/i.test(ua); // ほかのアプリの中のブラウザ
  const added = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  let prompt = null;
  root.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; });

  const STEPS = {
    inside: [['dots', 'メニューを開[ひら]く', 'Mở menu của ứng dụng'], ['share', '「ブラウザで開[ひら]く」をえらぶ', 'Chọn “Mở bằng trình duyệt” (Safari hoặc Chrome)']],
    ios: [['share', '共有[きょうゆう]ボタンをおす (見[み]えないときは、先[さき]に … をおす)', 'Nhấn nút Chia sẻ (nếu không thấy, nhấn nút … trước)'], ['plus', '「ホーム画面[がめん]に追加[ついか]」をえらぶ', 'Chọn “Thêm vào MH chính”'], ['check', '「追加[ついか]」をおす', 'Nhấn “Thêm”']],
    android: [['dots', 'Chrome の右上[みぎうえ]のメニューを開[ひら]く', 'Mở menu ở góc trên bên phải Chrome'], ['plus', '「ホーム画面[がめん]に追加[ついか]」か「インストール」をえらぶ', 'Chọn “Thêm vào màn hình chính” hoặc “Cài đặt”']],
    pc: [['plus', 'Chrome か Edge で、アドレスバーの右[みぎ]のインストールボタンをおす', 'Trên Chrome hoặc Edge, nhấn nút cài đặt ở bên phải thanh địa chỉ']],
  };
  function guide() {
    const kind = inside ? 'inside' : ios ? 'ios' : android ? 'android' : 'pc';
    return h('div.guide',
      h('ol.steps', STEPS[kind].map(([ic, j, v]) => h('li', icon(ic), h('div', h('p', ja(j)), h('p', vi(v)))))),
      kind === 'ios' && h('p.note', vi('Trên iPhone, nếu chơi trong Safari mà 7 ngày không mở, dữ liệu có thể bị xoá. Thêm vào màn hình chính thì dữ liệu được giữ.')));
  }
  // 押すだけで追加できる端末なら、そのボタン
  const quick = () => prompt && h('button.main', { onclick: async () => { const p = prompt; prompt = null; p.prompt(); await p.userChoice; } }, icon('plus'), ja('ホーム画面[がめん]に追加[ついか]'));
  V.install = { guide, quick, added, phone: ios || android, inside };
})(window);
