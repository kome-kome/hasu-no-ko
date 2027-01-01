// 記録の読み書きと、引き継ぎコード。形を変えたら REV を上げ、UPGRADE に直し方を足す。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const KEY = 'hasu-no-ko-save', BROKEN = 'hasu-no-ko-broken-', OLD = 'hasu-no-ko-rev', HEAD = 'HASU1-';
  const REV = 2, NAME_MAX = 8;
  const UPGRADE = {
    // 1 → 2 (1.5.0): 復習が7日後でおしまいだったので、そこまで言えた文は、最後の朝のひとことの14日後から続ける
    1: (s) => {
      s.days = {};
      for (const w of Object.values(s.words)) { w.top = w.step; if (w.due === null && s.morning) w.due = R.addDays(s.morning, 14); }
    },
  };

  const newSave = (name, lv = R.LEVEL.start) => ({
    rev: REV, name, lv, recent: [], done: 0, at: null, words: {}, morning: '', days: {}, keiko: {},
    opts: { ruby: true, voice: true, sfx: true },
  });
  // 読むときにもう一度かけて確かめるので、2回かけても変わらない形にする (切った後ろの空白も取る)
  const cleanName = (s) => [...String(s).normalize('NFC').replace(/[\u0000-\u001f{}[\]<>]/g, '').trim()].slice(0, NAME_MAX).join('').trim();

  const isInt = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const isPlace = (a) => a === null || (!!a && isInt(a.ep, 0, D.eps.length - 1) && isInt(a.scene, 0, D.eps[a.ep].scenes.length - 1) && isInt(a.part, 0, 1) && isInt(a.lv, 0, R.LEVELS.length - 1) && Array.isArray(a.got) && a.got.every((x) => typeof x === 'string'));
  const isWord = (w) => !!w && isInt(w.step, 0, R.GAPS.length) && isInt(w.top, w.step, R.GAPS.length) && isInt(w.miss, 0, 1) && (w.due === null || isDay(w.due));
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const isDays = (d) => isObj(d) && Object.entries(d).every(([month, n]) => /^\d{4}-\d{2}$/.test(month) && isInt(n, 1, 2 ** 31 - 1));

  const isKeiko = (k) => isObj(k) && Object.entries(k).every(([id, n]) => /^N\d[ab]?-[bk]\d\d$/.test(id) && isInt(n, 0, 10));

  function isValid(s) {
    return isObj(s) && s.rev === REV && typeof s.name === 'string' && s.name !== '' && s.name === cleanName(s.name)
      && isInt(s.lv, 0, R.LEVELS.length - 1) && Array.isArray(s.recent) && s.recent.length <= R.LEVEL.window && s.recent.every((p) => [0, 0.5, 1].includes(p))
      && isInt(s.done, 0, D.eps.length) && isPlace(s.at) && isObj(s.words) && Object.values(s.words).every(isWord)
      && (s.morning === '' || isDay(s.morning)) && isDays(s.days) && isKeiko(s.keiko) && isObj(s.opts) && ['ruby', 'voice', 'sfx'].every((k) => typeof s.opts[k] === 'boolean');
  }
  function read(text) { // 読めなければ null
    try {
      const s = JSON.parse(text);
      while (s.rev < REV) { UPGRADE[s.rev](s); s.rev += 1; }
      if (!('keiko' in s)) s.keiko = {}; // 1.8.0 で足した。前の版は、知らない項目を見ずに読むので、REV は上げない (上げると、前の版に戻したとき読めなくなる)
      return isValid(s) ? s : null;
    } catch (e) { return null; }
  }
  // status: 'empty' / 'ok' / 'broken' (読めないので、別の名前で残した)
  function loadSave(storage, now) {
    const text = storage.getItem(KEY);
    if (text === null) return { status: 'empty', save: null };
    const save = read(text);
    if (save) {
      const { rev } = JSON.parse(text);
      if (rev < REV) try { storage.setItem(OLD + rev, text); } catch (e) { /* 空きが無ければ、控えは残さない */ } // 形を直す前の記録
      return { status: 'ok', save };
    }
    storage.setItem(BROKEN + now, text);
    storage.removeItem(KEY);
    return { status: 'broken', save: null };
  }
  const storeSave = (storage, save) => storage.setItem(KEY, JSON.stringify(save));

  // 引き継ぎコード: 頭の印 + 確かめる数 + 中身
  const sum = (s) => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36).padStart(7, '0'); };
  function toCode(save) {
    const bytes = new TextEncoder().encode(JSON.stringify(save));
    const body = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${HEAD}${sum(body)}-${body}`;
  }
  function fromCode(code) { // 読めなければ null
    const s = String(code).replace(/\s+/g, '');
    if (!s.startsWith(HEAD)) return null;
    const check = s.slice(HEAD.length, HEAD.length + 7), body = s.slice(HEAD.length + 8);
    if (sum(body) !== check) return null;
    try {
      const raw = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
      return read(new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))));
    } catch (e) { return null; }
  }
  Object.assign(R, { KEY, BROKEN, OLD, REV, NAME_MAX, newSave, cleanName, isValid, loadSave, storeSave, toCode, fromCode });
})(typeof window !== 'undefined' ? window : globalThis);
