// 蓮の子の絵。花びら1枚の形を、角度と大きさを変えて並べる。
(function (root) {
  'use strict';
  const V = root.View = root.View || {};
  const INK = '#6B2F47', SKIN = '#FFE9EF', SHADE = '#FBD3DF';

  // 根もとが (0,0) で、上を向いた花びら
  const PETAL = 'M0 4C-15 -6 -23 -30 -17 -50C-13 -63 -5 -71 0 -78C5 -71 13 -63 17 -50C23 -30 15 -6 0 4Z';
  const VEIN = 'M0 -10C-1 -28 -1 -44 0 -60M-7 -16C-10 -30 -10 -40 -7 -50M7 -16C10 -30 10 -40 7 -50';
  // [角度, 大きさ, 濃いか, 幅の倍率] を、後ろから順に
  const BLOOM = [
    [[-40, 0.74, 1, 1.25], [40, 0.74, 1, 1.25], [-20, 0.9, 0, 1.35], [20, 0.9, 0, 1.35], [0, 0.96, 1, 1.5]],
    [[-76, 0.72, 1], [76, 0.72, 1], [-50, 0.86, 0], [50, 0.86, 0], [-24, 0.94, 1], [24, 0.94, 1], [0, 0.9, 0]],
    [[-112, 0.72, 1], [112, 0.72, 1], [-84, 0.86, 1], [84, 0.86, 1], [-56, 0.98, 1], [56, 0.98, 1], [-28, 1.06, 1], [28, 1.06, 1], [0, 1.1, 1],
      [-70, 0.72, 0], [70, 0.72, 0], [-42, 0.8, 0], [42, 0.8, 0], [-14, 0.86, 0], [14, 0.86, 0]],
  ];
  const petal = ([deg, size, deep, wide = 1]) => `<g transform="translate(100 88) rotate(${deg}) scale(${(size * wide).toFixed(3)} ${size})"><path d="${PETAL}" fill="url(#hs-${deep ? 'deep' : 'pale'})" stroke="${INK}" stroke-width="${(2.6 / size).toFixed(2)}" stroke-linejoin="round"/><path d="${VEIN}" fill="none" stroke="#E07C9E" stroke-width="1.3" stroke-linecap="round" opacity=".55"/></g>`;

  const line = (d, w = 2.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${5.4 * s}" ry="${7.2 * s}" fill="#4A1F30"/><circle cx="${x + 1.9}" cy="${y - 2.8 * s}" r="${2.2 * s}" fill="#fff"/><circle cx="${x - 1.7}" cy="${y + 2.8 * s}" r="1.1" fill="#fff" opacity=".8"/>`;
  const EYES = {
    open: `<g class="blink">${eye(80, 122)}${eye(120, 122)}</g>`,
    wide: `${eye(80, 121, 1.2)}${eye(120, 121, 1.2)}`,
    smile: line('M73 124C76 117 84 117 87 124', 3.2) + line('M113 124C116 117 124 117 127 124', 3.2),
    shut: line('M73 121C76 126 84 126 87 121', 3) + line('M113 121C116 126 124 126 127 121', 3),
    wet: `${eye(80, 122, 1.12)}${eye(120, 122, 1.12)}<path d="M74 128C77 132 83 132 86 128C85 134 75 134 74 128Z" fill="#9CD3EE"/><path d="M114 128C117 132 123 132 126 128C125 134 115 134 114 128Z" fill="#9CD3EE"/>`,
  };
  const MOUTH = {
    cat: line('M93 135Q96.500 139.500 100 135Q103.500 139.500 107 135'),
    open: `<path d="M92 134Q100 132 108 134Q107 147 100 147Q93 147 92 134Z" fill="#B23A60" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/><path d="M95.500 143Q100 139 104.500 143Q102 147 100 147Q98 147 95.500 143Z" fill="#F59BB5"/>`,
    small: `<ellipse cx="100" cy="137" rx="3.600" ry="4.400" fill="#B23A60" stroke="${INK}" stroke-width="2.200"/>`,
    wave: line('M89 138Q92.700 133 96.400 138Q100 143 103.600 138Q107.300 133 111 138'),
    flat: line('M95 137Q100 135 105 137'),
  };
  const BROW = { sad: line('M72 108Q79 104 86 106', 2.4) + line('M114 106Q121 104 128 108', 2.4), up: line('M73 107Q80 102 87 105', 2.4) + line('M113 103Q121 100 127 105', 2.4), none: '' };
  const tears = '<g class="tears"><path d="M71 130C66 139 64 146 69 148C75 149 75 140 71 130Z" fill="#9CD3EE" stroke="#4C93B8" stroke-width="1.600"/><path d="M129 130C134 139 136 146 131 148C125 149 125 140 129 130Z" fill="#9CD3EE" stroke="#4C93B8" stroke-width="1.600"/></g>';
  const question = `<g class="puzzle"><path d="M150 62C150 50 170 50 170 62C170 71 160 70 160 80" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/><circle cx="160" cy="90" r="3" fill="${INK}"/></g>`;
  const sweat = '<path d="M137 100C133 108 132 113 136.500 114C141 114 141 108 137 100Z" fill="#9CD3EE" stroke="#4C93B8" stroke-width="1.500"/>';

  // 顔: [目, 口, まゆ, 足すもの, うで]
  const MOODS = {
    calm: ['open', 'cat', 'none', '', 'rest'], happy: ['smile', 'open', 'none', '', 'up'], talk: ['open', 'open', 'none', '', 'rest'],
    cry: ['wet', 'wave', 'sad', tears, 'chest'], sad: ['wet', 'wave', 'sad', '', 'chest'], puzzled: ['wide', 'small', 'up', question, 'chest'],
    flustered: ['wide', 'wave', 'sad', sweat, 'chest'], sleep: ['shut', 'flat', 'none', '', 'rest'], sick: ['shut', 'wave', 'sad', sweat, 'rest'], shy: ['open', 'flat', 'sad', '', 'chest'],
  };
  const arm = (d) => `<path d="${d}" fill="${SKIN}" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ARMS = {
    rest: arm('M56 143C44 146 40 157 46 163C53 166 60 160 63 153') + arm('M144 143C156 146 160 157 154 163C147 166 140 160 137 153'),
    up: arm('M57 142C44 137 35 124 41 117C48 112 57 122 64 134') + arm('M143 142C156 137 165 124 159 117C152 112 143 122 136 134'),
    chest: arm('M57 146C58 155 70 161 78 157C82 151 75 146 66 144') + arm('M143 146C142 155 130 161 122 157C118 151 125 146 134 144'),
  };
  const BODY = 'M100 76C133 76 151 98 151 128C151 143 147 155 140 165C131 178 117 184 100 184C83 184 69 178 60 165C53 155 49 143 49 128C49 98 67 76 100 76Z';
  const LEAF = 'M55 156C63 160 68 166 72 174C78 164 88 160 100 160C112 160 122 164 128 174C132 166 137 160 145 156C146 176 128 191 100 191C72 191 54 176 55 156Z';

  function hasu({ stage = 0, mood = 'calm' } = {}) {
    const [e, m, b, extra, arms] = MOODS[mood] || MOODS.calm;
    const red = mood === 'sick' ? 1 : 0.75;
    return `<svg class="hasu mood-${mood}" viewBox="0 0 200 204" aria-hidden="true"><defs>
<linearGradient id="hs-deep" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE3EB"/><stop offset=".55" stop-color="#F7AFC5"/><stop offset="1" stop-color="#E56F96"/></linearGradient>
<linearGradient id="hs-pale" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF3F6"/><stop offset=".6" stop-color="#FCCFDC"/><stop offset="1" stop-color="#F08FAF"/></linearGradient></defs>
<ellipse cx="100" cy="197" rx="46" ry="5" fill="#0F3B3A" opacity=".16"/>
<g class="sway">${BLOOM[stage].map(petal).join('')}</g>
<ellipse cx="82" cy="190" rx="12" ry="7.500" fill="${SKIN}" stroke="${INK}" stroke-width="2.600"/><ellipse cx="118" cy="190" rx="12" ry="7.500" fill="${SKIN}" stroke="${INK}" stroke-width="2.600"/>
<path d="${BODY}" fill="${SKIN}" stroke="${INK}" stroke-width="2.800"/>
<path d="M139 100C147 116 147 143 136 160C143 152 151 143 151 128C151 116 147 107 139 100Z" fill="${SHADE}"/>
<path d="${LEAF}" fill="#A9D08A" stroke="#3E6B38" stroke-width="2.600" stroke-linejoin="round"/>
${line('M100 164L100 186M84 168C85 175 87 181 90 186M116 168C115 175 113 181 110 186', 1.5, '#6E9F57')}
${ARMS[arms]}
<ellipse cx="67" cy="134" rx="8.500" ry="5.200" fill="#F4859F" opacity="${red}"/><ellipse cx="133" cy="134" rx="8.500" ry="5.200" fill="#F4859F" opacity="${red}"/>
${EYES[e]}${MOUTH[m]}${BROW[b]}${extra}</svg>`;
  }
  // 花だけの絵。池に小さく並べるので、色は1色ずつ塗り、線を太くする
  V.blossom = (stage, dull) => BLOOM[stage].map(([deg, size, deep, wide = 1]) => `<path d="${PETAL}" transform="translate(100 88) rotate(${deg}) scale(${(size * wide).toFixed(3)} ${size})" fill="${dull ? (deep ? '#D3A9B7' : '#E9D3DA') : deep ? '#F08FAF' : '#FCCFDC'}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`).join('');
  V.hasu = hasu;
  V.MOODS = Object.keys(MOODS);
})(window);
