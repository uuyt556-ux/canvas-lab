/* ============================================================
   CLExport — 미리보기 렌더링 및 내보내기 (PNG/JPG/PDF/PPTX/분할 PNG)
   모든 처리는 브라우저에서만 이루어집니다.
   ============================================================ */
window.CLExport = (function () {
  var U = window.CLUtil;

  function enlivenObjects(objs) {
    return new Promise(function (resolve) {
      if (!objs || !objs.length) { resolve([]); return; }
      fabric.util.enlivenObjects(objs, function (list) { resolve(list); });
    });
  }

  /* 슬라이드 하나를 1:1(또는 multiplier) 크기로 렌더 → dataURL */
  function renderSlide(slide, W, H, opts) {
    opts = opts || {};
    return enlivenObjects(slide.objects || []).then(function (objs) {
      var sc = new fabric.StaticCanvas(null, { width: W, height: H, enableRetinaScaling: false, renderOnAddRemove: false });
      sc.backgroundColor = U.bgToFabric(slide.bg);
      for (var i = 0; i < objs.length; i++) sc.add(objs[i]);
      sc.renderAll();
      var o = { format: opts.format || 'png', multiplier: opts.multiplier || 1 };
      if (opts.format === 'jpeg' || opts.format === 'jpg') { o.format = 'jpeg'; o.quality = opts.quality == null ? 0.92 : opts.quality; }
      if (opts.left != null) { o.left = opts.left; o.top = opts.top; o.width = opts.width; o.height = opts.height; }
      var url = sc.toDataURL(o);
      sc.dispose();
      return url;
    });
  }

  /* 상세페이지 구간 크롭 렌더 (top~top+sliceH) */
  function renderSlice(slide, W, H, top, sliceH, opts) {
    opts = opts || {};
    return renderSlide(slide, W, H, { format: opts.format || 'png', left: 0, top: top, width: W, height: sliceH, multiplier: 1 });
  }

  /* 썸네일 (가로 targetW 기준 JPEG) */
  function renderThumb(slide, W, H, targetW) {
    var m = Math.min(1, targetW / W);
    return renderSlide(slide, W, H, { format: 'jpeg', quality: 0.74, multiplier: m });
  }

  function renderBgImage(bg, W, H) {
    var sc = new fabric.StaticCanvas(null, { width: W, height: H, enableRetinaScaling: false });
    sc.backgroundColor = U.bgToFabric(bg);
    sc.renderAll();
    var url = sc.toDataURL({ format: 'jpeg', quality: 0.85, multiplier: 1 });
    sc.dispose();
    return url;
  }

  /* ---------- 파일 다운로드 ---------- */
  function dataURLtoBlob(d) {
    var parts = d.split(',');
    var mime = parts[0].match(/:(.*?);/)[1];
    var bin = atob(parts[1]);
    var len = bin.length, arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(blob);
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 3000);
  }
  function safeName(s) {
    var t = (s || 'canvaslab').replace(/[\\\/:*?"<>|\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
    return t.slice(0, 48) || 'canvaslab';
  }

  /* ---------- PNG / JPG ---------- */
  function exportImage(doc, format, currentIndex) {
    var idx = doc.mode === 'slides' ? (currentIndex || 0) : 0;
    var slide = doc.slides[idx];
    return renderSlide(slide, doc.width, doc.height, { format: format === 'jpg' ? 'jpeg' : 'png', quality: 0.93 }).then(function (url) {
      var ext = format === 'jpg' ? 'jpg' : 'png';
      var name = safeName(doc.title) + (doc.mode === 'slides' ? '_' + ('0' + (idx + 1)).slice(-2) : '') + '.' + ext;
      downloadBlob(dataURLtoBlob(url), name);
      return { name: name, bytes: dataURLtoBlob(url).size, width: doc.width, height: doc.height };
    });
  }

  /* ---------- 분할 PNG (ZIP) ---------- */
  function sliceLabels(n) {
    var labels = [];
    for (var i = 0; i < n; i++) {
      var l = n === 1 ? '전체' : i === 0 ? '상단' : i === n - 1 ? '하단' : '중단' + (n > 3 ? (i) : '');
      labels.push(l);
    }
    return labels;
  }

  function exportSplit(doc) {
    var sliceH = window.CL_CONFIG.detailSlice;
    var H = doc.height, W = doc.width;
    var n = Math.max(1, Math.ceil(H / sliceH));
    var labels = sliceLabels(n);
    var zip = new JSZip();
    var chain = Promise.resolve();
    for (var i = 0; i < n; i++) {
      (function (i) {
        chain = chain.then(function () {
          var top = i * sliceH, sh = Math.min(sliceH, H - top);
          return renderSlice(doc.slides[0], W, H, top, sh).then(function (url) {
            var num = ('0' + (i + 1)).slice(-2);
            zip.file(num + '_' + labels[i] + '.png', dataURLtoBlob(url));
          });
        });
      })(i);
    }
    return chain.then(function () {
      return zip.generateAsync({ type: 'blob' });
    }).then(function (blob) {
      var name = safeName(doc.title) + '_분할PNG.zip';
      downloadBlob(blob, name);
      return { name: name, slices: n, bytes: blob.size, labels: labels };
    });
  }

  /* ---------- PDF ---------- */
  function exportPDF(doc, currentIndex) {
    var jsPDF = window.jspdf.jsPDF;
    var W = doc.width, H = doc.height;
    var pf = 0.75; // px(96dpi) → pt
    var sliceH = window.CL_CONFIG.detailSlice;
    var jobs = [];
    if (doc.mode === 'detail') {
      var n = Math.max(1, Math.ceil(H / sliceH));
      for (var i = 0; i < n; i++) {
        (function (i) {
          var top = i * sliceH, sh = Math.min(sliceH, H - top);
          jobs.push(function () { return renderSlice(doc.slides[0], W, H, top, sh).then(function (u) { return { url: u, w: W, h: sh }; }); });
        })(i);
      }
    } else if (doc.mode === 'slides') {
      for (var s = 0; s < doc.slides.length; s++) {
        (function (s) {
          jobs.push(function () { return renderSlide(doc.slides[s], W, H, { format: 'png' }).then(function (u) { return { url: u, w: W, h: H }; }); });
        })(s);
      }
    } else {
      var idx = 0;
      jobs.push(function () { return renderSlide(doc.slides[idx], W, H, { format: 'png' }).then(function (u) { return { url: u, w: W, h: H }; }); });
    }
    var pageList = [];
    var chain = Promise.resolve();
    jobs.forEach(function (job) {
      chain = chain.then(job).then(function (page) { pageList.push(page); });
    });
    return chain.then(function () {
      var first = pageList[0];
      var pdf = new jsPDF({ orientation: first.w >= first.h ? 'landscape' : 'portrait', unit: 'pt', format: [first.w * pf, first.h * pf], compress: true });
      pageList.forEach(function (p, i) {
        var pw = p.w * pf, ph = p.h * pf;
        var orient = p.w >= p.h ? 'landscape' : 'portrait';
        if (i > 0) pdf.addPage([pw, ph], orient);
        var fmt = p.url.indexOf('image/jpeg') === 0 ? 'JPEG' : 'PNG';
        pdf.addImage(p.url, fmt, 0, 0, pw, ph, undefined, 'FAST');
      });
      var blob = pdf.output('blob');
      var name = safeName(doc.title) + '.pdf';
      downloadBlob(blob, name);
      return { name: name, pages: pageList.length, bytes: blob.size };
    });
  }

  /* ============================================================
     PPTX — 글자·도형은 실제 파워포인트 객체로, 벡터 경로는 PNG로
     ============================================================ */
  function px2in(v) { return v / 96; }
  function px2pt(v) { return v * 0.75; }
  function stripData(u) { return String(u || '').replace(/^data:/, ''); }
  var FONT_MAP = { 'Pretendard Variable': 'Pretendard' };
  function pptFont(f) { return FONT_MAP[f] || f || 'Noto Sans KR'; }
  function isBold(w) { return w === 'bold' || Number(w) >= 700; }

  function lineNoFill() { return { color: 'FFFFFF', transparency: 100 }; }

  function addNativeShape(pptx, ps, o, w, h, cx, cy, opacity) {
    var ST = pptx.ShapeType;
    var base = { x: px2in(cx - w / 2), y: px2in(cy - h / 2), w: px2in(w), h: px2in(h), rotate: o.angle || 0 };
    if (o.type === 'line') {
      var lp = o.calcLinePoints();
      var sx = o.scaleX || 1, sy = o.scaleY || 1;
      var ang = (o.angle || 0) * Math.PI / 180, cos = Math.cos(ang), sin = Math.sin(ang);
      var ax = lp.x1 * sx, ay = lp.y1 * sy, bx = lp.x2 * sx, by = lp.y2 * sy;
      var x1 = cx + ax * cos - ay * sin, y1 = cy + ax * sin + ay * cos;
      var x2 = cx + bx * cos - by * sin, y2 = cy + bx * sin + by * cos;
      var sc = typeof o.stroke === 'string' ? U.toHex6(o.stroke) : null;
      if (!sc) return null;
      var sw = Math.max(0.5, px2pt((o.strokeWidth || 1) * ((sx + sy) / 2)));
      ps.addShape(ST.line, {
        x: px2in(Math.min(x1, x2)), y: px2in(Math.min(y1, y2)),
        w: px2in(Math.max(Math.abs(x2 - x1), 0.01)), h: px2in(Math.max(Math.abs(y2 - y1), 0.01)),
        flipH: x1 > x2, flipV: y1 > y2,
        line: { color: sc, width: sw, transparency: Math.round((1 - (opacity * U.colorAlpha(o.stroke))) * 100), dashType: o.strokeDashArray ? 'dash' : 'solid', beginArrowType: 'none', endArrowType: 'none' }
      });
      return true;
    }
    var type = o.type === 'ellipse' ? ST.ellipse : o.type === 'triangle' ? ST.triangle : (o.rx ? ST.roundRect : ST.rect);
    var fill = lineNoFill();
    if (o.fill && typeof o.fill === 'string') {
      var fc = U.toHex6(o.fill);
      if (fc) fill = { color: fc, transparency: Math.round((1 - (opacity * U.colorAlpha(o.fill))) * 100) };
    }
    var line = null;
    if (o.stroke && typeof o.stroke === 'string' && (o.strokeWidth || 0) > 0) {
      var stc = U.toHex6(o.stroke);
      if (stc) line = { color: stc, width: Math.max(0.25, px2pt(o.strokeWidth * (o.scaleX || 1))), transparency: Math.round((1 - U.colorAlpha(o.stroke)) * 100), dashType: o.strokeDashArray ? 'dash' : 'solid' };
    }
    base.fill = fill;
    if (line) base.line = line;
    if (type === ST.roundRect) base.rectRadius = px2in(Math.min((o.rx || 0) * (o.scaleX || 1), w / 2, h / 2));
    if (o.flipX) base.flipH = true;
    if (o.flipY) base.flipV = true;
    ps.addShape(type, base);
    return true;
  }

  function addText(pptx, ps, o, w, h, cx, cy, opacity) {
    var scaleY = o.scaleY || 1;
    var fontPx = (o.fontSize || 16) * scaleY;
    var fontPt = Math.max(1, Math.round(px2pt(fontPx) * 10) / 10);
    var lines = String(o.text == null ? '' : o.text).split('\n');
    var runs = lines.map(function (l, i) {
      return { text: l === '' ? ' ' : l, options: { breakLine: i < lines.length - 1 } };
    });
    var opts = {
      x: px2in(cx - w / 2), y: px2in(cy - h / 2), w: px2in(w), h: px2in(h),
      fontFace: pptFont(o.fontFamily), fontSize: fontPt,
      color: U.toHex6(o.fill) || '000000',
      bold: isBold(o.fontWeight), italic: o.fontStyle === 'italic',
      align: o.textAlign || 'left', valign: 'top',
      margin: 0, lineSpacingMultiple: o.lineHeight || 1,
      rotate: o.angle || 0,
      transparency: Math.round((1 - opacity) * 100),
      charSpacing: Math.round(((o.charSpacing || 0) / 1000) * fontPt * 10) / 10,
      fit: 'none'
    };
    if (o.underline) opts.underline = { style: 'sng' };
    if (o.textBackgroundColor) {
      var tb = U.toHex6(o.textBackgroundColor);
      if (tb) opts.fill = { color: tb };
    }
    if (o.shadow) {
      opts.shadow = { type: 'outer', color: '000000', blur: 4, offset: 2, angle: 90, opacity: 0.35 };
    }
    try { ps.addText(runs, opts); } catch (e) { return false; }
    return true;
  }

  function addImageObj(ps, o, w, h, cx, cy) {
    if (!o.src) return false;
    try {
      ps.addImage({
        data: stripData(o.src),
        x: px2in(cx - w / 2), y: px2in(cy - h / 2), w: px2in(w), h: px2in(h),
        rotate: o.angle || 0
      });
      return true;
    } catch (e) { return false; }
  }

  /* 벡터 경로 등은 개별 PNG로 렌더해 이미지로 삽입 */
  function addAsPng(ps, o, docW, docH) {
    var bbox = o.getBoundingRect();
    var pad = 2;
    var x0 = Math.max(0, Math.floor(bbox.left - pad)), y0 = Math.max(0, Math.floor(bbox.top - pad));
    var x1 = Math.min(docW, Math.ceil(bbox.left + bbox.width + pad)), y1 = Math.min(docH, Math.ceil(bbox.top + bbox.height + pad));
    var cw = Math.max(1, x1 - x0), ch = Math.max(1, y1 - y0);
    var tmp = new fabric.StaticCanvas(null, { width: docW, height: docH, enableRetinaScaling: false, renderOnAddRemove: false });
    tmp.add(o);
    tmp.renderAll();
    var data = tmp.toDataURL({ format: 'png', left: x0, top: y0, width: cw, height: ch, multiplier: 1 });
    tmp.dispose();
    ps.addImage({ data: stripData(data), x: px2in(x0), y: px2in(y0), w: px2in(cw), h: px2in(ch) });
    return true;
  }

  function exportPPtx(doc) {
    var PptxGenJS = window.PptxGenJS;
    var pptx = new PptxGenJS();
    var W = doc.width, H = doc.height;
    pptx.defineLayout({ name: 'CANVASLAB', width: px2in(W), height: px2in(H) });
    pptx.layout = 'CANVASLAB';
    pptx.title = doc.title || 'CanvasLab';
    pptx.author = window.CL_CONFIG.brand;
    pptx.company = window.CL_CONFIG.brand;
    pptx.subject = 'CanvasLab presentation';
    var stats = { slides: 0, nativeText: 0, nativeShape: 0, images: 0, pngFallback: 0 };

    var chain = Promise.resolve();
    doc.slides.forEach(function (sl) {
      chain = chain.then(function () {
        var ps = pptx.addSlide();
        try {
          if (sl.bg && sl.bg.type === 'gradient') {
            var bgUrl = renderBgImage(sl.bg, Math.min(W, 640), Math.max(1, Math.round(Math.min(W, 640) * H / W)));
            ps.background = { data: stripData(bgUrl) };
          } else {
            ps.background = { color: U.toHex6(sl.bg && sl.bg.color) || 'FFFFFF' };
          }
        } catch (e) {
          ps.background = { color: U.toHex6(sl.bg && sl.bg.color) || 'FFFFFF' };
        }
        return enlivenObjects(sl.objects || []).then(function (objs) {
          objs.forEach(function (o) {
            if (o.visible === false) return; /* 숨긴 레이어는 내보내기에서 제외 */
            var opacity = o.opacity == null ? 1 : o.opacity;
            var w = (o.width || 0) * (o.scaleX || 1), h = (o.height || 0) * (o.scaleY || 1);
            var cx = o.left, cy = o.top;
            var t = o.type;
            var done = false;
            if (t === 'textbox' || t === 'i-text' || t === 'text') {
              done = addText(pptx, ps, o, w, h, cx, cy, opacity);
              if (done) stats.nativeText++;
            } else if (t === 'rect' || t === 'ellipse' || t === 'triangle' || t === 'line') {
              if (t !== 'rect' || typeof o.fill === 'string' || typeof o.stroke === 'string') {
                done = addNativeShape(pptx, ps, o, w, h, cx, cy, opacity) === true;
                if (done) stats.nativeShape++;
              }
            } else if (t === 'image') {
              done = addImageObj(ps, o, w, h, cx, cy);
              if (done) stats.images++;
            }
            if (!done) { addAsPng(ps, o, W, H); stats.pngFallback++; }
          });
          stats.slides++;
        });
      });
    });

    return chain.then(function () {
      var writePromise;
      try { writePromise = pptx.write({ outputType: 'blob' }); }
      catch (e) { writePromise = pptx.write('blob'); }
      return Promise.resolve(writePromise).then(function (out) {
        var blob = out instanceof Blob ? out : new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
        var name = safeName(doc.title) + '.pptx';
        downloadBlob(blob, name);
        return { name: name, bytes: blob.size, stats: stats, widthIn: px2in(W), heightIn: px2in(H) };
      });
    });
  }

  return {
    enlivenObjects: enlivenObjects,
    renderSlide: renderSlide, renderSlice: renderSlice, renderThumb: renderThumb, renderBgImage: renderBgImage,
    dataURLtoBlob: dataURLtoBlob, downloadBlob: downloadBlob, safeName: safeName,
    exportImage: exportImage, exportSplit: exportSplit, exportPDF: exportPDF, exportPPtx: exportPPtx,
    sliceLabels: sliceLabels
  };
})();
