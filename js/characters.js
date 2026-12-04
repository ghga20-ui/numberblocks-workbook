/* ==========================================================================
   Numberblocks 1~20 character artwork and compact SVG figures
   Supports: color mode & B&W coloring mode, poses, Numberlings, and #4 mascot
   ========================================================================== */
(function () {
  window.NB = window.NB || {};

  const CHARACTER_META = {
    1: {
      nameKo: '하나', nameEn: 'ONE',
      cols: 1, rows: 1,
      colors: ['#EF4444'],
      stroke: '#B91C1C',
      accent: '#DC2626',
      tagline: '하나! 시작이 좋아요!'
    },
    2: {
      nameKo: '둘', nameEn: 'TWO',
      cols: 1, rows: 2,
      colors: ['#F97316', '#FB923C'],
      stroke: '#C2410C',
      accent: '#7C3AED',
      tagline: '둘! 멋쟁이 안경 2!'
    },
    3: {
      nameKo: '셋', nameEn: 'THREE',
      cols: 1, rows: 3,
      colors: ['#FACC15', '#FDE047', '#FACC15'],
      stroke: '#A16207',
      accent: '#EF4444',
      tagline: '셋! 하나, 둘, 셋!'
    },
    4: {
      nameKo: '넷', nameEn: 'FOUR',
      cols: 2, rows: 2,
      colors: ['#22C55E', '#4ADE80', '#16A34A', '#22C55E'],
      stroke: '#15803D',
      accent: '#166534',
      tagline: '네모네모 4! 윤서야 파이팅!'
    },
    5: {
      nameKo: '다섯', nameEn: 'FIVE',
      cols: 1, rows: 5,
      colors: ['#38BDF8', '#0EA5E9', '#0284C7', '#0EA5E9', '#38BDF8'],
      stroke: '#0369A1',
      accent: '#EF4444',
      tagline: '다섯! 하이파이브!'
    },
    6: {
      nameKo: '여섯', nameEn: 'SIX',
      cols: 2, rows: 3,
      colors: ['#8B5CF6', '#7C3AED', '#A78BFA', '#8B5CF6', '#7C3AED', '#A78BFA'],
      stroke: '#5B21B6',
      accent: '#FFFFFF',
      tagline: '여섯! 주사위 놀이하자!'
    },
    7: {
      nameKo: '일곱', nameEn: 'SEVEN',
      cols: 1, rows: 7,
      // Top to bottom rainbow: Violet -> Indigo -> Blue -> Green -> Yellow -> Orange -> Red
      colors: ['#A855F7', '#6366F1', '#3B82F6', '#22C55E', '#FACC15', '#FB923C', '#EF4444'],
      stroke: '#4338CA',
      accent: '#FACC15',
      tagline: '일곱! 무지개 행운 7!'
    },
    8: {
      nameKo: '여덟', nameEn: 'EIGHT',
      cols: 2, rows: 4,
      colors: ['#EC4899', '#DB2777', '#F472B6', '#EC4899', '#DB2777', '#F472B6', '#EC4899', '#DB2777'],
      stroke: '#9D174D',
      accent: '#701A75',
      tagline: '여덟! 옥토블록 출동!'
    },
    9: {
      nameKo: '아홉', nameEn: 'NINE',
      cols: 3, rows: 3,
      // Three shades of gray, darkest at the top.
      colors: [
        '#64748B', '#64748B', '#64748B',
        '#94A3B8', '#94A3B8', '#94A3B8',
        '#CBD5E1', '#CBD5E1', '#CBD5E1'
      ],
      stroke: '#334155',
      accent: '#475569',
      tagline: '아홉! 3×3 큰 네모 9!'
    },
    10: {
      nameKo: '열', nameEn: 'TEN',
      cols: 2, rows: 5,
      colors: Array(10).fill('#FFFFFF'),
      stroke: '#EF4444',
      accent: '#EF4444',
      tagline: '열! 로켓 발사 10!'
    }
  };

  // The occupied cells match the front of each character illustration.
  const teenCharacters = [
    ['열하나', 'ELEVEN', '#C52F39', ['.#', '##', '##', '##', '##', '##']],
    ['열둘', 'TWELVE', '#C54A22', ['###', '###', '###', '###']],
    ['열셋', 'THIRTEEN', '#A46A00', ['.##', '###', '##.', '##.', '##.', '##.']],
    ['열넷', 'FOURTEEN', '#2B8135', ['##', '##', '##', '##', '##', '##', '##']],
    ['열다섯', 'FIFTEEN', '#087A9B', ['....#', '...##', '..###', '.####', '#####']],
    ['열여섯', 'SIXTEEN', '#683BA5', ['####', '####', '####', '####']],
    ['열일곱', 'SEVENTEEN', '#694595', ['...#', '####', '###.', '###.', '.##.', '.##.', '.##.']],
    ['열여덟', 'EIGHTEEN', '#AD2178', ['###', '###', '###', '###', '###', '###']],
    ['열아홉', 'NINETEEN', '#555B63', ['###.', '####', '####', '####', '####']],
    ['스물', 'TWENTY', '#AD560B', ['######', '#....#', '#....#', '#....#', '#....#', '######']]
  ];
  teenCharacters.forEach(([nameKo, nameEn, stroke, layout], index) => {
    CHARACTER_META[index + 11] = { nameKo, nameEn, stroke, layout, cols: layout[0].length, rows: layout.length };
  });
  const CHARACTER_NUMBERS = [4, ...Object.keys(CHARACTER_META).map(Number).filter(n => n !== 4)];

  function starPolygon(cx, cy, outerR, innerR, points) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / points) * i - Math.PI / 2;
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  /**
   * Render a Numberblocks character (1~20) from the color or coloring artwork.
   * The first ten also have compact vector figures without limbs.
   */
  function renderCharacter(num, opts = {}) {
    const n = Math.max(1, Math.min(20, Math.round(num)));
    const bw = !!opts.bw;
    const targetH = opts.height || 96;
    const cls = opts.className ? ` ${opts.className}` : '';

    if (!bw || opts.useImageInBw) {
      const imgFile = (n === 4 && opts.hero) ? 'assets/characters/nb-4-hero.png' : `assets/characters/nb-${n}.png`;
      const bwClass = bw ? ' nb-char-img-bw' : '';
      return `<img class="nb-char-img${bwClass}${cls}" src="${imgFile}" alt="넘버블록스 ${n}" style="height: ${targetH}px; width: auto; max-width: ${Math.round(targetH * 1.15)}px;" />`;
    }

    if (opts.showLimbs === false && n <= 10) {
      return renderCharacterSvg(n, opts);
    }

    const imgFile = n === 4 && opts.hero ? 'nb-4-hero.png' : `nb-${n}.png`;
    const numberHeight = opts.showNumberling === false ? 0 : Math.round(targetH * 0.21);
    const numberling = numberHeight ? `
      <svg width="${numberHeight * 2}" height="${numberHeight}" viewBox="0 0 48 24" aria-hidden="true">
        <text x="24" y="19.5" text-anchor="middle" font-size="21" font-weight="900"
          fill="#FFFFFF" stroke="#111111" stroke-width="1.7" paint-order="stroke">${n}</text>
      </svg>` : '';
    return `<span class="nb-char-outline${cls}">${numberling}
      <img class="nb-char-img" src="assets/characters/coloring/${imgFile}" alt="넘버블록스 ${n}"
        style="height: ${targetH - numberHeight}px; width: auto; max-width: ${Math.round(targetH * 1.15)}px;" />
    </span>`;
  }

  function renderCharacterSvg(num, opts = {}) {
    const n = Math.max(1, Math.min(10, Math.round(num)));
    const meta = CHARACTER_META[n];
    const bw = !!opts.bw;
    const showNumberling = opts.showNumberling !== false;
    const showLimbs = opts.showLimbs !== false;
    const pose = opts.pose || 'happy';
    const targetH = opts.height || 96;

    // Unit block size in SVG viewBox coordinates
    const u = 30;
    const cols = meta.cols;
    const rows = meta.rows;
    const bodyW = cols * u;
    const bodyH = rows * u;

    const hasHeadpiece = n === 3 || n === 7;
    const topPad = showNumberling ? (hasHeadpiece ? 44 : 32) : (hasHeadpiece ? 22 : 10);
    const handPad = { 5: 30, 8: 28 };
    const sidePad = showLimbs ? (handPad[n] || 22) : 8;
    const bottomPad = showLimbs ? 18 : 8;

    const vbW = bodyW + sidePad * 2;
    const vbH = bodyH + topPad + bottomPad;
    const bx = sidePad;
    const by = topPad;

    const lineStroke = bw ? '#1E293B' : meta.stroke;
    const limbStroke = bw ? '#1E293B' : (n === 10 ? '#EF4444' : meta.stroke);

    let svgParts = [];

    // 1. Limbs (behind body)
    if (showLimbs && n === 8) {
      const tentacles = [
        `M ${bx + 2} ${by + bodyH} q -7 12 -16 10`,
        `M ${bx + bodyW - 2} ${by + bodyH} q 7 12 16 10`
      ];
      for (let row = 1; row <= 3; row++) {
        const y = by + (row + 0.6) * u;
        tentacles.push(`M ${bx + 3} ${y} c -17 11 -29 -10 -16 -15`);
        tentacles.push(`M ${bx + bodyW - 3} ${y} c 17 11 29 -10 16 -15`);
      }

      svgParts.push(`<g stroke-linecap="round" fill="none">
        ${tentacles.map(d => `<path d="${d}" stroke="${limbStroke}" stroke-width="8" />
          ${bw ? `<path d="${d}" stroke="#FFFFFF" stroke-width="4.5" />` : ''}`).join('')}
      </g>`);
    } else if (showLimbs) {
      const armY = by + Math.min(bodyH * 0.55, bodyH - u * 0.45);
      const leftArmEnd = pose === 'cheer'
        ? { x: bx - 15, y: armY - 14 }
        : (pose === 'wave' ? { x: bx - 14, y: armY - 12 } : { x: bx - 13, y: armY + 6 });
      const rightArmEnd = (pose === 'cheer' || pose === 'wave' || n === 5)
        ? { x: bx + bodyW + 15, y: armY - 15 }
        : { x: bx + bodyW + 13, y: armY + 6 };

      svgParts.push(`
        <g class="nb-limbs" stroke="${limbStroke}" stroke-width="3.6" stroke-linecap="round" fill="none">
          <path d="M ${bx + 2} ${armY} Q ${bx - 8} ${armY - 2} ${leftArmEnd.x} ${leftArmEnd.y}" />
          <path d="M ${bx + bodyW - 2} ${armY} Q ${bx + bodyW + 8} ${armY - 2} ${rightArmEnd.x} ${rightArmEnd.y}" />
          <circle cx="${leftArmEnd.x}" cy="${leftArmEnd.y}" r="3.4" fill="${bw ? '#FFFFFF' : (n === 10 ? '#EF4444' : meta.colors[0])}" stroke="${limbStroke}" stroke-width="2" />
          ${n === 5
            ? `<g transform="translate(${rightArmEnd.x} ${rightArmEnd.y})" stroke-width="1.3" stroke-linejoin="round">
                <path d="M -4 4 l -4 -5 q -1 -3 2 -2 l 2 2 l -2 -8 q 0 -3 2 -1 l 2 5 l 0 -8 q 1 -3 3 -1
                  l 1 8 l 2 -7 q 2 -2 3 1 l -1 8 l 3 -4 q 3 -1 2 2 l -4 9 q -2 4 -7 4 Z"
                  fill="${bw ? '#FFFFFF' : '#1E3A8A'}" />
                <polygon points="${starPolygon(2, 0, 3.3, 1.5, 5)}" fill="${bw ? '#FFFFFF' : '#7DD3FC'}" stroke-width="0.8" />
              </g>`
            : `<circle cx="${rightArmEnd.x}" cy="${rightArmEnd.y}" r="3.4" fill="${bw ? '#FFFFFF' : (n === 10 ? '#EF4444' : meta.colors[0])}" stroke="${limbStroke}" stroke-width="2" />`
          }
        </g>
      `);

      // Legs
      const legY = by + bodyH;
      const lx1 = bx + bodyW * 0.32;
      const lx2 = bx + bodyW * 0.68;
      const footColor = bw ? '#FFFFFF' : (n === 2 ? '#7C3AED' : (n === 10 ? '#EF4444' : meta.stroke));
      svgParts.push(`
        <g class="nb-legs">
          <line x1="${lx1}" y1="${legY - 1}" x2="${lx1 - 2}" y2="${legY + 11}" stroke="${limbStroke}" stroke-width="3.8" stroke-linecap="round" />
          <line x1="${lx2}" y1="${legY - 1}" x2="${lx2 + 2}" y2="${legY + 11}" stroke="${limbStroke}" stroke-width="3.8" stroke-linecap="round" />
          <ellipse cx="${lx1 - 4}" cy="${legY + 12}" rx="6.5" ry="3.8" fill="${footColor}" stroke="${bw ? '#1E293B' : footColor}" stroke-width="1.8" />
          <ellipse cx="${lx2 + 4}" cy="${legY + 12}" rx="6.5" ry="3.8" fill="${footColor}" stroke="${bw ? '#1E293B' : footColor}" stroke-width="1.8" />
        </g>
      `);
    }

    // 2. Numberling (floating number above head)
    if (showNumberling) {
      const nlY = hasHeadpiece ? by - 19 : by - 8;
      const nlColor = bw ? '#FFFFFF' : (n === 10 ? '#EF4444' : (n === 3 ? '#D97706' : meta.stroke));
      svgParts.push(`
        <text x="${bx + bodyW / 2}" y="${nlY}" text-anchor="middle"
          font-family="'NanumSquareRound', 'Malgun Gothic', sans-serif"
          font-weight="900" font-size="22"
          fill="${bw ? '#FFFFFF' : nlColor}"
          stroke="${bw ? '#1E293B' : '#FFFFFF'}"
          stroke-width="${bw ? '1.8' : '3.5'}"
          paint-order="stroke">${n}</text>
      `);
    }

    // 3. Crown for 3
    if (n === 3) {
      const cx = bx + bodyW / 2;
      const cy = by;
      svgParts.push(`
        <polygon points="${cx - 12},${cy + 1} ${cx - 10},${cy - 11} ${cx - 4},${cy - 4} ${cx},${cy - 13} ${cx + 4},${cy - 4} ${cx + 10},${cy - 11} ${cx + 12},${cy + 1}"
          fill="${bw ? '#FFFFFF' : '#EF4444'}" stroke="${bw ? '#1E293B' : '#991B1B'}" stroke-width="2" stroke-linejoin="round" />
      `);
    }
    if (n === 7) {
      const crestColors = [...meta.colors].reverse();
      svgParts.push(`<g transform="translate(${bx + bodyW / 2} ${by + 2})">
        ${crestColors.map((color, i) => `<rect x="${(i - 3) * 2.4 - 1.3}" y="${i === 3 ? -18 : -15}"
          width="3" height="19" rx="1.1" transform="rotate(${(i - 3) * 9})"
          fill="${bw ? '#FFFFFF' : color}" stroke="${bw ? lineStroke : color}" stroke-width="0.9" />`).join('')}
      </g>`);
    }

    // 4. Blocks Grid
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = bx + c * u;
        const y = by + r * u;
        const fill = bw ? '#FFFFFF' : meta.colors[idx % meta.colors.length];
        const bStroke = bw ? '#1E293B' : meta.stroke;
        svgParts.push(`
          <rect x="${x + 0.8}" y="${y + 0.8}" width="${u - 1.6}" height="${u - 1.6}" rx="4.5"
            fill="${fill}" stroke="${bStroke}" stroke-width="${n === 10 && !bw ? '2.8' : '2.2'}" />
        `);
        // Subtle top-left bevel highlight in color mode
        if (!bw && n !== 10) {
          svgParts.push(`
            <path d="M ${x + 5} ${y + u - 5} L ${x + 5} ${y + 5} L ${x + u - 5} ${y + 5}"
              fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2.2" stroke-linecap="round" />
          `);
        }
        // Ten's inner white/red subtle frame in B&W mode so she is distinct
        if (bw && n === 10) {
          svgParts.push(`
            <rect x="${x + 4.5}" y="${y + 4.5}" width="${u - 9}" height="${u - 9}" rx="2.5"
              fill="none" stroke="#64748B" stroke-width="1" stroke-dasharray="2.5 2" />
          `);
        }
        idx++;
      }
    }

    // 5. Special body details (3 buttons, 6 dice dots)
    if (n === 3) {
      for (const offset of [0.23, 0.5, 0.77]) {
        svgParts.push(`<circle cx="${bx + u / 2}" cy="${by + u * (1 + offset)}" r="3.1"
          fill="${bw ? '#FFFFFF' : '#EF4444'}" stroke="${bw ? lineStroke : '#991B1B'}" stroke-width="1.5" />`);
      }
    }
    if (n === 6) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          svgParts.push(`<circle cx="${bx + u * (col + 0.5)}" cy="${by + u * (row + 0.5)}" r="4"
            fill="${bw ? '#FFFFFF' : '#A5B4FC'}" stroke="${bw ? lineStroke : 'none'}" stroke-width="1.2" />`);
        }
      }
    }

    // 6. Face Features (centered near top block(s))
    const faceCx = bx + bodyW / 2;
    const faceCy = by + (rows === 1 ? u * 0.5 : (rows === 2 && cols === 2 ? u * 0.72 : u * 0.65));

    if (n === 1) {
      // One: single big expressive eye + cute smile
      svgParts.push(`
        <circle cx="${faceCx}" cy="${faceCy - 3}" r="7.5" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.8" />
        <circle cx="${faceCx}" cy="${faceCy - 2.5}" r="3.8" fill="#1E293B" />
        <circle cx="${faceCx - 1.4}" cy="${faceCy - 4}" r="1.4" fill="#FFFFFF" />
        <path d="M ${faceCx - 5} ${faceCy + 7.5} Q ${faceCx} ${faceCy + 11.5} ${faceCx + 5} ${faceCy + 7.5}"
          fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round" />
      `);
    } else if (n === 2) {
      // Two: signature purple oval glasses
      const gColor = bw ? '#1E293B' : '#6D28D9';
      svgParts.push(`
        <ellipse cx="${faceCx - 7}" cy="${faceCy - 4}" rx="6" ry="7.5" fill="#FFFFFF" stroke="${gColor}" stroke-width="2.4" />
        <ellipse cx="${faceCx + 7}" cy="${faceCy - 4}" rx="6" ry="7.5" fill="#FFFFFF" stroke="${gColor}" stroke-width="2.4" />
        <line x1="${faceCx - 1.5}" y1="${faceCy - 3}" x2="${faceCx + 1.5}" y2="${faceCy - 3}" stroke="${gColor}" stroke-width="2.4" />
        <circle cx="${faceCx - 7}" cy="${faceCy - 2.5}" r="2.6" fill="#1E293B" />
        <circle cx="${faceCx + 7}" cy="${faceCy - 2.5}" r="2.6" fill="#1E293B" />
        <path d="M ${faceCx - 6} ${faceCy + 8} Q ${faceCx} ${faceCy + 13} ${faceCx + 6} ${faceCy + 8}"
          fill="none" stroke="#1E293B" stroke-width="2.1" stroke-linecap="round" />
      `);
    } else if (n === 4) {
      // Four (Yoonseo's favorite!): Iconic SQUARE eyes, SQUARE dark-green eyebrows, joyful big smile!
      const browColor = bw ? '#1E293B' : '#14532D';
      svgParts.push(`
        ${[-19, -12, 5, 12].map(x => `<rect x="${faceCx + x}" y="${by - 1.5}" width="6.3" height="6.3" rx="0.9"
          fill="${bw ? '#FFFFFF' : browColor}" stroke="${browColor}" stroke-width="1.3" />`).join('')}
        <rect x="${faceCx - 16}" y="${faceCy - 8}" width="11" height="11" rx="2" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
        <rect x="${faceCx + 5}" y="${faceCy - 8}" width="11" height="11" rx="2" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
        <rect x="${faceCx - 12.2}" y="${faceCy - 4.2}" width="4.8" height="4.8" rx="1" fill="#1E293B" />
        <rect x="${faceCx + 8.8}" y="${faceCy - 4.2}" width="4.8" height="4.8" rx="1" fill="#1E293B" />
        <rect x="${faceCx - 11.5}" y="${faceCy - 3.5}" width="1.8" height="1.8" fill="#FFFFFF" />
        <rect x="${faceCx + 9.5}" y="${faceCy - 3.5}" width="1.8" height="1.8" fill="#FFFFFF" />
        <path d="M ${faceCx - 11} ${faceCy + 9} Q ${faceCx} ${faceCy + 19} ${faceCx + 11} ${faceCy + 9} Z"
          fill="${bw ? '#FFFFFF' : '#14532D'}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round" />
        <path d="M ${faceCx - 7} ${faceCy + 11.5} Q ${faceCx} ${faceCy + 16} ${faceCx + 7} ${faceCy + 11.5}"
          fill="none" stroke="${bw ? '#1E293B' : '#F43F5E'}" stroke-width="2" stroke-linecap="round" />
      `);
    } else if (n === 5) {
      // Five: Star around left eye!
      const starPts = starPolygon(faceCx - 6.5, faceCy - 2.5, 9.5, 4.8, 5);
      svgParts.push(`
        <polygon points="${starPts}" fill="${bw ? '#FFFFFF' : '#BAE6FD'}" stroke="${bw ? '#1E293B' : '#0369A1'}" stroke-width="1.6" />
        <circle cx="${faceCx - 6.5}" cy="${faceCy - 2.5}" r="4.3" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
        <circle cx="${faceCx + 6.5}" cy="${faceCy - 2.5}" r="4.5" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
        <circle cx="${faceCx - 6.5}" cy="${faceCy - 2.2}" r="2.2" fill="#1E293B" />
        <circle cx="${faceCx + 6.5}" cy="${faceCy - 2.2}" r="2.2" fill="#1E293B" />
        <path d="M ${faceCx - 6} ${faceCy + 7.5} Q ${faceCx} ${faceCy + 13} ${faceCx + 6} ${faceCy + 7.5}"
          fill="none" stroke="#1E293B" stroke-width="2.1" stroke-linecap="round" />
      `);
    } else if (n === 6) {
      const eyesY = by + u * 0.85;
      const lips = bw ? lineStroke : '#F472B6';
      svgParts.push(`
        ${[bx + 2, bx + bodyW - 2].map(x => `<g transform="translate(${x} ${eyesY})">
          <path d="M -3 -5 l -2 -3 M 0 -5 v -4 M 3 -5 l 2 -3" stroke="${bw ? lineStroke : '#EF4444'}" stroke-width="1.6" stroke-linecap="round" />
          <circle r="5.5" fill="#FFFFFF" stroke="${bw ? lineStroke : '#EF4444'}" stroke-width="2" />
          <circle cy="0.5" r="2.4" fill="${lineStroke}" />
        </g>`).join('')}
        <path d="M ${faceCx - 9} ${by + u * 1.68} q 9 5 18 0 q -3 11 -9 10 q -6 1 -9 -10 Z"
          fill="#FFFFFF" stroke="${lips}" stroke-width="1.7" stroke-linejoin="round" />
      `);
    } else if (n === 8) {
      // Eight: Octoblock superhero mask!
      const maskFill = bw ? '#E2E8F0' : '#701A75';
      svgParts.push(`
        <path transform="translate(${faceCx} ${faceCy - 3})"
          d="M 0 -5 Q -8 -13 -16 -7 L -22 -10 L -19 -5 L -24 -4 L -20 -1 L -24 2 L -18 3 L -20 7
             Q -9 9 0 4 Q 9 9 20 7 L 18 3 L 24 2 L 20 -1 L 24 -4 L 19 -5 L 22 -10 L 16 -7 Q 8 -13 0 -5 Z"
          fill="${maskFill}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round" />
        <circle cx="${faceCx - 8.5}" cy="${faceCy - 2.5}" r="4.8" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
        <circle cx="${faceCx + 8.5}" cy="${faceCy - 2.5}" r="4.8" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
        <circle cx="${faceCx - 8.5}" cy="${faceCy - 2}" r="2.3" fill="#1E293B" />
        <circle cx="${faceCx + 8.5}" cy="${faceCy - 2}" r="2.3" fill="#1E293B" />
        <path d="M ${faceCx - 8} ${faceCy + 10} Q ${faceCx} ${faceCy + 16} ${faceCx + 8} ${faceCy + 10}"
          fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />
      `);
    } else if (n === 10) {
      // Ten: Two red star eyes!
      const s1 = starPolygon(faceCx - 10, faceCy - 2, 9.5, 4.8, 5);
      const s2 = starPolygon(faceCx + 10, faceCy - 2, 9.5, 4.8, 5);
      const starFill = bw ? '#FFFFFF' : '#FEE2E2';
      const starStroke = bw ? '#1E293B' : '#EF4444';
      svgParts.push(`
        <polygon points="${s1}" fill="${starFill}" stroke="${starStroke}" stroke-width="1.8" />
        <polygon points="${s2}" fill="${starFill}" stroke="${starStroke}" stroke-width="1.8" />
        <circle cx="${faceCx - 10}" cy="${faceCy - 2}" r="3.6" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.4" />
        <circle cx="${faceCx + 10}" cy="${faceCy - 2}" r="3.6" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.4" />
        <circle cx="${faceCx - 10}" cy="${faceCy - 1.8}" r="1.9" fill="#1E293B" />
        <circle cx="${faceCx + 10}" cy="${faceCy - 1.8}" r="1.9" fill="#1E293B" />
        <path d="M ${faceCx - 9} ${faceCy + 10} Q ${faceCx} ${faceCy + 16} ${faceCx + 9} ${faceCy + 10}"
          fill="none" stroke="${starStroke}" stroke-width="2.2" stroke-linecap="round" />
      `);
    } else if (n === 9) {
      const eyeFrame = bw ? '#FFFFFF' : '#334155';
      svgParts.push(`
        ${[-16, 16].map(offset => `<g transform="translate(${faceCx + offset} ${by + 18})">
          <rect x="-10" y="-16" width="20" height="4.5" rx="1.6" fill="${eyeFrame}" stroke="${lineStroke}" stroke-width="1.5" />
          <rect x="-8" y="-8" width="16" height="15" rx="3" fill="#FFFFFF" stroke="${lineStroke}" stroke-width="2.2" />
          <circle cy="2" r="3.7" fill="${lineStroke}" />
          <circle cx="-1.1" r="1.1" fill="#FFFFFF" />
        </g>`).join('')}
        <path d="M ${faceCx - 16} ${by + 44} q 16 10 32 0 q -3 15 -16 15 q -13 0 -16 -15 Z"
          fill="#FFFFFF" stroke="${lineStroke}" stroke-width="2.4" stroke-linejoin="round" />
      `);
    } else {
      const eyeSpread = 6.2;
      const eyeR = 4.5;
      svgParts.push(`
        ${n === 7 ? `<rect x="${faceCx - 13}" y="${faceCy - 8}" width="26" height="10.5" rx="4.5"
          fill="#FFFFFF" stroke="${bw ? lineStroke : '#FACC15'}" stroke-width="1.5" />` : ''}
        <circle cx="${faceCx - eyeSpread}" cy="${faceCy - 2.5}" r="${eyeR}" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.7" />
        <circle cx="${faceCx + eyeSpread}" cy="${faceCy - 2.5}" r="${eyeR}" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.7" />
        <circle cx="${faceCx - eyeSpread}" cy="${faceCy - 2}" r="${eyeR * 0.48}" fill="#1E293B" />
        <circle cx="${faceCx + eyeSpread}" cy="${faceCy - 2}" r="${eyeR * 0.48}" fill="#1E293B" />
        <circle cx="${faceCx - eyeSpread - 1}" cy="${faceCy - 3.3}" r="1.1" fill="#FFFFFF" />
        <circle cx="${faceCx + eyeSpread - 1}" cy="${faceCy - 3.3}" r="1.1" fill="#FFFFFF" />
        <path d="M ${faceCx - eyeSpread * 0.85} ${faceCy + 7.5} Q ${faceCx} ${faceCy + 13.5} ${faceCx + eyeSpread * 0.85} ${faceCy + 7.5}"
          fill="none" stroke="#1E293B" stroke-width="2.1" stroke-linecap="round" />
      `);
    }

    const aspect = vbW / vbH;
    const widthPx = Math.round(targetH * aspect);
    const cls = opts.className ? ` class="${opts.className}"` : '';

    return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" width="${widthPx}" height="${targetH}" aria-label="Numberblock ${n}">${svgParts.join('')}</svg>`;
  }

  /**
   * Compact mini-blocks bar (for counting / arithmetic visuals)
   */
  function renderMiniBlocks(count, opts = {}) {
    const n = Math.max(0, Math.min(20, count));
    const bw = !!opts.bw;
    const size = opts.blockSize || 16;
    const gap = 2;
    const meta = CHARACTER_META[Math.min(10, Math.max(1, n))] || CHARACTER_META[4];

    if (n === 0) return '';
    // Use 2 rows if > 5 for neat compact layout
    const perRow = n <= 5 ? n : Math.ceil(n / 2);
    const rows = n <= 5 ? 1 : 2;
    const w = perRow * (size + gap) + gap;
    const h = rows * (size + gap) + gap;

    let rects = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const x = gap + c * (size + gap);
      const y = gap + r * (size + gap);
      const fill = bw ? '#FFFFFF' : (n <= 10 ? meta.colors[i % meta.colors.length] : (i < 10 ? '#FFFFFF' : CHARACTER_META[Math.min(10, n - 10)].colors[0]));
      const stroke = bw ? '#1E293B' : (n <= 10 ? meta.stroke : (i < 10 ? '#EF4444' : CHARACTER_META[Math.min(10, n - 10)].stroke));
      rects.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${rects.join('')}</svg>`;
  }

  /**
   * Mini 4-block reward stamp (2x2 green square for bottom of every page!)
   */
  function renderFourRewardStamps(bw = false) {
    const blocks = [];
    const s = 18;
    const stroke = bw ? '#1E293B' : '#15803D';
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 26;
      blocks.push(`
        <g transform="translate(${x}, 4)">
          <rect x="0" y="0" width="${s}" height="${s}" rx="3.5" fill="#FFFFFF" stroke="${stroke}" stroke-width="2" stroke-dasharray="3 2" />
          <rect x="4" y="4" width="3.5" height="3.5" rx="0.8" fill="none" stroke="${stroke}" stroke-width="1.1" opacity="0.45" />
          <rect x="10.5" y="4" width="3.5" height="3.5" rx="0.8" fill="none" stroke="${stroke}" stroke-width="1.1" opacity="0.45" />
          <path d="M 5 12 Q 9 15 13 12" fill="none" stroke="${stroke}" stroke-width="1.1" opacity="0.45" stroke-linecap="round" />
        </g>
      `);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 26" width="190" height="46">${blocks.join('')}</svg>`;
  }

  window.NB.CHARACTER_META = CHARACTER_META;
  window.NB.CHARACTER_NUMBERS = CHARACTER_NUMBERS;
  window.NB.renderCharacter = renderCharacter;
  window.NB.renderMiniBlocks = renderMiniBlocks;
  window.NB.renderFourRewardStamps = renderFourRewardStamps;
})();
