// 町の人たちの絵。どれも、池や町にいる小さな生きもの。
(function (root) {
  'use strict';
  const V = root.View;
  const wrap = (body, ink) => `<svg class="cast" viewBox="0 0 200 204" aria-hidden="true"><ellipse cx="100" cy="197" rx="52" ry="5" fill="#0F3B3A" opacity=".16"/><g stroke="${ink}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const dot = (x, y, ink, s = 1) => `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="${4.6 * s}" ry="${6 * s}" fill="${ink}"/><circle cx="${x + 1.5}" cy="${y - 2.2 * s}" r="${1.8 * s}" fill="#fff"/></g>`;
  const l = (d, w) => `<path d="${d}" fill="none"${w ? ` stroke-width="${w}"` : ''}/>`;

  const CAST = {
    // かめの大家さん: 丸めがねと、甲羅
    kame: { name: '大家[おおや]さん', vi: 'Bác chủ nhà (rùa)', pitch: 0.85, art: () => { const k = '#3C4A2E'; return wrap(`
<path d="M34 134C34 96 62 74 100 74C138 74 166 96 166 134C166 166 140 184 100 184C60 184 34 166 34 134Z" fill="#8C9A55"/>
<path d="M48 112L70 104L82 120L70 138L46 134ZM152 112L130 104L118 120L130 138L154 134Z" fill="#A9B66C"/>
<ellipse cx="74" cy="190" rx="14" ry="8" fill="#C5D49A"/><ellipse cx="126" cy="190" rx="14" ry="8" fill="#C5D49A"/>
<path d="M62 146C62 122 78 112 100 112C122 112 138 122 138 146C138 172 124 186 100 186C76 186 62 172 62 146Z" fill="#F0EBC8"/>
<path d="M100 36C126 36 140 54 140 78C140 102 124 116 100 116C76 116 60 102 60 78C60 54 74 36 100 36Z" fill="#C5D49A"/>
${l('M74 52C82 44 90 42 96 42', 2)}
<circle cx="83" cy="78" r="13" fill="#fff" fill-opacity=".55"/><circle cx="117" cy="78" r="13" fill="#fff" fill-opacity=".55"/>${l('M96 77Q100 74 104 77')}
${dot(84, 79, k, 0.85)}${dot(116, 79, k, 0.85)}${l('M92 100Q100 105 108 100')}
<path d="M62 146C50 146 46 158 52 164C60 166 66 160 68 154" fill="#C5D49A"/><path d="M138 146C150 146 154 158 148 164C140 166 134 160 132 154" fill="#C5D49A"/>`, k); } },
    // たぬきの店長: 前かけと、はちまき
    tanuki: { name: '店長[てんちょう]', vi: 'Quản lý tiệm (lửng chó)', pitch: 0.75, art: () => { const k = '#4A3324'; return wrap(`
<path d="M56 56C46 40 48 24 58 24C70 24 78 36 80 46ZM144 56C154 40 152 24 142 24C130 24 122 36 120 46Z" fill="#8A6246"/>
<ellipse cx="78" cy="190" rx="14" ry="8" fill="#6E4C36"/><ellipse cx="122" cy="190" rx="14" ry="8" fill="#6E4C36"/>
<path d="M100 96C138 96 154 120 154 146C154 172 134 188 100 188C66 188 46 172 46 146C46 120 62 96 100 96Z" fill="#B0835E"/>
<path d="M66 126H134L140 176C130 184 116 188 100 188C84 188 70 184 60 176Z" fill="#2F6E8E"/>${l('M66 126L58 106M134 126L142 106M80 152H120', 2.4)}
<path d="M100 34C134 34 154 54 154 80C154 104 134 118 100 118C66 118 46 104 46 80C46 54 66 34 100 34Z" fill="#B0835E"/>
<path d="M56 76C62 64 84 64 92 78C92 92 78 98 66 96C56 92 52 84 56 76ZM144 76C138 64 116 64 108 78C108 92 122 98 134 96C144 92 148 84 144 76Z" fill="#6E4C36" stroke="none"/>
<path d="M82 94C86 86 114 86 118 94C120 108 110 114 100 114C90 114 80 108 82 94Z" fill="#F3E0C8" stroke="none"/>
<g stroke="none"><circle cx="76" cy="80" r="6.500" fill="#fff"/><circle cx="124" cy="80" r="6.500" fill="#fff"/></g>${dot(77, 80, k, 0.8)}${dot(123, 80, k, 0.8)}
<path d="M94 92Q100 89 106 92Q104 98 100 98Q96 98 94 92Z" fill="${k}"/>${l('M92 104Q96 107 100 103Q104 107 108 104', 2.4)}
<path d="M50 60C80 50 120 50 150 60L148 48C118 38 82 38 52 48Z" fill="#fff"/><path d="M150 54L166 46L164 60Z" fill="#fff"/><circle cx="100" cy="47" r="4" fill="#D8455F" stroke="none"/>
<path d="M50 134C38 138 36 152 44 156C54 158 58 148 60 142" fill="#6E4C36"/><path d="M150 134C162 138 164 152 156 156C146 158 142 148 140 142" fill="#6E4C36"/>`, k); } },
    // かえるのケロ: 弁当屋の先輩で、友達になる
    kero: { name: 'ケロ', vi: 'Kero (ếch)', pitch: 1.25, art: () => { const k = '#23513A'; return wrap(`
<ellipse cx="72" cy="191" rx="18" ry="7" fill="#8CCB6E"/><ellipse cx="128" cy="191" rx="18" ry="7" fill="#8CCB6E"/>
<path d="M100 108C130 108 144 128 144 150C144 174 126 188 100 188C74 188 56 174 56 150C56 128 70 108 100 108Z" fill="#8CCB6E"/>
<path d="M100 122C120 122 128 138 128 154C128 172 116 184 100 184C84 184 72 172 72 154C72 138 80 122 100 122Z" fill="#EEF6CF" stroke="none"/>
<path d="M58 60C54 44 64 34 76 34C86 34 92 42 92 50H108C108 42 114 34 124 34C136 34 146 44 142 60C154 68 158 78 156 88C152 110 130 120 100 120C70 120 48 110 44 88C42 78 46 68 58 60Z" fill="#8CCB6E"/>
<circle cx="75" cy="52" r="11" fill="#fff"/><circle cx="125" cy="52" r="11" fill="#fff"/>${dot(76, 53, k)}${dot(124, 53, k)}
${l('M70 90Q100 108 130 90')}<g stroke="none" fill="#F39A7C" opacity=".8"><ellipse cx="60" cy="86" rx="7" ry="4.500"/><ellipse cx="140" cy="86" rx="7" ry="4.500"/></g>
<path d="M62 122C78 132 122 132 138 122L136 134C120 142 80 142 64 134Z" fill="#F4C64F"/><path d="M118 136L128 156L112 152Z" fill="#F4C64F"/>
<path d="M58 140C46 144 42 156 50 162C58 164 64 156 66 150" fill="#8CCB6E"/><path d="M142 140C154 144 158 156 150 162C142 164 136 156 134 150" fill="#8CCB6E"/>`, k); } },
    // さぎの先生: 白い羽と、聴診器
    sagi: { name: '先生[せんせい]', vi: 'Bác sĩ (cò)', pitch: 0.95, art: () => { const k = '#3A4757'; return wrap(`
${l('M84 180V194M116 180V194', 4)}
<path d="M62 60C48 50 40 34 44 24C58 28 70 40 76 50Z" fill="#6D8296"/>
<path d="M100 98C138 98 152 122 152 146C152 170 132 184 100 184C68 184 48 170 48 146C48 122 62 98 100 98Z" fill="#fff"/>
<path d="M100 40C124 40 138 56 138 78C138 100 122 114 100 114C78 114 62 100 62 78C62 56 76 40 100 40Z" fill="#fff"/>
<path d="M66 60C78 46 122 46 134 60C124 56 112 56 100 60C88 56 76 56 66 60Z" fill="#6D8296"/>
${dot(82, 76, k)}${dot(118, 76, k)}<path d="M88 86H112L100 108Z" fill="#F2B544"/>${l('M92 93H108', 1.8)}
${l('M76 112C76 136 92 142 100 142C108 142 124 136 124 112', 3)}<circle cx="100" cy="149" r="7" fill="#C9D6DF"/>
<path d="M50 136C38 146 36 164 44 172C56 170 62 158 62 146" fill="#E8EEF2"/><path d="M150 136C162 146 164 164 156 172C144 170 138 158 138 146" fill="#E8EEF2"/>`, k); } },
    // すずめさん: となりの人で、弁当屋のお客さん
    suzume: { name: 'すずめさん', vi: 'Chị Sẻ (chim sẻ)', pitch: 1.1, art: () => { const k = '#4B3323'; return wrap(`
${l('M84 180V194M76 195H92M116 180V194M108 195H124', 3.4)}
<path d="M100 52C140 52 158 86 158 124C158 162 134 184 100 184C66 184 42 162 42 124C42 86 60 52 100 52Z" fill="#F6EBDD"/>
<path d="M46 104C46 72 66 50 100 50C134 50 154 72 154 104C142 92 130 92 122 100C114 90 86 90 78 100C70 92 58 92 46 104Z" fill="#A8693F"/>
<g stroke="none" fill="#5E3A24"><ellipse cx="62" cy="122" rx="9" ry="7"/><ellipse cx="138" cy="122" rx="9" ry="7"/></g>
${dot(80, 110, k)}${dot(120, 110, k)}<path d="M90 118Q100 112 110 118L100 129Z" fill="#5C5148"/>
<path d="M44 128C32 142 38 162 54 166C64 156 62 140 56 130Z" fill="#A8693F"/><path d="M156 128C168 142 162 162 146 166C136 156 138 140 144 130Z" fill="#A8693F"/>
${l('M46 146L58 150M154 146L142 150', 2)}<path d="M80 142C90 152 110 152 120 142L122 152C110 162 90 162 78 152Z" fill="#7FB9A6"/>`, k); } },
    // いぬさん: 交番・受付・屋台と、町のあちこちで会う
    inu: { name: 'いぬさん', vi: 'Anh Cún (chó Shiba)', pitch: 0.9, art: () => { const k = '#5A3A1E'; return wrap(`
<path d="M58 62L56 22L88 44ZM142 62L144 22L112 44Z" fill="#E3A35B"/><path d="M64 52L63 34L78 45ZM136 52L137 34L122 45Z" fill="#F8D9BC" stroke="none"/>
<ellipse cx="78" cy="190" rx="14" ry="8" fill="#FFF6E8"/><ellipse cx="122" cy="190" rx="14" ry="8" fill="#FFF6E8"/>
<path d="M100 100C134 100 150 122 150 148C150 174 130 188 100 188C70 188 50 174 50 148C50 122 66 100 100 100Z" fill="#E3A35B"/>
<path d="M66 118H134L142 160C142 176 124 188 100 188C76 188 58 176 58 160Z" fill="#48678F"/>${l('M100 120V186', 2)}<g stroke="none" fill="#F4C64F"><circle cx="108" cy="136" r="3"/><circle cx="108" cy="154" r="3"/><circle cx="108" cy="172" r="3"/></g>
<path d="M100 38C132 38 150 58 150 82C150 106 130 120 100 120C70 120 50 106 50 82C50 58 68 38 100 38Z" fill="#E3A35B"/>
<path d="M54 92C66 84 80 88 86 82C90 72 110 72 114 82C120 88 134 84 146 92C142 110 124 119 100 119C76 119 58 110 54 92Z" fill="#FFF6E8" stroke="none"/>
<g stroke="none" fill="#FFF6E8"><ellipse cx="80" cy="62" rx="6" ry="4"/><ellipse cx="120" cy="62" rx="6" ry="4"/></g>
${dot(78, 80, k)}${dot(122, 80, k)}<path d="M92 88Q100 84 108 88Q106 96 100 96Q94 96 92 88Z" fill="${k}"/>${l('M90 101Q95 106 100 100Q105 106 110 101', 2.4)}
<path d="M54 138C42 142 40 156 48 160C56 162 62 152 62 146" fill="#48678F"/><path d="M146 138C158 142 160 156 152 160C144 162 138 152 138 146" fill="#48678F"/>`, k); } },
  };
  V.CAST = CAST;
  V.cast = (id) => (CAST[id] ? CAST[id].art() : '');
})(window);
