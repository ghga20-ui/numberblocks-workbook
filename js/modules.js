/* ==========================================================================
   5 Worksheet Module Generators + Cover + 20-Slot Sticker Chart
   Designed for A4 Portrait (210mm x 297mm), right-handed left->right layout,
   high cognitive engagement + gentle 42-month fine-motor scaffolding.
   ========================================================================== */
(function () {
  window.NB = window.NB || {};

  // Deterministic seeded PRNG (Mulberry32) so shuffles & PDFs are reproducible
  function createRng(seed) {
    let a = (seed >>> 0) || 123456;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 단짝 친구(메인 캐릭터): 왼쪽 메뉴에서 고름. 기본 4
  function mainNum(cfg) {
    const n = Number(cfg && cfg.mainChar);
    return window.NB.CHARACTER_META && window.NB.CHARACTER_META[n] ? n : 4;
  }
  // 글에 쓰는 이름: 4는 '초록 4', 나머지는 '친구 7'처럼
  function mainName(cfg) {
    const n = mainNum(cfg);
    return n === 4 ? '초록 4' : `친구 ${n}`;
  }

  // 이름 끝 글자 받침에 따라 조사 고르기: josa('윤서','아/야') -> '윤서야', josa('지민','아/야') -> '지민아'
  function josa(name, pair) {
    const str = String(name || '');
    const last = str.charAt(str.length - 1);
    if (/[0-9]/.test(last)) {
      // 0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔 → 받침 있음 / 10·20 … (십) → 받침 있음
      const hasB = /0$/.test(str) ? true : '13678'.includes(last);
      const [w, wo] = pair.split('/');
      return str + (hasB ? w : wo);
    }
    const code = str.charCodeAt(str.length - 1) - 0xac00;
    const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
    const [withBatchim, withoutBatchim] = pair.split('/');
    return str + (hasBatchim ? withBatchim : withoutBatchim);
  }
  window.NB.josa = josa;
  window.NB.childOf = childOf;
  window.NB.ownerOf = ownerOf;
  window.NB.mainNum = mainNum;
  window.NB.mainName = mainName;

  // 따라 쓰기 칸 기본 크기: 28mm (A4 화면 96dpi 기준 106px). 크레용 선이 칸을 덜 넘게.
  const BOX = 106;

  const TEEN_LINE_TRACKS = [
    ['zigzag', 11, 12],
    ['stairs', 13, 14],
    ['castle', 15, 16],
    ['zigzag', 17, 18],
    ['castle', 19, 20]
  ];

  function levelBadgeText(level) {
    if (level === 1) return '1단계 입문 (굵은 길)';
    if (level === 2) return '2단계 연습 (점선)';
    return '3단계 도전 (연한 점선)';
  }

  /**
   * Standard A4 Worksheet Frame with Header (#4 Mascot + Name/Date) & Footer (4-block reward)
   */
  // 아이 이름(비워 둘 수 있음)과 '○○의' / '나의'
  function childOf(cfg) { return String((cfg && cfg.childName) || '').trim(); }
  function ownerOf(cfg) { const n = childOf(cfg); return n ? `${n}의` : '나의'; }

  function wrapPage(cfg, opts, bodyHtml) {
    const childName = esc(childOf(cfg));
    const bw = !!cfg.bw;
    const defCheer = childOf(cfg)
      ? `${josa(childOf(cfg), '아/야')}, ${josa(mainName(cfg), '이랑/랑')} 같이 그려 보자.`
      : `${josa(mainName(cfg), '이랑/랑')} 같이 그려 보자.`;
    const cheer = esc((bw ? (t) => String(t).replace(/빨간 점/g, '까만 동그라미') : (t) => t)(opts.cheer || defCheer));
    const moduleTag = String(opts.moduleTag || '');
    const title = esc(opts.title || '그리기 놀이');
    // 흑백 색칠본에서는 시작점이 까맣게 찍히므로 안내 문구도 맞춰 바꿈
    const bwText = (t) => (bw ? String(t).replace(/빨간 점/g, '까만 동그라미') : t);
    const subtitle = esc(bwText(opts.subtitle || ''));
    const pageLabel = esc(opts.pageLabel || '');
    const fourSvg = window.NB.renderCharacter(mainNum(cfg), { height: 68, bw, showNumberling: false, pose: 'wave' });

    // 블록 띠: 영역 번호(①~⑤)만큼 블록을 칠함. 색 대신 칠한 블록 수로 영역을 구분
    const circled = '①②③④⑤';
    const areaNo = Math.max(0, circled.indexOf(moduleTag.charAt(0)) + 1);
    const areaName = esc(moduleTag.replace(/^[①-⑤]\s*/, ''));
    const strip = [1, 2, 3, 4, 5].map((i) => `<span class="strip-block ${i <= areaNo ? 'on' : ''}"></span>`).join('');

    return `
      <section class="a4-page grid-page ${bw ? 'mode-bw' : 'mode-color'}">
        <header class="sheet-header">
          <div class="header-left">
            <div class="area-strip" aria-label="${areaName}">${strip}<span class="area-name">${areaName}</span>${cfg.dayLabel ? `<span class="day-tag">${esc(cfg.dayLabel)}</span>` : ''}</div>
            <h1 class="sheet-title">${title}</h1>
          </div>
          <div class="header-right">
            <div class="cheer-line">${cheer}</div>
            <div class="mascot-mini">${fourSvg}</div>
          </div>
        </header>

        <main class="sheet-body ${opts.bodyClass || ''}">
          ${bwText(bodyHtml)}
        </main>

        <footer class="sheet-footer">
          <div class="parent-note">
            ${subtitle ? `<span class="parent-label">부모님</span><span class="parent-text">${subtitle}</span>` : ''}
            <span class="page-num">${childName ? `${childName} · ` : ''}${pageLabel}</span>
          </div>
        </footer>
      </section>
    `;
  }

  /* ========================================================================
     P01: COVER PAGE
     ======================================================================== */
  function renderCoverPage(cfg) {
    const childName = childOf(cfg);
    const bw = !!cfg.bw;
    const level = cfg.level || 1;

    const main = mainNum(cfg);
    const buddy = mainName(cfg);
    // 주변 친구: 1~10 가운데 단짝을 뺀 친구들
    const friends = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== main);
    const half = Math.ceil(friends.length / 2);
    const topRow = friends.slice(0, half).map((n) =>
      `<div class="cover-friend">${window.NB.renderCharacter(n, { height: 78, bw, pose: 'happy' })}</div>`
    ).join('');
    const botRow = friends.slice(half).map((n) =>
      `<div class="cover-friend">${window.NB.renderCharacter(n, { height: 84, bw, pose: 'cheer' })}</div>`
    ).join('');
    const heroFour = window.NB.renderCharacter(main, { height: 210, bw, pose: 'cheer', showNumberling: true, hero: main === 4 });

    // Name tracing right on the cover!
    // 이름이 비어 있으면 빈칸 3개에 직접 써 보기
    const nameChars = Array.from(childName).slice(0, 5);
    const nameBoxes = nameChars.length
      ? nameChars.map((ch) => window.NB.renderFontTraceBox(ch, { level, size: 78, bw, accentColor: '#16A34A' })).join('')
      : [0, 1, 2].map(() => window.NB.renderFontTraceBox('가', { level, size: 78, bw, accentColor: '#16A34A', isBlankChallenge: true })).join('');

    return `
      <section class="a4-page cover-page ${bw ? 'mode-bw' : 'mode-color'}">
        <div class="cover-border">

          <div class="cover-title-block">
            <h1 class="cover-title">
              <span class="ct-sub">${esc(ownerOf(cfg))} 넘버블록스</span>
              <span class="ct-main">그리기 놀이책</span>
            </h1>
            <p class="cover-subtitle">${josa(buddy, '과/와')} 친구들이 함께하는 선·도형·숫자·글자 놀이</p>
          </div>

          <div class="cover-hero-stage">
            <div class="cover-friends-row">${topRow}</div>
            <div class="cover-four-spotlight">
              <div class="spotlight-badge">★ ${esc(ownerOf(cfg))} 단짝 친구 ${main} ★</div>
              ${heroFour}
              <div class="spotlight-quote">"안녕${childName ? ` ${josa(esc(childName), '아/야')}` : ''}! ${main === 4 ? '네모네모 4랑' : josa(buddy, '이랑/랑')} 매일 즐겁게 그려 보자."</div>
            </div>
            <div class="cover-friends-row">${botRow}</div>
          </div>

          <div class="cover-name-card">
            <div class="cover-name-label">${nameChars.length ? '내 이름을 따라 써 봐요.' : '내 이름을 써 봐요.'}</div>
            <div class="cover-name-boxes">${nameBoxes}</div>
          </div>

          <div class="cover-footer-note">
            <span>__TOTAL__장 워크북 세트</span>
            <span>•</span>
            <span>${levelBadgeText(level)}</span>
            <span>•</span>
            <span>${bw ? '흑백 색칠 놀이용' : '컬러 인쇄용'}</span>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     P02: 20-SLOT REWARD STICKER CHART
     ======================================================================== */
  // 칭찬판: 칸 수를 활동 장 수에 맞춤 (cfg.stickerPlan 길이 = 활동 장 수)
  function renderStickerPage(cfg) {
    const childName = childOf(cfg);
    const bw = !!cfg.bw;
    const plan = Array.isArray(cfg.stickerPlan) && cfg.stickerPlan.length
      ? cfg.stickerPlan.slice(0, 80)
      : Array.from({ length: 20 }, () => ({}));
    const n = plan.length;
    // 칸 수에 맞춰 줄·칸 고르기 (A4 세로에 맞게 칸이 너무 납작해지지 않게)
    const cols = n <= 12 ? 3 : n <= 20 ? 4 : n <= 30 ? 5 : n <= 42 ? 6 : n <= 56 ? 7 : 8;
    const rows = Math.max(4, Math.ceil(n / cols)); // 칸이 적어도 너무 커지지 않게
    const scale = Math.max(0.42, Math.min(1.25, 4 / cols, 5 / rows));
    const charH = Math.round(76 * scale);

    const slots = plan.map((p, k) => {
      const i = k + 1;
      const last = i === n;
      // 캐릭터는 마지막 칸에만. 주간 세트는 하루 끝 칸에 글자로만 표시
      const isMilestone = last;
      const miniChar = isMilestone
        ? window.NB.renderCharacter(mainNum(cfg), { height: charH, bw, showNumberling: false, showLimbs: false })
        : `<span class="slot-num-big">${i}</span>`;
      const caption = isMilestone
        ? '★ 다 했어요!'
        : (p.day ? `DAY-${i} · ${esc(p.day)}` : `DAY-${i}`);
      return `
        <div class="sticker-slot ${isMilestone ? 'milestone-slot' : ''}">
          <div class="slot-corner-num">${isMilestone ? `DAY-${i}` : ''}</div>
          <div class="slot-center">${miniChar}</div>
          <div class="slot-caption">${caption}</div>
        </div>
      `;
    });

    const ruleText = `마지막 칸을 채우면 ${josa(mainName(cfg), '이/가')} 기다려요.`;
    const buddyChar = window.NB.renderCharacter(mainNum(cfg), { height: 74, bw, pose: 'cheer' });

    return `
      <section class="a4-page sticker-page ${bw ? 'mode-bw' : 'mode-color'}">
        <div class="sticker-border">
          <header class="sticker-header">
            <h1 class="sticker-title">
              <span class="st-sub">${esc(ownerOf(cfg))} 넘버블록스</span>
              <span class="st-main">${n}칸 칭찬 스티커판</span>
            </h1>
            <div class="sticker-intro-pill">
              <div class="sticker-intro-char">${buddyChar}</div>
              <div class="sticker-intro-text">
                <strong>한 장 끝낼 때마다 스티커를 붙이거나 네모 칸을 색칠해 봐요.</strong><br />
                ${ruleText} ${n}칸을 차곡차곡 채워 보자!
              </div>
            </div>
          </header>

          <div class="sticker-grid" style="--cols:${cols};--rows:${rows};--s:${scale.toFixed(2)}">${slots.join('')}</div>

          <footer class="sticker-footer">
            <span class="sticker-footer-pill">하루에 1~2장씩 끝내고 스티커를 모아 봐요${childName ? ` · ${esc(childName)}` : ''} · __PAGE__</span>
          </footer>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     MODULE 1A: LINE TRACING (선 긋기 워밍업)
     ======================================================================== */
  function renderLineTracingPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const tracks = opts.tracks || [
      { left: 1, right: 2, type: 'straight' },
      { left: 2, right: 3, type: 'straight' },
      { left: 3, right: 4, type: 'gentle-wave' },
      { left: 4, right: 5, type: 'zigzag' },
      { left: 4, right: 10, type: 'stairs' }
    ];

    const rowsHtml = tracks.map((t) => {
      const leftSvg = window.NB.renderCharacter(t.left, { height: 86, bw, showNumberling: true, pose: 'happy' });
      const rightSvg = window.NB.renderCharacter(t.right, { height: 86, bw, showNumberling: true, pose: 'wave' });
      const trackSvg = window.NB.renderLineTrack(t.type, { level, bw, width: 420, height: 72 });
      return `
        <div class="line-row">
          <div class="line-char-box">${leftSvg}</div>
          <div class="line-track-wrap">${trackSvg}</div>
          <div class="line-char-box">${rightSvg}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '① 손 풀기',
      title: opts.title || '넘버블록스 친구 만나러 선 긋기',
      subtitle: opts.subtitle || '빨간 점에서 출발해 오른쪽 친구까지 길을 따라 그려 봐요.',
      cheer: opts.cheer || '끝까지 쭉 이어 보자.',
      pageLabel: opts.pageLabel || '선 긋기',
      accent: '#EF4444',
      bodyClass: 'body-lines'
    }, `<div class="line-rows">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 1B: NUMBERBLOCKS MAZE (초록 4의 네모 미로 탈출)
     ======================================================================== */
  function generateMazeGrid(cols, rows, seed) {
    const rng = createRng(seed);
    const cells = [];
    for (let r = 0; r < rows; r++) {
      cells[r] = [];
      for (let c = 0; c < cols; c++) {
        cells[r][c] = { visited: false, N: true, S: true, E: true, W: true };
      }
    }
    const dirs = [
      { key: 'N', opp: 'S', dr: -1, dc: 0 },
      { key: 'S', opp: 'N', dr: 1, dc: 0 },
      { key: 'E', opp: 'W', dr: 0, dc: 1 },
      { key: 'W', opp: 'E', dr: 0, dc: -1 }
    ];

    function carve(r, c) {
      cells[r][c].visited = true;
      const order = dirs.slice().sort(() => rng() - 0.5);
      for (const d of order) {
        const nr = r + d.dr;
        const nc = c + d.dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !cells[nr][nc].visited) {
          cells[r][c][d.key] = false;
          cells[nr][nc][d.opp] = false;
          carve(nr, nc);
        }
      }
    }
    carve(0, 0);
    // Open entrance (top-left West) and exit (bottom-right East)
    cells[0][0].W = false;
    cells[rows - 1][cols - 1].E = false;
    return cells;
  }

  function renderMazePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const seed = opts.seed || cfg.seed || 404;
    // Calibrated corridor width for 42-month crayon/pencil!
    const cols = level === 1 ? 6 : (level === 2 ? 7 : 8);
    const rows = level === 1 ? 6 : (level === 2 ? 7 : 8);
    const cells = generateMazeGrid(cols, rows, seed);

    const cellSize = Math.floor(470 / Math.max(cols, rows));
    const pad = 22;
    const w = cols * cellSize + pad * 2;
    const h = rows * cellSize + pad * 2;
    const wallColor = bw ? '#1E293B' : '#15803D';

    let floorDots = [];
    let walls = [];
    // Soft green/gray floor grid dots (separate from wall stroke group!)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = pad + c * cellSize + cellSize / 2;
        const cy = pad + r * cellSize + cellSize / 2;
        floorDots.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="${bw ? '#CBD5E1' : '#BBF7D0'}" />`);
      }
    }

    // Wall segments
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = pad + c * cellSize;
        const y = pad + r * cellSize;
        const cell = cells[r][c];
        if (cell.N) walls.push(`<line x1="${x}" y1="${y}" x2="${x + cellSize}" y2="${y}" />`);
        if (cell.S) walls.push(`<line x1="${x}" y1="${y + cellSize}" x2="${x + cellSize}" y2="${y + cellSize}" />`);
        if (cell.W) walls.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + cellSize}" />`);
        if (cell.E) walls.push(`<line x1="${x + cellSize}" y1="${y}" x2="${x + cellSize}" y2="${y + cellSize}" />`);
      }
    }

    // Start & Goal indicators inside SVG
    const startY = pad + cellSize / 2;
    const endY = pad + (rows - 1) * cellSize + cellSize / 2;

    const mazeSvg = `
      <svg class="maze-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
        <rect x="${pad}" y="${pad}" width="${cols * cellSize}" height="${rows * cellSize}" rx="6" fill="${bw ? '#FFFFFF' : '#F0FDF4'}" />
        <g>${floorDots.join('')}</g>
        <g stroke="${wallColor}" stroke-width="6.5" stroke-linecap="round">${walls.join('')}</g>
        <circle cx="${pad - 6}" cy="${startY}" r="8" fill="${bw ? '#1E293B' : '#EF4444'}" />
        <polygon points="${pad + cols * cellSize + 15},${endY} ${pad + cols * cellSize + 2},${endY - 8} ${pad + cols * cellSize + 2},${endY + 8}" fill="${bw ? '#1E293B' : '#22C55E'}" />
      </svg>
    `;

    const startChar = window.NB.renderCharacter(mainNum(cfg), { height: 132, bw, pose: 'wave' });
    const goalChar = window.NB.renderCharacter(10, { height: 132, bw, pose: 'cheer' });

    const bodyHtml = `
      <div class="maze-stage">
        <div class="maze-side maze-start">
          <div class="maze-badge start-badge">출발</div>
          ${startChar}
          <div class="maze-side-text">${mainName(cfg)}</div>
        </div>
        <div class="maze-board-wrap">
          ${mazeSvg}
        </div>
        <div class="maze-side maze-goal">
          <div class="maze-badge goal-badge">도착</div>
          ${goalChar}
          <div class="maze-side-text">로켓 10 친구</div>
        </div>
      </div>
      <div class="maze-bonus-strip">
        <div class="maze-bonus-label">도착한 기념으로 숫자 <strong>${mainNum(cfg)}</strong>${'13678'.includes(String(mainNum(cfg)).slice(-1)) || mainNum(cfg) % 10 === 0 ? '과' : '와'} <strong>10</strong>을 따라 써 봐요.</div>
        <div class="maze-bonus-boxes">
          ${(String(mainNum(cfg)).length === 1 ? [String(mainNum(cfg)), String(mainNum(cfg))] : String(mainNum(cfg)).split('')).map((ch) =>
            window.NB.renderVectorTraceBox(ch, { level, size: 68, bw, accentColor: '#16A34A' })).join('')}
          <span class="bonus-divider">•</span>
          ${window.NB.renderVectorTraceBox('1', { level, size: 68, bw, accentColor: '#EF4444' })}
          ${window.NB.renderVectorTraceBox('0', { level, size: 68, bw, accentColor: '#EF4444' })}
        </div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '① 미로 찾기',
      title: opts.title || `${mainName(cfg)}의 미로 길 찾기`,
      subtitle: `벽에 닿지 않게 길을 따라 ${josa(mainName(cfg), '을/를')} 도착 친구에게 데려다 줘요.`,
      cheer: '어느 길로 가면 10을 만날까?',
      pageLabel: opts.pageLabel || '미로 찾기',
      accent: '#16A34A',
      bodyClass: 'body-maze'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2A: BLOCK DRAWING (넘버블록스 네모 블록 완성하기 — 특히 4의 2x2!)
     ======================================================================== */
  function renderTraceBlockGrid({ cols, rows, layout }, opts = {}) {
    const u = opts.unit || 54;
    const bw = !!opts.bw;
    const level = opts.level || 1;
    const pad = 12;
    const w = cols * u + pad * 2;
    const h = rows * u + pad * 2;
    const dotColor = bw ? '#1E293B' : '#EF4444';

    let parts = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (layout?.[r][c] === '.') continue;
        const x = pad + c * u;
        const y = pad + r * u;
        if (level === 1) {
          parts.push(`<rect x="${x}" y="${y}" width="${u}" height="${u}" rx="6" fill="none" stroke="#E2E8F0" stroke-width="10" />`);
          parts.push(`<rect x="${x}" y="${y}" width="${u}" height="${u}" rx="6" fill="none" stroke="#64748B" stroke-width="2.2" stroke-dasharray="6 5" />`);
        } else if (level === 2) {
          parts.push(`<rect x="${x}" y="${y}" width="${u}" height="${u}" rx="6" fill="none" stroke="#94A3B8" stroke-width="3.6" stroke-dasharray="7 6" />`);
        } else {
          parts.push(`<rect x="${x}" y="${y}" width="${u}" height="${u}" rx="6" fill="none" stroke="#CBD5E1" stroke-width="2.2" stroke-dasharray="5 7" />`);
        }
      }
    }
    const firstCol = layout ? layout[0].indexOf('#') : 0;
    parts.push(`<circle cx="${pad + firstCol * u}" cy="${pad}" r="6" fill="${dotColor}" stroke="#FFFFFF" stroke-width="1.5" />`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${parts.join('')}</svg>`;
  }

  function renderNumberPractice(num, opts) {
    const digits = String(num).split('');
    // 한 자리: 보기 1 + 따라 쓰기 4 / 두 자리(11~20): 칸을 크게 두고 보기 1 + 따라 쓰기 2
    const reps = digits.length === 1 ? [true, false, false, false, false] : [true, false, false];
    return reps.map((isModel, index) => {
      const boxes = digits.map(digit => window.NB.renderVectorTraceBox(digit, {
        ...opts,
        isModel,
        isBlankChallenge: opts.level === 3 && index === reps.length - 1
      })).join('');
      return digits.length === 1 ? boxes : `<span class="answer-trace-group">${boxes}</span>`;
    }).join('');
  }

  function renderBlockDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const targetNum = Object.hasOwn(window.NB.CHARACTER_META, opts.targetNum) ? Number(opts.targetNum) : 4;
    const meta = window.NB.CHARACTER_META[targetNum];
    const hero = window.NB.renderCharacter(targetNum, { height: 150, bw, pose: 'cheer' });

    const unit = meta.rows >= 5 ? 34 : (meta.rows >= 3 ? 46 : 74);
    const grid = renderTraceBlockGrid(meta, { unit, bw, level });
    const gridC = renderTraceBlockGrid(meta, { unit, bw, level: Math.min(3, level + 1) });

    const bodyHtml = `
      <div class="block-hero-row">
        <div class="block-model-card">
          <div class="card-mini-tag">보기</div>
          ${hero}
          <div class="block-model-caption"><strong>${targetNum}</strong> (${meta.nameKo} · ${meta.nameEn}) — 블록 <strong>${targetNum}개</strong></div>
        </div>
        <div class="block-trace-card">
          <div class="card-mini-tag">① 따라 그리고 색칠해요</div>
          ${grid}
          <div class="block-hint-text">빨간 점에서 시작해 네모 블록을 그려 봐요.</div>
        </div>
      </div>

      <div class="block-practice-row">
        <div class="block-trace-card">
          <div class="card-mini-tag">② 한 번 더 그려요</div>
          ${grid}
          <div class="block-hint-text">선을 이어 그린 뒤 좋아하는 색으로 칠해 봐요.</div>
        </div>
        <div class="block-trace-card">
          <div class="card-mini-tag">③ 나만의 ${targetNum} 꾸미기</div>
          ${gridC}
          <div class="block-hint-text">눈과 눈썹, 웃는 입까지 직접 그려 봐요.</div>
        </div>
      </div>

      <div class="block-number-strip">
        <span class="strip-label">숫자 <strong>${targetNum}</strong> 쓰기</span>
        <div class="strip-boxes">
          ${renderNumberPractice(targetNum, { level, size: targetNum < 10 ? 70 : 48, bw, accentColor: meta.stroke })}
        </div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '② 블록 그리기',
      title: opts.title || (targetNum === 4 ? '초록 4의 네모 블록 4개 완성하기' : `넘버블록스 ${targetNum} 블록 그리기`),
      subtitle: `점선을 따라 블록 ${targetNum}개를 그리고 눈과 입도 그려 봐요.`,
      cheer: targetNum === 4 ? '네모 넷이 모이면 바로 나야.' : `블록 ${targetNum}개를 그려 보자.`,
      pageLabel: opts.pageLabel || '블록 그리기',
      accent: meta.stroke,
      bodyClass: 'body-blocks'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2B: BASIC SHAPES TRACING (도형 친구들 크게 따라 그리기)
     ======================================================================== */
  function renderShapeDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const items = opts.items || [
      { shape: 'square', char: 4 },
      { shape: 'circle', char: 1 },
      { shape: 'triangle', char: 3 },
      { shape: 'star', char: 5 }
    ];

    const cards = items.map((it) => {
      const info = window.NB.SHAPE_PATHS[it.shape] || window.NB.SHAPE_PATHS.square;
      const charSvg = window.NB.renderCharacter(it.char, { height: 118, bw, showNumberling: false });
      const shapeSvg = window.NB.renderShapeTrace(it.shape, { level, bw, size: 176 });
      return `
        <div class="shape-card">
          <div class="shape-card-top">
            <span class="shape-name">${info.label}</span>
            <div class="shape-buddy">${charSvg}</div>
          </div>
          <div class="shape-canvas">${shapeSvg}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '② 도형 그리기',
      title: opts.title || '도형 친구들 크게 따라 그리기',
      subtitle: '빨간 점에서 화살표 따라 모양을 그리고 안도 색칠해 봐요.',
      cheer: '어떤 모양부터 그려 볼까?',
      pageLabel: opts.pageLabel || '도형 그리기',
      accent: '#0EA5E9',
      bodyClass: 'body-shapes'
    }, `<div class="shape-grid">${cards}</div>`);
  }

  /* ========================================================================
     MODULE 2C: 1~10 STEP SQUAD STAIRS (1부터 10까지 계단 블록 채우기)
     ======================================================================== */
  function renderStairsDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const u = 42;
    const gap = 14;
    const padX = 24;
    const padY = 26;
    const w = 10 * u + 9 * gap + padX * 2;
    const h = 10 * u + padY * 2 + 24;

    let svgParts = [];
    for (let n = 1; n <= 10; n++) {
      const meta = window.NB.CHARACTER_META[n];
      const x = padX + (n - 1) * (u + gap);
      // Draw blocks from bottom (row 0) up to n-1
      // Top 1~2 blocks are dotted for Yoonseo to trace & complete!
      const missingTop = n <= 2 ? 1 : (n <= 6 ? 2 : 3);
      for (let k = 0; k < n; k++) {
        const y = padY + (10 - 1 - k) * u;
        const isTrace = k >= n - missingTop;
        if (isTrace) {
          svgParts.push(`
            <rect x="${x + 1}" y="${y + 1}" width="${u - 2}" height="${u - 2}" rx="5"
              fill="#FFFFFF" stroke="${level === 1 ? '#64748B' : '#94A3B8'}"
              stroke-width="${level === 1 ? '3' : '2.2'}" stroke-dasharray="6 4" />
          `);
          if (k === n - 1) {
            svgParts.push(`<circle cx="${x + 4}" cy="${y + 4}" r="4" fill="${bw ? '#1E293B' : '#EF4444'}" />`);
          }
        } else {
          // For rainbow 7, render red at bottom up to violet at top (matching nb-7.png)
          const colorIdx = n === 7 ? (meta.colors.length - 1 - k) : (k % meta.colors.length);
          const fill = bw ? '#F1F5F9' : meta.colors[colorIdx];
          const stroke = bw ? '#1E293B' : meta.stroke;
          svgParts.push(`
            <rect x="${x + 1}" y="${y + 1}" width="${u - 2}" height="${u - 2}" rx="5"
              fill="${fill}" stroke="${stroke}" stroke-width="2.2" />
          `);
        }
      }
      // Number label underneath column
      svgParts.push(`
        <text x="${x + u / 2}" y="${padY + 10 * u + 22}" text-anchor="middle"
          font-family="'NanumSquareRound', sans-serif" font-weight="900" font-size="20"
          fill="${bw ? '#1E293B' : meta.stroke}">${n}</text>
      `);
    }

    const traceRow = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) =>
      n < 10
        ? window.NB.renderVectorTraceBox(String(n), { level, size: 54, bw, accentColor: window.NB.CHARACTER_META[n].stroke })
        : `<span class="pair-ten">${window.NB.renderVectorTraceBox('1', { level, size: 46, bw, accentColor: '#EF4444' })}${window.NB.renderVectorTraceBox('0', { level, size: 46, bw, accentColor: '#EF4444' })}</span>`
    ).join('');

    const bodyHtml = `
      <div class="stairs-wrap">
        <svg class="stairs-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%">
          ${svgParts.join('')}
        </svg>
      </div>
      <div class="stairs-trace-section">
        <div class="stairs-trace-label">계단을 다 채웠나요? 아래 숫자 1부터 10까지 따라 써 봐요.</div>
        <div class="stairs-trace-row">${traceRow}</div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '② 블록 계단',
      title: opts.title || '1부터 10까지 넘버블록스 계단 채우기',
      subtitle: '빈 점선 칸을 따라 그리고 색칠해 1~10 계단을 채워 봐요.',
      cheer: '한 칸씩 쑥쑥 올라가 보자.',
      pageLabel: opts.pageLabel || '계단 채우기',
      accent: '#8B5CF6',
      bodyClass: 'body-stairs'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2D: PATTERN COMPLETION (규칙 찾기 & 다음 블록 그리기)
     ======================================================================== */
  function renderPatternDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const patterns = opts.patterns || [
      { seq: [1, 2, 1, 2], ans: 1, hint: '1, 2 반복 규칙' },
      { seq: [2, 4, 2, 4], ans: 2, hint: '2, 4 짝수 규칙' },
      { seq: [1, 2, 3, 4], ans: 5, hint: '1씩 커지는 계단 규칙' },
      { seq: [2, 4, 6, 8], ans: 10, hint: '2씩 뛰어 세기 규칙' }
    ];

    if (Array.isArray(cfg.__answers)) cfg.__answers.push(...patterns.map((p) => p.ans));
    const rowsHtml = patterns.map((p, idx) => {
      const seqHtml = p.seq.map((n) => `
        <div class="pattern-item">
          ${Object.hasOwn(window.NB.CHARACTER_META, n)
            ? window.NB.renderCharacter(n, { height: 88, bw, showNumberling: true, showLimbs: false })
            : `<span class="math-num">${esc(n)}</span>`}
        </div>
      `).join('<span class="pattern-arrow">→</span>');

      const ansBoxes = window.NB.renderAnswerTraceBoxes(p.ans, { level, size: String(p.ans).length > 1 ? 84 : 100, bw, accentColor: '#16A34A', hideAnswer: !!cfg.hideAnswers });

      return `
        <div class="pattern-row">
          <div class="pattern-num-tag">규칙 ${idx + 1}</div>
          <div class="pattern-seq">${seqHtml}</div>
          <span class="pattern-arrow">→</span>
          <div class="pattern-answer-slot">
            <div class="pattern-q-label">다음 숫자는?</div>
            ${ansBoxes}
          </div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '② 규칙 찾기',
      title: opts.title || '다음 넘버블록스는 누구일까요?',
      subtitle: opts.subtitle || '어떤 순서로 이어지는지 보고, 빈칸에 알맞은 숫자를 써 봐요.',
      cheer: opts.cheer || '어떤 규칙이 숨어 있을까?',
      pageLabel: opts.pageLabel || '규칙 찾기',
      accent: '#F97316',
      bodyClass: 'body-patterns'
    }, `<div class="pattern-list">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 3A: NUMBER TRACING (0~20 따라쓰기)
     ======================================================================== */
  function renderNumberTracePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const digits = opts.digits || [1, 2, 3, 4, 5];

    const rowsHtml = digits.map((d) => {
      const charNum = d === 0 ? 10 : d;
      const meta = window.NB.CHARACTER_META[charNum];
      const accent = d === 0 ? '#64748B' : meta.stroke;
      const leftGraphic = d === 0
        ? `<div class="zero-badge"><span class="zero-circle">0</span><span class="zero-sub">영 (ZERO)</span></div>`
        : window.NB.renderCharacter(d, { height: 82, bw, showNumberling: false, pose: d === 4 ? 'cheer' : 'happy' });

      return `
        <div class="trace-row">
          <div class="trace-row-buddy">${leftGraphic}</div>
          <div class="trace-row-boxes">
            ${renderNumberPractice(d, { level, size: d < 10 ? BOX : 88, bw, accentColor: accent })}
          </div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '③ 숫자 따라 쓰기',
      title: opts.title || `숫자 ${digits.join(', ')} 따라 쓰기`,
      subtitle: '빨간 점 1번에서 시작해 화살표 방향대로 숫자를 써 봐요.',
      cheer: '1번부터 차근차근 써 보자.',
      pageLabel: opts.pageLabel || '숫자 쓰기',
      accent: '#2563EB',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 3B: NUMBERBLOCKS ARITHMETIC PUZZLES (연산 놀이 + 답 따라쓰기)
     Supports: add/sub/mul/div/mix AND range 10/20/2digit/3digit!
     ======================================================================== */
  function generateMathProblems(opts = {}) {
    if (opts.problems && opts.problems.length) return opts.problems;

    const rng = createRng(opts.seed || 42);
    const opMode = opts.op || 'add'; // add | sub | mul | div | mix
    const range = opts.range || '10'; // 10 | 20 | 2digit | 3digit
    const count = opts.count || 5;
    const list = [];

    function pickOp() {
      if (opMode !== 'mix') return opMode;
      const pool = range === '10' ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div'];
      return pool[Math.floor(rng() * pool.length)];
    }

    function randInt(min, max) {
      return Math.floor(rng() * (max - min + 1)) + min;
    }

    for (let i = 0; i < count; i++) {
      const op = pickOp();
      let a, b, ans, sym;
      if (op === 'add') {
        sym = '+';
        if (range === '10') {
          a = randInt(1, 6);
          b = randInt(1, Math.min(9 - a, 6));
          if (i === 0) { a = 4; b = 3; } // Feature favorite #4!
        } else if (range === '20') {
          a = randInt(4, 18);
          b = randInt(2, Math.min(10, 20 - a));
        } else if (range === '2digit') {
          a = randInt(12, 65);
          b = randInt(11, 34);
        } else {
          a = randInt(110, 480);
          b = randInt(105, 410);
        }
        ans = a + b;
      } else if (op === 'sub') {
        sym = '−';
        if (range === '10') {
          a = randInt(4, 10);
          b = randInt(1, a - 1);
        } else if (range === '20') {
          a = randInt(10, 20);
          b = randInt(2, 9);
        } else if (range === '2digit') {
          a = randInt(35, 98);
          b = randInt(11, a - 10);
        } else {
          a = randInt(300, 950);
          b = randInt(100, a - 100);
        }
        ans = a - b;
      } else if (op === 'mul') {
        sym = '×';
        if (range === '10' || range === '20') {
          a = i === 0 ? 4 : randInt(2, 5);
          b = randInt(2, 5);
        } else if (range === '2digit') {
          a = randInt(2, 9);
          b = randInt(2, 9);
        } else {
          a = randInt(10, 25);
          b = randInt(2, 9);
        }
        ans = a * b;
      } else {
        sym = '÷';
        b = randInt(2, range === '10' ? 4 : 9);
        ans = randInt(2, range === '3digit' ? 20 : 9);
        a = b * ans;
      }
      list.push({ a, b, sym, ans });
    }
    return list;
  }

  function renderMathPuzzlePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const problems = generateMathProblems(opts);
    if (Array.isArray(cfg.__answers)) cfg.__answers.push(...problems.map((p) => p.ans));
    const hasCharacter = num => Object.hasOwn(window.NB.CHARACTER_META, num);

    const cardsHtml = problems.map((p, idx) => {
      // 모든 연산에서 같은 자리: 숫자마다 위에 캐릭터(1~20), 없으면 블록(덧셈·뺄셈 20 이하), 그것도 없으면 빈자리
      const isAddSub = p.sym === '+' || p.sym === '−';
      // 20까지는 그 수의 친구, 21부터는 끝자리 친구(31→1, 53→3), 끝자리가 0이면 10
      const charFor = (n) => (n <= 20 ? n : (n % 10 || 10));
      const visOf = (n) => (hasCharacter(charFor(n))
        ? window.NB.renderCharacter(charFor(n), { height: 92, bw, showNumberling: false, showLimbs: false })
        : (isAddSub && n <= 20 ? window.NB.renderMiniBlocks(n, { bw, blockSize: 13 }) : ''));
      const leftVisual = visOf(p.a);
      const rightVisual = visOf(p.b);

      const ansHtml = window.NB.renderAnswerTraceBoxes(p.ans, {
        level,
        hideAnswer: !!cfg.hideAnswers,
        size: String(p.ans).length <= 2 ? 100 : (String(p.ans).length === 3 ? 88 : 72),
        bw,
        accentColor: '#16A34A'
      });

      return `
        <div class="math-card">
          <div class="math-index">${idx + 1}</div>
          <div class="math-expr">
            <div class="math-term">
              <div class="math-vis">${leftVisual}</div>
              <span class="math-num">${p.a}</span>
            </div>
            <span class="math-op">${p.sym}</span>
            <div class="math-term">
              <div class="math-vis">${rightVisual}</div>
              <span class="math-num">${p.b}</span>
            </div>
            <span class="math-op">=</span>
          </div>
          <div class="math-ans-wrap">${ansHtml}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '③ 연산 놀이',
      title: opts.title || '넘버블록스 합체 연산 놀이',
      subtitle: opts.subtitle || '답을 생각해 보고, 오른쪽 큰 칸에 숫자를 써 봐요.',
      cheer: opts.cheer || '블록을 세어 보니 쉽네.',
      pageLabel: opts.pageLabel || '연산 놀이',
      accent: '#16A34A',
      bodyClass: 'body-math'
    }, `<div class="math-list">${cardsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 4: HANGUL TRACING (한글 따라쓰기 — 프리셋 + 부모님 직접 입력)
     ======================================================================== */
  const HANGUL_PRESETS = {
    'name-blocks': {
      title: '내 이름과 넘버블록스 한글 따라 쓰기',
      words: (name) => (name ? [name, '네모', '블록', '숫자'] : ['네모', '블록', '숫자', '친구'])
    },
    'korean-numbers': {
      title: '넘버블록스 한글 숫자 (하나~다섯)',
      firstChar: 1,
      words: () => ['하나', '둘', '셋', '넷', '다섯']
    },
    'korean-numbers-2': {
      title: '넘버블록스 한글 숫자 (여섯~열)',
      firstChar: 6,
      words: () => ['여섯', '일곱', '여덟', '아홉', '열']
    },
    'korean-numbers-3': {
      title: '넘버블록스 한글 숫자 (열하나~열다섯)',
      firstChar: 11,
      words: () => [11, 12, 13, 14, 15].map(n => window.NB.CHARACTER_META[n].nameKo)
    },
    'korean-numbers-4': {
      title: '넘버블록스 한글 숫자 (열여섯~스물)',
      firstChar: 16,
      words: () => [16, 17, 18, 19, 20].map(n => window.NB.CHARACTER_META[n].nameKo)
    },
    'easy-words': {
      title: '재미있는 한글 낱말 따라 쓰기',
      words: () => ['기차', '사과', '포도', '우주', '공룡']
    },
    'jamo-consonants': {
      title: '기초 한글 자음 따라 쓰기 (ㄱ~ㅁ)',
      words: () => ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ']
    },
    'jamo-consonants-2': {
      title: '기초 한글 자음 따라 쓰기 (ㅂ~ㅎ)',
      words: () => ['ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅎ']
    },
    'jamo-vowels': {
      title: '기초 한글 모음 따라 쓰기 (ㅏ~ㅣ)',
      words: () => ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ']
    }
  };

  function renderHangulPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    let words = opts.words;
    let title = opts.title;
    let firstChar;

    if (!words || !words.length) {
      const preset = HANGUL_PRESETS[opts.preset || 'name-blocks'] || HANGUL_PRESETS['name-blocks'];
      words = preset.words(childOf(cfg));
      title = title || preset.title;
      firstChar = preset.firstChar;
    }

    // Clamp to max 5 rows per A4 sheet for comfortable 42-month size
    const cleanWords = words.map((w) => String(w).trim()).filter(Boolean).slice(0, 5);
    const charSequence = [4, 1, 2, 3, 5];

    // 낱말은 4글자까지. 보기 1번 + 따라 쓰기: 1글자 4번, 2글자 2번, 3·4글자 1번
    const wordChars = cleanWords.map((w) => Array.from(w).slice(0, 4));
    const rowsHtml = wordChars.map((chars, idx) => {
      const char = firstChar ? firstChar + idx : charSequence[idx % charSequence.length];
      const four = chars.length === 4;
      const single = chars.length === 1;
      const boxSize = single ? BOX : four ? 68 : 88;
      const buddy = window.NB.renderCharacter(char, { height: four ? 76 : 92, bw, showNumberling: false });
      const totalReps = single ? 4 : chars.length >= 3 ? 1 : 2;

      const modelGroup = chars.map((ch) =>
        window.NB.renderFontTraceBox(ch, { level, size: boxSize, bw, isModel: true, accentColor: '#16A34A' })
      ).join('');

      const traceGroups = [];
      for (let r = 0; r < totalReps; r++) {
        const isLastRep = r === totalReps - 1;
        const grp = chars.map((ch, ci) =>
          window.NB.renderFontTraceBox(ch, {
            level, size: boxSize, bw, accentColor: '#16A34A',
            isBlankChallenge: level === 3 && isLastRep && (single || ci === chars.length - 1)
          })
        ).join('');
        traceGroups.push(single ? grp : `<div class="word-group">${grp}</div>`);
      }
      const groups = single
        ? `<div class="word-group word-model-group">${modelGroup}</div><div class="word-group">${traceGroups.join('')}</div>`
        : `<div class="word-group word-model-group">${modelGroup}</div>${traceGroups.join('')}`;

      return `
        <div class="word-row ${four ? 'word-row-3' : ''}">
          <div class="word-buddy">${buddy}</div>
          <div class="word-groups-wrap">${groups}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: title || '재미있는 한글 따라 쓰기',
      subtitle: '왼쪽 글자를 소리 내어 읽고, 오른쪽 칸에 따라 써 봐요.',
      cheer: '또박또박 써 보자.',
      pageLabel: opts.pageLabel || '한글 쓰기',
      accent: '#7C3AED',
      bodyClass: 'body-words'
    }, `<div class="word-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 5: ALPHABET & ENGLISH NUMBERBLOCKS TRACING
     ======================================================================== */
  const ENGLISH_PRESETS = {
    'nb-1-5': {
      title: '넘버블록스 영어 (ONE~FIVE)',
      items: [
        { word: 'ONE', char: 1 },
        { word: 'TWO', char: 2 },
        { word: 'THREE', char: 3 },
        { word: 'FOUR', char: 4 },
        { word: 'FIVE', char: 5 }
      ]
    },
    'nb-6-10': {
      title: '넘버블록스 영어 (SIX ~ TEN & SQUARE)',
      items: [
        { word: 'SIX', char: 6 },
        { word: 'SEVEN', char: 7 },
        { word: 'EIGHT', char: 8 },
        { word: 'NINE', char: 9 },
        { word: 'TEN', char: 10 }
      ]
    },
    'nb-11-15': {
      title: '넘버블록스 영어 (ELEVEN ~ FIFTEEN)',
      items: [11, 12, 13, 14, 15].map(char => ({ char, word: window.NB.CHARACTER_META[char].nameEn }))
    },
    'nb-16-20': {
      title: '넘버블록스 영어 (SIXTEEN ~ TWENTY)',
      items: [16, 17, 18, 19, 20].map(char => ({ char, word: window.NB.CHARACTER_META[char].nameEn }))
    },
    'nb-favorites': {
      title: '좋아하는 넘버블록스 영어 (FOUR·SQUARE)',
      items: [
        { word: 'FOUR', char: 4 },
        { word: 'SQUARE', char: 4 },
        { word: 'BLOCK', char: 9 },
        { word: 'STAR', char: 5 },
        { word: 'TEN', char: 10 }
      ]
    },
    'alpha-1': {
      title: '알파벳 대문자 따라 쓰기 (A~E)',
      items: ['A', 'B', 'C', 'D', 'E'].map((w, i) => ({ word: w, char: i + 1 }))
    },
    'alpha-2': {
      title: '알파벳 대문자 따라 쓰기 (F~J)',
      items: ['F', 'G', 'H', 'I', 'J'].map((w, i) => ({ word: w, char: i + 6 }))
    },
    'alpha-straight': {
      title: '곧은 선 알파벳 쓰기 (E·F·H·L·T)',
      items: ['E', 'F', 'H', 'L', 'T'].map((w, i) => ({ word: w, char: [4, 1, 2, 3, 5][i] }))
    }
  };

  function renderEnglishPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    let items = opts.items;
    let title = opts.title;

    if (opts.words && opts.words.length) {
      items = opts.words.map((w, i) => ({ word: String(w).trim().toUpperCase().slice(0, 7), char: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10][i % 10] })).filter((x) => x.word);
    } else if (!items) {
      const preset = ENGLISH_PRESETS[opts.preset || 'nb-1-5'] || ENGLISH_PRESETS['nb-1-5'];
      items = preset.items;
      title = title || preset.title;
    }

    const cleanItems = items.slice(0, 5);

    const rowsHtml = cleanItems.map((it) => {
      const word = String(it.word);
      const chars = Array.from(word);
      const meta = window.NB.CHARACTER_META[it.char || 4] || window.NB.CHARACTER_META[4];
      const buddy = window.NB.renderCharacter(it.char || 4, { height: 92, bw, showNumberling: false });

      if (chars.length === 1) {
        // Single alphabet letter: Model + 5 vector stroke boxes
        const modelBox = window.NB.renderVectorTraceBox(chars[0], { level, size: BOX, bw, isModel: true, accentColor: meta.stroke });
        const boxes = [0, 1, 2, 3].map((i) =>
          window.NB.renderVectorTraceBox(chars[0], {
            level, size: BOX, bw, accentColor: meta.stroke,
            isBlankChallenge: level === 3 && i === 3
          })
        ).join('');
        return `
          <div class="word-row">
            <div class="word-buddy">${buddy}</div>
            <div class="word-groups-wrap">${modelBox}${boxes}</div>
          </div>
        `;
      }

      // English word: Left bold word badge + Vector stroke boxes for the word!
      const traceWidth = chars.length > 7 ? 424 : 460;
      const boxSize = Math.min(BOX, Math.floor(traceWidth / chars.length) - 6);
      const traceBoxes = chars.map((ch, idx) =>
        window.NB.renderVectorTraceBox(ch, {
          level, size: boxSize, bw, accentColor: meta.stroke,
          isBlankChallenge: level === 3 && idx === chars.length - 1
        })
      ).join('');

      return `
        <div class="word-row english-word-row">
          <div class="word-buddy">${buddy}</div>
          <div class="eng-model-pill" style="border-color: ${bw ? '#1E293B' : meta.stroke}; color: ${bw ? '#1E293B' : meta.stroke};">${esc(word)}</div>
          <div class="word-groups-wrap">${traceBoxes}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '⑤ 영어 따라 쓰기',
      title: title || '넘버블록스 알파벳·영어 따라 쓰기',
      subtitle: '영어로 소리 내어 읽고, 빨간 점에서 화살표 따라 써 봐요.',
      cheer: opts.cheer || '영어로 읽고 써 보자.',
      pageLabel: opts.pageLabel || '영어 쓰기',
      accent: '#0284C7',
      bodyClass: 'body-words'
    }, `<div class="word-rows-stack">${rowsHtml}</div>`);
  }

  window.NB.HANGUL_PRESETS = HANGUL_PRESETS;
  window.NB.ENGLISH_PRESETS = ENGLISH_PRESETS;
  window.NB.TEEN_LINE_TRACKS = TEEN_LINE_TRACKS;
  /* ========================================================================
     규칙 찾기 새로 뽑기: 규칙 종류와 숫자 범위로 문제를 만듦
     ======================================================================== */
  function generatePatterns(opts = {}) {
    const rng = createRng(opts.seed || 7);
    const max = opts.max || 10;
    const count = opts.count || 4;
    const pick = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
    const kinds = ['ab', 'up', 'abb', 'down', 'aab', 'abc', 'up2'];
    const out = [];
    const seen = new Set();
    let guard = 0;
    while (out.length < count && guard < 200) {
      guard += 1;
      const kind = kinds[(out.length + pick(0, kinds.length - 1)) % kinds.length];
      let seq; let ans;
      if (kind === 'ab') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, b, a, b]; ans = a; }
      else if (kind === 'abb') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, b, b, a, b]; ans = b; }
      else if (kind === 'aab') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, a, b, a, a]; ans = b; }
      else if (kind === 'abc') { const a = pick(1, max - 2); seq = [a, a + 1, a + 2, a, a + 1]; ans = a + 2; }
      else if (kind === 'up') { const a = pick(1, max - 4); seq = [a, a + 1, a + 2, a + 3]; ans = a + 4; }
      else if (kind === 'up2') { const st = max > 10 ? pick(2, 3) : 2; const a = pick(1, Math.max(1, max - st * 4)); seq = [a, a + st, a + st * 2, a + st * 3]; ans = a + st * 4; }
      else { const st = pick(1, 2); const a = pick(1 + st * 4, max); seq = [a, a - st, a - st * 2, a - st * 3]; ans = a - st * 4; }
      if (ans < 1 || ans > max) continue;
      const key = seq.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ seq, ans });
    }
    return out;
  }

  /* ========================================================================
     글자 만들기: 자음 + 모음 = 글자
     ======================================================================== */
  /* 글자 만들기: 자음 14 × 모음 10으로 그때그때 새로 만듦 */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const SYL_CONS = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('');
  const SYL_VOWS = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split('');
  const joinSyl = (c, v) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28);
  const splitSyl = (ch) => {
    const k = ch.charCodeAt(0) - 0xAC00;
    if (k < 0 || k > 11171 || k % 28) return null;
    return [CHO[Math.floor(k / 588)], JUNG[Math.floor((k % 588) / 28)]];
  };
  // 받침 없는 두 글자 낱말 (아이가 아는 것)
  const SYL_WORDS = ['나비', '바다', '하마', '사자', '오리', '우유', '아기', '모자', '나무', '두부',
    '기차', '포도', '오이', '거미', '다리', '구두', '피자', '치마', '가지', '머리',
    '버스', '우주', '비누', '파도', '여우', '타조', '호수', '주스', '모기', '소라',
    '고기', '바지', '자두', '기타', '누나', '야구', '허리', '보리', '수저']
    .filter((w) => [...w].every((ch) => { const sp = splitSyl(ch); return sp && SYL_CONS.includes(sp[0]) && SYL_VOWS.includes(sp[1]); }));
  const SYLL_MODES = { vowel: '모음 가족', cons: '자음 가족', mix: '섞어서 만들기', missing: '빠진 짝 찾기', word: '낱말 만들기' };

  function generateSyllables(opts = {}) {
    const rng = createRng(opts.seed || 11);
    const shuffle = (arr) => { const o = arr.slice(); for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return o; };
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const inOrder = (list, ref) => list.slice().sort((x, y) => ref.indexOf(x) - ref.indexOf(y));
    const mode = SYLL_MODES[opts.mode] ? opts.mode : 'vowel';
    const say = (rows) => rows.slice(0, 3).map((x) => x.syl).join(', ') + '!';
    let rows;
    if (mode === 'vowel') {
      const v = SYL_VOWS.includes(opts.jamo) ? opts.jamo : (opts.classic ? 'ㅏ' : pick(SYL_VOWS));
      const cs = opts.classic ? ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'] : inOrder(shuffle(SYL_CONS).slice(0, 5), SYL_CONS);
      rows = cs.map((c) => ({ c, v, syl: joinSyl(c, v) }));
      return { rows, title: `여러 자음에 ${v}를 붙이면 (${rows.map((x) => x.syl).join(' ')})`,
        subtitle: '자음과 모음을 손가락으로 짚으며 소리를 합쳐 읽고, 만든 글자를 따라 써요.', cheer: say(rows) };
    }
    if (mode === 'cons') {
      const c = SYL_CONS.includes(opts.jamo) ? opts.jamo : pick(SYL_CONS);
      const vs = inOrder(shuffle(SYL_VOWS).slice(0, 5), SYL_VOWS);
      rows = vs.map((v) => ({ c, v, syl: joinSyl(c, v) }));
      return { rows, title: `${c}에 여러 모음을 붙이면 (${rows.map((x) => x.syl).join(' ')})`,
        subtitle: '같은 자음에 모음만 바꾸면 소리가 어떻게 달라질까요? 읽고 따라 써요.', cheer: say(rows) };
    }
    if (mode === 'word') {
      const ws = shuffle(SYL_WORDS).slice(0, 5);
      rows = ws.map((w) => ({ word: [...w], parts: [...w].map(splitSyl) }));
      return { rows, title: '자음과 모음으로 낱말 만들기',
        subtitle: '두 글자를 차례로 만들어 낱말을 읽고, 낱말을 따라 써요.', cheer: `${ws[0]}! 내가 만들었어.` };
    }
    // mix · missing: 자음 5개에 모음을 하나씩 아무렇게나
    rows = shuffle(SYL_CONS).slice(0, 5).map((c) => { const v = pick(SYL_VOWS); return { c, v, syl: joinSyl(c, v) }; });
    if (mode === 'missing') {
      rows.forEach((x, k) => { x.hide = (k + Math.floor(rng() * 2)) % 2 ? 'c' : 'v'; });
      return { rows, title: `빠진 짝을 찾아 써요 (${rows.map((x) => x.syl).join(' ')})`,
        subtitle: '만든 글자를 보고, 빈칸에 들어갈 자음이나 모음을 써 봐요.', cheer: '어떤 짝이 숨었을까?' };
    }
    return { rows, title: `자음과 모음을 섞어 만들기 (${rows.map((x) => x.syl).join(' ')})`,
      subtitle: '자음과 모음을 짚으며 소리를 합쳐 읽고, 만든 글자를 따라 써요.', cheer: say(rows) };
  }

  function renderSyllableBuildPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const rows = (opts.rows || [['ㄱ', 'ㅏ', '가'], ['ㄴ', 'ㅏ', '나'], ['ㄷ', 'ㅏ', '다'], ['ㄹ', 'ㅏ', '라'], ['ㅁ', 'ㅏ', '마']])
      .map((x) => (Array.isArray(x) ? { c: x[0], v: x[1], syl: x[2] } : x));
    const accent = '#2E9E44';
    const NB = window.NB;
    const jb = (ch, size, hide) => (hide
      ? `<span class="syll-blank">${NB.renderFontTraceBox(ch, { level, size, bw, accentColor: accent, isBlankChallenge: true })}</span>`
      : NB.renderVectorTraceBox(ch, { level, size, bw, isModel: true, accentColor: '#3A4A40' }));
    const op = (t) => `<span class="syll-op">${t}</span>`;
    // 줄마다 넘버블록스 친구 한 명 (1~10 가운데 아무나, 같은 장에서 겹치지 않게)
    const rng = createRng(rows.map((x) => (x.syl || x.word.join('')).charCodeAt(0)).reduce((a, b) => a * 31 + b, 7));
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const buddies = rows.map(() => pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    const buddy = (k) => `<div class="syll-buddy">${NB.renderCharacter(buddies[k], { height: 58, bw, showNumberling: false })}</div>`;
    const rowsHtml = rows.map((x, k) => {
      if (x.word) {
        return `
      <div class="trace-row syll-row syll-row-word">
        ${buddy(k)}
        <div class="syll-parts">
          ${x.parts.map(([c, v]) => `<span class="syll-pair">${jb(c, 52)}${jb(v, 52)}</span>`).join(op('+'))}
          ${op('=')}
        </div>
        <div class="trace-row-boxes">
          <span class="syll-word">${x.word.map((s) => NB.renderFontTraceBox(s, { level, size: 74, bw, isModel: true, accentColor: accent })).join('')}</span>
          <span class="syll-word">${x.word.map((s) => NB.renderFontTraceBox(s, { level, size: 74, bw, accentColor: accent, isBlankChallenge: level === 3 })).join('')}</span>
        </div>
      </div>`;
      }
      return `
      <div class="trace-row syll-row">
        ${buddy(k)}
        <div class="syll-parts">
          ${jb(x.c, 70, x.hide === 'c')}
          ${op('+')}
          ${jb(x.v, 70, x.hide === 'v')}
          ${op('=')}
        </div>
        <div class="trace-row-boxes">
          ${NB.renderFontTraceBox(x.syl, { level, size: 92, bw, isModel: true, accentColor: accent })}
          ${[0, 1].map((n) => NB.renderFontTraceBox(x.syl, { level, size: 92, bw, accentColor: accent, isBlankChallenge: level === 3 && n === 1 })).join('')}
        </div>
      </div>`;
    }).join('');
    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: opts.title || '자음과 모음이 만나면 글자가 돼요',
      subtitle: opts.subtitle || '자음과 모음을 손가락으로 짚으며 소리를 합쳐 읽고, 만든 글자를 따라 써요.',
      cheer: opts.cheer || '그, 아, 가!',
      pageLabel: opts.pageLabel || '글자 만들기',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     부모님용 정답지: 연산·규칙 찾기 장의 답을 쪽 번호와 함께
     entries: [{ page: 'DAY-3', title: '…', answers: [5, 7, …] }]
     ======================================================================== */
  function renderAnswerKeyPage(cfg, entries, opts = {}) {
    const circled = '①②③④⑤⑥⑦⑧';
    const rows = entries.map((e) => `
      <div class="ak-row">
        <span class="ak-page">${esc(e.page)}</span>
        <span class="ak-title">${esc(e.title)}</span>
        <span class="ak-ans">${e.answers.map((a, i) => `<span>${circled[i] || i + 1} <b>${esc(a)}</b></span>`).join('')}</span>
      </div>`).join('');
    return wrapPage(cfg, {
      moduleTag: '',
      title: opts.title || '부모님용 정답',
      subtitle: `이 장은 부모님용이에요. ${childOf(cfg) ? josa(childOf(cfg), '이가/가') : '아이가'} 다 푼 뒤에 함께 맞춰 보세요.`,
      cheer: '오늘도 잘했어!',
      pageLabel: opts.pageLabel || '정답',
      bodyClass: 'body-answer-key'
    }, `<div class="ak-list">${rows || '<p class="ak-empty">이번 묶음에는 정답이 있는 장이 없어요.</p>'}</div>`);
  }

  window.NB.renderCoverPage = renderCoverPage;
  window.NB.generatePatterns = generatePatterns;
  window.NB.generateSyllables = generateSyllables;
  window.NB.SYLL_MODES = SYLL_MODES;
  window.NB.SYL_CONS = SYL_CONS;
  window.NB.SYL_VOWS = SYL_VOWS;
  window.NB.renderSyllableBuildPage = renderSyllableBuildPage;
  window.NB.renderAnswerKeyPage = renderAnswerKeyPage;
  /* ========================================================================
     MODULE 4B: 한글 자음·모음 획순 따라 쓰기
     한 줄 = 보기 낱말 + 보기 1칸 + 따라 쓰기 4칸 (28mm)
     ======================================================================== */
  const JAMO_WORDS = {
    'ㄱ': '기차', 'ㄴ': '나비', 'ㄷ': '다리', 'ㄹ': '라면', 'ㅁ': '모자',
    'ㅂ': '바다', 'ㅅ': '사과', 'ㅇ': '우유', 'ㅈ': '자두', 'ㅎ': '하마',
    'ㅏ': '아기', 'ㅓ': '거미', 'ㅗ': '오이', 'ㅜ': '우산', 'ㅣ': '이마',
    'ㅊ': '치마', 'ㅋ': '키위', 'ㅌ': '토끼', 'ㅍ': '포도',
    'ㅑ': '야구', 'ㅕ': '여우', 'ㅛ': '요리', 'ㅠ': '유리', 'ㅡ': '그네'
  };

  function renderJamoTracePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const letters = opts.letters || ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'];
    const accent = '#2E9E44';

    const rowsHtml = letters.map((ch) => {
      const word = JAMO_WORDS[ch] || '';
      // 보기 낱말에서 이 자모가 들어간 첫 글자를 초록으로
      const wordHtml = word ? `<div class="jamo-word"><span class="jamo-word-text">${esc(word)}</span></div>` : '';
      const modelBox = window.NB.renderVectorTraceBox(ch, { level, size: BOX, bw, isModel: true, accentColor: accent });
      const traceBoxes = [0, 1, 2, 3].map((i) =>
        window.NB.renderVectorTraceBox(ch, {
          level, size: BOX, bw, accentColor: accent,
          isBlankChallenge: level === 3 && i === 3
        })
      ).join('');
      return `
        <div class="trace-row">
          <div class="trace-row-buddy jamo-buddy">${wordHtml}</div>
          <div class="trace-row-boxes">${modelBox}${traceBoxes}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: opts.title || `한글 ${letters.join(' ')} 따라 쓰기`,
      subtitle: opts.subtitle || '빨간 점 1번부터 화살표 방향으로 써요. 왼쪽 낱말을 함께 읽어 주세요.',
      cheer: opts.cheer || '1번부터 차근차근 써 보자.',
      pageLabel: opts.pageLabel || '자음·모음',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  window.NB.renderStickerPage = renderStickerPage;
  window.NB.renderJamoTracePage = renderJamoTracePage;
  window.NB.renderLineTracingPage = renderLineTracingPage;
  window.NB.renderMazePage = renderMazePage;
  window.NB.renderBlockDrawPage = renderBlockDrawPage;
  window.NB.renderShapeDrawPage = renderShapeDrawPage;
  window.NB.renderStairsDrawPage = renderStairsDrawPage;
  window.NB.renderPatternDrawPage = renderPatternDrawPage;
  window.NB.renderNumberTracePage = renderNumberTracePage;
  window.NB.renderMathPuzzlePage = renderMathPuzzlePage;
  window.NB.renderHangulPage = renderHangulPage;
  window.NB.renderEnglishPage = renderEnglishPage;
})();
