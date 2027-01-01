// 漢字の読みを、かなの葉で並べる問題。読みを葉に分け、まぎらわしい葉を足し、正誤を決める。
(function (root) {
  'use strict';
  const R = root.Rules, D = root.Data;
  const CLEAR = 'かきくけこさしすせそたちつてとはひふへほ', VOICED = 'がぎぐげござじずぜぞだぢづでどばびぶべぼ', POP = 'ぱぴぷぺぽ';
  const ROWS = ['あかがさざただなはばぱまやらわゃ', 'いきぎしじちぢにひびぴみり', 'うくぐすずつづぬふぶぷむゆるゅ', 'えけげせぜてでねへべぺめれ', 'おこごそぞとどのほぼぽもよろをょ'];

  const leavesOf = (kana) => kana.match(/.[ゃゅょ]?/g); // 小さい ゃゅょ は、前の字と同じ葉にする
  const vowel = (leaf) => ROWS.findIndex((row) => row.includes(leaf[leaf.length - 1])); // 0から、あいうえお。「ん」と「っ」は -1

  // まぎらわしい葉。kind は 'voice' (゛と゜) / 'small' (小さい字) / 'long' (のばす音)。よく間違える strong が足りないときだけ、weak を使う
  function slips(leaves) {
    const found = [], add = (t, kind, weak = false) => { if (!leaves.includes(t)) found.push({ t, kind, weak }); };
    leaves.forEach((leaf, i) => {
      const c = leaf[0], tail = leaf.slice(1), clear = CLEAR.indexOf(c), voiced = VOICED.indexOf(c), pop = POP.indexOf(c), v = vowel(leaf), prev = i ? vowel(leaves[i - 1]) : -1;
      if (clear >= 0) add(VOICED[clear] + tail, 'voice', c === 'ち'); // 「ぢ」は、めったに使わない
      if (voiced >= 0) add(CLEAR[voiced] + tail, 'voice');
      if (pop >= 0) add(VOICED[pop + 15] + tail, 'voice');
      if (tail) add(c + { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ' }[tail], 'small');
      if (c === 'っ') add('つ', 'small');
      if (leaf === 'う' && prev === 4) add('お', 'long');
      else if (leaf === 'い' && prev === 3) add('え', 'long');
      else if (v === 4 || v === 2) add('う', 'long');
      else if (v === 3) add('い', 'long');
      else if (v >= 0) add('あい'[v], 'long', true);
    });
    add('っ', 'small', true); add('う', 'long', true); add('い', 'long', true); // 「うむ」のような短い読みでも、2枚そろうように3つ用意する
    const once = (list) => list.filter((d, i) => list.findIndex((x) => x.t === d.t) === i).map(({ t, kind }) => ({ t, kind }));
    const strong = once(found.filter((d) => !d.weak));
    return { strong, weak: once(found.filter((d) => d.weak && !strong.some((x) => x.t === d.t))) };
  }
  // 余分な葉を2枚選ぶ。できるだけ、ちがう種類にする
  function extras(leaves, random = Math.random) {
    const mix = (list) => list.map((d) => [random(), d]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), { strong, weak } = slips(leaves);
    const pool = [...mix(strong), ...mix(weak)], first = pool[0], rest = pool.slice(1), good = rest.filter((d) => strong.includes(d));
    return [first, good.find((d) => d.kind !== first.kind) || good[0] || rest.find((d) => d.kind !== first.kind) || rest[0]];
  }

  // 文の番号から、漢字を1つずつ選ぶ。読みの葉が1枚の漢字と、もう出した漢字 (asked に足していく) は選ばない
  function kanjiSet(ids, asked = new Set(), random = Math.random) {
    const out = [];
    for (const id of ids) {
      const s = D.byId[id], all = s.cards.flatMap((card) => R.parse(card).filter((p) => p.r && leavesOf(p.r).length > 1 && !asked.has(p.t)).map(({ t, r }) => ({ s, card, t, r })));
      if (!all.length) continue;
      const q = all[Math.floor(random() * all.length)], leaves = leavesOf(q.r);
      asked.add(q.t);
      out.push({ ...q, leaves, extras: extras(leaves, random) });
    }
    return out;
  }

  // picked: 並べた葉の文字。同じ字の葉が2枚ある読みもあるので、つないだ文字でくらべる
  // kind は 'ok' / 'decoy' (余分な葉。t と slip が付く) / 'short' (足りない) / 'order'
  function judgeYomi(q, picked) {
    if (picked.join('') === q.r) return { kind: 'ok' };
    const wrong = picked.find((t) => !q.leaves.includes(t));
    if (wrong !== undefined) return { kind: 'decoy', t: wrong, slip: q.extras.find((d) => d.t === wrong).kind };
    return { kind: picked.length < q.leaves.length ? 'short' : 'order' };
  }
  Object.assign(R, { leavesOf, slips, extras, kanjiSet, judgeYomi });
})(typeof window !== 'undefined' ? window : globalThis);
