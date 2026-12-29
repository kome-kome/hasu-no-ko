// テストの枠。test.html をブラウザで開くと走る。
(function (root) {
  'use strict';
  const results = [];
  function test(name, fn) {
    try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, message: e.message }); }
  }
  function eq(actual, expected, label) {
    const a = JSON.stringify(actual), b = JSON.stringify(expected);
    if (a !== b) throw new Error(`${label || '値'}: 期待 ${b} / 実際 ${a}`);
  }
  function ok(cond, label) { if (!cond) throw new Error(label); }
  function none(list, label) { if (list.length) throw new Error(`${label}: ${list.slice(0, 12).join(' / ')}${list.length > 12 ? ` ほか${list.length - 12}件` : ''}`); }
  function fakeStorage(init) {
    const m = new Map(Object.entries(init || {}));
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), keys: () => [...m.keys()] };
  }
  async function show(extra) {
    for (const m of root.missed) results.push({ name: '読み込み', ok: false, message: m });
    await Promise.all(extra.map(async ([name, fn]) => { try { await fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, message: e.message }); } }));
    const bad = results.filter((r) => !r.ok).length, list = document.getElementById('tests');
    for (const r of results) { const li = document.createElement('li'); li.className = r.ok ? 'ok' : 'ng'; li.textContent = `${r.ok ? '合格' : '不合格'}: ${r.name}${r.ok ? '' : ` — ${r.message}`}`; list.append(li); }
    const sum = document.getElementById('summary');
    sum.className = bad ? 'ng' : 'ok';
    sum.textContent = bad ? `${bad}件が不合格です` : `すべて合格です (${results.length}件)`;
  }
  root.Kit = { test, eq, ok, none, fakeStorage, results, show };
})(window);
