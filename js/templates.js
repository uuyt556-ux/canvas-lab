/* ============================================================
   CanvasLab 템플릿 라이브러리 — 모든 템플릿 자체 제작
   좌표 기준: 모든 객체는 originX/originY = 'center' (left/top = 중심점)
   ============================================================ */
(function () {
  var F = window.fabric;
  var seq = 0;
  function uid(p) { seq++; return (p || 'o') + '_' + seq.toString(36) + Math.random().toString(36).slice(2, 6); }

  var C = {
    ink: '#0f172a', ink2: '#334155', muted: '#64748b', white: '#ffffff',
    violet: '#6d28d9', indigo: '#4f46e5', purple: '#7c3aed', yellow: '#facc15', amber: '#f59e0b',
    red: '#e11d48', coral: '#ff6b35', pink: '#ec4899', mint: '#10b981', emerald: '#059669', teal: '#0d9488',
    sky: '#0ea5e9', blue: '#2563eb', navy: '#0b1f4b', slate: '#1e293b', soft: '#f1f5f9', line: '#e2e8f0'
  };

  function gradFill(stops, angle) { return window.CLUtil.gradFill(stops, angle); }
  function solid(c) { return { type: 'solid', color: c }; }
  function grad(c1, c2, angle) { return { type: 'gradient', angle: angle == null ? 180 : angle, stops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] }; }
  function sh(blur, dy, color, opacity) {
    return new F.Shadow({ color: color || 'rgba(0,0,0,0.35)', blur: blur == null ? 10 : blur, offsetX: 0, offsetY: dy == null ? 5 : dy, opacity: opacity == null ? 0.5 : opacity });
  }

  function R(cx, cy, w, h, o) {
    o = o || {};
    var opts = Object.assign({ left: cx, top: cy, width: w, height: h, fill: C.violet, strokeWidth: 0 }, o);
    if (o.rx != null) { opts.rx = o.rx; opts.ry = o.ry == null ? o.rx : o.ry; }
    opts.clType = o.clType || 'shape'; opts.id = o.id || uid('r');
    return new F.Rect(opts);
  }
  function E(cx, cy, w, h, o) {
    o = o || {};
    var opts = Object.assign({ left: cx, top: cy, rx: w / 2, ry: h / 2, fill: C.violet, strokeWidth: 0 }, o);
    delete opts.w; delete opts.h;
    opts.clType = o.clType || 'shape'; opts.id = o.id || uid('e');
    return new F.Ellipse(opts);
  }
  function TR(cx, cy, w, h, o) {
    o = o || {};
    var opts = Object.assign({ left: cx, top: cy, width: w, height: h, fill: C.violet, strokeWidth: 0 }, o);
    opts.clType = o.clType || 'shape'; opts.id = o.id || uid('tr');
    return new F.Triangle(opts);
  }
  function L(x1, y1, x2, y2, o) {
    o = o || {};
    var opts = Object.assign({ stroke: C.ink, strokeWidth: 4, strokeLineCap: 'round' }, o);
    var ln = new F.Line([x1, y1, x2, y2], opts);
    ln.set({ clType: 'shape', id: uid('l') });
    return ln;
  }
  function TXT(s, cx, cy, w, o) {
    o = o || {};
    var opts = Object.assign({
      left: cx, top: cy, width: w, fontFamily: 'Noto Sans KR', fontSize: 32, fontWeight: 700,
      fill: C.ink, textAlign: 'left', lineHeight: 1.2, charSpacing: 0, editable: true
    }, o);
    opts.clType = 'text'; opts.id = o.id || uid('t');
    var t = new F.Textbox(s, opts);
    return t;
  }
  function PATH(d, cx, cy, o) {
    o = o || {};
    var opts = Object.assign({ left: cx, top: cy, fill: C.violet, strokeWidth: 0 }, o);
    var p = new F.Path(d, opts);
    p.set({ clType: p.clType || o.clType || 'shape', id: o.id || uid('p') });
    return p;
  }
  function IMG() { /* 사진은 사용자가 업로드 — 템플릿에는 자리 표시자만 */ }

  /* ---- vector path data (100×100 기준) ---- */
  function starD(pts, R1, R2) {
    var d = '';
    for (var i = 0; i < pts * 2; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / pts;
      var rad = i % 2 === 0 ? R1 : R2;
      d += (i === 0 ? 'M' : 'L') + (50 + Math.cos(ang) * rad).toFixed(1) + ' ' + (50 + Math.sin(ang) * rad).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  function sealD(spikes, R1, R2) {
    var d = '', n = spikes * 2;
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n - Math.PI / 2;
      var rad = i % 2 === 0 ? R1 : R2;
      d += (i === 0 ? 'M' : 'L') + (50 + Math.cos(a) * rad).toFixed(1) + ' ' + (50 + Math.sin(a) * rad).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  var D = {
    ARROW: 'M0 34 H55 V8 L100 50 L55 92 V66 H0 Z',
    CALLOUT: 'M14 4 H86 Q96 4 96 14 V60 Q96 70 86 70 H48 L26 96 L30 70 H14 Q4 70 4 60 V14 Q4 4 14 4 Z',
    STAR: starD(5, 50, 21),
    SEAL: sealD(16, 50, 42),
    SEAL12: sealD(12, 50, 41),
    FRAME: 'M0 26 V0 H26 M74 0 H100 V26 M100 74 V100 H74 M26 100 H0 V74',
    FRAME_SQ: 'M0 0 H100 V100 H0 Z',
    MOUNTAIN: 'M10 76 L36 44 L54 62 L68 48 L90 76 Z',
    CAMERA_BODY: 'M8 24 H90 Q96 24 96 30 V80 Q96 86 90 86 H8 Q2 86 2 80 V30 Q2 24 8 24 Z',
    /* v2.0.0 — 쇼핑몰 실전 소재 */
    BURST: sealD(12, 50, 30),
    RIBBON: 'M20 8 H80 V86 L50 66 L20 86 Z',
    SHIELD: 'M50 6 L88 20 V50 C88 72 70 88 50 96 C30 88 12 72 12 50 V20 Z',
    CHECK: 'M18 54 L40 76 L84 26 L74 16 L40 54 L28 44 Z'
  };

  /* ---- 사진 자리 표시자 (여러 객체 묶음) ---- */
  function photoSlot(cx, cy, w, h, o) {
    o = o || {};
    var border = o.border || '#94a3b8';
    var fill = o.fill || 'rgba(255,255,255,0.55)';
    var icon = o.icon || border;
    var r = Math.min(w, h);
    var s = Math.min(r * 0.30, 150) / 100;
    var out = [];
    out.push(R(cx, cy, w, h, {
      fill: fill, stroke: border, strokeWidth: o.strokeWidth || 4, strokeDashArray: [16, 12],
      rx: o.rx == null ? 24 : o.rx, clType: 'placeholder', id: uid('ph')
    }));
    var icY = cy - r * 0.07;
    out.push(PATH(D.CAMERA_BODY, cx, icY, { fill: '', stroke: icon, strokeWidth: 7, opacity: 0.85, scaleX: s, scaleY: s, strokeLineJoin: 'round' }));
    out.push(E(cx + 0 * s, icY + 4 * s, 30 * s, 30 * s, { fill: '', stroke: icon, strokeWidth: 7, opacity: 0.85 }));
    out.push(PATH(D.MOUNTAIN, cx, icY + 16 * s, { fill: icon, opacity: 0.85, scaleX: s, scaleY: s }));
    out.push(TXT(o.label || '사진을 넣어보세요', cx, cy + r * 0.27, Math.min(w - 30, 480), {
      fontFamily: 'Pretendard Variable', fontSize: o.fontSize || Math.max(18, Math.round(Math.min(w, h) * 0.062)),
      fontWeight: 700, fill: o.labelColor || border, textAlign: 'center'
    }));
    return out;
  }

  function ser(objs) { return objs.map(function (o) { return o.toObject(['id', 'clType', 'locked']); }); }
  function slide(bg, objs) { return { bg: bg, objects: ser(objs) }; }
  function addAll(arr, items) { for (var i = 0; i < items.length; i++) arr.push(items[i]); return arr; }

  /* ---------- 가상 모델 컷 (v1.0.1 · 초상권 0원 · AI 생성 가상 모델) ----------
   * assets/models/ 의 WebP 4장을 CLVModel 이 미리 로드해 두면 그 이미지 요소로 fabric.Image 를 만든다.
   * 문서에는 같은 폴더 기준 상대 경로(assets/models/model-*.webp)로 저장된다. */
  function modelImage(cutId, cx, cy, size, o) {
    var VM = window.CLVModel;
    var el = VM && VM.getElement ? VM.getElement(cutId) : null;
    if (!el) return null;
    /* width/height 를 직접 지정하고 scale 은 1 로 둔다 — 직렬화(소수 2자리 반올림)에서도 1080×1080 이 정확히 유지되도록 */
    var opts = Object.assign({ left: cx, top: cy, originX: 'center', originY: 'center', angle: 0, opacity: 1, width: size, height: size }, o || {});
    var im = new F.Image(el, opts);
    im.set({ scaleX: 1, scaleY: 1, clType: 'image', id: uid('vm'), clName: '가상 모델 컷' });
    im.setCoords();
    return im;
  }
  /* 슬라이드로 직렬화하면서 이미지 src 를 상대 경로로 통일 */
  function modelSlide(bg, objs) {
    var s = slide(bg, objs);
    for (var i = 0; i < s.objects.length; i++) {
      var ob = s.objects[i];
      if (ob.type === 'image' && ob.src && window.CLVModel && window.CLVModel.fileOf) {
        var rel = window.CLVModel.fileOf(ob.src);
        if (rel) ob.src = rel;
      }
    }
    return s;
  }

  /* ============================================================
     TEMPLATE BUILDERS
     ============================================================ */
  var builders = {};

  /* ---------- 썸네일: 유튜브 임팩트 옐로우 ---------- */
  builders['yt-impact'] = function () {
    var o = [];
    o.push(R(640, 648, 1420, 124, { fill: '#facc15', angle: -4 }));
    o.push(R(640, 360, 1224, 664, { fill: '', stroke: '#facc15', strokeWidth: 6, rx: 28, opacity: 0.55 }));
    addAll(o, photoSlot(960, 350, 480, 500, { rx: 34, border: '#facc15', fill: 'rgba(255,255,255,0.08)', label: '사진 넣기', labelColor: '#fde68a', icon: '#facc15' }));
    o.push(R(160, 88, 270, 58, { fill: '#ef4444', rx: 29 }));
    o.push(TXT('오늘의 꿀팁', 160, 88, 250, { fontSize: 30, fontWeight: 800, fill: '#fff', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    o.push(TXT('이것만 알면', 360, 232, 600, { fontFamily: 'Black Han Sans', fontSize: 108, fill: '#ffffff', textAlign: 'left', lineHeight: 1.0 }));
    o.push(TXT('끝납니다!', 360, 364, 600, { fontFamily: 'Black Han Sans', fontSize: 108, fill: '#facc15', textAlign: 'left', lineHeight: 1.0 }));
    o.push(TXT('3분 만에 따라 하는 실전 노하우', 360, 470, 560, { fontFamily: 'Noto Sans KR', fontSize: 30, fontWeight: 700, fill: '#cbd5e1', textAlign: 'left' }));
    o.push(E(960, 102, 148, 148, { fill: '#ef4444', shadow: sh(8, 4) }));
    o.push(TXT('-50%', 960, 102, 140, { fontFamily: 'Do Hyeon', fontSize: 46, fill: '#fff', textAlign: 'center' }));
    o.push(TXT('구독 · 좋아요 · 알림설정', 640, 650, 900, { fontSize: 32, fontWeight: 900, fill: '#0f172a', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    return { slides: [slide(grad('#0b1220', '#1b2a52', 140), o)] };
  };

  /* ---------- 썸네일: 유튜브 클린 화이트 ---------- */
  builders['yt-clean'] = function () {
    var o = [];
    o.push(E(70, 668, 420, 420, { fill: '#ede9fe' }));
    o.push(E(1210, 70, 300, 300, { fill: '#e0e7ff' }));
    o.push(R(640, 360, 1224, 664, { fill: '', stroke: '#c7d2fe', strokeWidth: 3, rx: 26 }));
    addAll(o, photoSlot(950, 360, 470, 470, { rx: 40, border: '#a78bfa', fill: '#ffffff', label: '사진을 넣어보세요', labelColor: '#7c3aed', icon: '#a78bfa' }));
    o.push(R(72, 360, 14, 560, { fill: '#6d28d9', rx: 7 }));
    o.push(R(190, 110, 190, 48, { fill: '#ede9fe', rx: 24 }));
    o.push(TXT('꿀팁 공유', 190, 110, 170, { fontSize: 24, fontWeight: 800, fill: '#6d28d9', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    o.push(R(426, 366, 600, 64, { fill: '#ddd6fe', rx: 8, opacity: 0.9 }));
    o.push(TXT('3분 만에 끝내는\n상세페이지 만들기', 420, 320, 640, { fontSize: 62, fontWeight: 900, fill: '#0f172a', lineHeight: 1.24, textAlign: 'left', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('초보자도 오늘 바로 따라 하는 방법', 400, 470, 620, { fontSize: 29, fontWeight: 600, fill: '#64748b', textAlign: 'left', fontFamily: 'Pretendard Variable' }));
    o.push(E(950, 96, 112, 112, { fill: '#6d28d9', shadow: sh(8, 4) }));
    o.push(TXT('01', 950, 96, 110, { fontFamily: 'Black Han Sans', fontSize: 46, fill: '#fff', textAlign: 'center' }));
    o.push(E(110, 650, 18, 18, { fill: '#c4b5fd' }));
    o.push(E(140, 650, 18, 18, { fill: '#a78bfa' }));
    o.push(E(170, 650, 18, 18, { fill: '#8b5cf6' }));
    return { slides: [slide(solid('#f8fafc'), o)] };
  };

  /* ---------- 썸네일: 유튜브 속보 레드 ---------- */
  builders['yt-red'] = function () {
    var o = [];
    o.push(R(640, 360, 1226, 666, { fill: '', stroke: 'rgba(255,255,255,0.5)', strokeWidth: 5, rx: 26 }));
    o.push(R(210, 86, 300, 62, { fill: '#111827', rx: 12 }));
    o.push(TXT('긴급 속보', 210, 86, 280, { fontSize: 32, fontWeight: 900, fill: '#fff', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('충격! 이 가격\n진짜인가요?', 420, 300, 680, { fontFamily: 'Black Han Sans', fontSize: 100, fill: '#fff', lineHeight: 1.12, textAlign: 'left', shadow: sh(10, 5) }));
    o.push(TXT('오늘만 이 가격, 놓치면 후회합니다', 420, 462, 620, { fontSize: 30, fontWeight: 700, fill: '#ffe4e6', textAlign: 'left' }));
    addAll(o, photoSlot(960, 420, 480, 360, { rx: 26, border: '#ffffff', fill: 'rgba(255,255,255,0.16)', label: '상품 사진', labelColor: '#ffffff', icon: '#ffffff' }));
    o.push(R(640, 668, 1280, 104, { fill: '#111827', opacity: 0.92 }));
    o.push(TXT('자세한 내용은 영상에서 확인하세요 →', 640, 668, 1100, { fontSize: 30, fontWeight: 800, fill: '#fff', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    o.push(PATH(D.SEAL12, 1110, 126, { fill: '#facc15', scaleX: 1.9, scaleY: 1.9, shadow: sh(6, 3) }));
    o.push(TXT('HOT', 1110, 126, 150, { fontFamily: 'Black Han Sans', fontSize: 40, fill: '#111827', textAlign: 'center' }));
    return { slides: [slide(grad('#be123c', '#f97316', 125), o)] };
  };

  /* ---------- 썸네일: 쇼츠·릴스 후킹 ---------- */
  builders['shorts-hook'] = function () {
    var o = [];
    o.push(E(900, 230, 420, 420, { fill: 'rgba(168,85,247,0.25)' }));
    o.push(E(120, 1720, 380, 380, { fill: 'rgba(250,204,21,0.12)' }));
    o.push(R(540, 130, 290, 76, { fill: '#a855f7', rx: 38 }));
    o.push(TXT('꿀팁 공개', 540, 130, 270, { fontSize: 36, fontWeight: 800, fill: '#fff', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    o.push(TXT('이 방법\n모르면\n손해!', 540, 470, 980, { fontFamily: 'Black Han Sans', fontSize: 156, fill: '#fff', textAlign: 'center', lineHeight: 1.06 }));
    o.push(R(540, 744, 520, 22, { fill: '#facc15', rx: 11 }));
    o.push(PATH(D.ARROW, 540, 772, { fill: '#facc15', scaleX: 0.42, scaleY: 0.42, angle: 90 }));
    addAll(o, photoSlot(540, 1185, 840, 700, { rx: 48, border: '#c4b5fd', fill: 'rgba(255,255,255,0.08)', label: '대표 사진 / 영상 장면', labelColor: '#e9d5ff', icon: '#c4b5fd' }));
    o.push(R(540, 1690, 880, 112, { fill: '#facc15', rx: 56 }));
    o.push(TXT('팔로우 & 저장하고 다시 보기', 540, 1690, 820, { fontSize: 42, fontWeight: 900, fill: '#111827', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('@my_channel', 540, 1812, 600, { fontSize: 38, fontWeight: 700, fill: '#e9d5ff', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    return { slides: [slide(grad('#0b1020', '#4c1d95', 168), o)] };
  };

  /* ---------- 썸네일: SNS 세일 배지 ---------- */
  builders['sns-sale'] = function () {
    var o = [];
    o.push(TXT('LIMITED SALE', 540, 100, 800, { fontFamily: 'Noto Sans KR', fontSize: 34, fontWeight: 900, fill: '#fff', textAlign: 'center', charSpacing: 200 }));
    o.push(R(540, 600, 930, 880, { fill: '#ffffff', rx: 52, shadow: sh(24, 10) }));
    addAll(o, photoSlot(540, 400, 660, 420, { rx: 28, border: '#e2e8f0', fill: '#f8fafc', label: '상품 사진', labelColor: '#94a3b8', icon: '#cbd5e1' }));
    o.push(PATH(D.SEAL, 840, 248, { fill: '#facc15', scaleX: 2.3, scaleY: 2.3, shadow: sh(6, 3) }));
    o.push(TXT('SALE', 840, 248, 200, { fontFamily: 'Do Hyeon', fontSize: 44, fill: '#b91c1c', textAlign: 'center', angle: -12 }));
    o.push(TXT('베스트셀러 특가 세일', 540, 660, 820, { fontSize: 52, fontWeight: 900, fill: '#0f172a', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('39,900원', 540, 746, 500, { fontSize: 38, fontWeight: 600, fill: '#94a3b8', textAlign: 'center', textDecoration: 'line-through', fontFamily: 'Pretendard Variable' }));
    o.push(TXT('19,900원', 540, 838, 820, { fontFamily: 'Black Han Sans', fontSize: 104, fill: '#e11d48', textAlign: 'center' }));
    o.push(R(540, 956, 540, 72, { fill: '#0f172a', rx: 36 }));
    o.push(TXT('한정수량 · 지금 확인하세요', 540, 956, 490, { fontSize: 27, fontWeight: 700, fill: '#fff', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    return { slides: [slide(grad('#ff6b6b', '#ff9f43', 135), o)] };
  };

  /* ---------- 썸네일: SNS 신상품 미니멀 ---------- */
  builders['sns-new'] = function () {
    var o = [];
    o.push(R(540, 540, 1000, 1000, { fill: '', stroke: '#d9c8b4', strokeWidth: 3, rx: 4 }));
    o.push(TXT('N E W   A R R I V A L', 540, 104, 800, { fontFamily: 'Noto Serif KR', fontSize: 30, fontWeight: 600, fill: '#9a7b4f', textAlign: 'center', charSpacing: 120 }));
    o.push(TXT('새로운 계절의\n시작', 540, 292, 800, { fontFamily: 'Noto Serif KR', fontSize: 102, fontWeight: 900, fill: '#2b2118', textAlign: 'center', lineHeight: 1.22 }));
    addAll(o, photoSlot(540, 650, 720, 420, { rx: 10, border: '#c9b8a3', fill: '#ffffff', label: '제품 사진', labelColor: '#b09a80', icon: '#c9b8a3' }));
    o.push(L(430, 906, 650, 906, { stroke: '#d9c8b4', strokeWidth: 2 }));
    o.push(TXT('2027 SS NEW COLLECTION', 540, 942, 800, { fontFamily: 'Noto Serif KR', fontSize: 24, fontWeight: 600, fill: '#8a7a67', textAlign: 'center', charSpacing: 100 }));
    o.push(TXT('지금 만나보세요', 540, 992, 600, { fontSize: 34, fontWeight: 700, fill: '#2b2118', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    return { slides: [slide(solid('#faf6f0'), o)] };
  };

  /* ---------- 상세페이지: 클린 민트 (860×2400) ---------- */
  builders['detail-clean'] = function () {
    var o = [];
    /* S1 0~800 */
    o.push(R(430, 400, 860, 800, { fill: gradFill(['#ecfdf5', '#ffffff'], 180) }));
    o.push(R(430, 48, 250, 46, { fill: '#10b981', rx: 23 }));
    o.push(TXT('신상품 출시', 430, 48, 230, { fontSize: 23, fontWeight: 800, fill: '#fff', textAlign: 'center' }));
    o.push(TXT('매일 아침을\n상쾌하게 시작하는', 430, 158, 780, { fontSize: 56, fontWeight: 900, fill: '#064e3b', textAlign: 'center', fontFamily: 'Noto Sans KR', lineHeight: 1.22 }));
    o.push(TXT('OOO 스타터 세트 · 3가지 핵심 구성', 430, 252, 780, { fontSize: 27, fontWeight: 500, fill: '#475569', textAlign: 'center' }));
    addAll(o, photoSlot(430, 505, 700, 420, { rx: 28, border: '#6ee7b7', fill: '#ffffff', label: '대표 상품 사진', labelColor: '#34d399', icon: '#6ee7b7' }));
    o.push(R(430, 760, 780, 76, { fill: '#059669', rx: 38 }));
    o.push(TXT('런칭 기념 29,900원 · 한정 수량', 430, 760, 740, { fontSize: 29, fontWeight: 800, fill: '#fff', textAlign: 'center' }));
    /* S2 800~1600 */
    o.push(TXT('POINT 01 · 02 · 03', 430, 846, 400, { fontSize: 22, fontWeight: 800, fill: '#10b981', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('왜 이 제품일까요?', 430, 892, 600, { fontSize: 46, fontWeight: 900, fill: '#0f172a', textAlign: 'left', fontFamily: 'Noto Sans KR' }));
    var feats = [
      ['간편한 사용법', '복잡한 준비 없이 꺼내서 바로 쓰는 구조입니다.'],
      ['가볍고 튼튼한 소재', '매일 써도 부담 없는 무게와 오래가는 내구성.'],
      ['합리적인 구성', '본품과 리필 2개, 사용 가이드를 한 번에 담았습니다.']
    ];
    var fy = [965, 1080, 1195];
    for (var i = 0; i < 3; i++) {
      var y = fy[i];
      o.push(E(96, y, 60, 60, { fill: '#d1fae5' }));
      o.push(TXT('0' + (i + 1), 96, y, 60, { fontSize: 24, fontWeight: 800, fill: '#059669', textAlign: 'center' }));
      o.push(TXT(feats[i][0], 430, y - 20, 600, { fontSize: 30, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }));
      o.push(TXT(feats[i][1], 430, y + 18, 600, { fontSize: 22, fontWeight: 400, fill: '#64748b', textAlign: 'left' }));
      if (i < 2) o.push(L(96, y + 58, 790, y + 58, { stroke: '#e2e8f0', strokeWidth: 2 }));
    }
    o.push(TXT('제품 정보', 430, 1258, 600, { fontSize: 28, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }));
    o.push(R(430, 1412, 760, 250, { fill: '#f8fafc', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }));
    var specs = [['구성', '본품 + 리필 2개 + 가이드'], ['사이즈', '220 × 90 × 45 mm'], ['무게', '320 g'], ['소재', 'ABS · 실리콘']];
    for (var j = 0; j < specs.length; j++) {
      var sy = 1330 + j * 42;
      o.push(TXT(specs[j][0], 190, sy, 160, { fontSize: 22, fontWeight: 700, fill: '#64748b', textAlign: 'left' }));
      o.push(TXT(specs[j][1], 500, sy, 520, { fontSize: 22, fontWeight: 500, fill: '#0f172a', textAlign: 'left' }));
    }
    /* S3 1600~2400 */
    o.push(R(430, 2000, 860, 800, { fill: '#f0fdf4' }));
    o.push(TXT('REAL REVIEW', 430, 1648, 400, { fontSize: 22, fontWeight: 800, fill: '#10b981', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('먼저 써 본 분들의 이야기', 430, 1694, 700, { fontSize: 44, fontWeight: 900, fill: '#0f172a', textAlign: 'left', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('★★★★★', 160, 1758, 200, { fontSize: 38, fill: '#f59e0b', textAlign: 'left' }));
    o.push(TXT('4.9 / 5.0 (리뷰 1,284개)', 520, 1758, 440, { fontSize: 24, fontWeight: 700, fill: '#475569', textAlign: 'left' }));
    var rv = [
      ['"기대 이상이에요. 포장도 꼼꼼하고 쓰기 편합니다."', '구매자 김** · 구매 인증'],
      ['"가격 대비 만족도가 높아요. 재구매 의향 있어요."', '구매자 이** · 포토 리뷰'],
      ['"배송이 빨라서 좋았어요. 선물용으로도 추천!"', '구매자 박** · 구매 인증']
    ];
    for (var k = 0; k < 3; k++) {
      var ry = 1862 + k * 100;
      o.push(R(430, ry, 760, 88, { fill: '#ffffff', rx: 18, stroke: '#d1fae5', strokeWidth: 2 }));
      o.push(TXT(rv[k][0], 430, ry - 14, 680, { fontSize: 22, fontWeight: 500, fill: '#334155', textAlign: 'left' }));
      o.push(TXT(rv[k][1], 430, ry + 22, 680, { fontSize: 19, fontWeight: 500, fill: '#94a3b8', textAlign: 'left' }));
    }
    var trust = ['정품 보장', '안전 결제', '당일 발송'];
    for (var t = 0; t < 3; t++) {
      o.push(R(180 + t * 250, 2192, 230, 56, { fill: '#dcfce7', rx: 28 }));
      o.push(TXT(trust[t], 180 + t * 250, 2192, 210, { fontSize: 22, fontWeight: 800, fill: '#047857', textAlign: 'center' }));
    }
    o.push(TXT('구매 안내 · 배송 / 교환', 430, 2268, 700, { fontSize: 30, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }));
    o.push(TXT('· 배송 : 결제 후 1~2일 이내 출고 (영업일 기준)\n· 교환/반품 : 수령 후 7일 이내 신청 가능\n· 문의 : 스토어 Q&A 또는 카카오톡 채널', 430, 2338, 720, { fontSize: 22, fontWeight: 400, fill: '#475569', textAlign: 'left', lineHeight: 1.55 }));
    return { slides: [slide(solid('#ffffff'), o)] };
  };

  /* ---------- 상세페이지: 임팩트 다크 (860×2400) ---------- */
  builders['detail-dark'] = function () {
    var o = [];
    /* S1 */
    o.push(R(430, 400, 860, 800, { fill: gradFill(['#0b1220', '#1b2a52'], 180) }));
    o.push(R(430, 40, 250, 44, { fill: '#facc15', rx: 22 }));
    o.push(TXT('BEST SELLER', 430, 40, 230, { fontSize: 20, fontWeight: 900, fill: '#111827', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('팔리면\n멈출 수 없는\n이유', 430, 205, 780, { fontFamily: 'Black Han Sans', fontSize: 78, fill: '#facc15', textAlign: 'center', lineHeight: 1.08 }));
    o.push(TXT('우리 제품이 다시 찾아지는 3가지 이유', 430, 356, 780, { fontSize: 26, fontWeight: 600, fill: '#cbd5e1', textAlign: 'center' }));
    addAll(o, photoSlot(430, 545, 700, 330, { rx: 24, border: '#facc15', fill: 'rgba(255,255,255,0.06)', label: '대표 상품 사진', labelColor: '#fde68a', icon: '#facc15' }));
    o.push(R(430, 762, 780, 68, { fill: '#facc15', rx: 14 }));
    o.push(TXT('런칭 특가 29,900원 · 선착순 한정', 430, 762, 720, { fontSize: 28, fontWeight: 900, fill: '#111827', textAlign: 'center' }));
    /* S2 */
    o.push(R(430, 1200, 860, 800, { fill: '#101a33' }));
    o.push(TXT('WHY CHOOSE US', 430, 848, 400, { fontSize: 22, fontWeight: 800, fill: '#facc15', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('이런 점이 다릅니다', 430, 894, 700, { fontSize: 44, fontWeight: 900, fill: '#ffffff', textAlign: 'left', fontFamily: 'Noto Sans KR' }));
    var why = [
      ['빠른 배송', '평일 오후 2시 이전 주문은 당일 출고됩니다.'],
      ['검증된 품질', '출시 전 3단계 품질 검사를 모두 통과했습니다.'],
      ['안심 교환', '수령 후 7일 이내라면 이유를 묻지 않고 교환합니다.']
    ];
    for (var i = 0; i < 3; i++) {
      var y = 1010 + i * 120;
      o.push(R(430, y, 730, 96, { fill: '#1a2947', rx: 18, stroke: '#2c4370', strokeWidth: 2 }));
      o.push(TXT('0' + (i + 1), 120, y, 80, { fontFamily: 'Black Han Sans', fontSize: 36, fill: '#facc15', textAlign: 'center' }));
      o.push(TXT(why[i][0], 420, y - 18, 520, { fontSize: 28, fontWeight: 800, fill: '#ffffff', textAlign: 'left' }));
      o.push(TXT(why[i][1], 420, y + 18, 520, { fontSize: 21, fontWeight: 400, fill: '#9fb3d1', textAlign: 'left' }));
    }
    var grid = [['구성', '본품 + 리필 2개'], ['사이즈', '220 × 90 × 45 mm'], ['무게', '320 g'], ['소재', 'ABS · 실리콘']];
    for (var g = 0; g < 4; g++) {
      var gx = g % 2 === 0 ? 225 : 635, gy = 1390 + Math.floor(g / 2) * 108;
      o.push(R(gx, gy, 390, 96, { fill: '#0b1220', rx: 16, stroke: '#22375f', strokeWidth: 2 }));
      o.push(TXT(grid[g][0], gx, gy - 20, 340, { fontSize: 20, fontWeight: 600, fill: '#7d93b5', textAlign: 'left' }));
      o.push(TXT(grid[g][1], gx, gy + 14, 340, { fontSize: 24, fontWeight: 800, fill: '#ffffff', textAlign: 'left' }));
    }
    /* S3 */
    o.push(R(430, 2000, 860, 800, { fill: '#0e1730' }));
    o.push(TXT('REAL REVIEW', 430, 1648, 400, { fontSize: 22, fontWeight: 800, fill: '#facc15', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('구매자 97%가 만족했습니다', 430, 1694, 760, { fontSize: 42, fontWeight: 900, fill: '#ffffff', textAlign: 'left', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('★★★★★', 160, 1758, 200, { fontSize: 38, fill: '#facc15', textAlign: 'left' }));
    o.push(TXT('4.9 / 5.0 · 리뷰 1,284개', 520, 1758, 440, { fontSize: 24, fontWeight: 700, fill: '#cbd5e1', textAlign: 'left' }));
    var rv = [
      ['"기대 이상이에요. 포장도 꼼꼼하고 쓰기 편합니다."', '구매자 김** · 구매 인증'],
      ['"가격 대비 만족도가 높아요. 재구매 의향 있어요."', '구매자 이** · 포토 리뷰'],
      ['"배송이 빨라서 좋았어요. 선물용으로도 추천!"', '구매자 박** · 구매 인증']
    ];
    for (var k = 0; k < 3; k++) {
      var ry = 1862 + k * 100;
      o.push(R(430, ry, 760, 88, { fill: '#1a2947', rx: 18 }));
      o.push(TXT(rv[k][0], 430, ry - 14, 680, { fontSize: 22, fontWeight: 500, fill: '#e2e8f0', textAlign: 'left' }));
      o.push(TXT(rv[k][1], 430, ry + 22, 680, { fontSize: 19, fontWeight: 500, fill: '#7d93b5', textAlign: 'left' }));
    }
    var trust = ['정품 보장', '안전 결제', '당일 발송'];
    for (var t = 0; t < 3; t++) {
      o.push(R(180 + t * 250, 2192, 230, 56, { fill: '#facc15', rx: 28 }));
      o.push(TXT(trust[t], 180 + t * 250, 2192, 210, { fontSize: 22, fontWeight: 800, fill: '#111827', textAlign: 'center' }));
    }
    o.push(TXT('구매 안내 · 배송 / 교환', 430, 2268, 700, { fontSize: 30, fontWeight: 800, fill: '#ffffff', textAlign: 'left' }));
    o.push(TXT('· 배송 : 결제 후 1~2일 이내 출고 (영업일 기준)\n· 교환/반품 : 수령 후 7일 이내 신청 가능\n· 문의 : 스토어 Q&A 또는 카카오톡 채널', 430, 2338, 720, { fontSize: 22, fontWeight: 400, fill: '#9fb3d1', textAlign: 'left', lineHeight: 1.55 }));
    return { slides: [slide(solid('#0b1220'), o)] };
  };

  /* ---------- 홍보물: A4 그랜드 오픈 포스터 ---------- */
  builders['poster-open'] = function () {
    var o = [];
    o.push(E(110, 1580, 260, 260, { fill: 'rgba(255,255,255,0.14)' }));
    o.push(E(1130, 150, 220, 220, { fill: 'rgba(255,255,255,0.14)' }));
    o.push(R(620, 877, 1170, 1684, { fill: '', stroke: 'rgba(255,255,255,0.45)', strokeWidth: 4, rx: 28 }));
    o.push(R(620, 120, 360, 64, { fill: 'rgba(255,255,255,0.22)', stroke: '#ffffff', strokeWidth: 3, rx: 32 }));
    o.push(TXT('GRAND OPEN', 620, 120, 340, { fontSize: 30, fontWeight: 900, fill: '#fff', textAlign: 'center', charSpacing: 120, fontFamily: 'Noto Sans KR' }));
    o.push(TXT('오픈 기념\n전 품목 30% 할인', 620, 330, 1080, { fontFamily: 'Black Han Sans', fontSize: 112, fill: '#fff', textAlign: 'center', lineHeight: 1.12, shadow: sh(10, 6) }));
    o.push(TXT('2027.01.01 ~ 01.15 · 선착순 100명', 620, 500, 900, { fontSize: 34, fontWeight: 700, fill: '#fff7ed', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    addAll(o, photoSlot(620, 800, 920, 500, { rx: 32, border: '#ffffff', fill: 'rgba(255,255,255,0.2)', label: '대표 상품 / 매장 사진', labelColor: '#ffffff', icon: '#ffffff' }));
    o.push(PATH(D.SEAL, 1020, 640, { fill: '#facc15', scaleX: 2.6, scaleY: 2.6, shadow: sh(8, 4) }));
    o.push(TXT('30%\nOFF', 1020, 640, 220, { fontFamily: 'Black Han Sans', fontSize: 44, fill: '#111827', textAlign: 'center', angle: -12, lineHeight: 1.0 }));
    o.push(R(620, 1265, 920, 300, { fill: '#ffffff', rx: 32, shadow: sh(18, 8) }));
    var rows = [['기간', '2027.01.01(금) ~ 01.15(일)'], ['장소', '매장 주소를 입력하세요 (1층)'], ['혜택', '방문 고객 전원 사은품 증정']];
    for (var i = 0; i < 3; i++) {
      var y = 1185 + i * 80;
      o.push(R(250, y, 150, 48, { fill: '#fff1e6', rx: 10 }));
      o.push(TXT(rows[i][0], 250, y, 140, { fontSize: 24, fontWeight: 800, fill: '#c2410c', textAlign: 'center' }));
      o.push(TXT(rows[i][1], 660, y, 600, { fontSize: 28, fontWeight: 700, fill: '#0f172a', textAlign: 'left' }));
    }
    o.push(TXT('문의 010-0000-0000', 620, 1490, 800, { fontSize: 32, fontWeight: 800, fill: '#fff', textAlign: 'center' }));
    o.push(TXT('주최 · 매장명을 입력하세요', 620, 1548, 800, { fontSize: 24, fontWeight: 500, fill: '#fff7ed', textAlign: 'center' }));
    return { slides: [slide(grad('#ff5a36', '#ff9f43', 140), o)] };
  };

  /* ---------- 홍보물: A4 학원·수업 모집 포스터 ---------- */
  builders['poster-class'] = function () {
    var o = [];
    o.push(R(620, 877, 1170, 1684, { fill: '', stroke: 'rgba(255,255,255,0.35)', strokeWidth: 3, rx: 28 }));
    o.push(R(620, 120, 380, 58, { fill: '#fbbf24', rx: 29 }));
    o.push(TXT('2027 겨울방학 특강', 620, 120, 350, { fontSize: 26, fontWeight: 900, fill: '#1e293b', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('수강생\n모집', 620, 345, 1000, { fontFamily: 'Black Han Sans', fontSize: 164, fill: '#ffffff', textAlign: 'center', lineHeight: 1.05 }));
    o.push(TXT('선착순 20명 · 조기 마감될 수 있습니다', 620, 552, 900, { fontSize: 34, fontWeight: 700, fill: '#fde68a', textAlign: 'center' }));
    var cards = [['대상', '초등 1~6학년'], ['기간', '1월 5일 ~ 2월 6일'], ['정원', '반별 10명 소수정예']];
    for (var i = 0; i < 3; i++) {
      var x = 260 + i * 360;
      o.push(R(x, 660, 330, 170, { fill: 'rgba(255,255,255,0.12)', stroke: 'rgba(255,255,255,0.3)', strokeWidth: 2, rx: 24 }));
      o.push(TXT(cards[i][0], x, 622, 280, { fontSize: 30, fontWeight: 900, fill: '#fbbf24', textAlign: 'center' }));
      o.push(TXT(cards[i][1], x, 684, 290, { fontSize: 24, fontWeight: 500, fill: '#ffffff', textAlign: 'center' }));
    }
    o.push(R(620, 935, 1050, 320, { fill: '#ffffff', rx: 28, shadow: sh(14, 6) }));
    o.push(TXT('특강 일정표', 320, 822, 380, { fontSize: 30, fontWeight: 900, fill: '#1e3a8a', textAlign: 'left' }));
    var weeks = [['1주차', '기초 자세와 호흡법'], ['2주차', '핵심 동작 집중 연습'], ['3주차', '실전 응용과 기록 측정'], ['4주차', '발표 · 피드백 · 수료']];
    for (var w = 0; w < 4; w++) {
      var y = 890 + w * 55;
      o.push(R(190, y, 140, 42, { fill: '#e0e7ff', rx: 10 }));
      o.push(TXT(weeks[w][0], 190, y, 130, { fontSize: 22, fontWeight: 800, fill: '#3730a3', textAlign: 'center' }));
      o.push(TXT(weeks[w][1], 640, y, 760, { fontSize: 24, fontWeight: 600, fill: '#1e293b', textAlign: 'left' }));
    }
    o.push(R(620, 1245, 1050, 130, { fill: '#fbbf24', rx: 65, shadow: sh(12, 6) }));
    o.push(TXT('지금 바로 상담 신청하세요', 620, 1245, 980, { fontSize: 44, fontWeight: 900, fill: '#1e293b', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    o.push(TXT('문의 · 010-0000-0000\n학원명 / 위치를 입력하세요', 620, 1395, 900, { fontSize: 32, fontWeight: 700, fill: '#ffffff', textAlign: 'center', lineHeight: 1.5 }));
    o.push(TXT('※ 정원 마감 시 다음 기수로 자동 안내됩니다', 620, 1540, 900, { fontSize: 22, fontWeight: 400, fill: '#c7d2fe', textAlign: 'center' }));
    return { slides: [slide(grad('#1e3a8a', '#4f46e5', 150), o)] };
  };

  /* ---------- 홍보물: 인스타 카드뉴스 매장 오픈 ---------- */
  builders['card-open'] = function () {
    var o = [];
    o.push(R(540, 540, 1000, 1000, { fill: '', stroke: 'rgba(255,255,255,0.4)', strokeWidth: 3, rx: 30 }));
    o.push(TXT('NEW OPEN', 540, 150, 800, { fontFamily: 'Black Han Sans', fontSize: 96, fill: '#ffffff', textAlign: 'center', charSpacing: 40 }));
    o.push(TXT('새로운 매장이\n문을 엽니다', 540, 318, 800, { fontSize: 62, fontWeight: 900, fill: '#ccfbf1', textAlign: 'center', lineHeight: 1.25, fontFamily: 'Noto Sans KR' }));
    addAll(o, photoSlot(540, 590, 700, 320, { rx: 26, border: '#99f6e4', fill: 'rgba(255,255,255,0.14)', label: '매장 사진', labelColor: '#ccfbf1', icon: '#99f6e4' }));
    o.push(R(540, 850, 760, 54, { fill: 'rgba(255,255,255,0.16)', rx: 27 }));
    o.push(TXT('OPEN 10:00 – 22:00 · 연중무휴', 540, 850, 720, { fontSize: 26, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(R(540, 918, 760, 54, { fill: 'rgba(255,255,255,0.16)', rx: 27 }));
    o.push(TXT('주소 · 매장 주소를 입력하세요', 540, 918, 720, { fontSize: 26, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('오픈 기념 방문 고객 전원 음료 쿠폰', 540, 990, 800, { fontSize: 26, fontWeight: 800, fill: '#fde047', textAlign: 'center' }));
    return { slides: [slide(grad('#0f766e', '#14b8a6', 140), o)] };
  };

  /* ---------- 홍보물: 인스타 카드뉴스 신메뉴 ---------- */
  builders['card-menu'] = function () {
    var o = [];
    o.push(R(540, 675, 1000, 1270, { fill: '', stroke: '#fdba74', strokeWidth: 4, rx: 24 }));
    o.push(TXT('N E W   M E N U', 540, 78, 800, { fontSize: 30, fontWeight: 900, fill: '#ea580c', textAlign: 'center', charSpacing: 140, fontFamily: 'Noto Sans KR' }));
    o.push(TXT('신메뉴\n출시!', 540, 296, 800, { fontFamily: 'Black Han Sans', fontSize: 146, fill: '#c2410c', textAlign: 'center', lineHeight: 1.05 }));
    addAll(o, photoSlot(540, 680, 780, 400, { rx: 30, border: '#fdba74', fill: '#ffffff', label: '신메뉴 사진', labelColor: '#fb923c', icon: '#fdba74' }));
    o.push(TXT('달콤한 크림과 바삭한 식감의 만남', 540, 925, 800, { fontSize: 34, fontWeight: 700, fill: '#7c2d12', textAlign: 'center' }));
    o.push(TXT('6,900원', 540, 1030, 600, { fontFamily: 'Black Han Sans', fontSize: 96, fill: '#c2410c', textAlign: 'center' }));
    o.push(R(540, 1140, 560, 70, { fill: '#c2410c', rx: 35 }));
    o.push(TXT('12월 한정 판매 · 매일 오전 11시', 540, 1140, 520, { fontSize: 24, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('매장명 · 인스타그램 계정을 입력하세요', 540, 1255, 800, { fontSize: 24, fontWeight: 500, fill: '#9a3412', textAlign: 'center' }));
    return { slides: [slide(solid('#fff7ed'), o)] };
  };

  /* ---------- 홍보물: 배너 ---------- */
  builders['banner-sale'] = function () {
    var o = [];
    o.push(E(1050, 80, 300, 300, { fill: 'rgba(255,255,255,0.08)' }));
    o.push(E(1160, 580, 260, 260, { fill: 'rgba(250,204,21,0.16)' }));
    o.push(R(180, 128, 220, 50, { fill: '#facc15', rx: 25 }));
    o.push(TXT('겨울 시즌 특가', 180, 128, 200, { fontSize: 22, fontWeight: 900, fill: '#1e1b4b', textAlign: 'center' }));
    o.push(TXT('최대 50% 할인', 390, 250, 620, { fontFamily: 'Black Han Sans', fontSize: 80, fill: '#ffffff', textAlign: 'left' }));
    o.push(TXT('12월 31일까지 · 전 품목 대상', 390, 350, 620, { fontSize: 28, fontWeight: 600, fill: '#ddd6fe', textAlign: 'left' }));
    o.push(R(250, 452, 320, 70, { fill: '#facc15', rx: 35 }));
    o.push(TXT('지금 확인하기 →', 250, 452, 290, { fontSize: 28, fontWeight: 900, fill: '#1e1b4b', textAlign: 'center', fontFamily: 'Noto Sans KR' }));
    addAll(o, photoSlot(950, 314, 420, 470, { rx: 28, border: '#c4b5fd', fill: 'rgba(255,255,255,0.1)', label: '상품 사진', labelColor: '#e9d5ff', icon: '#c4b5fd' }));
    return { slides: [slide(grad('#4c1d95', '#7c3aed', 125), o)] };
  };

  /* ---------- PPT 세트 A: 미니멀 비즈니스 (5장) ---------- */
  builders['ppt-biz'] = function () {
    var slides = [];
    /* S1 표지 */
    slides.push(slide(grad('#f8fafc', '#eef2ff', 160), [
      R(70, 360, 16, 520, { fill: '#2563eb', rx: 8 }),
      TXT('BUSINESS PLAN 2027', 460, 180, 720, { fontSize: 24, fontWeight: 800, fill: '#2563eb', textAlign: 'left', charSpacing: 160 }),
      TXT('2027 사업 계획', 460, 292, 760, { fontSize: 86, fontWeight: 900, fill: '#0f172a', textAlign: 'left', fontFamily: 'Noto Sans KR' }),
      TXT('한 해의 목표와 실행 전략을 정리합니다', 460, 402, 720, { fontSize: 32, fontWeight: 500, fill: '#64748b', textAlign: 'left' }),
      L(120, 500, 800, 500, { stroke: '#cbd5e1', strokeWidth: 2 }),
      TXT('원철프로그램연구소 · 2026. 12.', 400, 545, 560, { fontSize: 28, fontWeight: 700, fill: '#334155', textAlign: 'left' }),
      E(1090, 360, 360, 360, { fill: '', stroke: '#bfdbfe', strokeWidth: 24 }),
      E(1090, 360, 200, 200, { fill: '#2563eb' }),
      TXT('2027', 1090, 360, 190, { fontFamily: 'Black Han Sans', fontSize: 56, fill: '#ffffff', textAlign: 'center' })
    ]));
    /* S2 목차 */
    slides.push(slide(solid('#ffffff'), [
      TXT('CONTENTS', 240, 96, 300, { fontSize: 22, fontWeight: 800, fill: '#2563eb', textAlign: 'left', charSpacing: 160 }),
      TXT('목차', 240, 152, 400, { fontSize: 60, fontWeight: 900, fill: '#0f172a', textAlign: 'left' }),
      R(1120, 360, 120, 640, { fill: '#eff6ff' }),
      TXT('01', 150, 270, 120, { fontFamily: 'Black Han Sans', fontSize: 52, fill: '#2563eb', textAlign: 'left' }),
      TXT('핵심 요약', 470, 256, 560, { fontSize: 36, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }),
      TXT('우리가 집중할 세 가지 목표', 470, 300, 560, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'left' }),
      L(150, 332, 1010, 332, { stroke: '#e2e8f0', strokeWidth: 2 }),
      TXT('02', 150, 380, 120, { fontFamily: 'Black Han Sans', fontSize: 52, fill: '#2563eb', textAlign: 'left' }),
      TXT('시장 현황', 470, 366, 560, { fontSize: 36, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }),
      TXT('지금 시장이 움직이는 방향', 470, 410, 560, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'left' }),
      L(150, 442, 1010, 442, { stroke: '#e2e8f0', strokeWidth: 2 }),
      TXT('03', 150, 490, 120, { fontFamily: 'Black Han Sans', fontSize: 52, fill: '#2563eb', textAlign: 'left' }),
      TXT('실행 전략', 470, 476, 560, { fontSize: 36, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }),
      TXT('누가, 언제까지, 무엇을 할 것인가', 470, 520, 560, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'left' }),
      L(150, 552, 1010, 552, { stroke: '#e2e8f0', strokeWidth: 2 }),
      TXT('04', 150, 600, 120, { fontFamily: 'Black Han Sans', fontSize: 52, fill: '#2563eb', textAlign: 'left' }),
      TXT('기대 효과', 470, 586, 560, { fontSize: 36, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }),
      TXT('숫자로 확인하는 성과 목표', 470, 630, 560, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'left' }),
      L(150, 662, 1010, 662, { stroke: '#e2e8f0', strokeWidth: 2 })
    ]));
    /* S3 핵심 3단 카드 */
    slides.push(slide(solid('#ffffff'), [
      TXT('STRATEGY', 640, 92, 400, { fontSize: 22, fontWeight: 800, fill: '#2563eb', textAlign: 'center', charSpacing: 160 }),
      TXT('핵심 3가지 전략', 640, 148, 800, { fontSize: 56, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }),
      R(250, 420, 350, 400, { fill: '#f1f5f9', rx: 24 }),
      E(250, 300, 68, 68, { fill: '#2563eb' }),
      TXT('01', 250, 300, 66, { fontFamily: 'Black Han Sans', fontSize: 30, fill: '#ffffff', textAlign: 'center' }),
      TXT('간결한 기획', 250, 400, 290, { fontSize: 34, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }),
      TXT('누구나 5분 만에 이해하는 메시지 구조', 250, 500, 290, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'center', lineHeight: 1.45 }),
      R(250, 590, 60, 8, { fill: '#2563eb', rx: 4 }),
      R(640, 420, 350, 400, { fill: '#f1f5f9', rx: 24 }),
      E(640, 300, 68, 68, { fill: '#2563eb' }),
      TXT('02', 640, 300, 66, { fontFamily: 'Black Han Sans', fontSize: 30, fill: '#ffffff', textAlign: 'center' }),
      TXT('빠른 실행', 640, 400, 290, { fontSize: 34, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }),
      TXT('작게 시작하고 일주일 안에 검증합니다', 640, 500, 290, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'center', lineHeight: 1.45 }),
      R(640, 590, 60, 8, { fill: '#2563eb', rx: 4 }),
      R(1030, 420, 350, 400, { fill: '#f1f5f9', rx: 24 }),
      E(1030, 300, 68, 68, { fill: '#2563eb' }),
      TXT('03', 1030, 300, 66, { fontFamily: 'Black Han Sans', fontSize: 30, fill: '#ffffff', textAlign: 'center' }),
      TXT('자동화', 1030, 400, 290, { fontSize: 34, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }),
      TXT('반복 업무를 줄여 시간을 확보합니다', 1030, 500, 290, { fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'center', lineHeight: 1.45 }),
      R(1030, 590, 60, 8, { fill: '#2563eb', rx: 4 })
    ]));
    /* S4 비교/강조 */
    slides.push(slide(solid('#ffffff'), [
      TXT('BEFORE & AFTER', 640, 92, 500, { fontSize: 22, fontWeight: 800, fill: '#2563eb', textAlign: 'center', charSpacing: 160 }),
      TXT('도입 전 · 도입 후', 640, 148, 800, { fontSize: 56, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }),
      R(360, 360, 500, 280, { fill: '#f1f5f9', rx: 24 }),
      TXT('도입 전', 360, 262, 420, { fontSize: 30, fontWeight: 900, fill: '#64748b', textAlign: 'center' }),
      TXT('· 반복 업무에 하루 4시간 소모\n· 자료 정리 기준이 제각각\n· 결과물 품질 편차가 큼', 360, 390, 420, { fontSize: 25, fontWeight: 500, fill: '#475569', textAlign: 'left', lineHeight: 1.6 }),
      PATH(D.ARROW, 640, 360, { fill: '#2563eb', scaleX: 1.1, scaleY: 1.1 }),
      R(920, 360, 500, 280, { fill: '#2563eb', rx: 24 }),
      TXT('도입 후', 920, 262, 420, { fontSize: 30, fontWeight: 900, fill: '#dbeafe', textAlign: 'center' }),
      TXT('· 자동화로 하루 1시간 절약\n· 표준 템플릿으로 통일\n· 결과물 품질 균일화', 920, 390, 420, { fontSize: 25, fontWeight: 500, fill: '#ffffff', textAlign: 'left', lineHeight: 1.6 }),
      R(640, 590, 1040, 110, { fill: '#eff6ff', rx: 28 }),
      TXT('3개월 만에 작업 시간 200% 절감', 640, 590, 980, { fontSize: 40, fontWeight: 900, fill: '#1d4ed8', textAlign: 'center' })
    ]));
    /* S5 마무리 */
    slides.push(slide(grad('#0f172a', '#1e293b', 160), [
      E(1100, 120, 360, 360, { fill: 'rgba(37,99,235,0.25)' }),
      E(120, 620, 300, 300, { fill: 'rgba(37,99,235,0.18)' }),
      TXT('감사합니다', 640, 300, 1000, { fontSize: 100, fontWeight: 900, fill: '#ffffff', textAlign: 'center', fontFamily: 'Noto Sans KR' }),
      TXT('질문은 언제든 환영합니다', 640, 420, 800, { fontSize: 34, fontWeight: 500, fill: '#cbd5e1', textAlign: 'center' }),
      L(520, 480, 760, 480, { stroke: '#3b82f6', strokeWidth: 4 }),
      TXT('원철프로그램연구소 · contact@example.com', 640, 540, 900, { fontSize: 26, fontWeight: 600, fill: '#94a3b8', textAlign: 'center' })
    ]));
    return { slides: slides };
  };

  /* ---------- PPT 세트 B: 임팩트 옐로우·네이비 (5장) ---------- */
  builders['ppt-impact'] = function () {
    var slides = [];
    /* S1 표지 */
    slides.push(slide(grad('#0b1f4b', '#1e3a8a', 150), [
      R(1040, 360, 210, 900, { fill: '#facc15', angle: 18 }),
      R(640, 360, 1226, 666, { fill: '', stroke: 'rgba(255,255,255,0.25)', strokeWidth: 4, rx: 24 }),
      TXT('NEW BUSINESS IDEA', 460, 180, 620, { fontSize: 24, fontWeight: 900, fill: '#facc15', textAlign: 'left', charSpacing: 140 }),
      TXT('신사업 아이디어\n제안서', 430, 310, 700, { fontFamily: 'Black Han Sans', fontSize: 92, fill: '#ffffff', textAlign: 'left', lineHeight: 1.12 }),
      TXT('작은 시도로 큰 변화를 만드는 방법', 460, 462, 680, { fontSize: 30, fontWeight: 500, fill: '#c7d2fe', textAlign: 'left' }),
      TXT('2027. 01 · 원철프로그램연구소', 390, 560, 560, { fontSize: 26, fontWeight: 700, fill: '#fde68a', textAlign: 'left' })
    ]));
    /* S2 문제 제기 */
    slides.push(slide(solid('#f8fafc'), [
      TXT('PROBLEM', 225, 92, 300, { fontSize: 22, fontWeight: 900, fill: '#e11d48', textAlign: 'left', charSpacing: 160 }),
      TXT('지금 이런 문제가 있습니다', 480, 152, 800, { fontSize: 54, fontWeight: 900, fill: '#0b1f4b', textAlign: 'left' }),
      R(250, 420, 350, 380, { fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }),
      R(250, 262, 350, 56, { fill: '#0b1f4b', rx: 16 }),
      TXT('문제 01', 250, 262, 300, { fontSize: 24, fontWeight: 900, fill: '#facc15', textAlign: 'center' }),
      TXT('시간이 없다', 250, 350, 290, { fontSize: 34, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('해야 할 일은 많은데\n하루는 늘 부족합니다', 250, 470, 290, { fontSize: 24, fontWeight: 500, fill: '#475569', textAlign: 'center', lineHeight: 1.5 }),
      R(640, 420, 350, 380, { fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }),
      R(640, 262, 350, 56, { fill: '#0b1f4b', rx: 16 }),
      TXT('문제 02', 640, 262, 300, { fontSize: 24, fontWeight: 900, fill: '#facc15', textAlign: 'center' }),
      TXT('정보가 흩어져 있다', 640, 350, 290, { fontSize: 34, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('자료가 여러 곳에 나뉘어\n찾는 데만 시간이 듭니다', 640, 470, 290, { fontSize: 24, fontWeight: 500, fill: '#475569', textAlign: 'center', lineHeight: 1.5 }),
      R(1030, 420, 350, 380, { fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }),
      R(1030, 262, 350, 56, { fill: '#0b1f4b', rx: 16 }),
      TXT('문제 03', 1030, 262, 300, { fontSize: 24, fontWeight: 900, fill: '#facc15', textAlign: 'center' }),
      TXT('시작이 어렵다', 1030, 350, 290, { fontSize: 34, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('무엇부터 해야 할지 몰라\n첫걸음이 늦어집니다', 1030, 470, 290, { fontSize: 24, fontWeight: 500, fill: '#475569', textAlign: 'center', lineHeight: 1.5 })
    ]));
    /* S3 해결 방안 */
    slides.push(slide(grad('#0b1f4b', '#16295e', 150), [
      TXT('SOLUTION', 640, 92, 400, { fontSize: 22, fontWeight: 900, fill: '#facc15', textAlign: 'center', charSpacing: 160 }),
      TXT('이렇게 해결합니다', 640, 150, 800, { fontSize: 54, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }),
      R(250, 430, 350, 390, { fill: '#facc15', rx: 24 }),
      TXT('STEP 01', 250, 290, 280, { fontFamily: 'Black Han Sans', fontSize: 36, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('정리', 250, 380, 280, { fontSize: 40, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('흩어진 자료를\n한곳에 모읍니다', 250, 490, 290, { fontSize: 24, fontWeight: 700, fill: '#1e293b', textAlign: 'center', lineHeight: 1.45 }),
      R(640, 430, 350, 390, { fill: '#facc15', rx: 24 }),
      TXT('STEP 02', 640, 290, 280, { fontFamily: 'Black Han Sans', fontSize: 36, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('자동화', 640, 380, 280, { fontSize: 40, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('반복 업무를\n한 번에 자동으로', 640, 490, 290, { fontSize: 24, fontWeight: 700, fill: '#1e293b', textAlign: 'center', lineHeight: 1.45 }),
      R(1030, 430, 350, 390, { fill: '#facc15', rx: 24 }),
      TXT('STEP 03', 1030, 290, 280, { fontFamily: 'Black Han Sans', fontSize: 36, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('확장', 1030, 380, 280, { fontSize: 40, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('검증된 방식을\n여러 채널로 넓힙니다', 1030, 490, 290, { fontSize: 24, fontWeight: 700, fill: '#1e293b', textAlign: 'center', lineHeight: 1.45 })
    ]));
    /* S4 숫자 강조 */
    slides.push(slide(solid('#ffffff'), [
      TXT('KEY RESULT', 640, 92, 400, { fontSize: 22, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center', charSpacing: 160 }),
      TXT('기대 효과를 숫자로', 640, 150, 800, { fontSize: 54, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' }),
      L(445, 300, 445, 540, { stroke: '#e2e8f0', strokeWidth: 2 }),
      L(835, 300, 835, 540, { stroke: '#e2e8f0', strokeWidth: 2 }),
      TXT('1,200만', 250, 360, 340, { fontFamily: 'Black Han Sans', fontSize: 84, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('연간 절감 비용', 250, 450, 300, { fontSize: 26, fontWeight: 700, fill: '#475569', textAlign: 'center' }),
      TXT('48%', 640, 360, 340, { fontFamily: 'Black Han Sans', fontSize: 84, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('업무 시간 단축', 640, 450, 300, { fontSize: 26, fontWeight: 700, fill: '#475569', textAlign: 'center' }),
      TXT('3.2배', 1030, 360, 340, { fontFamily: 'Black Han Sans', fontSize: 84, fill: '#0b1f4b', textAlign: 'center' }),
      TXT('매출 성장률', 1030, 450, 300, { fontSize: 26, fontWeight: 700, fill: '#475569', textAlign: 'center' }),
      R(640, 600, 1060, 80, { fill: '#facc15', rx: 20 }),
      TXT('숫자는 목표가 아니라 약속입니다', 640, 600, 980, { fontSize: 30, fontWeight: 900, fill: '#0b1f4b', textAlign: 'center' })
    ]));
    /* S5 Q&A */
    slides.push(slide(grad('#0b1f4b', '#1e3a8a', 150), [
      E(1125, 585, 250, 250, { fill: '#facc15' }),
      E(140, 110, 220, 220, { fill: 'rgba(255,255,255,0.08)' }),
      TXT('Q & A', 640, 280, 1000, { fontFamily: 'Black Han Sans', fontSize: 160, fill: '#facc15', textAlign: 'center' }),
      TXT('감사합니다', 640, 440, 800, { fontSize: 54, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }),
      TXT('원철프로그램연구소 · 궁금한 점은 언제든 문의하세요', 640, 540, 900, { fontSize: 26, fontWeight: 500, fill: '#c7d2fe', textAlign: 'center' })
    ]));
    return { slides: slides };
  };

  /* ---------- 썸네일: 가상 모델 뷰티·스킨케어 특가 (1:1) — v1.0.1 ----------
   * 한국 여성 뷰티 컷 + product_float 핫스팟(손바닥 위) "상품 자리" 가이드 + 깔끔한 카피 */
  builders['vmodel-beauty-sale'] = function () {
    var o = [];
    var bg = modelImage('kr-woman-beauty', 540, 540, 1080);
    if (bg) o.push(bg);
    /* 하단 정보 패널 (위쪽 모서리 라운드 + 옅은 그림자) */
    o.push(R(540, 940, 1080, 400, { fill: '#fbf7f2', rx: 44, shadow: sh(22, -6, 'rgba(15,23,42,0.12)', 0.5) }));
    /* 상단 태그 · 할인 씰 */
    o.push(R(150, 72, 240, 48, { fill: '#0f172a', rx: 24 }));
    o.push(TXT('BEAUTY SPECIAL', 150, 72, 224, { fontFamily: 'Noto Sans KR', fontSize: 20, fontWeight: 900, fill: '#ffffff', textAlign: 'center', charSpacing: 60 }));
    o.push(E(946, 120, 168, 168, { fill: '#f97316', shadow: sh(16, 8, 'rgba(249,115,22,0.40)', 0.6) }));
    o.push(TXT('오늘만', 946, 82, 150, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 800, fill: '#fff7ed', textAlign: 'center' }));
    o.push(TXT('-30%', 946, 134, 160, { fontFamily: 'Do Hyeon', fontSize: 58, fill: '#ffffff', textAlign: 'center' }));
    /* 상품 자리 가이드 — manifest product_float [95,285,295,475] × 1.0547 ≈ [100,301,311,501] */
    addAll(o, photoSlot(206, 401, 212, 200, { rx: 22, border: '#f97316', fill: 'rgba(255,255,255,0.55)', label: '상품 사진', labelColor: '#c2410c', icon: '#fb923c', fontSize: 19 }));
    /* 카피 */
    o.push(TXT('SKIN CARE · 데일리 뷰티', 264, 768, 400, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 800, fill: '#f97316', textAlign: 'left' }));
    o.push(TXT('촉촉한 수분의 시작\n오늘만 특가', 540, 868, 952, { fontFamily: 'Noto Sans KR', fontSize: 56, fontWeight: 900, fill: '#0f172a', lineHeight: 1.16, textAlign: 'left' }));
    o.push(TXT('12,900원', 234, 990, 340, { fontFamily: 'Black Han Sans', fontSize: 80, fill: '#f97316', textAlign: 'left' }));
    o.push(TXT('19,900원', 505, 1002, 140, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 600, fill: '#94a3b8', textDecoration: 'line-through', textAlign: 'center' }));
    o.push(R(668, 998, 168, 54, { fill: '#0f172a', rx: 27 }));
    o.push(TXT('무료배송', 668, 998, 150, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(R(920, 998, 232, 62, { fill: '#f97316', rx: 31 }));
    o.push(TXT('구매하기 →', 920, 998, 210, { fontFamily: 'Noto Sans KR', fontSize: 26, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('AI 생성 가상 모델', 174, 1057, 220, { fontFamily: 'Pretendard Variable', fontSize: 16, fontWeight: 600, fill: '#94a3b8', textAlign: 'left' }));
    return { slides: [modelSlide(solid('#fbf7f2'), o)] };
  };

  /* ---------- 홍보물: 쇼피 동남아 신상품 런칭 (1:1) — v1.0.1 ----------
   * 동남아 여성 패션 컷 + inset_topright 핫스팟 "상품 사진" 가이드 + 가격/혜택 배지 */
  builders['vmodel-sea-launch'] = function () {
    var o = [];
    var bg = modelImage('sea-woman-fashion', 540, 540, 1080);
    if (bg) o.push(bg);
    /* 상단 좌측 태그 · 우측 상품 자리(inset_topright) + -20% 씰 */
    o.push(R(128, 64, 200, 44, { fill: '#ffffff', rx: 22, opacity: 0.94 }));
    o.push(TXT('SHOPEE SEA', 128, 64, 184, { fontFamily: 'Noto Sans KR', fontSize: 20, fontWeight: 900, fill: '#e11d48', textAlign: 'center', charSpacing: 60 }));
    /* manifest inset_topright [805,50,1005,330] × 1.0547 ≈ [849,53,1060,348] */
    addAll(o, photoSlot(954, 200, 212, 296, { rx: 26, border: '#e11d48', fill: 'rgba(255,255,255,0.62)', label: '상품 사진', labelColor: '#be123c', icon: '#fb7185', fontSize: 19 }));
    o.push(E(874, 96, 132, 132, { fill: '#facc15', shadow: sh(12, 6, 'rgba(15,23,42,0.25)', 0.5) }));
    o.push(TXT('-20%', 874, 99, 130, { fontFamily: 'Do Hyeon', fontSize: 46, fill: '#111827', textAlign: 'center', angle: -12 }));
    /* 하단 정보 패널 */
    o.push(R(540, 946, 1080, 386, { fill: '#fff6f2', rx: 44, shadow: sh(24, -6, 'rgba(225,29,72,0.16)', 0.5) }));
    o.push(R(150, 792, 212, 44, { fill: '#e11d48', rx: 22 }));
    o.push(TXT('NEW LAUNCH', 150, 792, 196, { fontFamily: 'Noto Sans KR', fontSize: 20, fontWeight: 900, fill: '#ffffff', textAlign: 'center', charSpacing: 60 }));
    o.push(TXT('동남아 인기 신상품\n런칭 기념 20% 할인', 540, 888, 952, { fontFamily: 'Noto Sans KR', fontSize: 54, fontWeight: 900, fill: '#1c1917', lineHeight: 1.16, textAlign: 'left' }));
    o.push(TXT('₱299', 184, 1000, 240, { fontFamily: 'Black Han Sans', fontSize: 76, fill: '#e11d48', textAlign: 'left' }));
    o.push(TXT('₱399', 362, 1010, 100, { fontFamily: 'Pretendard Variable', fontSize: 26, fontWeight: 600, fill: '#94a3b8', textDecoration: 'line-through', textAlign: 'center' }));
    o.push(R(500, 1002, 150, 52, { fill: '#0f172a', rx: 26 }));
    o.push(TXT('무료배송', 500, 1002, 136, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(R(660, 1002, 150, 52, { fill: '#fee2e2', rx: 26 }));
    o.push(TXT('한정수량', 660, 1002, 136, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 800, fill: '#b91c1c', textAlign: 'center' }));
    o.push(R(908, 1002, 248, 62, { fill: '#e11d48', rx: 31 }));
    o.push(TXT('Shop Now →', 908, 1002, 226, { fontFamily: 'Noto Sans KR', fontSize: 26, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('AI 생성 가상 모델', 174, 1057, 220, { fontFamily: 'Pretendard Variable', fontSize: 16, fontWeight: 600, fill: '#94a3b8', textAlign: 'left' }));
    return { slides: [modelSlide(solid('#fff6f2'), o)] };
  };

  /* ============================================================
     v2.0.0 신규 템플릿 14종 — 한국 셀러·크리에이터·소상공인 실전 수요
     ============================================================ */

  /* ---------- 썸네일: 쇼츠·릴스 후킹 커버 (9:16) ---------- */
  builders['shorts-cover-impact'] = function () {
    var o = [];
    o.push(E(920, 210, 460, 460, { fill: 'rgba(99,102,241,0.30)' }));
    o.push(E(120, 1740, 420, 420, { fill: 'rgba(250,204,21,0.14)' }));
    o.push(R(540, 130, 330, 76, { fill: '#facc15', rx: 38 }));
    o.push(TXT('오늘의 꿀정보', 540, 130, 310, { fontSize: 34, fontWeight: 700, fill: '#18181B', textAlign: 'center', fontFamily: 'Gmarket Sans' }));
    o.push(TXT('이거 모르면', 540, 330, 980, { fontFamily: 'Paperlogy', fontSize: 128, fontWeight: 900, fill: '#ffffff', textAlign: 'center', lineHeight: 1.05 }));
    o.push(R(540, 472, 760, 26, { fill: '#facc15', rx: 13 }));
    o.push(TXT('돈 버리는 거예요', 540, 576, 1000, { fontFamily: 'Paperlogy', fontSize: 122, fontWeight: 900, fill: '#fde047', textAlign: 'center', lineHeight: 1.05 }));
    o.push(TXT('3분이면 끝!', 820, 706, 420, { fontFamily: 'Gaegu', fontSize: 64, fontWeight: 700, fill: '#ffffff', textAlign: 'center', angle: -6 }));
    addAll(o, photoSlot(540, 1140, 880, 660, { rx: 52, border: '#a5b4fc', fill: 'rgba(255,255,255,0.08)', label: '대표 사진 / 영상 장면', labelColor: '#e0e7ff', icon: '#a5b4fc' }));
    o.push(PATH(D.ARROW, 540, 1540, { fill: '#facc15', scaleX: 0.5, scaleY: 0.5, angle: 90 }));
    o.push(R(540, 1712, 900, 116, { fill: '#ffffff', rx: 58 }));
    o.push(TXT('저장해두고 하나씩 따라 하세요', 540, 1712, 840, { fontSize: 42, fontWeight: 900, fill: '#18181B', textAlign: 'center', fontFamily: 'SUIT Variable' }));
    o.push(TXT('@my_channel', 540, 1832, 600, { fontSize: 36, fontWeight: 700, fill: '#c7d2fe', textAlign: 'center', fontFamily: 'Pretendard Variable' }));
    return { slides: [slide(grad('#1e1b4b', '#4f46e5', 165), o)] };
  };

  /* ---------- 썸네일: 블로그 16:9 대표 이미지 ---------- */
  builders['blog-cover'] = function () {
    var o = [];
    o.push(R(640, 360, 1220, 660, { fill: '#FBF8F3', stroke: '#E7DFD2', strokeWidth: 2, rx: 22 }));
    o.push(R(76, 360, 14, 660, { fill: '#8A6F4D' }));
    o.push(TXT('BLOG · 생활 정보', 300, 92, 380, { fontSize: 24, fontWeight: 700, fill: '#8A6F4D', textAlign: 'left', charSpacing: 80, fontFamily: 'SUIT Variable' }));
    o.push(TXT('초보도 오늘 바로\n따라 하는 방법', 390, 244, 560, { fontFamily: 'Gowun Batang', fontSize: 66, fontWeight: 700, fill: '#2B2118', textAlign: 'left', lineHeight: 1.25 }));
    o.push(TXT('핵심만 골라 정리한 실전 가이드', 390, 400, 560, { fontFamily: 'SUIT Variable', fontSize: 30, fontWeight: 500, fill: '#6B5E52', textAlign: 'left' }));
    o.push(L(150, 448, 450, 448, { stroke: '#D9CBB6', strokeWidth: 3 }));
    o.push(TXT('2026. 12 · 블로그 이름을 넣으세요', 390, 500, 560, { fontSize: 24, fontWeight: 600, fill: '#9A8B79', textAlign: 'left', fontFamily: 'Pretendard Variable' }));
    addAll(o, photoSlot(950, 360, 500, 500, { rx: 26, border: '#C9B79C', fill: '#ffffff', label: '대표 사진', labelColor: '#A08C6F', icon: '#C9B79C' }));
    o.push(E(1090, 120, 120, 120, { fill: '#18181B' }));
    o.push(TXT('01', 1090, 120, 110, { fontFamily: 'Paperlogy', fontSize: 46, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    return { slides: [slide(solid('#F3EEE6'), o)] };
  };

  /* ---------- 썸네일: 스마트스토어 타임특가·1+1 배지 ---------- */
  builders['store-time-sale'] = function () {
    var o = [];
    o.push(E(900, 170, 420, 420, { fill: 'rgba(255,255,255,0.18)' }));
    o.push(R(540, 70, 1080, 140, { fill: '#111827' }));
    o.push(TXT('오늘 23:59까지만 · 타임특가', 540, 70, 1000, { fontFamily: 'Gmarket Sans', fontSize: 44, fontWeight: 700, fill: '#fde047', textAlign: 'center', charSpacing: 40 }));
    o.push(R(540, 515, 960, 650, { fill: '#ffffff', rx: 44, shadow: sh(22, 10) }));
    addAll(o, photoSlot(540, 420, 560, 400, { rx: 28, border: '#fecaca', fill: '#fff7f7', label: '상품 사진', labelColor: '#f87171', icon: '#fca5a5' }));
    o.push(PATH(D.BURST, 880, 240, { fill: '#dc2626', scaleX: 3.4, scaleY: 3.4, shadow: sh(10, 4) }));
    o.push(TXT('1+1', 880, 242, 190, { fontFamily: 'Paperlogy', fontSize: 68, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('베스트셀러 한정 수량 특가', 540, 678, 840, { fontFamily: 'Paperlogy', fontSize: 50, fontWeight: 800, fill: '#111827', textAlign: 'center' }));
    o.push(TXT('19,800원', 330, 782, 240, { fontFamily: 'Pretendard Variable', fontSize: 36, fontWeight: 600, fill: '#9CA3AF', textAlign: 'center', textDecoration: 'line-through' }));
    o.push(TXT('9,900원', 700, 778, 400, { fontFamily: 'Paperlogy', fontSize: 92, fontWeight: 900, fill: '#dc2626', textAlign: 'center' }));
    o.push(R(230, 940, 300, 78, { fill: '#111827', rx: 39 }));
    o.push(TXT('무료배송', 230, 940, 280, { fontFamily: 'Pretendard Variable', fontSize: 34, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(R(540, 940, 300, 78, { fill: '#fde047', rx: 39 }));
    o.push(TXT('품절임박', 540, 940, 280, { fontFamily: 'Pretendard Variable', fontSize: 34, fontWeight: 800, fill: '#111827', textAlign: 'center' }));
    o.push(R(850, 940, 300, 78, { fill: '#dc2626', rx: 39 }));
    o.push(TXT('50% SALE', 850, 940, 280, { fontFamily: 'Gmarket Sans', fontSize: 34, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    return { slides: [slide(grad('#ff5a36', '#ff9f43', 140), o)] };
  };

  /* ---------- 썸네일: 쿠팡·토스 클린 상품 강조 ---------- */
  builders['clean-product'] = function () {
    var o = [];
    o.push(R(540, 540, 1010, 1010, { fill: 'rgba(255,255,255,0.7)', stroke: '#dbeafe', strokeWidth: 3, rx: 36 }));
    o.push(R(156, 82, 224, 52, { fill: '#2563eb', rx: 26 }));
    o.push(TXT('오늘의 추천', 156, 82, 208, { fontFamily: 'IBM Plex Sans KR', fontSize: 24, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('이 가격 실화?', 840, 82, 340, { fontFamily: 'IBM Plex Sans KR', fontSize: 26, fontWeight: 600, fill: '#64748b', textAlign: 'center' }));
    addAll(o, photoSlot(540, 400, 720, 520, { rx: 30, border: '#bfdbfe', fill: '#ffffff', label: '상품 이미지 (누끼)', labelColor: '#60a5fa', icon: '#93c5fd' }));
    o.push(TXT('매일 쓰는 데일리 필수템', 540, 726, 900, { fontFamily: 'IBM Plex Sans KR', fontSize: 50, fontWeight: 700, fill: '#0f172a', textAlign: 'center' }));
    o.push(TXT('한 번 써보면 다시 찾는 이유', 540, 782, 820, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 500, fill: '#64748b', textAlign: 'center' }));
    o.push(TXT('12,900원', 360, 880, 440, { fontFamily: 'IBM Plex Sans KR', fontSize: 86, fontWeight: 700, fill: '#2563eb', textAlign: 'center' }));
    o.push(TXT('★★★★★', 800, 858, 280, { fontSize: 34, fill: '#f59e0b', textAlign: 'center' }));
    o.push(TXT('4.8점 · 리뷰 2,431개', 800, 902, 300, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#475569', textAlign: 'center' }));
    var chips = ['빠른배송', '무료반품', '정품보장'];
    for (var i = 0; i < 3; i++) {
      var x = 200 + i * 250;
      o.push(R(x, 996, 226, 54, { fill: '#eff6ff', stroke: '#bfdbfe', strokeWidth: 2, rx: 27 }));
      o.push(TXT(chips[i], x, 996, 206, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 700, fill: '#1d4ed8', textAlign: 'center' }));
    }
    return { slides: [slide(solid('#f4f8ff'), o)] };
  };

  /* ---------- 상세페이지: Before/After 비교 구성형 (860×2400) ---------- */
  builders['detail-ba'] = function () {
    var o = [];
    /* S1 0~800 */
    o.push(R(430, 400, 860, 800, { fill: gradFill(['#eef2ff', '#ffffff'], 180) }));
    o.push(R(430, 46, 300, 46, { fill: '#4f46e5', rx: 23 }));
    o.push(TXT('BEFORE → AFTER', 430, 46, 280, { fontFamily: 'Hahmlet', fontSize: 22, fontWeight: 800, fill: '#ffffff', textAlign: 'center', charSpacing: 60 }));
    o.push(TXT('바꾸기 전과 후,\n이렇게 달라졌습니다', 430, 168, 760, { fontFamily: 'Hahmlet', fontSize: 58, fontWeight: 800, fill: '#1e1b4b', textAlign: 'center', lineHeight: 1.25 }));
    o.push(TXT('직접 써 본 고객 100명의 실제 변화를 정리했습니다', 430, 268, 760, { fontFamily: 'Pretendard Variable', fontSize: 25, fontWeight: 500, fill: '#6366f1', textAlign: 'center' }));
    addAll(o, photoSlot(430, 510, 700, 410, { rx: 28, border: '#a5b4fc', fill: '#ffffff', label: '대표 상품 사진', labelColor: '#6366f1', icon: '#a5b4fc' }));
    o.push(R(430, 760, 780, 72, { fill: '#4f46e5', rx: 36 }));
    o.push(TXT('체험단 후기 4.9점 · 지금 특가 29,900원', 430, 760, 740, { fontFamily: 'Pretendard Variable', fontSize: 27, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    /* S2 800~1600 : Before / After */
    o.push(R(430, 1200, 860, 800, { fill: '#f8fafc' }));
    o.push(TXT('BEFORE', 222, 862, 340, { fontFamily: 'Paperlogy', fontSize: 30, fontWeight: 900, fill: '#94a3b8', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('AFTER', 638, 862, 340, { fontFamily: 'Paperlogy', fontSize: 30, fontWeight: 900, fill: '#4f46e5', textAlign: 'left', charSpacing: 80 }));
    o.push(R(222, 1100, 370, 420, { fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }));
    addAll(o, photoSlot(222, 1030, 310, 200, { rx: 16, border: '#cbd5e1', fill: '#f1f5f9', label: '전 사진', labelColor: '#94a3b8', icon: '#cbd5e1', fontSize: 18 }));
    o.push(TXT('✕  사용 전에는 이랬어요', 222, 1170, 330, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 800, fill: '#64748b', textAlign: 'center' }));
    o.push(TXT('· 준비가 번거롭고\n· 시간이 오래 걸리고\n· 결과가 매번 달랐어요', 222, 1244, 320, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 500, fill: '#64748b', textAlign: 'left', lineHeight: 1.55 }));
    o.push(PATH(D.ARROW, 430, 1100, { fill: '#4f46e5', scaleX: 0.55, scaleY: 0.55 }));
    o.push(R(638, 1100, 370, 420, { fill: '#ffffff', stroke: '#c7d2fe', strokeWidth: 3, rx: 24, shadow: sh(16, 8, 'rgba(79,70,229,0.18)', 0.5) }));
    addAll(o, photoSlot(638, 1030, 310, 200, { rx: 16, border: '#a5b4fc', fill: '#eef2ff', label: '후 사진', labelColor: '#6366f1', icon: '#a5b4fc', fontSize: 18 }));
    o.push(TXT('✓  사용 후에는 이래요', 638, 1170, 330, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 800, fill: '#4f46e5', textAlign: 'center' }));
    o.push(TXT('· 꺼내서 바로 사용\n· 3분이면 끝나는 간편함\n· 매번 똑같은 결과', 638, 1244, 320, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 600, fill: '#1f2937', textAlign: 'left', lineHeight: 1.55 }));
    o.push(TXT('한눈에 비교', 430, 1358, 600, { fontFamily: 'Pretendard Variable', fontSize: 30, fontWeight: 800, fill: '#0f172a', textAlign: 'left' }));
    var rows = [['걸리는 시간', '15분', '3분'], ['사용 난이도', '어려움', '매우 쉬움'], ['결과 편차', '큼', '거의 없음']];
    for (var i = 0; i < 3; i++) {
      var y = 1420 + i * 56;
      o.push(R(430, y, 760, 50, { fill: i % 2 === 0 ? '#ffffff' : '#eef2ff', rx: 10 }));
      o.push(TXT(rows[i][0], 190, y, 220, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 700, fill: '#475569', textAlign: 'left' }));
      o.push(TXT(rows[i][1], 470, y, 220, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 500, fill: '#94a3b8', textAlign: 'center' }));
      o.push(TXT(rows[i][2], 700, y, 220, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 800, fill: '#4f46e5', textAlign: 'center' }));
    }
    /* S3 1600~2400 */
    o.push(R(430, 2000, 860, 800, { fill: '#1e1b4b' }));
    o.push(TXT('REAL REVIEW', 430, 1650, 400, { fontFamily: 'Paperlogy', fontSize: 22, fontWeight: 900, fill: '#818cf8', textAlign: 'left', charSpacing: 100 }));
    o.push(TXT('바꿔 본 분들의 한마디', 430, 1700, 720, { fontFamily: 'Hahmlet', fontSize: 44, fontWeight: 800, fill: '#ffffff', textAlign: 'left' }));
    o.push(TXT('★★★★★', 160, 1764, 200, { fontSize: 36, fill: '#facc15', textAlign: 'left' }));
    o.push(TXT('4.9 / 5.0 (리뷰 1,284개)', 520, 1764, 440, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 700, fill: '#c7d2fe', textAlign: 'left' }));
    var rv = ['"이제 이거 없이는 못 살아요. 진작 살 걸 그랬어요."', '"선물용으로도 좋아요. 반응이 최고였습니다!"', '"가격 대비 만족도가 정말 높습니다. 재구매 확정."'];
    for (var k = 0; k < 3; k++) {
      var ry = 1836 + k * 80;
      o.push(R(430, ry, 760, 68, { fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.14)', strokeWidth: 2, rx: 16 }));
      o.push(TXT(rv[k], 430, ry, 700, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 500, fill: '#e0e7ff', textAlign: 'left' }));
    }
    o.push(R(430, 2100, 760, 98, { fill: '#4f46e5', rx: 49 }));
    o.push(TXT('지금 특가로 시작하기 →', 430, 2100, 720, { fontFamily: 'Paperlogy', fontSize: 36, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('구매 안내', 430, 2200, 400, { fontFamily: 'Paperlogy', fontSize: 26, fontWeight: 800, fill: '#ffffff', textAlign: 'left' }));
    o.push(TXT('· 배송 : 결제 후 1~2일 이내 출고\n· 교환/반품 : 수령 후 7일 이내 신청 가능\n· 문의 : 스토어 Q&A 또는 카카오톡 채널', 430, 2300, 720, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 400, fill: '#c7d2fe', textAlign: 'left', lineHeight: 1.55 }));
    return { slides: [slide(solid('#ffffff'), o)] };
  };

  /* ---------- 상세페이지: FAQ & 신뢰 인증·리뷰 블록형 (860×2400) ---------- */
  builders['detail-faq'] = function () {
    var o = [];
    /* S1 0~800 */
    o.push(R(430, 400, 860, 800, { fill: gradFill(['#fff7ed', '#ffffff'], 180) }));
    o.push(R(430, 46, 280, 46, { fill: '#c2410c', rx: 23 }));
    o.push(TXT('정품 · 안심 구매', 430, 46, 260, { fontFamily: 'SUIT Variable', fontSize: 22, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('믿고 살 수 있는\n이유가 있습니다', 430, 160, 760, { fontFamily: 'SUIT Variable', fontSize: 58, fontWeight: 900, fill: '#1c1917', textAlign: 'center', lineHeight: 1.22 }));
    addAll(o, photoSlot(430, 470, 640, 400, { rx: 28, border: '#fdba74', fill: '#ffffff', label: '상품 사진', labelColor: '#ea580c', icon: '#fdba74' }));
    var cert = ['정품 인증', '안전 결제', '7일 무료 교환'];
    for (var i = 0; i < 3; i++) {
      var x = 185 + i * 245;
      o.push(R(x, 726, 226, 68, { fill: '#fff7ed', stroke: '#fdba74', strokeWidth: 2, rx: 34 }));
      o.push(TXT('✓ ' + cert[i], x, 726, 210, { fontFamily: 'SUIT Variable', fontSize: 22, fontWeight: 800, fill: '#c2410c', textAlign: 'center' }));
    }
    o.push(TXT('시험 성적서 · 인증서는 상세 하단에서 확인할 수 있습니다', 430, 782, 780, { fontFamily: 'Pretendard Variable', fontSize: 19, fontWeight: 500, fill: '#a8a29e', textAlign: 'center' }));
    /* S2 800~1600 : 리뷰 + FAQ 1~2 */
    o.push(R(430, 1200, 860, 800, { fill: '#fafaf9' }));
    o.push(TXT('CUSTOMER REVIEW', 430, 846, 420, { fontFamily: 'SUIT Variable', fontSize: 21, fontWeight: 800, fill: '#ea580c', textAlign: 'left', charSpacing: 80 }));
    o.push(TXT('실제 구매자 후기', 430, 892, 700, { fontFamily: 'SUIT Variable', fontSize: 44, fontWeight: 900, fill: '#1c1917', textAlign: 'left' }));
    var rv = [
      ['★★★★★  5.0', '"포장이 꼼꼼하고 배송도 빨라요. 품질 만족합니다."', '구매자 김** · 구매 인증'],
      ['★★★★★  5.0', '"사진 그대로예요. 가족이 다 좋아합니다."', '구매자 이** · 포토 리뷰'],
      ['★★★★☆  4.8', '"가격 대비 구성이 알차요. 재구매할게요."', '구매자 박** · 구매 인증']
    ];
    for (var k = 0; k < 3; k++) {
      var ry = 990 + k * 112;
      o.push(R(430, ry, 760, 98, { fill: '#ffffff', stroke: '#e7e5e4', strokeWidth: 2, rx: 18 }));
      o.push(TXT(rv[k][0], 190, ry - 24, 260, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 800, fill: '#f59e0b', textAlign: 'left' }));
      o.push(TXT(rv[k][1], 430, ry - 2, 680, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 500, fill: '#292524', textAlign: 'left' }));
      o.push(TXT(rv[k][2], 430, ry + 26, 680, { fontFamily: 'Pretendard Variable', fontSize: 18, fontWeight: 500, fill: '#a8a29e', textAlign: 'left' }));
    }
    o.push(TXT('자주 묻는 질문 FAQ', 430, 1330, 600, { fontFamily: 'SUIT Variable', fontSize: 40, fontWeight: 900, fill: '#1c1917', textAlign: 'left' }));
    var faq = [
      ['Q. 배송은 얼마나 걸리나요?', 'A. 평일 오후 2시 이전 주문은 당일 출고되며, 보통 1~2일 내 도착합니다.'],
      ['Q. 교환·반품이 가능한가요?', 'A. 수령 후 7일 이내라면 미개봉 상태에서 무료로 교환·반품이 가능합니다.']
    ];
    for (var q = 0; q < 2; q++) {
      var fy = 1408 + q * 96;
      o.push(R(430, fy, 760, 86, { fill: '#ffffff', rx: 16, stroke: '#fed7aa', strokeWidth: 2 }));
      o.push(TXT(faq[q][0], 430, fy - 18, 690, { fontFamily: 'SUIT Variable', fontSize: 23, fontWeight: 800, fill: '#1c1917', textAlign: 'left' }));
      o.push(TXT(faq[q][1], 430, fy + 18, 690, { fontFamily: 'Pretendard Variable', fontSize: 19, fontWeight: 400, fill: '#57534e', textAlign: 'left' }));
    }
    /* S3 1600~2400 : FAQ 3~4 + 안심 보장 + CTA */
    o.push(R(430, 2000, 860, 800, { fill: '#fff7ed' }));
    var faq2 = [
      ['Q. 정품인지 어떻게 알 수 있나요?', 'A. 모든 제품에 정품 인증 라벨과 시험 성적서가 동봉됩니다.'],
      ['Q. 문의는 어디로 하면 되나요?', 'A. 스토어 Q&A 또는 카카오톡 채널로 언제든 문의해 주세요.']
    ];
    for (var w = 0; w < 2; w++) {
      var fy2 = 1664 + w * 96;
      o.push(R(430, fy2, 760, 86, { fill: '#ffffff', rx: 16, stroke: '#fed7aa', strokeWidth: 2 }));
      o.push(TXT(faq2[w][0], 430, fy2 - 18, 690, { fontFamily: 'SUIT Variable', fontSize: 23, fontWeight: 800, fill: '#1c1917', textAlign: 'left' }));
      o.push(TXT(faq2[w][1], 430, fy2 + 18, 690, { fontFamily: 'Pretendard Variable', fontSize: 19, fontWeight: 400, fill: '#57534e', textAlign: 'left' }));
    }
    o.push(R(430, 1900, 760, 150, { fill: '#ffffff', stroke: '#fdba74', strokeWidth: 2, rx: 24 }));
    o.push(TXT('30일 안심 보장', 240, 1876, 300, { fontFamily: 'SUIT Variable', fontSize: 30, fontWeight: 900, fill: '#c2410c', textAlign: 'left' }));
    o.push(TXT('제품에 만족하지 못하셨다면 30일 이내 전액 환불해 드립니다.', 430, 1934, 680, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 500, fill: '#57534e', textAlign: 'left' }));
    o.push(TXT('지금 특가로 만나보세요', 430, 2060, 760, { fontFamily: 'SUIT Variable', fontSize: 48, fontWeight: 900, fill: '#1c1917', textAlign: 'center' }));
    o.push(TXT('29,900원', 430, 2160, 500, { fontFamily: 'Paperlogy', fontSize: 88, fontWeight: 900, fill: '#c2410c', textAlign: 'center' }));
    o.push(R(430, 2262, 460, 86, { fill: '#c2410c', rx: 43 }));
    o.push(TXT('구매하기 →', 430, 2262, 420, { fontFamily: 'SUIT Variable', fontSize: 34, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('· 배송 : 결제 후 1~2일 이내 출고 · 교환/반품 : 수령 후 7일 이내', 430, 2342, 780, { fontFamily: 'Pretendard Variable', fontSize: 19, fontWeight: 400, fill: '#78716c', textAlign: 'center' }));
    return { slides: [slide(solid('#ffffff'), o)] };
  };

  /* ---------- 홍보물: 인스타 4:5 카드뉴스 (표지+본문 2장) ---------- */
  builders['cardnews-instagram'] = function () {
    var slides = [];
    var s1 = [
      R(540, 675, 1000, 1270, { fill: '', stroke: '#fb7185', strokeWidth: 3, rx: 28 }),
      TXT('01', 150, 112, 200, { fontFamily: 'Nanum Myeongjo', fontSize: 72, fontWeight: 800, fill: '#e11d48', textAlign: 'left' }),
      TXT('CARD NEWS', 420, 120, 400, { fontFamily: 'SUIT Variable', fontSize: 24, fontWeight: 800, fill: '#be123c', textAlign: 'left', charSpacing: 160 }),
      TXT('알고 있으면\n돈이 되는\n3가지 습관', 540, 362, 900, { fontFamily: 'Nanum Myeongjo', fontSize: 94, fontWeight: 800, fill: '#1c1917', textAlign: 'center', lineHeight: 1.18 }),
      TXT('@my_account', 540, 1270, 600, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 600, fill: '#9f1239', textAlign: 'center' })
    ];
    addAll(s1, photoSlot(540, 790, 840, 480, { rx: 30, border: '#fda4af', fill: '#ffffff', label: '대표 사진', labelColor: '#fb7185', icon: '#fda4af' }));
    addAll(s1, [R(540, 1150, 480, 96, { fill: '#e11d48', rx: 48 }), TXT('넘겨서 확인하세요  →', 540, 1150, 440, { fontFamily: 'SUIT Variable', fontSize: 34, fontWeight: 800, fill: '#ffffff', textAlign: 'center' })]);
    slides.push(slide(grad('#fff1f2', '#ffe4e6', 160), s1));
    var s2 = [
      R(540, 675, 1000, 1270, { fill: '', stroke: '#fecdd3', strokeWidth: 3, rx: 28 }),
      TXT('02 · 본문', 150, 130, 240, { fontFamily: 'SUIT Variable', fontSize: 24, fontWeight: 800, fill: '#e11d48', textAlign: 'left' }),
      TXT('지금 바로 실천할 수 있는\n세 가지 방법', 540, 262, 900, { fontFamily: 'Nanum Myeongjo', fontSize: 66, fontWeight: 800, fill: '#1c1917', textAlign: 'center', lineHeight: 1.25 })
    ];
    var items = [
      ['하루 10분 정리 습관', '아침에 눈을 뜨자마자 오늘 할 일 3가지만 적어보세요.'],
      ['고정비부터 점검하기', '구독 서비스와 통신비를 매달 첫 주에 한 번씩 확인합니다.'],
      ['작은 성공 기록하기', '잘한 일 한 줄을 메모하면 다음 선택이 쉬워집니다.']
    ];
    for (var i = 0; i < 3; i++) {
      var y = 520 + i * 230;
      s2.push(E(190, y, 96, 96, { fill: '#e11d48' }));
      s2.push(TXT('0' + (i + 1), 190, y, 90, { fontFamily: 'Paperlogy', fontSize: 42, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
      s2.push(TXT(items[i][0], 600, y - 30, 660, { fontFamily: 'Nanum Myeongjo', fontSize: 42, fontWeight: 800, fill: '#1c1917', textAlign: 'left' }));
      s2.push(TXT(items[i][1], 600, y + 28, 660, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 400, fill: '#57534e', textAlign: 'left', lineHeight: 1.45 }));
      if (i < 2) s2.push(R(540, y + 115, 860, 2, { fill: '#fecdd3' }));
    }
    s2.push(TXT('저장해두고 하나씩 해보세요!', 540, 1160, 800, { fontFamily: 'SUIT Variable', fontSize: 36, fontWeight: 800, fill: '#e11d48', textAlign: 'center' }));
    s2.push(TXT('@my_account', 540, 1270, 600, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 600, fill: '#9f1239', textAlign: 'center' }));
    slides.push(slide(solid('#ffffff'), s2));
    return { slides: slides };
  };

  /* ---------- 홍보물: 2027 신년·설날 이벤트 배너 ---------- */
  builders['newyear-banner'] = function () {
    var o = [];
    o.push(E(1080, 90, 320, 320, { fill: 'rgba(247,201,72,0.14)' }));
    o.push(E(90, 560, 260, 260, { fill: 'rgba(247,201,72,0.10)' }));
    o.push(R(600, 314, 1150, 580, { fill: '', stroke: 'rgba(247,201,72,0.55)', strokeWidth: 3, rx: 26 }));
    o.push(R(182, 82, 244, 48, { fill: '#f7c948', rx: 24 }));
    o.push(TXT('2027 신년 이벤트', 182, 82, 226, { fontFamily: 'Pretendard Variable', fontSize: 21, fontWeight: 800, fill: '#7f1414', textAlign: 'center' }));
    o.push(TXT('새해 복 많이 받으세요', 390, 162, 660, { fontFamily: 'Nanum Myeongjo', fontSize: 58, fontWeight: 800, fill: '#fff8ec', textAlign: 'left', lineHeight: 1.15 }));
    o.push(TXT('신년 맞이 최대 30% 할인 쿠폰', 390, 240, 660, { fontFamily: 'Bagel Fat One', fontSize: 42, fontWeight: 400, fill: '#f7c948', textAlign: 'left' }));
    o.push(TXT('1월 1일 ~ 1월 31일 · 전 품목 대상', 390, 298, 660, { fontFamily: 'Pretendard Variable', fontSize: 26, fontWeight: 500, fill: '#f0cdbf', textAlign: 'left' }));
    o.push(R(220, 420, 320, 76, { fill: '#f7c948', rx: 38 }));
    o.push(TXT('쿠폰 받아가기 →', 220, 420, 292, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 900, fill: '#7f1414', textAlign: 'center' }));
    addAll(o, photoSlot(960, 330, 330, 400, { rx: 24, border: '#f7c948', fill: 'rgba(255,255,255,0.08)', label: '상품 사진', labelColor: '#f7c948', icon: '#f7c948' }));
    o.push(PATH(D.BURST, 800, 150, { fill: '#f7c948', scaleX: 1.7, scaleY: 1.7, shadow: sh(8, 4) }));
    o.push(TXT('30%', 800, 152, 140, { fontFamily: 'Paperlogy', fontSize: 40, fontWeight: 900, fill: '#7f1414', textAlign: 'center' }));
    return { slides: [slide(grad('#7f1414', '#c1272d', 150), o)] };
  };

  /* ---------- 홍보물: 고객 후기·별점 강조 카드 ---------- */
  builders['review-card'] = function () {
    var o = [];
    o.push(R(540, 540, 1000, 1000, { fill: '#ffffff', stroke: '#e7e5e4', strokeWidth: 2, rx: 40 }));
    o.push(R(230, 90, 340, 58, { fill: '#18181b', rx: 29 }));
    o.push(TXT('REAL REVIEW', 230, 90, 310, { fontFamily: 'Gmarket Sans', fontSize: 26, fontWeight: 700, fill: '#ffffff', textAlign: 'center', charSpacing: 60 }));
    o.push(TXT('실구매자 98% 만족', 790, 90, 400, { fontFamily: 'Pretendard Variable', fontSize: 27, fontWeight: 800, fill: '#5B5BD6', textAlign: 'center' }));
    o.push(TXT('★★★★★', 540, 210, 700, { fontSize: 96, fill: '#f59e0b', textAlign: 'center' }));
    o.push(TXT('5.0', 540, 300, 300, { fontFamily: 'Gmarket Sans', fontSize: 70, fontWeight: 700, fill: '#18181b', textAlign: 'center' }));
    o.push(TXT('“정말 만족스러워요. 포장도 꼼꼼하고\n배송도 빨라서 또 구매할게요!”', 540, 465, 860, { fontFamily: 'Gowun Batang', fontSize: 46, fontWeight: 700, fill: '#27272a', textAlign: 'center', lineHeight: 1.5 }));
    o.push(E(300, 720, 100, 100, { fill: '#ede9fe' }));
    o.push(TXT('김', 300, 720, 100, { fontFamily: 'Pretendard Variable', fontSize: 42, fontWeight: 800, fill: '#5B5BD6', textAlign: 'center' }));
    o.push(TXT('김** 님 · 구매 인증 후기', 650, 700, 600, { fontFamily: 'Pretendard Variable', fontSize: 30, fontWeight: 800, fill: '#18181b', textAlign: 'left' }));
    o.push(TXT('2026. 12. 24 · 옵션 : 기본형', 650, 744, 600, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 500, fill: '#71717a', textAlign: 'left' }));
    o.push(TXT('강력 추천!', 860, 880, 300, { fontFamily: 'Single Day', fontSize: 60, fontWeight: 400, fill: '#e11d48', textAlign: 'center', angle: -8 }));
    o.push(TXT('#재구매 #만족 #포토리뷰', 540, 960, 800, { fontFamily: 'Pretendard Variable', fontSize: 26, fontWeight: 600, fill: '#a1a1aa', textAlign: 'center' }));
    return { slides: [slide(grad('#f5f3ff', '#fdf2f8', 160), o)] };
  };

  /* ---------- 홍보물: 당근·동네 매장 홍보 전단 (4:5) ---------- */
  builders['local-flyer'] = function () {
    var o = [];
    o.push(R(540, 675, 1020, 1290, { fill: '#fffdf7', stroke: '#f3d9a4', strokeWidth: 3, rx: 30 }));
    o.push(E(860, 190, 300, 300, { fill: '#fde68a', opacity: 0.55 }));
    o.push(R(200, 96, 300, 58, { fill: '#16a34a', rx: 29 }));
    o.push(TXT('동네 이웃 환영', 200, 96, 280, { fontFamily: 'Wanted Sans Variable', fontSize: 26, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('우리 동네\n단골 가게', 540, 234, 900, { fontFamily: 'Jua', fontSize: 108, fontWeight: 400, fill: '#1c1917', textAlign: 'center', lineHeight: 1.08 }));
    o.push(TXT('오픈 기념 이웃님들께 10% 할인', 540, 392, 860, { fontFamily: 'Wanted Sans Variable', fontSize: 34, fontWeight: 700, fill: '#15803d', textAlign: 'center' }));
    addAll(o, photoSlot(540, 652, 760, 370, { rx: 28, border: '#f3d9a4', fill: '#ffffff', label: '매장 / 대표 메뉴 사진', labelColor: '#b45309', icon: '#f3d9a4' }));
    o.push(R(540, 950, 820, 210, { fill: '#ffffff', stroke: '#f3d9a4', strokeWidth: 2, rx: 24 }));
    var info = [['영업시간', '매일 10:00 – 21:00 (월요일 휴무)'], ['위치', '동네 상가 1층 · 매장 주소를 입력하세요'], ['혜택', '당근 이웃 인증 시 음료 쿠폰 증정']];
    for (var i = 0; i < 3; i++) {
      var y = 896 + i * 54;
      o.push(TXT(info[i][0], 214, y, 128, { fontFamily: 'Wanted Sans Variable', fontSize: 24, fontWeight: 800, fill: '#b45309', textAlign: 'left' }));
      o.push(TXT(info[i][1], 590, y, 500, { fontFamily: 'Wanted Sans Variable', fontSize: 23, fontWeight: 500, fill: '#292524', textAlign: 'left' }));
    }
    o.push(R(540, 1130, 620, 92, { fill: '#16a34a', rx: 46, shadow: sh(12, 6, 'rgba(22,163,74,0.3)', 0.5) }));
    o.push(TXT('이웃 할인 받고 방문하기 →', 540, 1130, 580, { fontFamily: 'Wanted Sans Variable', fontSize: 34, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('가족끼리, 친구끼리 편하게 오세요~', 540, 1220, 800, { fontFamily: 'Cute Font', fontSize: 40, fontWeight: 400, fill: '#b45309', textAlign: 'center' }));
    o.push(TXT('문의 · DM 또는 매장 번호를 입력하세요', 540, 1286, 800, { fontFamily: 'Wanted Sans Variable', fontSize: 24, fontWeight: 500, fill: '#78716c', textAlign: 'center' }));
    return { slides: [slide(solid('#fef3c7'), o)] };
  };

  /* ---------- PPT: 모던 피치덱 제안서 세트 (4장) ---------- */
  builders['ppt-pitch'] = function () {
    var slides = [];
    /* S1 표지 */
    slides.push(slide(grad('#0f0e2b', '#312e81', 150), [
      E(1120, 120, 420, 420, { fill: 'rgba(99,102,241,0.30)' }),
      E(120, 640, 320, 320, { fill: 'rgba(245,158,11,0.16)' }),
      R(80, 360, 12, 560, { fill: '#818cf8', rx: 6 }),
      TXT('PITCH DECK 2027', 420, 152, 560, { fontFamily: 'IBM Plex Sans KR', fontSize: 24, fontWeight: 700, fill: '#a5b4fc', textAlign: 'left', charSpacing: 140 }),
      TXT('아이디어를\n사업으로 만드는\n제안서', 460, 320, 760, { fontFamily: 'Paperlogy', fontSize: 86, fontWeight: 900, fill: '#ffffff', textAlign: 'left', lineHeight: 1.12 }),
      TXT('문제 인식부터 실행 계획·기대 효과까지 한 장에', 450, 496, 720, { fontFamily: 'Pretendard Variable', fontSize: 28, fontWeight: 500, fill: '#c7d2fe', textAlign: 'left' }),
      TXT('발표자 · 팀 이름을 입력하세요   |   2027. 01', 400, 590, 600, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#fde68a', textAlign: 'left' }),
      PATH(D.ARROW, 1040, 420, { fill: '#facc15', scaleX: 1.5, scaleY: 1.5 })
    ]));
    /* S2 핵심 요약 3카드 */
    var s2 = [
      TXT('01 · 핵심 요약', 220, 74, 360, { fontFamily: 'Paperlogy', fontSize: 24, fontWeight: 900, fill: '#4f46e5', textAlign: 'left' }),
      TXT('한눈에 보는 우리의 제안', 500, 118, 900, { fontFamily: 'Pretendard Variable', fontSize: 46, fontWeight: 900, fill: '#0f172a', textAlign: 'left' })
    ];
    var cards = [['01', '문제', '지금 고객이 겪는\n가장 큰 불편은 무엇인가'], ['02', '해결', '우리만의 방식으로\n이 문제를 어떻게 푸는가'], ['03', '효과', '도입 후 어떤 숫자가\n바뀌는지 보여줍니다']];
    for (var i = 0; i < 3; i++) {
      var cx = 250 + i * 390;
      s2.push(R(cx, 386, 360, 396, { fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 2, rx: 24 }));
      s2.push(E(cx, 260, 72, 72, { fill: '#4f46e5' }));
      s2.push(TXT(cards[i][0], cx, 260, 70, { fontFamily: 'Paperlogy', fontSize: 30, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
      s2.push(TXT(cards[i][1], cx, 338, 300, { fontFamily: 'Paperlogy', fontSize: 38, fontWeight: 900, fill: '#0f172a', textAlign: 'center' }));
      s2.push(TXT(cards[i][2], cx, 440, 300, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 400, fill: '#64748b', textAlign: 'center', lineHeight: 1.5 }));
    }
    s2.push(R(640, 644, 1100, 64, { fill: '#eef2ff', rx: 32 }));
    s2.push(TXT('3가지 축을 12주 안에 검증합니다', 640, 644, 1000, { fontFamily: 'Paperlogy', fontSize: 28, fontWeight: 800, fill: '#3730a3', textAlign: 'center' }));
    slides.push(slide(solid('#f8fafc'), s2));
    /* S3 데이터 */
    var s3 = [
      TXT('02 · 데이터', 180, 70, 300, { fontFamily: 'Paperlogy', fontSize: 24, fontWeight: 900, fill: '#4f46e5', textAlign: 'left' }),
      TXT('숫자로 보는 기대 효과', 460, 116, 800, { fontFamily: 'Pretendard Variable', fontSize: 46, fontWeight: 900, fill: '#0f172a', textAlign: 'left' }),
      TXT('1,200만', 260, 250, 360, { fontFamily: 'IBM Plex Sans KR', fontSize: 72, fontWeight: 700, fill: '#4f46e5', textAlign: 'center' }),
      TXT('연간 절감 비용', 260, 316, 320, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#64748b', textAlign: 'center' }),
      TXT('48%', 640, 250, 300, { fontFamily: 'IBM Plex Sans KR', fontSize: 72, fontWeight: 700, fill: '#4f46e5', textAlign: 'center' }),
      TXT('업무 시간 단축', 640, 316, 320, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#64748b', textAlign: 'center' }),
      TXT('3.2배', 1020, 250, 300, { fontFamily: 'IBM Plex Sans KR', fontSize: 72, fontWeight: 700, fill: '#4f46e5', textAlign: 'center' }),
      TXT('매출 성장률', 1020, 316, 320, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#64748b', textAlign: 'center' }),
      R(640, 604, 1040, 2, { fill: '#e2e8f0' })
    ];
    var barH = [90, 130, 170, 210, 250], barC = ['#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5'], barL = ['1월', '2월', '3월', '4월', '5월'];
    for (var b = 0; b < 5; b++) {
      var bx = 250 + b * 195;
      s3.push(R(bx, 604 - barH[b] / 2, 110, barH[b], { fill: barC[b], rx: 10 }));
      s3.push(TXT(barL[b], bx, 630, 120, { fontFamily: 'Pretendard Variable', fontSize: 20, fontWeight: 600, fill: '#64748b', textAlign: 'center' }));
    }
    s3.push(R(640, 680, 1000, 44, { fill: '#fef3c7', rx: 22 }));
    s3.push(TXT('※ 예상 수치는 시장 조사와 자체 테스트를 바탕으로 한 목표치입니다', 640, 680, 950, { fontFamily: 'Pretendard Variable', fontSize: 20, fontWeight: 600, fill: '#92400e', textAlign: 'center' }));
    slides.push(slide(solid('#ffffff'), s3));
    /* S4 요약 */
    var s4 = [
      TXT('03 · 요약', 640, 70, 300, { fontFamily: 'Paperlogy', fontSize: 24, fontWeight: 900, fill: '#a5b4fc', textAlign: 'center' }),
      TXT('오늘 결정할 세 가지', 640, 136, 900, { fontFamily: 'Paperlogy', fontSize: 56, fontWeight: 900, fill: '#ffffff', textAlign: 'center' })
    ];
    var asks = ['3개월 안에 핵심 기능 1차 버전 출시', '담당자 2명과 예산 1,000만 원 확보', '6개월 뒤 매출 3배 성장 검증'];
    for (var r = 0; r < 3; r++) {
      var ry = 290 + r * 108;
      s4.push(R(640, ry, 980, 92, { fill: 'rgba(255,255,255,0.08)', rx: 20 }));
      s4.push(E(210, ry, 56, 56, { fill: '#facc15' }));
      s4.push(TXT(String(r + 1), 210, ry, 54, { fontFamily: 'Paperlogy', fontSize: 26, fontWeight: 900, fill: '#0f0e2b', textAlign: 'center' }));
      s4.push(TXT(asks[r], 700, ry, 790, { fontFamily: 'Pretendard Variable', fontSize: 30, fontWeight: 700, fill: '#ffffff', textAlign: 'left' }));
    }
    s4.push(R(640, 626, 580, 76, { fill: '#facc15', rx: 38 }));
    s4.push(TXT('함께 시작해요 →  contact@example.com', 640, 626, 540, { fontFamily: 'Paperlogy', fontSize: 24, fontWeight: 800, fill: '#0f0e2b', textAlign: 'center' }));
    slides.push(slide(grad('#0f0e2b', '#312e81', 150), s4));
    return { slides: slides };
  };

  /* ---------- PPT: 원데이 클래스·강의 요약 세트 (4장) ---------- */
  builders['ppt-class'] = function () {
    var slides = [];
    /* S1 표지 */
    slides.push(slide(grad('#fff7ed', '#ffedd5', 150), [
      E(1120, 600, 360, 360, { fill: 'rgba(249,115,22,0.16)' }),
      E(1000, 90, 200, 200, { fill: 'rgba(249,115,22,0.12)' }),
      R(120, 360, 16, 520, { fill: '#ea580c', rx: 8 }),
      TXT('ONE DAY CLASS', 420, 150, 520, { fontFamily: 'Hahmlet', fontSize: 24, fontWeight: 800, fill: '#c2410c', textAlign: 'left', charSpacing: 140 }),
      TXT('처음 배우는\n드로잉 원데이 클래스', 600, 318, 880, { fontFamily: 'Hahmlet', fontSize: 80, fontWeight: 800, fill: '#1c1917', textAlign: 'left', lineHeight: 1.16 }),
      TXT('손이 처음이어도 괜찮아요 · 재료 전부 제공', 510, 468, 700, { fontFamily: 'Pretendard Variable', fontSize: 30, fontWeight: 500, fill: '#7c2d12', textAlign: 'left' }),
      R(370, 566, 420, 62, { fill: '#1c1917', rx: 31 }),
      TXT('2027. 01. 18(일) 14:00 · 2시간', 370, 566, 396, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }),
      TXT('장소 · 동네 공방 2층 | 정원 8명', 885, 566, 560, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#9a3412', textAlign: 'left' })
    ]));
    /* S2 커리큘럼 */
    var s2 = [
      TXT('CURRICULUM', 220, 72, 320, { fontFamily: 'Hahmlet', fontSize: 22, fontWeight: 800, fill: '#ea580c', textAlign: 'left', charSpacing: 120 }),
      TXT('2시간 수업은 이렇게 진행됩니다', 500, 118, 900, { fontFamily: 'Hahmlet', fontSize: 44, fontWeight: 800, fill: '#1c1917', textAlign: 'left' }),
      R(640, 330, 1080, 4, { fill: '#fed7aa', rx: 2 })
    ];
    var steps = [
      ['준비 · 재료 소개', '재료와 도구를 하나씩 짚어보고\n손을 풀어봅니다.'],
      ['기초 선 연습', '직선과 곡선을 부드럽게\n그리는 감각을 익혀요.'],
      ['주제 표현하기', '오늘의 주제를 내 방식으로\n자유롭게 표현합니다.'],
      ['완성 · 피드백', '작품을 마무리하고\n서로의 그림을 나눠요.']
    ];
    for (var i = 0; i < 4; i++) {
      var sx = 190 + i * 300;
      s2.push(E(sx, 330, 72, 72, { fill: '#ea580c' }));
      s2.push(TXT('0' + (i + 1), sx, 330, 68, { fontFamily: 'Paperlogy', fontSize: 30, fontWeight: 900, fill: '#ffffff', textAlign: 'center' }));
      s2.push(TXT(steps[i][0], sx, 440, 260, { fontFamily: 'Hahmlet', fontSize: 30, fontWeight: 800, fill: '#1c1917', textAlign: 'center' }));
      s2.push(TXT(steps[i][1], sx, 520, 250, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 400, fill: '#78716c', textAlign: 'center', lineHeight: 1.45 }));
    }
    s2.push(R(640, 640, 1000, 60, { fill: '#fff7ed', rx: 30 }));
    s2.push(TXT('그림이 처음이어도 완성작을 가져갈 수 있도록 1:1로 도와드려요', 640, 640, 940, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 600, fill: '#c2410c', textAlign: 'center' }));
    slides.push(slide(solid('#ffffff'), s2));
    /* S3 핵심 포인트 3카드 */
    var s3 = [
      TXT('POINT', 640, 72, 300, { fontFamily: 'Hahmlet', fontSize: 22, fontWeight: 800, fill: '#ea580c', textAlign: 'center', charSpacing: 120 }),
      TXT('이 클래스가 특별한 이유', 640, 124, 900, { fontFamily: 'Hahmlet', fontSize: 46, fontWeight: 800, fill: '#1c1917', textAlign: 'center' })
    ];
    var pts = [['1:1 밀착 피드백', '정원 8명 소수 정예로\n한 명 한 명 직접 봐드려요', '✎'], ['재료비 0원', '모든 재료와 도구를\n무료로 준비해 드립니다', '✦'], ['완성작 선물', '완성한 그림은 액자에 담아\n가져가실 수 있어요', '★']];
    for (var p = 0; p < 3; p++) {
      var px = 250 + p * 390;
      s3.push(R(px, 410, 350, 420, { fill: '#ffffff', rx: 24, shadow: sh(16, 8, 'rgba(234,88,12,0.14)', 0.5) }));
      s3.push(TXT(pts[p][2], px, 280, 140, { fontSize: 60, fill: '#ea580c', textAlign: 'center' }));
      s3.push(TXT(pts[p][0], px, 370, 300, { fontFamily: 'Hahmlet', fontSize: 32, fontWeight: 800, fill: '#1c1917', textAlign: 'center' }));
      s3.push(TXT(pts[p][1], px, 468, 290, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 400, fill: '#78716c', textAlign: 'center', lineHeight: 1.5 }));
    }
    slides.push(slide(grad('#fff7ed', '#ffffff', 180), s3));
    /* S4 신청 안내 */
    var s4 = [
      E(1090, 130, 300, 300, { fill: 'rgba(234,88,12,0.28)' }),
      TXT('신청 안내', 640, 92, 600, { fontFamily: 'Hahmlet', fontSize: 30, fontWeight: 800, fill: '#fdba74', textAlign: 'center' }),
      TXT('어렵지 않아요, 오늘 신청하세요', 640, 168, 1000, { fontFamily: 'Hahmlet', fontSize: 56, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }),
      R(640, 370, 900, 250, { fill: 'rgba(255,255,255,0.07)', stroke: 'rgba(253,186,116,0.4)', strokeWidth: 2, rx: 24 })
    ];
    var rows = [['수강료', '45,000원 (재료비 포함)'], ['일시', '2027. 01. 18(일) 14:00 – 16:00'], ['장소', '동네 공방 2층 (주소를 입력하세요)'], ['신청', 'DM 또는 링크로 이름·연락처를 보내주세요']];
    for (var r = 0; r < 4; r++) {
      var yy = 300 + r * 54;
      s4.push(TXT(rows[r][0], 278, yy, 150, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 800, fill: '#fdba74', textAlign: 'left' }));
      s4.push(TXT(rows[r][1], 700, yy, 620, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 500, fill: '#ffffff', textAlign: 'left' }));
    }
    s4.push(R(640, 574, 420, 78, { fill: '#ea580c', rx: 39 }));
    s4.push(TXT('지금 신청하기 →', 640, 574, 380, { fontFamily: 'Hahmlet', fontSize: 32, fontWeight: 800, fill: '#ffffff', textAlign: 'center' }));
    s4.push(TXT('@my_class · DM 주세요', 640, 664, 900, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 500, fill: '#fdba74', textAlign: 'center' }));
    slides.push(slide(grad('#1c1917', '#431407', 150), s4));
    return { slides: slides };
  };

  /* ---------- 디지털: 크몽·탈잉 서비스 대표 이미지 (1:1) ---------- */
  builders['kmong-service'] = function () {
    var o = [];
    o.push(E(900, 170, 420, 420, { fill: 'rgba(91,91,214,0.10)' }));
    o.push(E(120, 940, 360, 360, { fill: 'rgba(245,158,11,0.12)' }));
    o.push(R(540, 540, 1000, 1000, { fill: '#ffffff', stroke: '#e4e4f7', strokeWidth: 3, rx: 40, shadow: sh(20, 10, 'rgba(24,24,27,0.08)', 0.5) }));
    o.push(R(210, 96, 300, 56, { fill: '#5B5BD6', rx: 28 }));
    o.push(TXT('전문가 서비스', 210, 96, 280, { fontFamily: 'Gmarket Sans', fontSize: 26, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('빠른 납기 · 1:1 소통', 800, 96, 380, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 700, fill: '#5B5BD6', textAlign: 'center' }));
    o.push(TXT('로고 · 상세페이지\n디자인해 드립니다', 540, 250, 880, { fontFamily: 'Gmarket Sans', fontSize: 76, fontWeight: 700, fill: '#18181b', textAlign: 'center', lineHeight: 1.24 }));
    addAll(o, photoSlot(220, 520, 300, 260, { rx: 20, border: '#c7c7f2', fill: '#f6f6fe', label: '작업물 1', labelColor: '#5B5BD6', icon: '#c7c7f2', fontSize: 19 }));
    addAll(o, photoSlot(540, 520, 300, 260, { rx: 20, border: '#c7c7f2', fill: '#f6f6fe', label: '작업물 2', labelColor: '#5B5BD6', icon: '#c7c7f2', fontSize: 19 }));
    addAll(o, photoSlot(860, 520, 300, 260, { rx: 20, border: '#c7c7f2', fill: '#f6f6fe', label: '작업물 3', labelColor: '#5B5BD6', icon: '#c7c7f2', fontSize: 19 }));
    var chips = ['시안 2종', '수정 3회', '납기 3일'];
    for (var i = 0; i < 3; i++) {
      var x = 250 + i * 290;
      o.push(R(x, 706, 240, 58, { fill: '#f6f6fe', stroke: '#c7c7f2', strokeWidth: 2, rx: 29 }));
      o.push(TXT('✓ ' + chips[i], x, 706, 220, { fontFamily: 'Pretendard Variable', fontSize: 24, fontWeight: 800, fill: '#4f46e5', textAlign: 'center' }));
    }
    o.push(TXT('5만 원부터', 330, 830, 440, { fontFamily: 'Paperlogy', fontSize: 86, fontWeight: 900, fill: '#5B5BD6', textAlign: 'center' }));
    o.push(TXT('작업 범위에 따라 견적이 달라질 수 있어요', 330, 902, 480, { fontFamily: 'Pretendard Variable', fontSize: 22, fontWeight: 500, fill: '#71717a', textAlign: 'center' }));
    o.push(R(820, 840, 280, 84, { fill: '#18181b', rx: 42 }));
    o.push(TXT('문의하기 →', 820, 840, 250, { fontFamily: 'Gmarket Sans', fontSize: 32, fontWeight: 700, fill: '#ffffff', textAlign: 'center' }));
    o.push(TXT('@expert_id · 포트폴리오 링크를 넣어보세요', 540, 968, 800, { fontFamily: 'Pretendard Variable', fontSize: 23, fontWeight: 500, fill: '#a1a1aa', textAlign: 'center' }));
    return { slides: [slide(grad('#f5f5fe', '#eef2ff', 160), o)] };
  };

  /* ---------- 디지털: 앱·웹게임 스토어 홍보 배너 (1.91:1) ---------- */
  builders['app-promo'] = function () {
    var o = [];
    o.push(E(1060, 100, 320, 320, { fill: 'rgba(124,58,237,0.30)' }));
    o.push(E(60, 600, 260, 260, { fill: 'rgba(236,72,153,0.18)' }));
    o.push(R(930, 314, 268, 520, { fill: '#0f0f23', rx: 42, shadow: sh(20, 10, 'rgba(0,0,0,0.45)', 0.6) }));
    o.push(R(930, 314, 232, 480, { fill: gradFill(['#6366f1', '#ec4899'], 150), rx: 30 }));
    o.push(R(930, 96, 70, 10, { fill: '#27272a', rx: 5 }));
    o.push(R(930, 290, 120, 120, { fill: '#ffffff', rx: 30, shadow: sh(10, 5, 'rgba(0,0,0,0.3)', 0.5) }));
    o.push(TXT('★', 930, 290, 100, { fontFamily: 'Paperlogy', fontSize: 70, fontWeight: 900, fill: '#7c3aed', textAlign: 'center' }));
    o.push(TXT('NEW GAME', 930, 410, 200, { fontFamily: 'Wanted Sans Variable', fontSize: 24, fontWeight: 800, fill: '#ffffff', textAlign: 'center', charSpacing: 60 }));
    o.push(TXT('무료로 즐기기', 930, 460, 200, { fontFamily: 'Wanted Sans Variable', fontSize: 22, fontWeight: 500, fill: '#e9d5ff', textAlign: 'center' }));
    o.push(R(150, 104, 230, 52, { fill: '#facc15', rx: 26 }));
    o.push(TXT('신작 앱 출시', 150, 104, 214, { fontFamily: 'Wanted Sans Variable', fontSize: 24, fontWeight: 800, fill: '#1e1b4b', textAlign: 'center' }));
    o.push(TXT('손안에서 즐기는\n3D 캐주얼 게임', 370, 218, 640, { fontFamily: 'Wanted Sans Variable', fontSize: 72, fontWeight: 900, fill: '#ffffff', textAlign: 'left', lineHeight: 1.14 }));
    o.push(TXT('설치 없이 브라우저에서 바로 시작', 380, 344, 600, { fontFamily: 'Wanted Sans Variable', fontSize: 28, fontWeight: 500, fill: '#ddd6fe', textAlign: 'left' }));
    o.push(R(250, 446, 340, 78, { fill: '#ffffff', rx: 39 }));
    o.push(TXT('지금 무료로 플레이 →', 250, 446, 310, { fontFamily: 'Wanted Sans Variable', fontSize: 26, fontWeight: 800, fill: '#1e1b4b', textAlign: 'center' }));
    o.push(TXT('★★★★★  4.8 · 다운로드 1만+', 360, 546, 640, { fontFamily: 'Wanted Sans Variable', fontSize: 24, fontWeight: 600, fill: '#fde68a', textAlign: 'left' }));
    return { slides: [slide(grad('#0f0b2e', '#3b0764', 140), o)] };
  };

  /* ============================================================
     TEMPLATE REGISTRY
     ============================================================ */
  var REGISTRY = [
    /* 썸네일 */
    { id: 'yt-impact', category: 'thumbnail', name: '임팩트 옐로우', sizeLabel: '유튜브 썸네일 16:9', w: 1280, h: 720, mode: 'single', popular: true, keywords: '유튜브 썸네일 임팩트 옐로우 노란 제목' },
    { id: 'yt-clean', category: 'thumbnail', name: '클린 화이트', sizeLabel: '유튜브 썸네일 16:9', w: 1280, h: 720, mode: 'single', keywords: '유튜브 썸네일 클린 화이트 깔끔 밝은' },
    { id: 'yt-red', category: 'thumbnail', name: '속보 레드', sizeLabel: '유튜브 썸네일 16:9', w: 1280, h: 720, mode: 'single', keywords: '유튜브 썸네일 속보 레드 긴급 충격' },
    { id: 'shorts-hook', category: 'thumbnail', name: '숏폼 후킹', sizeLabel: '쇼츠·릴스 커버 9:16', w: 1080, h: 1920, mode: 'single', popular: true, keywords: '쇼츠 릴스 숏폼 세로 커버 후킹 유튜브' },
    { id: 'sns-sale', category: 'thumbnail', name: '세일 배지', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', popular: true, keywords: '쇼핑몰 SNS 세일 배지 할인 특가 정사각' },
    { id: 'sns-new', category: 'thumbnail', name: '신상품 미니멀', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', keywords: '신상품 미니멀 신제품 런칭 정사각 감성' },
    { id: 'vmodel-beauty-sale', category: 'thumbnail', name: '가상 모델 뷰티·스킨케어 특가', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', modelCut: 'kr-woman-beauty', popular: true, keywords: '가상 모델 뷰티 화장품 스킨케어 특가 AI 모델' },
    { id: 'shorts-cover-impact', category: 'thumbnail', name: '쇼츠·릴스 후킹 커버 (블루 임팩트)', sizeLabel: '쇼츠·릴스 커버 9:16', w: 1080, h: 1920, mode: 'single', isNew: true, popular: true, keywords: '쇼츠 릴스 숏폼 세로 커버 후킹 블루 임팩트 유튜브' },
    { id: 'blog-cover', category: 'thumbnail', name: '블로그 16:9 대표 이미지', sizeLabel: '유튜브 썸네일 16:9', w: 1280, h: 720, mode: 'single', isNew: true, popular: true, keywords: '블로그 대표 이미지 커버 네이버 티스토리 16:9 에디토리얼' },
    { id: 'store-time-sale', category: 'thumbnail', name: '스마트스토어 타임특가·1+1 배지', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', isNew: true, popular: true, keywords: '스마트스토어 타임특가 1+1 세일 배지 쇼핑몰 특가 무료배송 품절임박' },
    { id: 'clean-product', category: 'thumbnail', name: '쿠팡·토스 클린 상품 강조', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', isNew: true, keywords: '쿠팡 토스 클린 상품 강조 깔끔 미니멀 대표 이미지' },
    /* 상세페이지 */
    { id: 'detail-clean', category: 'detail', name: '클린 민트 상세페이지', sizeLabel: '상세페이지 세로형 860×2400', w: 860, h: 2400, mode: 'detail', popular: true, keywords: '상세페이지 클린 민트 기본 상품 소개' },
    { id: 'detail-dark', category: 'detail', name: '임팩트 다크 상세페이지', sizeLabel: '상세페이지 세로형 860×2400', w: 860, h: 2400, mode: 'detail', keywords: '상세페이지 임팩트 다크 남성 베스트셀러' },
    { id: 'detail-ba', category: 'detail', name: 'Before/After 비교 상세페이지', sizeLabel: '상세페이지 세로형 860×2400', w: 860, h: 2400, mode: 'detail', isNew: true, popular: true, keywords: '상세페이지 비포애프터 비교 전후 전환율 개선' },
    { id: 'detail-faq', category: 'detail', name: 'FAQ & 신뢰 인증·리뷰 상세페이지', sizeLabel: '상세페이지 세로형 860×2400', w: 860, h: 2400, mode: 'detail', isNew: true, keywords: '상세페이지 FAQ 자주묻는질문 리뷰 인증 신뢰 환불' },
    /* 홍보물 */
    { id: 'poster-open', category: 'promo', name: '그랜드 오픈 할인 포스터', sizeLabel: '포스터·전단지 A4', w: 1240, h: 1754, mode: 'single', keywords: '포스터 전단지 A4 그랜드 오픈 할인 매장' },
    { id: 'poster-class', category: 'promo', name: '학원·수업 모집 포스터', sizeLabel: '포스터·전단지 A4', w: 1240, h: 1754, mode: 'single', keywords: '포스터 학원 수업 모집 강좌 특강 겨울방학' },
    { id: 'card-open', category: 'promo', name: '매장 오픈 카드뉴스', sizeLabel: '인스타 카드뉴스 1:1', w: 1080, h: 1080, mode: 'single', keywords: '인스타 카드뉴스 매장 오픈 신규 1:1' },
    { id: 'card-menu', category: 'promo', name: '신메뉴 출시 카드뉴스', sizeLabel: '인스타 카드뉴스 4:5', w: 1080, h: 1350, mode: 'single', popular: true, keywords: '인스타 카드뉴스 신메뉴 출시 카페 4:5' },
    { id: 'banner-sale', category: 'promo', name: '겨울 시즌 특가 배너', sizeLabel: '배너 1.91:1', w: 1200, h: 628, mode: 'single', keywords: '배너 겨울 시즌 특가 할인 홈페이지 상단' },
    { id: 'vmodel-sea-launch', category: 'promo', name: '쇼피 동남아 신상품 런칭', sizeLabel: '인스타 카드뉴스 1:1', w: 1080, h: 1080, mode: 'single', modelCut: 'sea-woman-fashion', keywords: '쇼피 동남아 신상품 런칭 가상 모델 쇼피메이트' },
    { id: 'cardnews-instagram', category: 'promo', name: '인스타 4:5 카드뉴스 (표지+본문)', sizeLabel: '인스타 카드뉴스 4:5', w: 1080, h: 1350, mode: 'slides', slides: 2, isNew: true, popular: true, keywords: '인스타 카드뉴스 표지 본문 4:5 피드 슬라이드 정보' },
    { id: 'newyear-banner', category: 'promo', name: '2027 신년·설날 이벤트 배너', sizeLabel: '배너 1.91:1', w: 1200, h: 628, mode: 'single', isNew: true, keywords: '신년 설날 명절 이벤트 배너 새해 쿠폰 할인 2027' },
    { id: 'review-card', category: 'promo', name: '고객 후기·별점 강조 카드', sizeLabel: '인스타 카드뉴스 1:1', w: 1080, h: 1080, mode: 'single', isNew: true, popular: true, keywords: '리뷰 후기 별점 고객 만족 카드 SNS 구매평' },
    { id: 'local-flyer', category: 'promo', name: '당근·동네 매장 홍보 전단', sizeLabel: '인스타 카드뉴스 4:5', w: 1080, h: 1350, mode: 'single', isNew: true, keywords: '당근 전단 동네 매장 홍보 오픈 소상공인 이웃 할인' },
    /* PPT */
    { id: 'ppt-biz', category: 'ppt', name: '미니멀 비즈니스 (5장)', sizeLabel: 'PPT 16:9 · 표지~마무리', w: 1280, h: 720, mode: 'slides', slides: 5, popular: true, keywords: 'PPT 비즈니스 사업계획 발표 미니멀 5장' },
    { id: 'ppt-impact', category: 'ppt', name: '임팩트 옐로우·네이비 (5장)', sizeLabel: 'PPT 16:9 · 표지~Q&A', w: 1280, h: 720, mode: 'slides', slides: 5, keywords: 'PPT 임팩트 옐로우 네이비 신사업 제안 5장' },
    { id: 'ppt-pitch', category: 'ppt', name: '모던 피치덱 제안서 세트 (4장)', sizeLabel: 'PPT 16:9 · 표지·핵심·데이터·요약', w: 1280, h: 720, mode: 'slides', slides: 4, isNew: true, popular: true, keywords: 'PPT 피치덱 제안서 사업계획 발표 데이터 차트 요약 4장' },
    { id: 'ppt-class', category: 'ppt', name: '원데이 클래스·강의 요약 세트 (4장)', sizeLabel: 'PPT 16:9 · 표지·커리큘럼·포인트·신청', w: 1280, h: 720, mode: 'slides', slides: 4, isNew: true, keywords: 'PPT 강의 클래스 원데이 수업 커리큘럼 신청 요약 4장' },
    /* 디지털·서비스 */
    { id: 'kmong-service', category: 'digital', name: '크몽·탈잉 서비스 대표 이미지', sizeLabel: '쇼핑몰·SNS 정사각', w: 1080, h: 1080, mode: 'single', isNew: true, popular: true, keywords: '크몽 탈잉 숨고 외주 서비스 대표 이미지 전문가 썸네일' },
    { id: 'app-promo', category: 'digital', name: '앱·웹게임 스토어 홍보 배너', sizeLabel: '배너 1.91:1', w: 1200, h: 628, mode: 'single', isNew: true, keywords: '앱 게임 스토어 홍보 배너 출시 다운로드 웹게임' }
  ];

  var cache = {};

  function newId(prefix) { return (prefix || 'w') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8); }

  function buildTemplateDoc(tplId) {
    var tpl = null;
    for (var i = 0; i < REGISTRY.length; i++) if (REGISTRY[i].id === tplId) { tpl = REGISTRY[i]; break; }
    if (!tpl) return null;
    /* 가상 모델 컷 템플릿은 컷 이미지가 준비된 뒤에만 결과를 캐시한다 */
    var modelReady = !tpl.modelCut || (window.CLVModel && window.CLVModel.isReady());
    var built = (modelReady && cache[tplId]) || builders[tplId]();
    if (modelReady) cache[tplId] = built;
    var doc = {
      id: newId('tpl'),
      templateId: tpl.id,
      title: tpl.name,
      category: tpl.category,
      mode: tpl.mode,
      width: tpl.w, height: tpl.h,
      slides: built.slides.map(function (s) { return { bg: s.bg, objects: JSON.parse(JSON.stringify(s.objects)) }; }),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      thumb: null
    };
    return doc;
  }

  function blankDoc(catId) {
    var sizes = window.CL_CONFIG.sizes;
    var defs = {
      thumbnail: { title: '새 썸네일', size: sizes.yt, mode: 'single' },
      detail: { title: '새 상세페이지', size: sizes.detail, mode: 'detail' },
      promo: { title: '새 홍보물', size: sizes.sns, mode: 'single' },
      ppt: { title: '새 프레젠테이션', size: sizes.ppt, mode: 'slides' }
    };
    var d = defs[catId] || defs.thumbnail;
    return {
      id: newId('w'), templateId: null, title: d.title, category: catId, mode: d.mode,
      width: d.size.w, height: d.size.h,
      slides: [{ bg: solid('#ffffff'), objects: [] }],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), thumb: null
    };
  }

  function blankDocSize(catId, w, h, title) {
    var d = {
      id: newId('w'), templateId: null, title: title || '새 작업물', category: catId,
      mode: catId === 'detail' ? 'detail' : catId === 'ppt' ? 'slides' : 'single',
      width: w, height: h, slides: [{ bg: solid('#ffffff'), objects: [] }],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), thumb: null
    };
    return d;
  }

  function getRegistry() { return REGISTRY; }
  function getBuilder(id) { return builders[id]; }
  function isBuilt(id) { return !!cache[id]; }
  function getBuilt(id) { return cache[id]; }

  window.CLTemplates = {
    D: D, C: C, uid: uid, R: R, E: E, TR: TR, L: L, TXT: TXT, PATH: PATH, sh: sh, starD: starD, sealD: sealD,
    gradFill: gradFill, solid: solid, grad: grad,
    registry: REGISTRY, buildTemplateDoc: buildTemplateDoc, blankDoc: blankDoc, blankDocSize: blankDocSize,
    getBuilder: getBuilder, isBuilt: isBuilt, getBuilt: getBuilt, newId: newId
  };
})();
