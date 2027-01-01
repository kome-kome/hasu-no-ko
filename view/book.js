// ことば帳と設定。
(function (root) {
  'use strict';
  const V = root.View, R = root.Rules, D = root.Data;
  const { h, ja, vi, icon } = V;

  // 1文の行: 文・声・訳
  function wordRow(s) {
    const m = V.viToggle(s.vi), why = V.viToggle(s.tip, { label: 'Giải thích' });
    return h('li.word-row', h('p.line', V.whole(s)),
      h('div.row.tools', V.voice.ready() && h('button.quiet.small', { onclick: () => V.voice.say(R.plain(R.join(s.cards), V.name())), 'aria-label': '聞く' }, icon('sound')), m.button, why.button, V.report(s.id, R.join(s.cards), s.vi, `※ ${s.tip}`)), m.body, why.body);
  }
  const page = (title, ...body) => V.show(h('main.page', h('header.bar', V.iconButton('back', '部屋へもどる', () => { V.voice.stop(); V.go('room'); }), h('h1.where', ja(title))), h('div.sheet-body', body)));

  function book() {
    const save = V.save, groups = new Map();
    for (const id of Object.keys(save.words)) { const s = D.byId[id]; if (s) { const k = `${s.lv}|${s.g}`; groups.set(k, [...(groups.get(k) || []), s]); } }
    const keys = [...groups.keys()].sort((a, b) => a.split('|')[0] - b.split('|')[0]);
    page('ことば帳[ちょう]',
      keys.length > 0 && V.pond(), V.calendar(),
      h('p.now', ja(`今[いま]の段[だん]: ${R.LEVELS[save.lv].name}`), h('small', vi('Độ khó hiện tại (tự thay đổi theo tỉ lệ trả lời đúng)'))),
      keys.length ? keys.map((k) => h('section', h('h2', ja(k.split('|')[1]), h('span.lv', R.LEVELS[k.split('|')[0]].name)), h('ul.lines', groups.get(k).map(wordRow))))
        : h('p', ja('まだ、おぼえた文[ぶん]がありません。1話[わ]をはじめると、ここにたまります。')));
  }

  function toggle(key, label, viLabel, after) {
    const input = h('input', { type: 'checkbox', role: 'switch', id: `opt-${key}`, checked: V.save.opts[key], onchange: () => { V.save.opts[key] = input.checked; V.store(); V.apply(); if (after) after(input.checked); } });
    return h('div.option', h('label', { for: `opt-${key}` }, ja(label), h('small', vi(viLabel))), input);
  }
  function settings() {
    const code = h('textarea.code', { readonly: true, rows: 4, 'aria-label': '引き継ぎコード' }, R.toCode(V.save)), told = h('p.told', { 'aria-live': 'polite' });
    const level = h('select', { id: 'opt-level', onchange: () => { R.setLevel(V.save, Number(level.value)); V.store(); } }, R.LEVELS.map((l, i) => h('option', { value: String(i), selected: i === V.save.lv }, l.name)));
    page('設定[せってい]',
      h('section', { onchange: () => { code.value = R.toCode(V.save); } }, // 変えた設定を、下の引き継ぎコードにも入れる
        h('div.option', h('label', { for: 'opt-level' }, ja('文[ぶん]の難[むずか]しさ'), h('small', vi('Độ khó của câu (thay đổi từ cảnh tiếp theo)'))), level),
        toggle('ruby', 'ふりがな', 'Hiện cách đọc chữ Hán'),
        V.voice.has() ? toggle('voice', '声[こえ]', 'Đọc thành tiếng', (on) => on && V.voice.say('こんにちは。')) : h('p.note', ja('この端末[たんまつ]には、日本語[にほんご]の声[こえ]がありません。'), vi(' Thiết bị này không có giọng đọc tiếng Nhật. Hãy thử mở bằng Safari hoặc Chrome.')),
        toggle('sfx', '効果音[こうかおん]', 'Âm thanh hiệu ứng', (on) => on && V.sound.play('pick'))),
      !V.install.added() && h('section', h('h2', ja('ホーム画面[がめん]に追加[ついか]')), h('p', vi('Mở nhanh như ứng dụng, chơi được cả khi không có mạng.')), V.install.guide(), V.install.quick()),
      h('section', h('h2', ja('引[ひ]き継[つ]ぎコード')), h('p', ja('このコードをほかの端末[たんまつ]やホーム画面[がめん]のアプリに貼[は]ると、つづきから遊[あそ]べます。')), h('p', vi('Dán mã này vào máy khác hoặc ứng dụng trên màn hình chính để chơi tiếp.')), code,
        h('div.row', h('button.main', { onclick: async () => {
          try { await navigator.clipboard.writeText(code.value); told.replaceChildren(ja('コピーしました。'), vi('Đã sao chép.')); } catch (e) { code.focus(); code.select(); told.replaceChildren(ja('コードを長[なが]くおして、コピーしてください。'), vi('Hãy nhấn giữ để sao chép mã.')); }
        } }, ja('コピーする')), h('button.quiet', { onclick: () => V.transfer(false) }, ja('コードを読[よ]みこむ'))), told),
      h('section.about', h('p', ja('ベトナム語[ご]の訳[やく]は、確認中[かくにんちゅう]です。')), h('p', vi('Bản dịch tiếng Việt đang được kiểm tra. Nếu thấy chỗ nào lạ, hãy nhấn “Báo lỗi dịch” ở câu đó, trong ことば帳 hoặc trong danh sách tất cả các câu.')),
        h('p', h('a', { href: './review.html' }, ja('すべての文[ぶん]を見[み]る'))), h('p', ja('記録[きろく]は、この端末[たんまつ]の中[なか]だけに残[のこ]ります。')), h('p.version', `ver. ${V.VERSION}`)));
  }

  // 引き継ぎコードを読みこむ
  async function transfer(fresh) {
    const input = h('textarea.code', { rows: 4, 'aria-label': '引き継ぎコード', placeholder: 'HASU1-…' }), error = h('p.error', { 'aria-live': 'polite' });
    const ok = await V.sheet('コードを貼[は]ってください', h('div', h('p', vi('Dán mã của bạn vào đây.')), input, error, !fresh && h('p.note', ja('今[いま]の記録[きろく]と入[い]れかわります。'), vi(' Dữ liệu hiện tại sẽ bị thay thế.'))), [['やめる', false], ['読[よ]みこむ', true, 'main']]);
    if (!ok) return;
    const save = R.fromCode(input.value);
    if (!save) { await V.sheet('コードを読[よ]めませんでした', h('div', h('p', ja('はじめから終[お]わりまで、ぜんぶコピーできているか見[み]てください。今[いま]の記録[きろく]は、そのままです。')), h('p', vi('Không đọc được mã. Hãy kiểm tra xem đã sao chép đủ chưa. Dữ liệu hiện tại vẫn giữ nguyên.'))), [['もどる', true, 'main']]); return; }
    V.save = save;
    V.store(); V.apply(); V.go('room');
  }
  Object.assign(V, { wordRow, page, transfer });
  V.screens = { ...(V.screens || {}), book, settings };
})(window);
