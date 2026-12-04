/* ==========================================================================
   워크북 조합기
   - WORKBOOK_TYPES: 유형(손 풀기·미로·블록·도형 …)마다 만들 수 있는 장 목록
   - 부모가 유형별 장 수와 유형 순서를 고르면 그대로 묶어 쪽 번호를 매김
   - 규칙 찾기는 다른 활동 사이사이에 고르게 끼워 넣음 (윤서가 좋아하는 장)
   ========================================================================== */
(function () {
  window.NB = window.NB || {};

  // 유형 목록: key, 이름, 기본 장 수, 최대 장 수
  // 최대 장 수 = 서로 다른 문제로 만들 수 있는 장 수 (미로·연산은 새로 뽑아서 만듦)
  const WORKBOOK_TYPES = [
    { key: 'cover', label: '표지', def: 1, max: 1 },
    { key: 'sticker', label: '칭찬판', def: 1, max: 1 },
    { key: 'line', label: '손 풀기 · 선 긋기', def: 3, max: 8 },
    { key: 'maze', label: '미로 찾기', def: 1, max: 6 },
    { key: 'block', label: '블록 그리기', def: 1, max: window.NB.CHARACTER_NUMBERS.length },
    { key: 'shape', label: '도형 그리기', def: 1, max: 5 },
    { key: 'stairs', label: '1~10 계단 채우기', def: 1, max: 1 },
    { key: 'pattern', label: '규칙 찾기', def: 3, max: 12 },
    { key: 'number', label: '숫자 쓰기', def: 2, max: 7 },
    { key: 'math', label: '연산 놀이', def: 3, max: 8 },
    { key: 'hname', label: '한글 · 이름 쓰기', def: 1, max: 1 },
    { key: 'jamo', label: '한글 · 자음·모음', def: 3, max: 5 },
    { key: 'syll', label: '한글 · 글자 만들기', def: 0, max: 3 },
    { key: 'hnum', label: '한글 · 숫자 말', def: 1, max: 4 },
    { key: 'hword', label: '한글 · 낱말', def: 1, max: 8 },
    { key: 'english', label: '영어 쓰기', def: 2, max: 8 }
  ];

  function buildWorkbookPages(cfg) {
    const NB = window.NB;
    const childName = NB.childOf(cfg);
    const owner = NB.ownerOf(cfg);
    const seed = cfg.seed || 404;
    const wb = cfg.wb || {};
    const blockNum = wb.blockNum || 4;
    const mathRange = wb.math && wb.math !== 'fixed' ? wb.math : null;
    const rangeName = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수' }[mathRange] || '';
    const hangulWords = (wb.hangulWords || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const englishWords = (wb.englishWords || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const P = '__PAGE__';
    // 직접 쓴 낱말은 5개씩 끊어 그 유형의 앞 장부터 차례로 채움
    const chunk5 = (ws) => Array.from({ length: Math.ceil(ws.length / 5) }, (_, k) => ws.slice(k * 5, k * 5 + 5));
    const hangulChunks = chunk5(hangulWords);
    const englishChunks = chunk5(englishWords);

    // ---------------- 유형별 장 만들기 (n번째 장) ----------------
    const LINE_SETS = [
      { title: '쭉쭉 곧은 선 긋기 (1~5 친구 만나기)', subtitle: '빨간 점에서 출발해 오른쪽 친구까지 쭉 이어 봐요.', cheer: '곧게 쭉, 잘 긋네.',
        tracks: [['straight', 1, 2], ['straight', 2, 3], ['straight', 3, 4], ['straight', 4, 5], ['gentle-wave', 4, 4]] },
      { title: '출렁출렁 파도 선 긋기 (6~10 친구들)', subtitle: '파도 길을 따라 손을 부드럽게 움직여 봐요.', cheer: '출렁출렁 파도 타기 출발!',
        tracks: [['gentle-wave', 6, 7], ['big-bumps', 7, 8], ['gentle-wave', 8, 9], ['big-bumps', 9, 10], ['loops', 4, 10]] },
      { title: '지그재그·계단 선 긋기 (11~20 친구들)', subtitle: '꺾이는 곳에서 잠깐 멈췄다 방향을 바꿔 봐요.', cheer: '모서리에서 잠깐 멈췄다 가자.',
        tracks: NB.TEEN_LINE_TRACKS },
      { title: '빙글빙글 고리 선 긋기', subtitle: '고리에서 손을 멈추지 말고 빙글 돌아 나가요.', cheer: '빙글빙글, 천천히 돌아 보자.',
        tracks: [['gentle-wave', 1, 4], ['loops', 2, 4], ['big-bumps', 3, 4], ['loops', 4, 6], ['loops', 5, 4]] },
      { title: '네모 성벽과 계단 선 긋기', subtitle: '네모 모서리에서 멈췄다가 위·옆·아래로 꺾어요.', cheer: '네모 성벽을 쌓아 보자.',
        tracks: [['stairs', 4, 1], ['castle', 4, 2], ['stairs', 4, 3], ['castle', 4, 5], ['stairs', 4, 10]] },
      { title: '여러 가지 선 섞어 긋기', subtitle: '길 모양이 줄마다 달라요. 모양을 먼저 손가락으로 따라가 봐요.', cheer: '어떤 길이 제일 재밌어?',
        tracks: [['straight', 10, 1], ['zigzag', 9, 2], ['loops', 8, 3], ['castle', 7, 4], ['big-bumps', 6, 5]] },
      { title: '곧은 선과 파도 선 번갈아 긋기', subtitle: '곧게 쭉, 출렁출렁. 두 가지 선을 번갈아 그어요.', cheer: '쭉, 출렁, 쭉, 출렁!',
        tracks: [['straight', 6, 4], ['gentle-wave', 7, 4], ['straight', 8, 4], ['big-bumps', 9, 4], ['straight', 10, 4]] },
      { title: '지그재그 산 넘기 선 긋기', subtitle: '뾰족한 산을 넘어 친구에게 가요. 꼭짓점에서 잠깐 멈춰요.', cheer: '산을 넘어 친구 만나러 가자.',
        tracks: [['zigzag', 2, 4], ['zigzag', 3, 5], ['stairs', 4, 6], ['zigzag', 6, 8], ['castle', 9, 10]] }
    ];
    // e = 이 장만 바꾼 내용 (도구 막대 '내용 바꾸기'): { set, num, gen, digits, op, range, words, preset }
    const pickSet = (sets, i, e) => sets[(Number.isInteger(e.set) ? e.set : i) % sets.length];
    const line = (i, c, e = {}) => {
      const s = pickSet(LINE_SETS, i, e);
      return NB.renderLineTracingPage(c, {
        title: s.title, subtitle: s.subtitle, cheer: s.cheer, pageLabel: P,
        tracks: s.tracks.map(([type, left, right]) => ({ type, left, right }))
      });
    };

    const maze = (i, c) => NB.renderMazePage(c, {
      title: i === 0 ? `${NB.mainName(cfg)}의 미로 길 찾기` : `${NB.mainName(cfg)}의 미로 ${i + 1}`,
      pageLabel: P,
      seed: seed + i * 97
    });

    const blockOrder = [blockNum, ...NB.CHARACTER_NUMBERS.filter(n => n !== blockNum)];
    const block = (i, c, e = {}) => NB.renderBlockDrawPage(c, {
      targetNum: e.num && NB.CHARACTER_META[e.num] ? e.num : blockOrder[i % blockOrder.length], pageLabel: P });

    const SHAPE_SETS = [
      { title: '도형 친구들 크게 따라 그리기', items: [['square', 4], ['circle', 1], ['triangle', 3], ['star', 5]] },
      { title: '네모·마름모·동그라미 따라 그리기', items: [['rectangle', 2], ['diamond', 6], ['circle', 1], ['square', 4]] },
      { title: '세모와 별, 뾰족 도형 따라 그리기', items: [['triangle', 3], ['star', 5], ['diamond', 6], ['triangle', 3]] },
      { title: '초록 4의 네모 가족 그리기', items: [['square', 4], ['rectangle', 8], ['square', 9], ['rectangle', 10]] },
      { title: '도형 모두 모여라', items: [['star', 5], ['rectangle', 7], ['circle', 1], ['diamond', 6]] }
    ];
    const shape = (i, c, e = {}) => {
      const s = pickSet(SHAPE_SETS, i, e);
      return NB.renderShapeDrawPage(c, { title: s.title, pageLabel: P, items: s.items.map(([sh, char]) => ({ shape: sh, char })) });
    };

    const stairs = (i, c) => NB.renderStairsDrawPage(c, { title: '1부터 10까지 넘버블록스 계단 채우기', pageLabel: P });

    const PATTERN_SETS = [
      { title: '다음 넘버블록스는 누구일까요?',
        patterns: [[[1, 2, 1, 2], 1], [[2, 4, 2, 4], 2], [[1, 2, 3, 4], 5], [[2, 4, 6, 8], 10]] },
      { title: '규칙 찾기 2: 몇씩 뛰어 갈까요?', subtitle: '친구들이 몇씩 커지거나 작아지는지 세어 보고, 다음 숫자를 써 봐요.', cheer: '하나 건너뛰면 어떻게 될까?',
        patterns: [[[1, 3, 5, 7], 9], [[10, 9, 8, 7], 6], [[9, 7, 5, 3], 1], [[1, 4, 7], 10]] },
      { title: '규칙 찾기 3: 어떤 묶음이 되풀이될까요?', subtitle: '되풀이되는 묶음을 찾아 손가락으로 짚어 보고, 다음 숫자를 써 봐요.', cheer: '묶음을 찾으면 쉬워.',
        patterns: [[[4, 4, 1, 4], 4], [[1, 2, 3, 1], 2], [[5, 5, 6, 6], 7], [[2, 4, 6, 2], 4]] },
      { title: '규칙 찾기 4: 거꾸로 내려가요', subtitle: '숫자가 하나씩, 둘씩 작아져요. 다음에 올 숫자를 써 봐요.', cheer: '계단을 내려가 보자.',
        patterns: [[[5, 4, 3, 2], 1], [[10, 8, 6, 4], 2], [[8, 7, 6, 5], 4], [[7, 5, 3], 1]] },
      { title: '규칙 찾기 5: 둘둘, 셋셋 짝꿍', subtitle: '같은 친구가 두 번씩 나와요. 짝을 찾아 다음 숫자를 써 봐요.', cheer: '짝꿍끼리 묶어 보자.',
        patterns: [[[1, 1, 2, 2], 3], [[4, 4, 5, 5], 6], [[2, 2, 4, 4], 6], [[3, 3, 6, 6], 9]] },
      { title: '규칙 찾기 6: 큰 수로 뛰어 세기', subtitle: '둘씩, 다섯씩, 열씩 뛰어 세요. 소리 내어 세면서 다음 숫자를 써 봐요.', cheer: '껑충껑충 크게 뛰자.',
        patterns: [[[2, 4, 6, 8], 10], [[5, 10, 15], 20], [[10, 20, 30], 40], [[3, 6, 9], 12]] },
      { title: '규칙 찾기 7: 왔다 갔다 시소', subtitle: '커졌다 작아졌다 되풀이해요. 다음은 큰 수일까, 작은 수일까요?', cheer: '시소처럼 오르락내리락!',
        patterns: [[[1, 5, 1, 5], 1], [[9, 8, 9, 8], 9], [[3, 4, 3, 4], 3], [[2, 6, 2, 6], 2]] },
      { title: '규칙 찾기 8: 초록 4 숨바꼭질', subtitle: '초록 4가 어디에 숨는지 보고, 빈칸에 들어갈 친구를 써 봐요.', cheer: '4는 어디 숨었을까?',
        patterns: [[[4, 1, 4, 2, 4], 3], [[1, 4, 1, 4], 1], [[4, 8, 4, 8], 4], [[4, 5, 6, 4, 5], 6]] }
    ];
    const patternMax = wb.patternMax === 20 ? 20 : 10;
    const pattern = (i, c, e = {}) => {
      const gen = e.gen === 10 || e.gen === 20 ? e.gen : null;
      if (gen || (!Number.isInteger(e.set) && (i >= PATTERN_SETS.length || wb.patternNew))) {
        const n = i + 1;
        const max = gen || patternMax;
        return NB.renderPatternDrawPage(c, {
          title: `규칙 찾기 ${n}: 새로 뽑은 규칙 (1~${max})`,
          subtitle: '되풀이·커지기·작아지기 가운데 어떤 규칙인지 찾고, 다음 숫자를 써 봐요.',
          cheer: '어떤 규칙일까? 소리 내어 읽어 보자.',
          pageLabel: P,
          patterns: NB.generatePatterns({ seed: seed + 131 * (i + 1), max })
        });
      }
      const s = pickSet(PATTERN_SETS, i, e);
      return NB.renderPatternDrawPage(c, {
        title: s.title, subtitle: s.subtitle, cheer: s.cheer, pageLabel: P,
        patterns: s.patterns.map(([seq, ans]) => ({ seq, ans }))
      });
    };

    const NUMBER_SETS = [
      { digits: [1, 2, 3, 4, 5], title: '숫자 1, 2, 3, 4, 5 따라 쓰기' },
      { digits: [6, 7, 8, 9, 0], title: '숫자 6, 7, 8, 9, 0 따라 쓰기' },
      { digits: [4, 1, 7, 2, 5], title: '곧은 선이 많은 숫자 쓰기 (4·1·7·2·5)' },
      { digits: [0, 3, 6, 8, 9], title: '동글동글 숫자 쓰기 (0·3·6·8·9)' },
      { digits: [2, 5, 6, 9, 3], title: '헷갈리는 숫자 쓰기 (2·5·6·9·3)' },
      { digits: [11, 12, 13, 14, 15], title: '11부터 15까지 따라 쓰기' },
      { digits: [16, 17, 18, 19, 20], title: '16부터 20까지 따라 쓰기' }
    ];
    const number = (i, c, e = {}) => {
      if (Array.isArray(e.digits) && e.digits.length) {
        return NB.renderNumberTracePage(c, { digits: e.digits, title: `숫자 ${e.digits.join(', ')} 따라 쓰기`, pageLabel: P });
      }
      const s = NUMBER_SETS[i % NUMBER_SETS.length];
      return NB.renderNumberTracePage(c, { digits: s.digits, title: s.title, pageLabel: P });
    };

    // 연산: 처음 3장은 기본 문제(또는 고른 난이도로 새로 뽑기), 그 뒤는 새로 뽑기
    const MATH_FIXED = [
      { op: 'add', base: { subtitle: '두 친구가 합체하면 몇이 될까요? 답을 말하고 칸에 써 봐요.', cheer: mathRange ? '둘이 만나면 몇일까?' : '4랑 3이 만나면 몇일까?' },
        fixed: { title: '넘버블록스 합체 덧셈 놀이 (1~10)',
          problems: [[4, 1, '+', 5], [4, 3, '+', 7], [4, 4, '+', 8], [5, 4, '+', 9], [6, 4, '+', 10]] },
        genTitle: `넘버블록스 덧셈 놀이 (${rangeName})` },
      { op: 'sub', base: { subtitle: '더하고 뺀 숫자를 말해 보고 칸에 차근차근 써 봐요.', cheer: '더하고 빼기도 차근차근 해 보자.' },
        fixed: { title: '넘버블록스 뺄셈과 큰 덧셈 (1~20)',
          problems: [[10, 4, '−', 6], [9, 5, '−', 4], [12, 4, '−', 8], [16, 4, '−', 12], [19, 1, '+', 20]] },
        genTitle: `넘버블록스 뺄셈 놀이 (${rangeName})` },
      { op: 'mix', base: { subtitle: `${childName ? `${childName}의 ` : ''}보너스 문제예요. 곱셈과 두 자릿수 덧셈의 답을 써 봐요.`, cheer: '우와, 큰 숫자도 잘하네.' },
        fixed: { title: `${NB.josa(NB.mainName(cfg), '과/와')} 함께하는 큰 수·곱셈 놀이`,
          problems: [[4, 2, '×', 8], [4, 4, '×', 16], [5, 3, '×', 15], [24, 12, '+', 36], [100, 24, '+', 124]] },
        genTitle: `${NB.mainName(cfg)}의 섞어 풀기 (${rangeName})` }
    ];
    const OP_NAME = { add: '덧셈', sub: '뺄셈', mul: '곱셈', mix: '섞어 풀기' };
    const RANGE_NAME = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수' };
    const math = (i, c, e = {}) => {
      if (OP_NAME[e.op] || RANGE_NAME[e.range]) {
        const op = OP_NAME[e.op] ? e.op : (MATH_FIXED[i] ? MATH_FIXED[i].op : 'add');
        const range = RANGE_NAME[e.range] ? e.range : (mathRange || '10');
        return NB.renderMathPuzzlePage(c, {
          op, range, seed: seed + 50 + i * 31, pageLabel: P,
          title: `넘버블록스 ${OP_NAME[op]} 놀이 (${RANGE_NAME[range]})`,
          subtitle: '친구들을 보고 답을 말한 뒤 칸에 써 봐요.',
          cheer: '하나씩 차근차근 풀어 보자.'
        });
      }
      if (i < MATH_FIXED.length) {
        const m = MATH_FIXED[i];
        const body = mathRange
          ? { op: m.op, range: mathRange, seed: seed + 13 + i, title: m.genTitle }
          : { title: m.fixed.title, problems: m.fixed.problems.map(([a, b, sym, ans]) => ({ a, b, sym, ans })) };
        return NB.renderMathPuzzlePage(c, Object.assign({ pageLabel: P }, m.base, body));
      }
      // 4장째부터: 덧셈·뺄셈·섞어 풀기를 번갈아 새로 뽑기
      const ops = ['add', 'sub', 'mix'];
      const op = ops[(i - MATH_FIXED.length) % 3];
      const range = mathRange || '10';
      const name = { add: '덧셈', sub: '뺄셈', mix: '섞어 풀기' }[op];
      const rn = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수' }[range];
      return NB.renderMathPuzzlePage(c, {
        op, range, seed: seed + 50 + i * 31, pageLabel: P,
        title: `넘버블록스 ${name} 더 해 보기 (${rn})`,
        subtitle: '새로 뽑은 문제예요. 친구들을 보고 답을 말한 뒤 칸에 써 봐요.',
        cheer: '한 장 더, 할 수 있어!'
      });
    };

    const hasWords = (e) => Array.isArray(e.words) && e.words.length;
    const hname = (i, c, e = {}) => NB.renderHangulPage(c, hasWords(e) ? { words: e.words, title: `${owner} 낱말 따라 쓰기`, pageLabel: P } : {
      title: childName ? `내 이름은 ${childName}, 네모·블록 따라 쓰기` : '네모·블록·숫자 따라 쓰기',
      words: childName ? [childName, '네모', '블록', '숫자'] : ['네모', '블록', '숫자', '친구'],
      pageLabel: P
    });

    const JAMO_SETS = [
      { letters: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'], title: '자음 ㄱ ㄴ ㄷ ㄹ ㅁ 따라 쓰기' },
      { letters: ['ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅎ'], title: '자음 ㅂ ㅅ ㅇ ㅈ ㅎ 따라 쓰기' },
      { letters: ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ'], title: '모음 ㅏ ㅓ ㅗ ㅜ ㅣ 따라 쓰기' },
      { letters: ['ㅊ', 'ㅋ', 'ㅌ', 'ㅍ'], title: '자음 ㅊ ㅋ ㅌ ㅍ 따라 쓰기' },
      { letters: ['ㅑ', 'ㅕ', 'ㅛ', 'ㅠ', 'ㅡ'], title: '모음 ㅑ ㅕ ㅛ ㅠ ㅡ 따라 쓰기' }
    ];
    const jamo = (i, c, e = {}) => NB.renderJamoTracePage(c, Object.assign({ pageLabel: P }, pickSet(JAMO_SETS, i, e)));

    const SYLL_SETS = [
      { title: '자음과 ㅏ가 만나면 (가 나 다 라 마)', rows: [['ㄱ', 'ㅏ', '가'], ['ㄴ', 'ㅏ', '나'], ['ㄷ', 'ㅏ', '다'], ['ㄹ', 'ㅏ', '라'], ['ㅁ', 'ㅏ', '마']] },
      { title: '자음과 ㅗ가 만나면 (고 노 도 로 모)', rows: [['ㄱ', 'ㅗ', '고'], ['ㄴ', 'ㅗ', '노'], ['ㄷ', 'ㅗ', '도'], ['ㄹ', 'ㅗ', '로'], ['ㅁ', 'ㅗ', '모']] },
      { title: '여러 모음과 만나면 (바 서 오 주 히)', rows: [['ㅂ', 'ㅏ', '바'], ['ㅅ', 'ㅓ', '서'], ['ㅇ', 'ㅗ', '오'], ['ㅈ', 'ㅜ', '주'], ['ㅎ', 'ㅣ', '히']] }
    ];
    const syll = (i, c, e = {}) => NB.renderSyllableBuildPage(c, Object.assign({ pageLabel: P }, pickSet(SYLL_SETS, i, e)));

    const hnumPresets = ['korean-numbers', 'korean-numbers-2', 'korean-numbers-3', 'korean-numbers-4'];
    const firstHnum = hnumPresets.includes(wb.koreanNums) ? wb.koreanNums : hnumPresets[0];
    const hnumOrder = [firstHnum, ...hnumPresets.filter(preset => preset !== firstHnum)];
    const hnum = (i, c, e = {}) => NB.renderHangulPage(c, { preset: hnumPresets.includes(e.preset) ? e.preset : hnumOrder[i % hnumOrder.length], pageLabel: P });

    const WORD_SETS = [
      { title: '재미있는 한글 낱말 따라 쓰기', words: ['기차', '사과', '포도', '우주', '공룡'] },
      { title: '동물 친구 낱말 따라 쓰기', words: ['토끼', '하마', '사자', '오리', '나비'] },
      { title: '우리 가족 낱말 따라 쓰기', words: ['아빠', '엄마', '아기', '할머니', '우리'] },
      { title: '맛있는 음식 낱말 따라 쓰기', words: ['우유', '바나나', '김밥', '수박', '빵'] }
    ];
    const chunkTitle = (base, k, n) => (n > 1 ? `${base} ${k + 1}` : base);
    const hword = (i, c, e = {}, idx = i) => {
      if (hasWords(e)) return NB.renderHangulPage(c, { words: e.words, title: `${owner} 낱말 따라 쓰기`, pageLabel: P });
      if (idx < hangulChunks.length) {
        return NB.renderHangulPage(c, { words: hangulChunks[idx], title: chunkTitle(`${owner} 낱말 따라 쓰기`, idx, hangulChunks.length), pageLabel: P });
      }
      const s = WORD_SETS[Math.max(0, i - hangulChunks.length) % WORD_SETS.length];
      return NB.renderHangulPage(c, { words: s.words, title: s.title, pageLabel: P });
    };

    const ENGLISH_SETS = [
      { preset: 'nb-1-5' },
      { title: '넘버블록스 영어 (SIX ~ TEN)', items: [['SIX', 6], ['SEVEN', 7], ['EIGHT', 8], ['NINE', 9], ['TEN', 10]] },
      { preset: 'alpha-straight' },
      { preset: 'alpha-1' },
      { preset: 'alpha-2' },
      { preset: 'nb-favorites' },
      { preset: 'nb-11-15' },
      { preset: 'nb-16-20' }
    ];
    const english = (i, c, e = {}, idx = i) => {
      if (hasWords(e)) return NB.renderEnglishPage(c, { words: e.words, title: `${owner} 영어 단어 따라 쓰기`, pageLabel: P });
      if (idx < englishChunks.length) {
        return NB.renderEnglishPage(c, { words: englishChunks[idx], title: chunkTitle(`${owner} 영어 단어 따라 쓰기`, idx, englishChunks.length), pageLabel: P });
      }
      const s = ENGLISH_SETS[Math.max(0, i - englishChunks.length) % ENGLISH_SETS.length];
      return NB.renderEnglishPage(c, s.preset
        ? { preset: s.preset, pageLabel: P }
        : { title: s.title, items: s.items.map(([word, char]) => ({ word, char })), pageLabel: P });
    };

    // 도구 막대 '내용 바꾸기'에서 고를 세트 이름
    NB.WORKBOOK_EDIT_SETS = {
      line: LINE_SETS.map((s) => s.title),
      shape: SHAPE_SETS.map((s) => s.title),
      pattern: PATTERN_SETS.map((s) => s.title),
      jamo: JAMO_SETS.map((s) => s.title),
      syll: SYLL_SETS.map((s) => s.title)
    };

    const MAKERS = {
      cover: (i, c) => NB.renderCoverPage(c),
      sticker: (i, c) => NB.renderStickerPage(c),
      line, maze, block, shape, stairs, pattern, number, math, hname, jamo, syll, hnum, hword, english
    };

    // ---------------- 고른 대로 묶기 ----------------
    const counts = wb.counts || {};
    const countOf = (t) => {
      const n = counts[t.key];
      return Math.max(0, Math.min(t.max, Number.isFinite(n) ? n : t.def));
    };
    const keys = WORKBOOK_TYPES.map((t) => t.key);
    const order = (Array.isArray(wb.order) ? wb.order.filter((k) => keys.includes(k)) : [])
      .concat(keys.filter((k) => !(wb.order || []).includes(k)));
    const round = Math.max(1, wb.round || 1);
    const edits = wb.edits || {};
    const bump = wb.bump || {};
    const levels = wb.levels || {};
    const FIXED_ONE = { cover: 1, sticker: 1, stairs: 1, hname: 1 };

    // 1) 장 목록(설명서)부터 만들고 순서를 정함
    const front = [];
    const main = [];
    const spread = [];
    order.forEach((key) => {
      const t = WORKBOOK_TYPES.find((x) => x.key === key);
      const n = countOf(t);
      for (let i = 0; i < n; i += 1) {
        // 회차가 넘어가면 이미 낸 문제 다음 세트부터, '이 장 다시 뽑기'는 한 칸씩 더 넘김
        const v = FIXED_ONE[key] ? 0 : i + (round - 1) * n + (bump[`${key}:${i}`] || 0) * Math.max(1, n);
        const d = { key, i, v };
        if (key === 'cover' || key === 'sticker') front.push(d);
        else if (key === 'pattern') spread.push(d);
        else main.push(d);
      }
    });
    const body = main.slice();
    spread.forEach((d, k) => {
      const at = main.length === 0 ? body.length
        : Math.round(((k + 1) * (main.length + 1)) / (spread.length + 1)) + k;
      body.splice(Math.min(at, body.length), 0, d);
    });

    // 2) 주간 세트: 활동 장을 요일마다 나눔
    const DAYS = { 5: ['월', '화', '수', '목', '금'], 7: ['월', '화', '수', '목', '금', '토', '일'] }[wb.week] || null;
    if (DAYS && body.length) {
      const per = Math.ceil(body.length / DAYS.length);
      body.forEach((d, k) => {
        const day = Math.floor(k / per);
        const inDay = k - day * per;
        const dayTotal = Math.min(per, body.length - day * per);
        d.day = `${DAYS[day]}요일 ${inDay + 1}/${dayTotal}`;
      });
    }

    // 3) 장마다 난이도: 유형별로 고른 단계 > 점점 어려워지기 > 전체 단계
    const baseLevel = cfg.level || 1;
    const levelFor = (d, pos) => {
      if (levels[d.key]) return levels[d.key];
      if (wb.progressive && body.length > 1) {
        return Math.min(3, baseLevel + Math.floor(((3 - baseLevel + 1) * pos) / body.length));
      }
      return baseLevel;
    };

    // 4) 그리기
    const all = front.concat(body);
    const rendered = all.map((d) => {
      const pos = body.indexOf(d);
      const answers = [];
      const c = Object.assign({}, cfg, {
        level: pos >= 0 ? levelFor(d, pos) : baseLevel,
        dayLabel: d.day || '',
        __answers: answers
      });
      if (d.key === 'sticker') {
        // 칭찬판 칸 = 활동 장 수 (DAY-1, DAY-2 …)
        c.stickerPlan = body.map((b) => ({ day: b.day ? b.day.split(' ')[0] : '' }));
      }
      const html = MAKERS[d.key](d.v, c, edits[`${d.key}:${d.i}`] || {}, d.i);
      const title = (html.match(/<h1 class="sheet-title">([^<]*)<\/h1>/) || [])[1] || WORKBOOK_TYPES.find((t) => t.key === d.key).label;
      return { d, html, title, answers };
    });

    // 5) 부모님용 정답지 (맨 뒤)
    // 꼬리말 번호: 활동 장은 DAY-1 …, 표지·칭찬판·정답지는 이름
    const FRONT_NAME = { cover: '표지', sticker: '칭찬판', answers: '정답' };
    const dayOf = (d) => body.indexOf(d) + 1;
    const labelOf = (d) => (FRONT_NAME[d.key] || `DAY-${dayOf(d)}`);
    // 한 장에 16개까지 (두 칸), 넘치면 정답지를 여러 장으로
    const entries = wb.answerKey ? rendered.map((r, k) => ({ r, k }))
      .filter(({ r }) => r.answers.length)
      .map(({ r }) => ({ page: labelOf(r.d), title: r.title.replace(/&amp;/g, '&'), answers: r.answers })) : [];
    const KEY_PER = 16;
    const keyPages = wb.answerKey ? Math.max(1, Math.ceil(entries.length / KEY_PER)) : 0;
    const total = rendered.length + keyPages;
    for (let q = 0; q < keyPages; q += 1) {
      rendered.push({
        d: { key: 'answers', i: q },
        title: keyPages > 1 ? `부모님용 정답 ${q + 1}` : '부모님용 정답',
        html: NB.renderAnswerKeyPage(Object.assign({}, cfg, { dayLabel: '' }), entries.slice(q * KEY_PER, (q + 1) * KEY_PER),
          { pageLabel: P, title: keyPages > 1 ? `부모님용 정답 (${q + 1}/${keyPages})` : undefined }),
        answers: []
      });
    }

    return rendered.map((r, k) => r.html
      .replace('<section class="a4-page', `<section data-wb="${r.d.key}:${r.d.i}" data-label="${labelOf(r.d)}" data-title="${r.title.replace(/"/g, '&quot;')}" class="a4-page`)
      .replace(/__PAGE__/g, r.d.key === 'answers' && keyPages > 1 ? `정답 ${r.d.i + 1}/${keyPages}` : labelOf(r.d))
      .replace(/__TOTAL__/g, String(total)));
  }

  window.NB.WORKBOOK_TYPES = WORKBOOK_TYPES;
  window.NB.buildWorkbookPages = buildWorkbookPages;
})();
