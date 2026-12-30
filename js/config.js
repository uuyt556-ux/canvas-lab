/* Fabric 5.3.0의 textBaseline 오타("alphabetical") 보정 — 콘솔 경고 폭주와 메모리 낭비 방지, 시각 결과는 동일 */
(function () {
  try {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    var d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'textBaseline');
    if (!d || !d.set) return;
    Object.defineProperty(CanvasRenderingContext2D.prototype, 'textBaseline', {
      configurable: true,
      get: d.get,
      set: function (v) { d.set.call(this, v === 'alphabetical' ? 'alphabetic' : v); }
    });
  } catch (e) { /* 미지원 환경은 무시 */ }
})();

/* ============================================================
   CanvasLab v2.0.0 config — 이름·버전·브랜드·폰트·테마는 여기서 한 번에 바꿉니다.
   ============================================================ */
window.CL_CONFIG = {
  appName: '캔버스랩',
  appNameEn: 'CanvasLab',
  version: '2.0.0',
  versionShort: 'v2.0',
  brand: '원철프로그램연구소',
  year: 2026,
  footer: '© 2026 원철프로그램연구소 · CanvasLab v2.0.0',
  storageKey: 'canvaslab.works.v1',

  categories: [
    { id: 'thumbnail', name: '썸네일', icon: '🖼️', desc: '유튜브·쇼츠·SNS 대표 이미지' },
    { id: 'detail', name: '상세페이지', icon: '📄', desc: '세로형 섹션 블록 · 분할 저장' },
    { id: 'promo', name: '홍보물', icon: '📣', desc: '포스터·전단지·카드뉴스·배너' },
    { id: 'ppt', name: 'PPT', icon: '📊', desc: '16:9 와이드 슬라이드 세트' },
    { id: 'digital', name: '디지털·서비스', icon: '💻', desc: '크몽·클래스·앱 홍보 이미지' }
  ],

  /* ------------------------------------------------------------
     상업용 무료 폰트 20종 — 모두 OFL 또는 무료 상업 이용 폰트
     · Google Fonts / jsDelivr CDN 에서 로드
     · cat: sans(고딕·본문) / display(제목·임팩트) / serif(명조·감성) / hand(손글씨)
     ------------------------------------------------------------ */
  fontCategories: [
    { id: 'sans', name: '고딕 · 본문 · UI', desc: '가독성 좋은 기본 고딕' },
    { id: 'display', name: '제목 · 썸네일 임팩트', desc: '썸네일·배너용 굵은 제목' },
    { id: 'serif', name: '명조 · 감성 · 뷰티', desc: '차분하고 고급스러운 명조' },
    { id: 'hand', name: '손글씨 · 포인트', desc: '손맛 나는 포인트 글씨' }
  ],
  fonts: [
    { family: 'Pretendard Variable', label: '프리텐다드', cat: 'sans', weights: ['400', '500', '700', '800', '900'], note: '기본 고딕 · UI' },
    { family: 'SUIT Variable', label: 'SUIT', cat: 'sans', weights: ['400', '500', '700', '800', '900'], note: '깔끔한 본문 고딕' },
    { family: 'Wanted Sans Variable', label: 'Wanted Sans', cat: 'sans', weights: ['400', '500', '700', '800', '900'], note: '모던 고딕' },
    { family: 'Noto Sans KR', label: '노토 산스 KR', cat: 'sans', weights: ['400', '500', '700', '900'], note: '범용 고딕' },
    { family: 'IBM Plex Sans KR', label: 'IBM Plex Sans KR', cat: 'sans', weights: ['400', '600', '700'], note: '테크·비즈니스' },

    { family: 'Paperlogy', label: '페이퍼로지', cat: 'display', weights: ['400', '700', '800', '900'], note: '트렌디 제목' },
    { family: 'Gmarket Sans', label: '지마켓 산스', cat: 'display', weights: ['300', '500', '700'], note: '쇼핑몰 임팩트' },
    { family: 'Black Han Sans', label: '블랙 한 산스', cat: 'display', weights: ['400'], note: '초굵은 임팩트' },
    { family: 'Do Hyeon', label: '도현', cat: 'display', weights: ['400'], note: '굵은 제목' },
    { family: 'Jua', label: '주아', cat: 'display', weights: ['400'], note: '귀여운 제목' },
    { family: 'Bagel Fat One', label: '베이글 팻 원', cat: 'display', weights: ['400'], note: '통통한 팝 제목' },

    { family: 'Noto Serif KR', label: '노토 세리프 KR', cat: 'serif', weights: ['400', '600', '900'], note: '기본 명조' },
    { family: 'Gowun Batang', label: '고운 바탕', cat: 'serif', weights: ['400', '700'], note: '감성 명조' },
    { family: 'Nanum Myeongjo', label: '나눔 명조', cat: 'serif', weights: ['400', '700', '800'], note: '전통 명조' },
    { family: 'Hahmlet', label: '함렛', cat: 'serif', weights: ['400', '600', '800'], note: '세련된 명조' },
    { family: 'Gowun Dodum', label: '고운 돋움', cat: 'serif', weights: ['400'], note: '부드러운 본문' },

    { family: 'Gaegu', label: '개구', cat: 'hand', weights: ['400', '700'], note: '귀여운 손글씨' },
    { family: 'Single Day', label: '싱글 데이', cat: 'hand', weights: ['400'], note: '감성 손글씨' },
    { family: 'Cute Font', label: '큐트 폰트', cat: 'hand', weights: ['400'], note: '아기자기 손글씨' },
    { family: 'Nanum Pen Script', label: '나눔 펜', cat: 'hand', weights: ['400'], note: '만년필 손글씨' }
  ],

  /* ------------------------------------------------------------
     원클릭 컬러 테마 10종
     · bg: 슬라이드 배경(단색 또는 그라데이션 모델)
     · ink: 짙은 글자/도형 · muted: 보조 글자 · accent: 차가운 계열 강조색
     · accent2: 따뜻한 계열 강조색 · soft: 파스텔 면 · surface: 흰 카드/면
     ------------------------------------------------------------ */
  themes: [
    {
      id: 'warm-cream', name: '웜 크림', tag: '카페·베이커리·감성',
      bg: { type: 'solid', color: '#FAF6EF' },
      ink: '#1F1A17', muted: '#8A7F76', accent: '#D9480F', accent2: '#E8A33D', soft: '#F3E5D3', surface: '#FFFFFF', dark: '#1F1A17'
    },
    {
      id: 'midnight-lux', name: '미드나잇 럭스', tag: '프리미엄·럭셔리·다크',
      bg: { type: 'gradient', angle: 160, stops: [{ offset: 0, color: '#0B1020' }, { offset: 1, color: '#1B2440' }] },
      ink: '#F5F1E8', muted: '#9AA3BC', accent: '#D4AF37', accent2: '#8B7CF6', soft: '#1F2A4A', surface: '#151C33', dark: '#151C33'
    },
    {
      id: 'beauty-peach', name: '뷰티 피치', tag: '화장품·뷰티·스킨케어',
      bg: { type: 'solid', color: '#FFF5F1' },
      ink: '#2A1320', muted: '#9A7F8A', accent: '#E64980', accent2: '#F08C4B', soft: '#FFE1E9', surface: '#FFFFFF', dark: '#2A1320'
    },
    {
      id: 'tech-indigo', name: '테크 인디고', tag: '앱·IT·비즈니스',
      bg: { type: 'solid', color: '#F3F5FB' },
      ink: '#101828', muted: '#667085', accent: '#4F46E5', accent2: '#0EA5E9', soft: '#E0E7FF', surface: '#FFFFFF', dark: '#101828'
    },
    {
      id: 'sage-natural', name: '세이지 내추럴', tag: '농산물·건강·친환경',
      bg: { type: 'solid', color: '#F2F5EF' },
      ink: '#1E2A22', muted: '#74847A', accent: '#4F7A5B', accent2: '#C07A4A', soft: '#DDE9DD', surface: '#FBFDF9', dark: '#1E2A22'
    },
    {
      id: 'newyear-red', name: '신년 레드&골드', tag: '설날·이벤트·명절',
      bg: { type: 'gradient', angle: 150, stops: [{ offset: 0, color: '#7F1414' }, { offset: 1, color: '#C1272D' }] },
      ink: '#FFF8EC', muted: '#F0CDBF', accent: '#F7C948', accent2: '#FF8A5B', soft: '#8F2222', surface: '#5C1011', dark: '#3E0A0B'
    },
    {
      id: 'ocean-breeze', name: '오션 브리즈', tag: '수산·여름·청량',
      bg: { type: 'solid', color: '#EFF7FB' },
      ink: '#0B2536', muted: '#5B7C8D', accent: '#0E7490', accent2: '#F59E0B', soft: '#CDEBF5', surface: '#FFFFFF', dark: '#0B2536'
    },
    {
      id: 'modern-mono', name: '모던 모노', tag: '미니멀·에디토리얼',
      bg: { type: 'solid', color: '#F5F5F4' },
      ink: '#18181B', muted: '#71717A', accent: '#27272A', accent2: '#71717A', soft: '#E4E4E7', surface: '#FFFFFF', dark: '#18181B'
    },
    {
      id: 'sunset-coral', name: '선셋 코랄', tag: '세일·SNS·활기',
      bg: { type: 'solid', color: '#FFF4EC' },
      ink: '#2B1B12', muted: '#96776B', accent: '#FF5A3C', accent2: '#FFB020', soft: '#FFE2D0', surface: '#FFFFFF', dark: '#2B1B12'
    },
    {
      id: 'violet-pop', name: '바이올렛 팝', tag: '게임·크리에이터·MZ',
      bg: { type: 'solid', color: '#F5F1FF' },
      ink: '#1B1236', muted: '#7B7196', accent: '#7C3AED', accent2: '#EC4899', soft: '#E9DEFF', surface: '#FFFFFF', dark: '#1B1236'
    }
  ],

  /* 헤더 캔버스 비율 빠른 전환 */
  ratios: [
    { id: 'square', label: '1:1', w: 1080, h: 1080, title: '1:1 정사각' },
    { id: '45', label: '4:5', w: 1080, h: 1350, title: '4:5 인스타' },
    { id: '169', label: '16:9', w: 1280, h: 720, title: '16:9 유튜브·PPT' },
    { id: '916', label: '9:16', w: 1080, h: 1920, title: '9:16 쇼츠·릴스' },
    { id: 'detail', label: '상세 860', w: 860, h: 2400, title: '상세페이지 860px', mode: 'detail' }
  ],

  sizes: {
    yt: { w: 1280, h: 720, label: '유튜브 썸네일 16:9' },
    shorts: { w: 1080, h: 1920, label: '쇼츠·릴스 커버 9:16' },
    sns: { w: 1080, h: 1080, label: '쇼핑몰·SNS 정사각' },
    detail: { w: 860, h: 2400, label: '상세페이지 세로형' },
    a4: { w: 1240, h: 1754, label: '포스터·전단지 A4' },
    card: { w: 1080, h: 1080, label: '인스타 카드뉴스 1:1' },
    card45: { w: 1080, h: 1350, label: '인스타 카드뉴스 4:5' },
    banner: { w: 1200, h: 628, label: '배너 1.91:1' },
    ppt: { w: 1280, h: 720, label: 'PPT 16:9' }
  },

  /* 단색 추천 팔레트 */
  palette: [
    '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#475569', '#0f172a',
    '#000000', '#fee2e2', '#ef4444', '#dc2626', '#ff6b35', '#f97316', '#fb923c', '#f59e0b',
    '#fde047', '#facc15', '#ecfccb', '#22c55e', '#15803d', '#2dd4bf', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#2563eb', '#6366f1', '#4f46e5', '#5b5bd6', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e', '#fda4af', '#fef3c7', '#fff7ed', '#f5f3ff', '#ede9fe', '#ecfeff'
  ],
  pastels: ['#fef3c7', '#ffe4e6', '#ede9fe', '#e0f2fe', '#dcfce7', '#fce7f3', '#f1f5f9', '#fff7ed'],
  darks: ['#0f172a', '#111827', '#1e293b', '#0b1f4b', '#1e1b4b', '#3b0764', '#7f1d1d', '#064e3b'],
  textColors: ['#18181B', '#334155', '#64748b', '#ffffff', '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#0ea5e9', '#2563eb', '#5B5BD6', '#ec4899'],

  /* 추천 그라데이션 (angle: CSS deg, 180=위→아래) */
  gradients: [
    { name: '선셋', angle: 135, stops: ['#ff6b6b', '#ffa24c'] },
    { name: '바이올렛', angle: 135, stops: ['#5B5BD6', '#a855f7'] },
    { name: '오션', angle: 135, stops: ['#0ea5e9', '#2563eb'] },
    { name: '미드나잇', angle: 160, stops: ['#0f172a', '#334155'] },
    { name: '민트', angle: 135, stops: ['#34d399', '#0ea5e9'] },
    { name: '피치', angle: 135, stops: ['#fda4af', '#fdba74'] },
    { name: '라벤더', angle: 135, stops: ['#e0e7ff', '#f5d0fe'] },
    { name: '크림', angle: 160, stops: ['#fff7ed', '#fef3c7'] },
    { name: '골드', angle: 135, stops: ['#f59e0b', '#d97706'] },
    { name: '로즈', angle: 135, stops: ['#fb7185', '#e11d48'] },
    { name: '포레스트', angle: 150, stops: ['#065f46', '#10b981'] },
    { name: '딥네이비', angle: 135, stops: ['#0b1e4b', '#1e3a8a'] }
  ],

  detailSlice: 800,        // 상세페이지 분할 단위(px)
  maxPhotoMB: 10,          // 사진 최대 용량
  maxHistory: 20,          // Undo 스택
  debug: true
};

/* ------------------------------------------------------------
   공용 유틸: 색상·그라데이션
   ------------------------------------------------------------ */
window.CLUtil = (function () {
  function toHex6(c) {
    if (c == null) return null;
    if (typeof c !== 'string') return null;
    c = c.trim();
    if (c === 'transparent' || c === 'none' || c === '') return null;
    var m;
    if ((m = c.match(/^#([0-9a-f]{3})$/i))) {
      return (m[1][0] + m[1][0] + m[1][1] + m[1][1] + m[1][2] + m[1][2]).toUpperCase();
    }
    if ((m = c.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i))) return m[1].toUpperCase();
    if ((m = c.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i))) {
      var h = function (n) { var v = Math.max(0, Math.min(255, parseInt(n, 10))); return ('0' + v.toString(16)).slice(-2); };
      return (h(m[1]) + h(m[2]) + h(m[3])).toUpperCase();
    }
    return null;
  }
  function colorAlpha(c) {
    if (typeof c !== 'string') return 1;
    var m = c.match(/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([0-9.]+)\s*\)$/i);
    if (m) return Math.max(0, Math.min(1, parseFloat(m[1])));
    if (c === 'transparent' || c === 'none' || c === '') return 0;
    if (/^#[0-9a-f]{8}$/i.test(c)) return parseInt(c.slice(7, 9), 16) / 255;
    return 1;
  }
  function gradFill(stops, angle) {
    var rad = (angle == null ? 180 : angle) * Math.PI / 180;
    var dx = Math.sin(rad), dy = -Math.cos(rad);
    var cs = [];
    for (var i = 0; i < stops.length; i++) {
      cs.push({ offset: stops.length === 1 ? 0 : i / (stops.length - 1), color: stops[i] });
    }
    return new fabric.Gradient({
      type: 'linear', gradientUnits: 'percentage',
      coords: { x1: 0.5 - dx / 2, y1: 0.5 - dy / 2, x2: 0.5 + dx / 2, y2: 0.5 + dy / 2 },
      colorStops: cs
    });
  }
  /* 배경 모델({type:'solid'|'gradient'}) → fabric 배경값 */
  function bgToFabric(bg) {
    if (!bg) return '#ffffff';
    if (bg.type === 'gradient' && bg.stops && bg.stops.length) {
      return gradFill(bg.stops.map(function (s) { return s.color; }), bg.angle);
    }
    return bg.color || '#ffffff';
  }
  /* fabric 배경값 → 배경 모델 */
  function fabricToBg(v) {
    if (v && v.type === 'linear' && v.colorStops) {
      return {
        type: 'gradient', angle: 180,
        stops: v.colorStops.map(function (s) { return { offset: s.offset, color: s.color }; })
      };
    }
    return { type: 'solid', color: typeof v === 'string' ? v : '#ffffff' };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* hex → HSL (h 0~360, s 0~1, l 0~1) */
  function hexToHsl(hex) {
    var h6 = toHex6(hex);
    if (!h6) return null;
    var r = parseInt(h6.slice(0, 2), 16) / 255, g = parseInt(h6.slice(2, 4), 16) / 255, b = parseInt(h6.slice(4, 6), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var h = 0, s = 0, l = (mx + mn) / 2;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (mx === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return { h: h, s: s, l: l };
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    var to = function (v) { var n = Math.round((v + m) * 255); return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); };
    return '#' + to(r) + to(g) + to(b);
  }

  return { toHex6: toHex6, colorAlpha: colorAlpha, gradFill: gradFill, bgToFabric: bgToFabric, fabricToBg: fabricToBg, clamp: clamp, hexToHsl: hexToHsl, hslToHex: hslToHex };
})();

/* 브랜드 텍스트 반영 (한 곳에서 이름 변경 시 전체 반영) */
(function () {
  var C = window.CL_CONFIG;
  window.addEventListener('DOMContentLoaded', function () {
    var set = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
    set('brandName', C.appName);
    set('brandEn', C.appNameEn);
    set('brandNameFoot', C.appName + ' ' + C.appNameEn);
    set('footerCopy', C.footer);
    document.title = C.appName + ' ' + C.appNameEn + ' — 썸네일·상세페이지·홍보물·PPT 디자인 에디터 | ' + C.brand;
  });
})();
