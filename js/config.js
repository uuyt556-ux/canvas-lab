/* ============================================================
   CanvasLab config — 이름·버전·브랜드는 여기서 한 번에 바꿉니다.
   ============================================================ */
window.CL_CONFIG = {
  appName: '캔버스랩',
  appNameEn: 'CanvasLab',
  version: '1.0.0',
  brand: '원철프로그램연구소',
  year: 2026,
  footer: '© 2026 원철프로그램연구소 · CanvasLab v1.0.0',
  storageKey: 'canvaslab.works.v1',

  categories: [
    { id: 'thumbnail', name: '썸네일', icon: '🖼️', desc: '유튜브·쇼츠·SNS 대표 이미지' },
    { id: 'detail', name: '상세페이지', icon: '📄', desc: '세로형 섹션 블록 · 분할 저장' },
    { id: 'promo', name: '홍보물', icon: '📣', desc: '포스터·전단지·카드뉴스·배너' },
    { id: 'ppt', name: 'PPT', icon: '📊', desc: '16:9 와이드 슬라이드 세트' }
  ],

  /* 상업용 무료(OFL) 폰트 — Google Fonts / jsDelivr에서 로드 */
  fonts: [
    { family: 'Pretendard Variable', label: '프리텐다드 (기본 고딕)', weights: ['400', '500', '700', '800', '900'] },
    { family: 'Noto Sans KR', label: '노토 산스 KR (깔끔한 고딕)', weights: ['400', '500', '700', '900'] },
    { family: 'Noto Serif KR', label: '노토 세리프 KR (명조)', weights: ['600', '900'] },
    { family: 'Black Han Sans', label: '블랙 한 산스 (임팩트 제목)', weights: ['400'] },
    { family: 'Do Hyeon', label: '도현 (굵은 제목)', weights: ['400'] },
    { family: 'Jua', label: '주아 (귀여운 제목)', weights: ['400'] },
    { family: 'Gowun Dodum', label: '고운돋움 (부드러운 본문)', weights: ['400'] },
    { family: 'Nanum Pen Script', label: '나눔 펜 (손글씨)', weights: ['400'] }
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
    '#3b82f6', '#2563eb', '#6366f1', '#4f46e5', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
    '#f43f5e', '#fda4af', '#fef3c7', '#fff7ed', '#f5f3ff', '#ede9fe', '#ecfeff', '#f0fdf4'
  ],
  pastels: ['#fef3c7', '#ffe4e6', '#ede9fe', '#e0f2fe', '#dcfce7', '#fce7f3', '#f1f5f9', '#fff7ed'],
  darks: ['#0f172a', '#111827', '#1e293b', '#0b1f4b', '#1e1b4b', '#3b0764', '#7f1d1d', '#064e3b'],
  textColors: ['#0f172a', '#334155', '#64748b', '#ffffff', '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#0ea5e9', '#2563eb', '#6d28d9', '#ec4899'],

  /* 추천 그라데이션 (angle: CSS deg, 180=위→아래) */
  gradients: [
    { name: '선셋', angle: 135, stops: ['#ff6b6b', '#ffa24c'] },
    { name: '바이올렛', angle: 135, stops: ['#6d28d9', '#a855f7'] },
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
  maxHistory: 18,          // Undo 스택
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
  return { toHex6: toHex6, colorAlpha: colorAlpha, gradFill: gradFill, bgToFabric: bgToFabric, fabricToBg: fabricToBg, clamp: clamp };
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
