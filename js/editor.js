/* ============================================================
   CLEditor — 캔버스 에디터 (Fabric.js 기반)
   ============================================================ */
window.CLEditor = (function () {
  var cfg = window.CL_CONFIG, U = window.CLUtil, T = window.CLTemplates, UI = window.CLUI, EX = window.CLExport;
  var CUSTOM_PROPS = ['id', 'clType', 'locked', 'clName'];
  var uidSeq = 0;

  var S = {
    doc: null, active: 0, zoom: 1, autoFit: true,
    canvas: null, created: false, suppress: false,
    clipboard: null, history: [], histIndex: -1,
    histTimer: null, saveTimer: null, thumbTimer: null, stripTimer: null,
    toolTab: 'template', replaceTarget: null, snapLines: [], open: false,
    saveChain: Promise.resolve(), stagger: 0
  };
  var el = {};
  var previewCache = {};
  var bound = false;

  function $(id) { return document.getElementById(id); }
  function uid(p) { uidSeq++; return (p || 'o') + '_' + Date.now().toString(36) + uidSeq.toString(36) + Math.random().toString(36).slice(2, 5); }
  function isText(o) { return o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text'); }
  function esc(s) { return UI.escapeHtml(s); }
  function fmtTime(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function isBoldWeight(w) { return w === 'bold' || Number(w) >= 700; }

  /* ---------- Fabric 기본값 ---------- */
  function setupFabricDefaults() {
    if (window.fabric.__clDefaults) return;
    window.fabric.__clDefaults = true;
    Object.assign(fabric.Object.prototype, {
      originX: 'center', originY: 'center',
      borderColor: '#6d28d9', cornerColor: '#ffffff', cornerStrokeColor: '#6d28d9',
      cornerStyle: 'circle', cornerSize: 12, transparentCorners: false,
      borderScaleFactor: 1.6, padding: 4, hoverCursor: 'move', moveCursor: 'move'
    });
    fabric.Object.prototype.setControlsVisibility && fabric.Object.prototype.setControlsVisibility({
      mtr: true
    });
  }

  /* ---------- 초기화 ---------- */
  function init() {
    if (bound) return;
    bound = true;
    setupFabricDefaults();
    el = {
      homeView: $('homeView'), editorView: $('editorView'),
      docTitle: $('docTitle'), sizeBadge: $('sizeBadge'),
      btnHome: $('btnHome'), btnUndo: $('btnUndo'), btnRedo: $('btnRedo'),
      btnSave: $('btnSave'), saveStatusText: $('saveStatusText'),
      btnExport: $('btnExport'), exportMenu: $('exportMenu'),
      exportPptxItem: $('exportPptxItem'), exportSplitItem: $('exportSplitItem'),
      toolPanel: $('toolPanel'), toolTabs: $('toolTabs'), toolContent: $('toolContent'), toolSheetTitle: $('toolSheetTitle'),
      propPanel: $('propPanel'), propContent: $('propContent'),
      stageArea: $('stageArea'), stageScroll: $('stageScroll'), canvasWrap: $('canvasWrap'),
      snapIndicator: $('snapIndicator'), stageHint: $('stageHint'),
      zoomPct: $('zoomPct'), btnZoomIn: $('btnZoomIn'), btnZoomOut: $('btnZoomOut'), btnFit: $('btnFit'),
      slideBar: $('slideBar'), slideStrip: $('slideStrip'),
      btnSlideAdd: $('btnSlideAdd'), btnSlideDup: $('btnSlideDup'), btnSlideDel: $('btnSlideDel'),
      btnSlideLeft: $('btnSlideLeft'), btnSlideRight: $('btnSlideRight'),
      mobileDock: $('mobileDock'), dockProp: $('dockProp'), sheetBackdrop: $('sheetBackdrop'),
      photoFileInput: $('photoFileInput'), photoReplaceInput: $('photoReplaceInput')
    };

    /* header */
    el.btnHome.addEventListener('click', function () { window.CLApp && window.CLApp.goHome(); });
    el.docTitle.addEventListener('input', function () {
      if (!S.doc) return;
      S.doc.title = el.docTitle.value.trim() || '제목 없는 작업물';
      scheduleAutosave();
      scheduleHistory();
    });
    el.docTitle.addEventListener('blur', function () {
      if (!S.doc) return;
      if (!el.docTitle.value.trim()) { el.docTitle.value = '제목 없는 작업물'; S.doc.title = '제목 없는 작업물'; }
    });
    el.btnUndo.addEventListener('click', undo);
    el.btnRedo.addEventListener('click', redo);
    el.btnSave.addEventListener('click', function () { commitPendingHistory(); saveDoc(true); });
    el.btnExport.addEventListener('click', function (e) { e.stopPropagation(); toggleExportMenu(); });
    el.exportMenu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-export]');
      if (b) handleExport(b.getAttribute('data-export'));
    });
    document.addEventListener('click', function (e) {
      if (!el.exportMenu.classList.contains('hidden') && !e.target.closest('.export-wrap')) closeExportMenu();
    });

    /* zoom */
    el.btnZoomIn.addEventListener('click', function () { setZoom(S.zoom * 1.15); });
    el.btnZoomOut.addEventListener('click', function () { setZoom(S.zoom / 1.15); });
    el.btnFit.addEventListener('click', fitZoomToScreen);

    /* tool tabs (desktop) */
    el.toolTabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tool]');
      if (!b) return;
      S.toolTab = b.getAttribute('data-tool');
      renderToolPanel();
    });

    /* tool content delegation */
    el.toolContent.addEventListener('click', onToolClick);
    el.toolContent.addEventListener('change', onToolChange);
    el.toolContent.addEventListener('input', onToolChange);
    el.toolContent.addEventListener('dragover', function (e) { var dz = e.target.closest('.dropzone'); if (dz) { e.preventDefault(); dz.classList.add('drag'); } });
    el.toolContent.addEventListener('dragleave', function (e) { var dz = e.target.closest('.dropzone'); if (dz) dz.classList.remove('drag'); });
    el.toolContent.addEventListener('drop', function (e) {
      var dz = e.target.closest('.dropzone');
      if (!dz) return;
      e.preventDefault(); dz.classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handlePhotoFile(e.dataTransfer.files[0]);
    });

    /* stage drop */
    el.stageScroll.addEventListener('dragover', function (e) { e.preventDefault(); el.canvasWrap.classList.add('drag'); });
    el.stageScroll.addEventListener('dragleave', function () { el.canvasWrap.classList.remove('drag'); });
    el.stageScroll.addEventListener('drop', function (e) {
      e.preventDefault(); el.canvasWrap.classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handlePhotoFile(e.dataTransfer.files[0]);
    });

    /* prop panel delegation */
    el.propContent.addEventListener('input', onPropInput);
    el.propContent.addEventListener('change', onPropChange);
    el.propContent.addEventListener('click', onPropClick);

    /* file inputs */
    el.photoFileInput.addEventListener('change', function () {
      if (el.photoFileInput.files && el.photoFileInput.files[0]) handlePhotoFile(el.photoFileInput.files[0]);
      el.photoFileInput.value = '';
    });
    el.photoReplaceInput.addEventListener('change', function () {
      if (el.photoReplaceInput.files && el.photoReplaceInput.files[0] && S.replaceTarget) replacePhoto(S.replaceTarget, el.photoReplaceInput.files[0]);
      el.photoReplaceInput.value = '';
    });

    /* slide ops */
    el.slideStrip.addEventListener('click', function (e) {
      var t = e.target.closest('.slide-thumb');
      if (t) switchSlide(parseInt(t.getAttribute('data-i'), 10));
    });
    el.btnSlideAdd.addEventListener('click', addSlide);
    el.btnSlideDup.addEventListener('click', duplicateSlide);
    el.btnSlideDel.addEventListener('click', deleteSlide);
    el.btnSlideLeft.addEventListener('click', function () { moveSlide(-1); });
    el.btnSlideRight.addEventListener('click', function () { moveSlide(1); });

    /* mobile dock & sheets */
    el.mobileDock.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dock]');
      if (!b) return;
      var k = b.getAttribute('data-dock');
      if ((k === 'prop' ? el.propPanel : el.toolPanel).classList.contains('open') && b.classList.contains('active')) { closeSheets(); return; }
      openSheet(k);
    });
    el.sheetBackdrop.addEventListener('click', closeSheets);
    el.toolPanel.addEventListener('click', function (e) { if (e.target.closest('[data-close-sheet]')) closeSheets(); });
    el.propPanel.addEventListener('click', function (e) { if (e.target.closest('[data-close-sheet]')) closeSheets(); });

    /* keyboard */
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', function () {
      if (S.open && S.autoFit) fitZoomToScreen();
    });
  }

  /* ---------- 캔버스 생성/이벤트 ---------- */
  function ensureCanvas() {
    if (S.created) return;
    S.canvas = new fabric.Canvas('designCanvas', {
      preserveObjectStacking: true, selection: true, uniformScaling: false,
      enableRetinaScaling: true, stopContextMenu: true, backgroundColor: '#ffffff'
    });
    S.created = true;
    var c = S.canvas;
    c.on('object:moving', function (opt) { handleSnap(opt.target); c.requestRenderAll(); });
    c.on('mouse:up', function () {
      if (S.snapLines.length) { S.snapLines = []; el.snapIndicator.classList.add('hidden'); c.requestRenderAll(); }
    });
    c.on('object:modified', function () { clearSnap(); markChange(); refreshPropsLight(); });
    c.on('object:added', function () { if (!S.suppress) markChange(); });
    c.on('object:removed', function () { if (!S.suppress) markChange(); });
    c.on('selection:created', onSelectionChange);
    c.on('selection:updated', onSelectionChange);
    c.on('selection:cleared', onSelectionChange);
    c.on('text:changed', function (opt) {
      if (S.suppress) return;
      var ta = el.propContent.querySelector('textarea[data-prop="text"]');
      if (ta && document.activeElement !== ta && opt.target) ta.value = opt.target.text;
      scheduleHistory(); scheduleAutosave(); setSaveStatus('saving', '저장 중…'); scheduleThumbs();
    });
    c.on('text:editing:exited', function () { renderProps(); markChange(); });
    c.on('after:render', drawSnapGuides);
  }

  function onSelectionChange() {
    renderProps();
    if (el.dockProp) el.dockProp.classList.toggle('has-sel', !!(S.canvas && S.canvas.getActiveObject()));
  }
  function refreshPropsLight() { /* place-holder: 값 변경 시 패널 유지 */ }

  function clearSnap() {
    S.snapLines = [];
    el.snapIndicator.classList.add('hidden');
  }

  /* 중앙 스냅 가이드 */
  function handleSnap(obj) {
    if (!obj || !S.doc) return;
    var W = S.doc.width, H = S.doc.height;
    var thr = 8 / S.zoom;
    var cx = obj.left, cy = obj.top; // origin center
    var dx = 0, dy = 0, lines = [];
    if (Math.abs(cx - W / 2) <= thr) { dx = W / 2 - cx; lines.push('v'); }
    if (Math.abs(cy - H / 2) <= thr) { dy = H / 2 - cy; lines.push('h'); }
    if (dx || dy) { obj.set({ left: cx + dx, top: cy + dy }); obj.setCoords(); }
    S.snapLines = lines;
    if (lines.length) {
      el.snapIndicator.textContent = lines.length === 2 ? '가로·세로 중앙 정렬 스냅' : (lines[0] === 'v' ? '세로 중앙선 스냅' : '가로 중앙선 스냅');
      el.snapIndicator.classList.remove('hidden');
    } else {
      el.snapIndicator.classList.add('hidden');
    }
  }

  function drawSnapGuides() {
    if (!S.snapLines.length || !S.doc) return;
    var ctx = S.canvas.contextContainer;
    var z = S.zoom;
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#e11d48';
    if (S.snapLines.indexOf('v') >= 0) {
      ctx.beginPath(); ctx.moveTo(S.doc.width / 2, 0); ctx.lineTo(S.doc.width / 2, S.doc.height); ctx.stroke();
    }
    if (S.snapLines.indexOf('h') >= 0) {
      ctx.beginPath(); ctx.moveTo(0, S.doc.height / 2); ctx.lineTo(S.doc.width, S.doc.height / 2); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- 문서 열기/닫기 ---------- */
  function normalizeDoc(doc) {
    doc = doc || {};
    doc.slides = Array.isArray(doc.slides) && doc.slides.length ? doc.slides : [{ bg: { type: 'solid', color: '#ffffff' }, objects: [] }];
    doc.slides.forEach(function (s) { if (!s.bg) s.bg = { type: 'solid', color: '#ffffff' }; if (!Array.isArray(s.objects)) s.objects = []; });
    doc.width = doc.width || 1280; doc.height = doc.height || 720;
    doc.mode = doc.mode || 'single';
    doc.category = doc.category || 'thumbnail';
    doc.title = doc.title || '제목 없는 작업물';
    return doc;
  }

  function open(doc) {
    init();
    S.doc = normalizeDoc(doc);
    S.active = 0;
    S.open = true;
    S.toolTab = 'template';
    el.homeView.classList.add('hidden');
    el.editorView.classList.remove('hidden');
    document.body.classList.add('ed-open');
    closeSheets();
    ensureCanvas();
    applyHeader();
    return loadActiveSlide().then(function () {
      resetHistory();
      renderToolPanel();
      renderProps();
      renderSlideBar();
      fitZoomToScreen();
      updateUndoButtons();
      setSaveStatus('saved', '저장됨');
      el.stageScroll.scrollTop = 0; el.stageScroll.scrollLeft = 0;
      return S.doc;
    });
  }

  function applyHeader() {
    el.docTitle.value = S.doc.title;
    el.sizeBadge.textContent = S.doc.width + '×' + S.doc.height + ' · ' + catName(S.doc.category) + (S.doc.mode === 'slides' ? ' · ' + S.doc.slides.length + '장' : '');
    el.exportPptxItem.classList.toggle('hidden', S.doc.mode !== 'slides');
    el.exportSplitItem.classList.toggle('hidden', S.doc.mode !== 'detail');
    el.stageHint.textContent = S.doc.mode === 'slides' ? '아래 슬라이드를 눌러 전환 · 두 번 클릭하면 글자 편집' : (S.doc.mode === 'detail' ? '세로형 상세페이지 · 내보내기에서 분할 PNG(ZIP)를 받을 수 있어요' : '객체를 두 번 클릭하면 글자를 고칠 수 있어요');
  }

  function catName(id) {
    for (var i = 0; i < cfg.categories.length; i++) if (cfg.categories[i].id === id) return cfg.categories[i].name;
    return '';
  }

  function close() {
    if (!S.doc) { el.editorView.classList.add('hidden'); el.homeView.classList.remove('hidden'); return Promise.resolve(); }
    commitPendingHistory();
    closeSheets();
    clearTimeout(S.saveTimer);
    var p = saveDoc(false);
    S.open = false;
    return p.then(function () {
      S.doc = null;
      S.history = []; S.histIndex = -1;
      document.body.classList.remove('ed-open');
      el.editorView.classList.add('hidden');
      el.homeView.classList.remove('hidden');
    });
  }

  /* ---------- 배경/슬라이드 로더 ---------- */
  function applyBg(bg) {
    S.canvas.backgroundColor = U.bgToFabric(bg);
  }

  function prepareObject(o) {
    if (!o.id) o.id = uid('o');
    if (!o.clType) o.clType = isText(o) ? 'text' : (o.type === 'image' ? 'image' : 'shape');
    if (o.locked) applyLockState(o, true);
    return o;
  }

  function loadActiveSlide() {
    var sl = S.doc.slides[S.active];
    S.suppress = true;
    S.canvas.discardActiveObject();
    S.canvas.clear();
    clearSnap();
    applyBg(sl.bg);
    return EX.enlivenObjects(sl.objects || []).then(function (objs) {
      S.canvas.renderOnAddRemove = false;
      objs.forEach(function (o) { prepareObject(o); S.canvas.add(o); });
      S.canvas.renderOnAddRemove = true;
      S.canvas.renderAll();
      S.suppress = false;
      updateStripActive();
      renderProps();
      applyHeader();
    }).catch(function (e) {
      S.suppress = false;
      console.error(e);
    });
  }

  function syncCurrentSlide() {
    if (!S.doc || !S.canvas) return;
    var sl = S.doc.slides[S.active];
    if (!sl) return;
    sl.objects = S.canvas.getObjects().map(function (o) { return o.toObject(CUSTOM_PROPS); });
  }

  /* ---------- 히스토리 ---------- */
  function snapshot() {
    syncCurrentSlide();
    return JSON.stringify({ slides: S.doc.slides, active: S.active });
  }
  function resetHistory() {
    S.history = [snapshot()];
    S.histIndex = 0;
    updateUndoButtons();
  }
  function pushHistory() {
    if (!S.doc) return;
    clearTimeout(S.histTimer); S.histTimer = null;
    var s = snapshot();
    if (s === S.history[S.histIndex]) return;
    S.history = S.history.slice(0, S.histIndex + 1);
    S.history.push(s);
    while (S.history.length > cfg.maxHistory) S.history.shift();
    S.histIndex = S.history.length - 1;
    updateUndoButtons();
  }
  function scheduleHistory() {
    clearTimeout(S.histTimer);
    S.histTimer = setTimeout(function () { S.histTimer = null; if (!S.suppress) pushHistory(); }, 320);
  }
  function commitPendingHistory() {
    if (S.histTimer) { clearTimeout(S.histTimer); S.histTimer = null; pushHistory(); }
  }
  function updateUndoButtons() {
    el.btnUndo.disabled = S.histIndex <= 0;
    el.btnRedo.disabled = S.histIndex >= S.history.length - 1;
  }
  function applySnapshot(str) {
    var snap = JSON.parse(str);
    S.doc.slides = snap.slides;
    S.active = Math.min(snap.active || 0, S.doc.slides.length - 1);
    return loadActiveSlide().then(function () {
      renderSlideBar();
      updateUndoButtons();
      scheduleAutosave();
      scheduleStripThumbs();
    });
  }
  function undo() {
    if (!S.doc || S.histIndex <= 0) return;
    if (S.histTimer) { clearTimeout(S.histTimer); S.histTimer = null; pushHistory(); }
    if (S.histIndex <= 0) return;
    S.histIndex--;
    applySnapshot(S.history[S.histIndex]);
  }
  function redo() {
    if (!S.doc || S.histIndex >= S.history.length - 1) return;
    S.histIndex++;
    applySnapshot(S.history[S.histIndex]);
  }

  /* ---------- 자동 저장 ---------- */
  function setSaveStatus(state, text) {
    el.btnSave.classList.remove('saving', 'error');
    if (state === 'saving') el.btnSave.classList.add('saving');
    if (state === 'error') el.btnSave.classList.add('error');
    el.saveStatusText.textContent = text;
  }
  function scheduleAutosave() {
    clearTimeout(S.saveTimer);
    if (!S.doc) return;
    setSaveStatus('saving', '저장 중…');
    S.saveTimer = setTimeout(function () { S.saveTimer = null; saveDoc(false); }, 700);
  }
  function saveDoc(manual) {
    if (!S.doc) return Promise.resolve();
    if (!manual && S.saveTimer) { clearTimeout(S.saveTimer); S.saveTimer = null; }
    S.saveChain = S.saveChain.then(function () {
      if (!S.doc) return;
      syncCurrentSlide();
      S.doc.title = (el.docTitle.value || '').trim() || '제목 없는 작업물';
      S.doc.updatedAt = new Date().toISOString();
      return EX.renderThumb(S.doc.slides[S.active], S.doc.width, S.doc.height, 420).catch(function () { return S.doc.thumb; }).then(function (thumb) {
        if (thumb) S.doc.thumb = thumb;
        return CLStore.put(JSON.parse(JSON.stringify(S.doc)));
      }).then(function () {
        setSaveStatus('saved', '저장됨 ' + fmtTime(new Date()));
        if (manual) UI.toast('내 작업함에 저장했습니다');
        window.dispatchEvent(new CustomEvent('canvaslab:saved', { detail: { id: S.doc.id } }));
      }).catch(function (e) {
        console.error(e);
        setSaveStatus('error', '저장 실패');
        UI.toast('저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', 'error');
      });
    });
    return S.saveChain;
  }
  function markChange() {
    if (S.suppress || !S.doc) return;
    scheduleHistory();
    scheduleAutosave();
    scheduleThumbs();
  }
  function scheduleThumbs() {
    clearTimeout(S.thumbTimer);
    S.thumbTimer = setTimeout(function () { S.thumbTimer = null; updateStripActiveThumb(); }, 500);
  }
  function scheduleStripThumbs() {
    clearTimeout(S.stripTimer);
    S.stripTimer = setTimeout(function () { S.stripTimer = null; renderStripThumbs(); }, 350);
  }

  /* ---------- 줌 ---------- */
  function setZoom(z, isFit) {
    if (!S.doc) return;
    z = U.clamp(z, 0.25, 2);
    S.zoom = Math.round(z * 100) / 100;
    if (!isFit) S.autoFit = false;
    S.canvas.setZoom(S.zoom);
    S.canvas.setDimensions({ width: Math.round(S.doc.width * S.zoom), height: Math.round(S.doc.height * S.zoom) });
    S.canvas.requestRenderAll();
    el.zoomPct.textContent = Math.round(S.zoom * 100) + '%';
  }
  function fitZoomToScreen() {
    if (!S.doc || !S.canvas) return;
    var pad = isMobile() ? 26 : 56;
    var availW = el.stageScroll.clientWidth - pad;
    var availH = el.stageScroll.clientHeight - pad;
    if (availW <= 0 || availH <= 0) { availW = 760; availH = 560; }
    S.autoFit = true;
    setZoom(Math.min(availW / S.doc.width, availH / S.doc.height), true);
  }

  /* ---------- 객체 추가/삭제/액션 ---------- */
  function addObject(o, opts) {
    opts = opts || {};
    prepareObject(o);
    S.canvas.add(o);
    if (!opts.noSelect) { S.canvas.setActiveObject(o); }
    S.canvas.requestRenderAll();
    pushHistory();
    scheduleAutosave();
    scheduleThumbs();
    renderProps();
    return o;
  }

  function cloneWithNewId(o, cb) {
    o.clone(function (c) {
      c.set({ id: uid('o'), left: o.left + 24, top: o.top + 24 });
      if (c.locked) applyLockState(c, true);
      cb(c);
    }, CUSTOM_PROPS);
  }

  function duplicateSelection() {
    var obj = S.canvas && S.canvas.getActiveObject();
    if (!obj) { UI.toast('복제할 객체를 먼저 선택하세요', 'warn'); return; }
    if (obj.type === 'activeSelection') {
      var items = obj.getObjects().slice();
      var newOnes = [];
      items.forEach(function (o) {
        cloneWithNewId(o, function (c) {
          c.set({ left: o.left + 24, top: o.top + 24 });
          S.canvas.add(c); newOnes.push(c);
        });
      });
      setTimeout(function () {
        S.canvas.discardActiveObject();
        var sel = new fabric.ActiveSelection(newOnes, { canvas: S.canvas });
        S.canvas.setActiveObject(sel);
        S.canvas.requestRenderAll(); pushHistory(); scheduleAutosave(); renderProps();
      }, 30);
      return;
    }
    cloneWithNewId(obj, function (c) {
      S.canvas.add(c); S.canvas.setActiveObject(c); S.canvas.requestRenderAll();
      pushHistory(); scheduleAutosave(); scheduleThumbs(); renderProps();
    });
  }

  function deleteSelection() {
    var obj = S.canvas && S.canvas.getActiveObject();
    if (!obj) return;
    if (obj.type === 'activeSelection') obj.getObjects().slice().forEach(function (o) { S.canvas.remove(o); });
    else S.canvas.remove(obj);
    S.canvas.discardActiveObject();
    S.canvas.requestRenderAll();
    pushHistory(); scheduleAutosave(); scheduleThumbs(); renderProps();
  }

  function copySelection() {
    var o = S.canvas && S.canvas.getActiveObject();
    if (!o || o.type === 'activeSelection') return;
    o.clone(function (c) { S.clipboard = c.toObject(CUSTOM_PROPS); }, CUSTOM_PROPS);
    UI.toast('복사했습니다 · Ctrl+V로 붙여넣기');
  }
  function pasteClipboard() {
    if (!S.clipboard) return;
    EX.enlivenObjects([JSON.parse(JSON.stringify(S.clipboard))]).then(function (list) {
      var c = list[0];
      c.set({ left: c.left + 24, top: c.top + 24, id: uid('o') });
      addObject(c);
    });
  }

  function applyLockState(o, locked) {
    o.set({
      lockMovementX: locked, lockMovementY: locked, lockScalingX: locked, lockScalingY: locked,
      lockRotation: locked, hasControls: !locked
    });
  }
  function toggleLock() {
    var obj = S.canvas.getActiveObject(); if (!obj || obj.type === 'activeSelection') return;
    obj.locked = !obj.locked;
    applyLockState(obj, obj.locked);
    S.canvas.requestRenderAll();
    pushHistory(); scheduleAutosave(); renderProps();
    UI.toast(obj.locked ? '잠갔습니다 (속성에서 다시 해제)' : '잠금을 해제했습니다');
  }

  function doAction(act) {
    var obj = S.canvas && S.canvas.getActiveObject();
    if (!obj) return;
    var objs = obj.type === 'activeSelection' ? obj.getObjects() : [obj];
    var W = S.doc.width, H = S.doc.height;
    var isMulti = obj.type === 'activeSelection';
    var bb = (isMulti ? obj : obj).getBoundingRect(true, true);
    var dx = 0, dy = 0;
    switch (act) {
      case 'align-center': dx = W / 2 - (bb.left + bb.width / 2); break;
      case 'align-middle': dy = H / 2 - (bb.top + bb.height / 2); break;
      case 'align-left': dx = 0 - bb.left; break;
      case 'align-right': dx = W - (bb.left + bb.width); break;
      case 'align-top': dy = 0 - bb.top; break;
      case 'align-bottom': dy = H - (bb.top + bb.height); break;
      case 'front': if (!isMulti) obj.bringToFront(); break;
      case 'forward': if (!isMulti) obj.bringForward(); break;
      case 'backward': if (!isMulti) obj.sendBackwards(); break;
      case 'back': if (!isMulti) obj.sendToBack(); break;
      case 'duplicate': duplicateSelection(); return;
      case 'delete': deleteSelection(); return;
      case 'flip-h': objs.forEach(function (o) { o.set('flipX', !o.flipX); o.setCoords(); }); break;
      case 'flip-v': objs.forEach(function (o) { o.set('flipY', !o.flipY); o.setCoords(); }); break;
      case 'lock': toggleLock(); return;
      case 'bold': objs.forEach(function (o) { if (isText(o)) o.set('fontWeight', isBoldWeight(o.fontWeight) ? '400' : '900'); o.initDimensions && o.initDimensions(); o.setCoords(); }); break;
      case 'italic': objs.forEach(function (o) { if (isText(o)) { o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic'); o.initDimensions && o.initDimensions(); o.setCoords(); } }); break;
      case 'underline': objs.forEach(function (o) { if (isText(o)) { o.set('underline', !o.underline); o.initDimensions && o.initDimensions(); o.setCoords(); } }); break;
      case 'align-left-text': objs.forEach(function (o) { if (isText(o)) { o.set('textAlign', 'left'); o.initDimensions && o.initDimensions(); o.setCoords(); } }); break;
      case 'align-center-text': objs.forEach(function (o) { if (isText(o)) { o.set('textAlign', 'center'); o.initDimensions && o.initDimensions(); o.setCoords(); } }); break;
      case 'align-right-text': objs.forEach(function (o) { if (isText(o)) { o.set('textAlign', 'right'); o.initDimensions && o.initDimensions(); o.setCoords(); } }); break;
      case 'no-text-bg': objs.forEach(function (o) { if (isText(o)) o.set('textBackgroundColor', ''); o.setCoords(); }); break;
      case 'replace-photo': S.replaceTarget = obj; el.photoReplaceInput.click(); return;
      case 'select-none': S.canvas.discardActiveObject(); S.canvas.requestRenderAll(); renderProps(); return;
      default: return;
    }
    if (dx || dy) {
      objs.forEach(function (o) { o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); });
      if (isMulti) { obj.setCoords(); }
    }
    if (act === 'front' || act === 'forward' || act === 'backward' || act === 'back') {
      /* stacking order changed — keep selection */
      S.canvas.requestRenderAll();
    }
    S.canvas.requestRenderAll();
    pushHistory(); scheduleAutosave(); scheduleThumbs(); renderProps();
  }

  /* ---------- 텍스트/도형 추가 ---------- */
  function centerPoint() {
    var W = S.doc.width, H = S.doc.height;
    S.stagger = (S.stagger + 1) % 5;
    var off = (S.stagger - 2) * 18;
    return { x: W / 2 + off, y: H / 2 + off };
  }
  function addTextPreset(kind) {
    var W = S.doc.width, H = S.doc.height, m = Math.min(W, H);
    var p = centerPoint();
    var o;
    if (kind === 'title') {
      o = new fabric.Textbox('제목을 입력하세요', { left: p.x, top: p.y, width: Math.min(W * 0.72, 760), fontFamily: 'Noto Sans KR', fontSize: Math.max(34, Math.round(m * 0.085)), fontWeight: 900, fill: '#0f172a', textAlign: 'center', lineHeight: 1.15 });
    } else if (kind === 'subtitle') {
      o = new fabric.Textbox('부제목을 입력하세요', { left: p.x, top: p.y, width: Math.min(W * 0.62, 600), fontFamily: 'Noto Sans KR', fontSize: Math.max(24, Math.round(m * 0.05)), fontWeight: 700, fill: '#334155', textAlign: 'center', lineHeight: 1.25 });
    } else if (kind === 'body') {
      o = new fabric.Textbox('본문 내용을 입력하세요.\n줄을 바꿔가며 자유롭게 작성해 보세요.', { left: p.x, top: p.y, width: Math.min(W * 0.56, 540), fontFamily: 'Pretendard Variable', fontSize: Math.max(18, Math.round(m * 0.036)), fontWeight: '400', fill: '#475569', textAlign: 'left', lineHeight: 1.45 });
    } else if (kind === 'price') {
      o = new fabric.Textbox('29,900원', { left: p.x, top: p.y, width: Math.min(W * 0.5, 460), fontFamily: 'Black Han Sans', fontSize: Math.max(40, Math.round(m * 0.085)), fill: '#ffffff', textBackgroundColor: '#e11d48', textAlign: 'center', lineHeight: 1.1 });
    } else {
      o = new fabric.Textbox('강조 태그', { left: p.x, top: p.y, width: Math.min(W * 0.3, 300), fontFamily: 'Pretendard Variable', fontSize: Math.max(22, Math.round(m * 0.04)), fontWeight: '800', fill: '#ffffff', textBackgroundColor: '#6d28d9', textAlign: 'center', lineHeight: 1.2 });
    }
    o.set({ clType: 'text', id: uid('t') });
    addObject(o);
  }

  function addShape(kind) {
    var W = S.doc.width, H = S.doc.height, b = Math.min(W, H);
    var p = centerPoint();
    var o;
    switch (kind) {
      case 'rect':
        o = new fabric.Rect({ left: p.x, top: p.y, width: Math.round(b * 0.34), height: Math.round(b * 0.22), fill: '#6d28d9', rx: 0, ry: 0 }); break;
      case 'roundRect':
        o = new fabric.Rect({ left: p.x, top: p.y, width: Math.round(b * 0.34), height: Math.round(b * 0.22), fill: '#f59e0b', rx: Math.round(b * 0.04), ry: Math.round(b * 0.04) }); break;
      case 'ellipse':
        o = new fabric.Ellipse({ left: p.x, top: p.y, rx: Math.round(b * 0.16), ry: Math.round(b * 0.16), fill: '#0ea5e9' }); break;
      case 'triangle':
        o = new fabric.Triangle({ left: p.x, top: p.y, width: Math.round(b * 0.3), height: Math.round(b * 0.26), fill: '#ef4444' }); break;
      case 'line':
        o = new fabric.Line([p.x - b * 0.2, p.y, p.x + b * 0.2, p.y], { stroke: '#0f172a', strokeWidth: 6, strokeLineCap: 'round' }); break;
      case 'arrow':
        o = new fabric.Path(T.D.ARROW, { left: p.x, top: p.y, fill: '#10b981', scaleX: b * 0.004, scaleY: b * 0.004 }); break;
      case 'callout':
        o = new fabric.Path(T.D.CALLOUT, { left: p.x, top: p.y, fill: '#ffffff', stroke: '#0f172a', strokeWidth: 5, strokeUniform: true, scaleX: b * 0.004, scaleY: b * 0.004, strokeLineJoin: 'round' }); break;
      case 'star':
        o = new fabric.Path(T.D.STAR, { left: p.x, top: p.y, fill: '#facc15', stroke: '#b45309', strokeWidth: 3, strokeUniform: true, scaleX: b * 0.004, scaleY: b * 0.004 }); break;
      case 'seal':
        o = new fabric.Path(T.D.SEAL, { left: p.x, top: p.y, fill: '#ef4444', scaleX: b * 0.004, scaleY: b * 0.004 }); break;
      case 'frame':
        o = new fabric.Path(T.D.FRAME, { left: p.x, top: p.y, fill: '', stroke: '#0f172a', strokeWidth: 8, strokeUniform: true, strokeLineCap: 'square', scaleX: b * 0.0055, scaleY: b * 0.0045 }); break;
      default: return;
    }
    o.set({ clType: 'shape', id: uid('s') });
    addObject(o);
  }

  /* ---------- 사진 ---------- */
  function handlePhotoFile(file) {
    if (!file) return;
    var okTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (okTypes.indexOf(file.type) < 0) { UI.toast('JPG·PNG·WEBP 이미지만 업로드할 수 있습니다', 'error'); return; }
    if (file.size > cfg.maxPhotoMB * 1024 * 1024) { UI.toast(cfg.maxPhotoMB + 'MB 이하의 사진만 업로드할 수 있습니다', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function () { addPhotoFromDataURL(reader.result, file.name); };
    reader.onerror = function () { UI.toast('사진을 읽지 못했습니다', 'error'); };
    reader.readAsDataURL(file);
  }

  function addPhotoFromDataURL(dataUrl, name) {
    fabric.Image.fromURL(dataUrl, function (img) {
      if (!img || !img.width) { UI.toast('사진을 불러오지 못했습니다', 'error'); return; }
      var W = S.doc.width, H = S.doc.height;
      var active = S.canvas.getActiveObject();
      var target = (active && active.clType === 'placeholder') ? active.getBoundingRect(true, true) : null;
      var maxW, maxH, cx, cy;
      if (target) {
        maxW = Math.max(40, target.width - 30); maxH = Math.max(40, target.height - 30);
        cx = target.left + target.width / 2; cy = target.top + target.height / 2;
      } else {
        maxW = W * 0.55; maxH = H * 0.55; cx = W / 2; cy = H / 2;
      }
      var scale = Math.min(maxW / img.width, maxH / img.height);
      img.set({ left: cx, top: cy, scaleX: scale, scaleY: scale, clType: 'image', id: uid('img'), clName: name || '사진' });
      img.setCoords();
      addObject(img);
      UI.toast('사진을 추가했습니다 · 브라우저에서만 처리됩니다');
    }, { crossOrigin: null });
  }

  function replacePhoto(oldObj, file) {
    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) < 0) { UI.toast('JPG·PNG·WEBP 이미지만 가능합니다', 'error'); return; }
    if (file.size > cfg.maxPhotoMB * 1024 * 1024) { UI.toast(cfg.maxPhotoMB + 'MB 이하의 사진만 업로드할 수 있습니다', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      fabric.Image.fromURL(reader.result, function (img) {
        var oldW = oldObj.width * oldObj.scaleX, oldH = oldObj.height * oldObj.scaleY;
        var scale = Math.min(oldW / img.width, oldH / img.height);
        var o = { left: oldObj.left, top: oldObj.top, scaleX: scale, scaleY: scale, angle: oldObj.angle, flipX: oldObj.flipX, flipY: oldObj.flipY, opacity: oldObj.opacity, clType: 'image', id: uid('img'), clName: file.name };
        S.canvas.remove(oldObj);
        img.set(o);
        addObject(img);
        UI.toast('사진을 교체했습니다');
      });
      S.replaceTarget = null;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- 왼쪽 도구 패널 ---------- */
  function svgIcon(kind) {
    var s = '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">';
    switch (kind) {
      case 'rect': return s + '<rect x="4" y="6" width="22" height="18" rx="1.5" fill="#6d28d9"/></svg>';
      case 'roundRect': return s + '<rect x="4" y="6" width="22" height="18" rx="6" fill="#f59e0b"/></svg>';
      case 'ellipse': return s + '<ellipse cx="15" cy="15" rx="11" ry="9" fill="#0ea5e9"/></svg>';
      case 'triangle': return s + '<polygon points="15,4 27,25 3,25" fill="#ef4444"/></svg>';
      case 'line': return s + '<line x1="4" y1="24" x2="26" y2="6" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'arrow': return s + '<path d="M3 12h12V5l12 10-12 10v-7H3z" fill="#10b981"/></svg>';
      case 'callout': return s + '<path d="M6 5h18a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H15l-6 6 1-6H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#fff" stroke="#0f172a" stroke-width="2"/></svg>';
      case 'star': return s + '<polygon points="15,3 18.5,11 27,12 20.5,18 22.5,26 15,21.5 7.5,26 9.5,18 3,12 11.5,11" fill="#facc15" stroke="#b45309"/></svg>';
      case 'seal': return s + '<polygon points="' + T.sealD(12, 14, 11.5).split(' ').map(function (p) { var a = p.split(','); return a.length === 2 ? (4.5 + parseFloat(a[0]) * 0.21).toFixed(1) + ',' + (4.5 + parseFloat(a[1]) * 0.21).toFixed(1) : ''; }).join(' ') + '" fill="#ef4444"/></svg>';
      case 'frame': return s + '<path d="M4 11V4h7M19 4h7v7M26 19v7h-7M11 26H4v-7" fill="none" stroke="#0f172a" stroke-width="2.4"/></svg>';
    }
    return s + '</svg>';
  }

  function swatchGrid(colors, prop) {
    return '<div class="swatch-grid">' + colors.map(function (c) {
      return '<button type="button" class="swatch" style="background:' + c + '" data-swatch="' + prop + '" data-value="' + c + '" title="' + c + '" aria-label="색상 ' + c + '"></button>';
    }).join('') + '</div>';
  }
  function gradientGrid() {
    return '<div class="grad-grid">' + cfg.gradients.map(function (g, i) {
      var css = 'linear-gradient(' + g.angle + 'deg, ' + g.stops.join(', ') + ')';
      return '<button type="button" class="grad-item" style="background:' + css + '" data-bg-grad="' + i + '" aria-label="그라데이션 ' + g.name + '"><span>' + g.name + '</span></button>';
    }).join('') + '</div>';
  }
  function currentBg() { return S.doc ? S.doc.slides[S.active].bg : { type: 'solid', color: '#ffffff' }; }

  function toolTemplateHTML() {
    var tpls = T.registry.filter(function (t) { return t.category === S.doc.category; });
    var html = '<p class="tool-desc">현재 카테고리 템플릿을 바로 적용합니다. 기존 내용은 덮어써집니다.</p><div class="tpl-mini-list">';
    html += tpls.map(function (t) {
      return '<button type="button" class="tpl-mini" data-tpl="' + t.id + '"><img data-prev="' + t.id + '" alt=""><span class="tpl-mini-body"><strong>' + esc(t.name) + '</strong><small>' + esc(t.sizeLabel) + '</small></span></button>';
    }).join('');
    html += '</div>';
    return html;
  }

  function toolTextHTML() {
    return '<p class="tool-desc">클릭하면 캔버스 가운데에 추가됩니다. 두 번 클릭해 바로 고쳐 쓰세요.</p>' +
      '<div class="tool-btn-grid">' +
      '<button type="button" class="tool-item" data-addtext="title"><span style="font-size:22px;font-weight:900">제목</span>큰 제목</button>' +
      '<button type="button" class="tool-item" data-addtext="subtitle"><span style="font-size:18px;font-weight:700">부제목</span>부제목</button>' +
      '<button type="button" class="tool-item" data-addtext="body"><span style="font-size:15px">본문</span>본문 텍스트</button>' +
      '<button type="button" class="tool-item" data-addtext="price"><span style="font-family:\'Black Han Sans\',sans-serif;font-size:20px;color:#e11d48">29,900원</span>가격 배지</button>' +
      '<button type="button" class="tool-item wide" data-addtext="tag"><span style="background:#6d28d9;color:#fff;font-size:13px;font-weight:800;padding:3px 10px;border-radius:6px">강조 태그</span>강조 태그 배지</button>' +
      '</div>';
  }

  function toolShapeHTML() {
    var list = [
      ['rect', '사각형'], ['roundRect', '둥근 사각형'], ['ellipse', '원'], ['triangle', '삼각형'], ['line', '선'], ['arrow', '화살표'],
      ['callout', '말풍선'], ['star', '별'], ['seal', '할인 배지'], ['frame', '프레임']
    ];
    return '<p class="tool-desc">도형과 배지를 눌러 추가한 뒤, 오른쪽 속성에서 색·테두리·불투명도를 바꿀 수 있어요.</p>' +
      '<div class="tool-btn-grid three">' + list.map(function (s) {
        return '<button type="button" class="tool-item" data-shape="' + s[0] + '">' + svgIcon(s[0]) + s[1] + '</button>';
      }).join('') + '</div>';
  }

  function toolPhotoHTML() {
    return '<p class="tool-desc">내 사진을 올려 템플릿의 사진 자리에 넣어 보세요. 사진 자리 표시자를 먼저 선택한 뒤 업로드하면 그 크기에 맞게 들어갑니다.</p>' +
      '<div class="dropzone" id="photoDrop"><div class="dz-ico">🖼️</div><p>사진을 여기로 끌어다 놓거나<br>아래 버튼으로 선택하세요</p>' +
      '<button type="button" class="btn btn-primary btn-sm" data-act="pick-photo">내 사진 선택</button></div>' +
      '<div class="local-note"><span>🔒</span><span>JPG · PNG · WEBP · 최대 ' + cfg.maxPhotoMB + 'MB<br>사진은 서버로 전송되지 않고 브라우저에서만 처리됩니다.</span></div>' +
      virtualModelToolHTML();
  }

  /* v1.0.1 — 사진/소재 패널의 「가상 모델 컷 (초상권 0원)」 그룹: 클릭 한 번으로 캔버스에 삽입 */
  function virtualModelToolHTML() {
    var VM = window.CLVModel;
    var list = (VM && VM.cuts) ? VM.cuts() : [];
    if (!list.length) return '';
    var tiles = list.map(function (c) {
      return '<button type="button" class="vm-tile" data-vmodel="' + esc(c.id) + '" title="' + esc(c.title + ' — ' + c.persona) + '">' +
        '<img src="' + esc(VM.thumbUrl(c)) + '" alt="" width="256" height="256" loading="lazy">' +
        '<span class="vm-tile-body"><strong>' + esc(c.short || c.title) + '</strong><small>' + esc(c.use_for || c.persona || '') + '</small></span></button>';
    }).join('');
    return '<div class="tool-section-title vm-tool-title">가상 모델 컷 <span class="vm-free-tag">초상권 0원</span></div>' +
      '<p class="vm-tool-desc">AI 생성 가상 모델 컷 4종 — 누르면 캔버스에 바로 삽입됩니다. 크기·위치·레이어는 자유롭게 조절하세요.</p>' +
      '<div class="vm-tool-grid">' + tiles + '</div>' +
      '<p class="vm-ai-note">✦ AI 생성 가상 모델 · 실존 인물 아님 · 결과물에 「AI 생성 가상 모델」 표기 권장</p>';
  }

  /* 가상 모델 컷 삽입 — 정사각에 가까운 캔버스는 꽉 채우는 배경(cover), 아니면 안에 맞춤(contain) */
  function insertVirtualModel(cutId) {
    var VM = window.CLVModel;
    var cut = VM && VM.getCut ? VM.getCut(cutId) : null;
    var imgEl = VM && VM.getElement ? VM.getElement(cutId) : null;
    if (!cut) { UI.toast('가상 모델 컷을 찾을 수 없습니다', 'error'); return; }
    if (!imgEl) { UI.toast('가상 모델 컷 이미지를 아직 불러오지 못했습니다. 잠시 후 다시 시도해 주세요', 'error'); return; }
    var W = S.doc.width, H = S.doc.height, ratio = W / H;
    var cover = (ratio >= 0.8 && ratio <= 1.25);
    /* 정사각(cover): 꽉 채우기 / 그 외(contain): 짧은 변에 맞춤 — width/height 직접 지정(직렬화 반올림 없음) */
    var size = cover ? Math.max(W, H) : Math.min(W, H);
    var im = new fabric.Image(imgEl, { left: W / 2, top: H / 2, originX: 'center', originY: 'center', angle: 0, width: size, height: size });
    im.set({ scaleX: 1, scaleY: 1, clType: 'image', id: uid('img'), clName: '가상 모델 컷 · ' + (cut.short || cut.title) });
    im.setCoords();
    addObject(im);
    im.sendToBack();
    S.canvas.requestRenderAll();
    pushHistory(); scheduleAutosave(); renderProps();
    UI.toast('가상 모델 컷 「' + (cut.short || cut.title) + '」을(를) 추가했습니다 — 상품 사진은 「내 사진 선택」으로 올려 겹쳐 보세요');
  }

  function toolBgHTML() {
    var bg = currentBg();
    var colorVal = bg.type === 'solid' ? (U.toHex6(bg.color) ? '#' + U.toHex6(bg.color) : '#ffffff') : '#ffffff';
    var html = '<p class="tool-desc">배경을 바꾸면 현재 슬라이드에 바로 적용됩니다.</p>';
    html += '<div class="color-row"><label for="bgColorInput">단색 직접 선택</label><input type="color" id="bgColorInput" value="' + colorVal + '"></div>';
    html += '<div class="tool-section-title">추천 팔레트</div>' + swatchGrid(cfg.palette, 'bg');
    html += '<div class="tool-section-title">파스텔</div>' + swatchGrid(cfg.pastels, 'bg');
    html += '<div class="tool-section-title">다크</div>' + swatchGrid(cfg.darks, 'bg');
    html += '<div class="tool-section-title">추천 그라데이션</div>' + gradientGrid();
    return html;
  }

  function renderToolPanel() {
    if (!S.doc) return;
    var tabs = el.toolTabs.querySelectorAll('button');
    Array.prototype.forEach.call(tabs, function (b) { b.classList.toggle('active', b.getAttribute('data-tool') === S.toolTab); });
    var html = '';
    if (S.toolTab === 'template') html = toolTemplateHTML();
    else if (S.toolTab === 'text') html = toolTextHTML();
    else if (S.toolTab === 'shape') html = toolShapeHTML();
    else if (S.toolTab === 'photo') html = toolPhotoHTML();
    else if (S.toolTab === 'bg') html = toolBgHTML();
    el.toolContent.innerHTML = html;
    el.toolSheetTitle.textContent = ({ template: '템플릿', text: '텍스트', shape: '도형·배지', photo: '사진', bg: '배경' })[S.toolTab] || '도구';
    if (S.toolTab === 'template') fillTemplatePreviews(el.toolContent);
    Array.prototype.forEach.call(el.mobileDock.querySelectorAll('button'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-dock') === S.toolTab && el.toolPanel.classList.contains('open'));
    });
  }

  function getPreview(tplId, targetW) {
    var key = tplId + '@' + targetW;
    if (!previewCache[key]) {
      try {
        var doc = T.buildTemplateDoc(tplId);
        previewCache[key] = EX.renderThumb(doc.slides[0], doc.width, doc.height, targetW).catch(function () { return ''; });
      } catch (e) { previewCache[key] = Promise.resolve(''); }
    }
    return previewCache[key];
  }
  function getTemplatePreview(tplId, targetW) { return getPreview(tplId, targetW || 380); }
  function fillTemplatePreviews(container) {
    var imgs = container.querySelectorAll('img[data-prev]');
    Array.prototype.forEach.call(imgs, function (img) {
      var id = img.getAttribute('data-prev');
      var w = img.closest('.tpl-mini') ? 220 : 380;
      getPreview(id, w).then(function (url) { if (url) img.src = url; });
    });
  }

  function onToolClick(e) {
    var t = e.target;
    var addText = t.closest('[data-addtext]');
    if (addText) { addTextPreset(addText.getAttribute('data-addtext')); if (isMobile()) closeSheets(); return; }
    var shape = t.closest('[data-shape]');
    if (shape) { addShape(shape.getAttribute('data-shape')); if (isMobile()) closeSheets(); return; }
    var tpl = t.closest('[data-tpl]');
    if (tpl) { confirmApplyTemplate(tpl.getAttribute('data-tpl')); return; }
    var act = t.closest('[data-act]');
    if (act && act.getAttribute('data-act') === 'pick-photo') { el.photoFileInput.click(); return; }
    var vmTile = t.closest('[data-vmodel]');
    if (vmTile) { insertVirtualModel(vmTile.getAttribute('data-vmodel')); if (isMobile()) closeSheets(); return; }
    var sw = t.closest('[data-swatch]');
    if (sw) {
      if (sw.getAttribute('data-swatch') === 'bg') { setBg({ type: 'solid', color: sw.getAttribute('data-value') }); markBgButtons(sw); }
      return;
    }
    var gr = t.closest('[data-bg-grad]');
    if (gr) {
      var g = cfg.gradients[parseInt(gr.getAttribute('data-bg-grad'), 10)];
      if (g) { setBg({ type: 'gradient', angle: g.angle, stops: [{ offset: 0, color: g.stops[0] }, { offset: 1, color: g.stops[1] }] }); markBgButtons(gr); }
      return;
    }
  }
  function markBgButtons(activeEl) {
    var all = el.toolContent.querySelectorAll('.swatch.active, .grad-item.active');
    Array.prototype.forEach.call(all, function (x) { x.classList.remove('active'); });
    if (activeEl) activeEl.classList.add('active');
  }
  function onToolChange(e) {
    var t = e.target;
    if (t.id === 'bgColorInput') { setBg({ type: 'solid', color: t.value }); }
  }
  function setBg(bg) {
    if (!S.doc) return;
    S.doc.slides[S.active].bg = bg;
    applyBg(bg);
    S.canvas.requestRenderAll();
    markChange();
    scheduleStripThumbs();
    if (S.canvas.getActiveObject()) renderProps(); else renderProps();
  }

  function confirmApplyTemplate(tplId) {
    var tpl = null;
    for (var i = 0; i < T.registry.length; i++) if (T.registry[i].id === tplId) tpl = T.registry[i];
    if (!tpl) return;
    var hasContent = S.canvas.getObjects().length > 0 || S.doc.slides.length > 1 || !!S.doc.templateId;
    if (!hasContent) { applyTemplate(tplId); return; }
    UI.confirm({ title: '템플릿 적용', message: '「' + tpl.name + '」 템플릿을 적용하면 현재 작업 내용이 템플릿으로 바뀝니다. 계속할까요?', okLabel: '적용하기', cancelLabel: '취소' }).then(function (ok) {
      if (ok) applyTemplate(tplId);
    });
  }

  function applyTemplate(tplId) {
    var tpl = null;
    for (var i = 0; i < T.registry.length; i++) if (T.registry[i].id === tplId) tpl = T.registry[i];
    if (!tpl) return Promise.resolve();
    var doc = T.buildTemplateDoc(tplId);
    var curTitle = (el.docTitle.value || '').trim();
    var keepCustom = curTitle && curTitle !== '제목 없는 작업물' && curTitle.indexOf('새 ') !== 0 && !T.registry.some(function (r) { return r.name === curTitle; });
    S.doc.slides = doc.slides; S.doc.width = doc.width; S.doc.height = doc.height;
    S.doc.mode = doc.mode; S.doc.category = doc.category; S.doc.templateId = doc.templateId;
    if (!keepCustom) { S.doc.title = tpl.name; el.docTitle.value = tpl.name; }
    S.active = 0;
    previewCache = previewCache; // keep previews
    return loadActiveSlide().then(function () {
      renderSlideBar();
      fitZoomToScreen();
      resetHistory();
      renderToolPanel();
      renderProps();
      scheduleAutosave();
      scheduleStripThumbs();
      UI.toast('「' + tpl.name + '」 템플릿을 적용했습니다');
    });
  }

  /* ---------- 슬라이드 (PPT 모드) ---------- */
  function renderSlideBar() {
    var isSlides = S.doc && S.doc.mode === 'slides';
    el.slideBar.classList.toggle('hidden', !isSlides);
    if (!isSlides) return;
    var html = S.doc.slides.map(function (s, i) {
      return '<button type="button" class="slide-thumb' + (i === S.active ? ' active' : '') + '" data-i="' + i + '" aria-label="슬라이드 ' + (i + 1) + '"><img data-strip="' + i + '" alt=""><span class="num">' + (i + 1) + '</span></button>';
    }).join('');
    el.slideStrip.innerHTML = html;
    updateSlideOps();
    renderStripThumbs();
  }
  function updateStripActive() {
    if (!S.doc || S.doc.mode !== 'slides') return;
    Array.prototype.forEach.call(el.slideStrip.querySelectorAll('.slide-thumb'), function (t) {
      t.classList.toggle('active', parseInt(t.getAttribute('data-i'), 10) === S.active);
    });
  }
  function updateSlideOps() {
    var n = S.doc.slides.length;
    el.btnSlideDel.disabled = n <= 1;
    el.btnSlideLeft.disabled = S.active <= 0;
    el.btnSlideRight.disabled = S.active >= n - 1;
  }
  function renderStripThumbs() {
    if (!S.doc || S.doc.mode !== 'slides') return;
    var thumbs = el.slideStrip.querySelectorAll('img[data-strip]');
    var chain = Promise.resolve();
    Array.prototype.forEach.call(thumbs, function (img) {
      var i = parseInt(img.getAttribute('data-strip'), 10);
      chain = chain.then(function () {
        if (!S.doc) return;
        return EX.renderThumb(S.doc.slides[i], S.doc.width, S.doc.height, 236).then(function (url) { if (url) img.src = url; }).catch(function () {});
      });
    });
  }
  function updateStripActiveThumb() {
    if (!S.doc || S.doc.mode !== 'slides') return;
    var img = el.slideStrip.querySelector('img[data-strip="' + S.active + '"]');
    if (!img) return;
    EX.renderThumb(S.doc.slides[S.active], S.doc.width, S.doc.height, 236).then(function (url) { if (url) img.src = url; }).catch(function () {});
  }
  function switchSlide(i) {
    if (!S.doc || S.doc.mode !== 'slides' || i < 0 || i >= S.doc.slides.length || i === S.active) return;
    commitPendingHistory();
    syncCurrentSlide();
    S.active = i;
    loadActiveSlide().then(function () {
      updateSlideOps();
      pushHistory();
      scheduleAutosave();
    });
  }
  function addSlide() {
    if (!S.doc.mode || S.doc.mode !== 'slides') return;
    commitPendingHistory();
    syncCurrentSlide();
    var bg = currentBg().type === 'solid' ? { type: 'solid', color: currentBg().color } : { type: 'gradient', angle: currentBg().angle, stops: currentBg().stops };
    S.doc.slides.splice(S.active + 1, 0, { bg: bg, objects: [] });
    S.active = S.active + 1;
    loadActiveSlide().then(function () { renderSlideBar(); fitZoomToScreen(); pushHistory(); scheduleAutosave(); });
  }
  function duplicateSlide() {
    if (!S.doc.mode || S.doc.mode !== 'slides') return;
    commitPendingHistory();
    syncCurrentSlide();
    var copy = JSON.parse(JSON.stringify(S.doc.slides[S.active]));
    copy.objects.forEach(function (o) { o.id = uid('o'); });
    S.doc.slides.splice(S.active + 1, 0, copy);
    S.active = S.active + 1;
    loadActiveSlide().then(function () { renderSlideBar(); pushHistory(); scheduleAutosave(); });
  }
  function deleteSlide() {
    if (!S.doc || S.doc.mode !== 'slides') return;
    if (S.doc.slides.length <= 1) { UI.toast('슬라이드는 최소 1장 이상이어야 합니다', 'warn'); return; }
    commitPendingHistory();
    S.doc.slides.splice(S.active, 1);
    S.active = Math.max(0, Math.min(S.active, S.doc.slides.length - 1));
    loadActiveSlide().then(function () { renderSlideBar(); pushHistory(); scheduleAutosave(); });
  }
  function moveSlide(dir) {
    if (!S.doc || S.doc.mode !== 'slides') return;
    var j = S.active + dir;
    if (j < 0 || j >= S.doc.slides.length) return;
    commitPendingHistory();
    syncCurrentSlide();
    var tmp = S.doc.slides[S.active];
    S.doc.slides[S.active] = S.doc.slides[j];
    S.doc.slides[j] = tmp;
    S.active = j;
    loadActiveSlide().then(function () { renderSlideBar(); pushHistory(); scheduleAutosave(); });
  }

  /* ---------- 속성 패널 ---------- */
  function colorSwatchRow(prop, colors) {
    return '<div class="swatch-grid" style="margin-top:6px;grid-template-columns:repeat(6,1fr)">' + colors.map(function (c) {
      return '<button type="button" class="swatch" style="background:' + c + '" data-swatch="' + prop + '" data-value="' + c + '" aria-label="색상 ' + c + '"></button>';
    }).join('') + '</div>';
  }
  function commonHTML() {
    return '<div class="prop-group">' +
      '<span class="prop-label">정렬</span>' +
      '<div class="btn-grid">' +
      '<button type="button" class="chip-btn" data-act="align-center">가로 중앙</button>' +
      '<button type="button" class="chip-btn" data-act="align-middle">세로 중앙</button>' +
      '<button type="button" class="chip-btn" data-act="align-left">왼쪽</button>' +
      '<button type="button" class="chip-btn" data-act="align-right">오른쪽</button>' +
      '<button type="button" class="chip-btn" data-act="align-top">위</button>' +
      '<button type="button" class="chip-btn" data-act="align-bottom">아래</button>' +
      '</div>' +
      '<span class="prop-label" style="margin-top:12px">레이어 순서</span>' +
      '<div class="btn-grid">' +
      '<button type="button" class="chip-btn" data-act="front">맨 앞으로</button>' +
      '<button type="button" class="chip-btn" data-act="forward">앞으로</button>' +
      '<button type="button" class="chip-btn" data-act="backward">뒤로</button>' +
      '<button type="button" class="chip-btn" data-act="back">맨 뒤로</button>' +
      '</div>' +
      '<div class="btn-grid two" style="margin-top:10px">' +
      '<button type="button" class="chip-btn" data-act="duplicate">복제</button>' +
      '<button type="button" class="chip-btn danger" data-act="delete">삭제</button>' +
      '</div>' +
      '</div>';
  }
  function opacityHTML(o) {
    return '<div class="field"><label>불투명도</label><input type="range" min="0.1" max="1" step="0.05" value="' + (o.opacity == null ? 1 : o.opacity) + '" data-prop="opacity"><span class="val">' + Math.round((o.opacity == null ? 1 : o.opacity) * 100) + '%</span></div>';
  }
  function flipLockHTML(o) {
    return '<div class="btn-grid" style="margin-bottom:8px">' +
      '<button type="button" class="chip-btn" data-act="flip-h">좌우 뒤집기</button>' +
      '<button type="button" class="chip-btn" data-act="flip-v">상하 뒤집기</button>' +
      '<button type="button" class="chip-btn" data-act="lock">' + (o.locked ? '🔓 잠금 해제' : '🔒 잠금') + '</button>' +
      '</div>';
  }
  function colorField(label, prop, value) {
    var hex = U.toHex6(value) ? '#' + U.toHex6(value) : '#000000';
    return '<div class="field"><label>' + label + '</label><input type="color" value="' + hex + '" data-prop="' + prop + '"></div>';
  }

  function propsCanvasHTML() {
    var bg = currentBg();
    var presetOpts = Object.keys(cfg.sizes).map(function (k) { var s = cfg.sizes[k]; return '<option value="' + k + '"' + (s.w === S.doc.width && s.h === S.doc.height ? ' selected' : '') + '>' + esc(s.label) + ' (' + s.w + '×' + s.h + ')</option>'; }).join('');
    return '<div class="prop-group">' +
      '<h4 class="prop-title">캔버스 설정</h4>' +
      '<span class="prop-label">캔버스 크기 (px)</span>' +
      '<div class="field inline-size"><input type="number" id="docWInput" min="100" max="5000" value="' + S.doc.width + '" aria-label="가로 px"><span>×</span><input type="number" id="docHInput" min="100" max="5000" value="' + S.doc.height + '" aria-label="세로 px"><button type="button" class="chip-btn" data-act="apply-size">적용</button></div>' +
      '<div class="field"><label>규격</label><select id="presetSizeSelect">' + presetOpts + '</select></div>' +
      '</div>' +
      '<div class="prop-group">' +
      '<span class="prop-label">배경</span>' +
      '<div class="color-row"><label>단색</label><input type="color" value="' + (bg.type === 'solid' && U.toHex6(bg.color) ? '#' + U.toHex6(bg.color) : '#ffffff') + '" data-prop="bgColor"></div>' +
      '<div class="grad-grid" style="margin-top:10px">' + cfg.gradients.map(function (g, i) {
        var css = 'linear-gradient(' + g.angle + 'deg, ' + g.stops.join(', ') + ')';
        return '<button type="button" class="grad-item" style="background:' + css + '" data-bg-grad="' + i + '" aria-label="그라데이션 ' + g.name + '"><span>' + g.name + '</span></button>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="prop-group">' +
      '<span class="prop-label">팁</span>' +
      '<p class="prop-empty">객체를 선택하면 글꼴·색·정렬을 바꿀 수 있어요.</p>' +
      '<ul class="tips-list"><li>두 번 클릭: 글자 편집</li><li>드래그: 이동 (가운데에 가까우면 자동 스냅)</li><li>Ctrl+Z / Ctrl+Y: 실행 취소·다시 실행</li><li>Ctrl+C / Ctrl+V: 복사·붙여넣기</li><li>Delete: 선택 삭제</li></ul>' +
      '</div>';
  }

  function propsTextHTML(o) {
    var famOpts = cfg.fonts.map(function (f) { return '<option value="' + esc(f.family) + '"' + (o.fontFamily === f.family ? ' selected' : '') + '>' + esc(f.label) + '</option>'; }).join('');
    var bold = isBoldWeight(o.fontWeight);
    var fs = Math.round(o.fontSize || 32);
    return '<div class="prop-group">' +
      '<h4 class="prop-title">텍스트 <span class="type-badge">글자</span></h4>' +
      '<span class="prop-label">내용</span>' +
      '<div class="field"><textarea data-prop="text" rows="2" aria-label="텍스트 내용">' + esc(o.text || '') + '</textarea></div>' +
      '<div class="field"><label>글꼴</label><select data-prop="fontFamily">' + famOpts + '</select></div>' +
      '<div class="field"><label>크기</label><input type="number" data-prop="fontSize" min="8" max="500" value="' + fs + '"><div class="seg">' +
      '<button type="button" class="' + (bold ? 'active' : '') + '" data-act="bold" title="굵게"><b>B</b></button>' +
      '<button type="button" class="' + (o.fontStyle === 'italic' ? 'active' : '') + '" data-act="italic" title="기울임"><i>I</i></button>' +
      '<button type="button" class="' + (o.underline ? 'active' : '') + '" data-act="underline" title="밑줄"><u>U</u></button>' +
      '</div></div>' +
      '<div class="field"><label>글자색</label><input type="color" value="' + (U.toHex6(o.fill) ? '#' + U.toHex6(o.fill) : '#0f172a') + '" data-prop="fill"></div>' +
      colorSwatchRow('fill', cfg.textColors) +
      '<div class="field" style="margin-top:10px"><label>정렬</label><div class="seg">' +
      '<button type="button" class="' + (o.textAlign === 'left' ? 'active' : '') + '" data-act="align-left-text">≡</button>' +
      '<button type="button" class="' + (o.textAlign === 'center' ? 'active' : '') + '" data-act="align-center-text">≡</button>' +
      '<button type="button" class="' + (o.textAlign === 'right' ? 'active' : '') + '" data-act="align-right-text">≡</button>' +
      '</div></div>' +
      '</div>' +
      '<div class="prop-group">' +
      '<div class="field"><label>행간</label><input type="range" min="0.8" max="2.4" step="0.05" value="' + (o.lineHeight || 1.2) + '" data-prop="lineHeight"><span class="val">' + (o.lineHeight || 1.2) + '</span></div>' +
      '<div class="field"><label>자간</label><input type="range" min="-40" max="400" step="10" value="' + (o.charSpacing || 0) + '" data-prop="charSpacing"><span class="val">' + (o.charSpacing || 0) + '</span></div>' +
      opacityHTML(o) +
      '</div>' +
      '<div class="prop-group">' +
      '<div class="field"><label>텍스트 배경</label><input type="color" value="' + (U.toHex6(o.textBackgroundColor) ? '#' + U.toHex6(o.textBackgroundColor) : '#6d28d9') + '" data-prop="textBackgroundColor"><button type="button" class="chip-btn" data-act="no-text-bg">없음</button></div>' +
      '<div class="field"><label>그림자</label><input type="checkbox" data-prop="shadow"' + (o.shadow ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:#6d28d9"><span style="font-size:12.5px;color:#64748b">글자 그림자 켜기</span></div>' +
      '</div>' + commonHTML();
  }

  function typeName(t) {
    return ({ rect: '사각형', ellipse: '원', triangle: '삼각형', line: '선', path: '벡터 도형', textbox: '텍스트', image: '사진' })[t] || '도형';
  }

  function propsShapeHTML(o) {
    var isLine = o.type === 'line';
    var html = '<div class="prop-group">' +
      '<h4 class="prop-title">' + (isLine ? '선' : '도형') + ' <span class="type-badge">' + esc(o.clType === 'placeholder' ? '사진 자리' : typeName(o.type)) + '</span></h4>';
    if (!isLine) {
      html += '<div class="field"><label>채우기색</label><input type="color" value="' + (U.toHex6(o.fill) ? '#' + U.toHex6(o.fill) : '#6d28d9') + '" data-prop="fill"></div>' + colorSwatchRow('fill', cfg.palette.slice(9, 33));
    }
    html += '<div class="field" style="margin-top:8px"><label>테두리색</label><input type="color" value="' + (U.toHex6(o.stroke) ? '#' + U.toHex6(o.stroke) : '#0f172a') + '" data-prop="stroke"></div>';
    html += '<div class="field"><label>테두리 두께</label><input type="range" min="0" max="40" step="1" value="' + (o.strokeWidth || 0) + '" data-prop="strokeWidth"><span class="val">' + (o.strokeWidth || 0) + '</span></div>';
    if (o.type === 'rect') {
      html += '<div class="field"><label>둥근 모서리</label><input type="range" min="0" max="200" step="2" value="' + (o.rx || 0) + '" data-prop="rx"><span class="val">' + (o.rx || 0) + '</span></div>';
    }
    html += opacityHTML(o) + flipLockHTML(o) + '</div>' + commonHTML();
    return html;
  }

  function propsImageHTML(o) {
    return '<div class="prop-group">' +
      '<h4 class="prop-title">사진 <span class="type-badge">이미지</span></h4>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="replace-photo" style="width:100%;margin-bottom:8px">🖼️ 사진 교체하기</button>' +
      opacityHTML(o) + flipLockHTML(o) + '</div>' + commonHTML();
  }

  function propsMultiHTML(o) {
    return '<div class="prop-group">' +
      '<h4 class="prop-title">여러 객체 선택됨 <span class="type-badge">' + o.getObjects().length + '개</span></h4>' +
      '<p class="prop-empty">그룹 이동·정렬·복제·삭제를 할 수 있어요. 개별 속성은 하나만 선택하세요.</p>' +
      opacityHTML(o) +
      '</div>' + '<div class="prop-group"><div class="btn-grid">' +
      '<button type="button" class="chip-btn" data-act="align-center">가로 중앙</button>' +
      '<button type="button" class="chip-btn" data-act="align-middle">세로 중앙</button>' +
      '<button type="button" class="chip-btn" data-act="align-left">왼쪽</button>' +
      '<button type="button" class="chip-btn" data-act="align-right">오른쪽</button>' +
      '<button type="button" class="chip-btn" data-act="align-top">위</button>' +
      '<button type="button" class="chip-btn" data-act="align-bottom">아래</button>' +
      '</div><div class="btn-grid two" style="margin-top:10px">' +
      '<button type="button" class="chip-btn" data-act="duplicate">복제</button>' +
      '<button type="button" class="chip-btn danger" data-act="delete">삭제</button></div></div>';
  }

  function renderProps() {
    if (!S.doc || !el.propContent) return;
    var obj = S.canvas ? S.canvas.getActiveObject() : null;
    var html;
    if (!obj) html = propsCanvasHTML();
    else if (obj.type === 'activeSelection') html = propsMultiHTML(obj);
    else if (isText(obj)) html = propsTextHTML(obj);
    else if (obj.type === 'image') html = propsImageHTML(obj);
    else html = propsShapeHTML(obj);
    el.propContent.innerHTML = html;
    el.propContent.scrollTop = 0;
  }

  function onPropInput(e) {
    var t = e.target;
    var prop = t.getAttribute('data-prop');
    if (!prop) return;
    if (prop === 'shadow') return; // handled on change
    if (prop === 'bgColor') {
      if (S.canvas.getActiveObject()) return;
      setBg({ type: 'solid', color: t.value });
      return;
    }
    if (t.type === 'number' || t.type === 'range') {
      var v = parseFloat(t.value);
      if (isNaN(v)) return;
      applyProp(prop, v);
      var wrap = t.parentElement;
      var valEl = wrap ? wrap.querySelector('.val') : null;
      if (valEl) valEl.textContent = prop === 'opacity' ? Math.round(v * 100) + '%' : v;
    } else {
      applyProp(prop, t.value);
    }
  }
  function onPropChange(e) {
    var t = e.target;
    var prop = t.getAttribute('data-prop');
    if (prop === 'shadow') { applyProp('shadow', t.checked); return; }
    if (prop === 'fontFamily') { applyProp('fontFamily', t.value); return; }
    if (t.id === 'presetSizeSelect') {
      var s = cfg.sizes[t.value];
      if (s) resizeDoc(s.w, s.h);
      return;
    }
    if (t.id === 'docWInput' || t.id === 'docHInput') { /* handled by 적용 button */ }
  }
  function onPropClick(e) {
    var t = e.target;
    var actEl = t.closest('[data-act]');
    if (actEl) {
      var act = actEl.getAttribute('data-act');
      if (act === 'apply-size') {
        var w = parseInt(el.propContent.querySelector('#docWInput').value, 10);
        var h = parseInt(el.propContent.querySelector('#docHInput').value, 10);
        if (w > 0 && h > 0) resizeDoc(w, h);
        return;
      }
      doAction(act);
      return;
    }
    var sw = t.closest('[data-swatch]');
    if (sw) {
      var p = sw.getAttribute('data-swatch');
      if (p === 'bg') { setBg({ type: 'solid', color: sw.getAttribute('data-value') }); return; }
      applyProp(p, sw.getAttribute('data-value'));
      renderProps();
      return;
    }
    var gr = t.closest('[data-bg-grad]');
    if (gr) {
      var g = cfg.gradients[parseInt(gr.getAttribute('data-bg-grad'), 10)];
      if (g) setBg({ type: 'gradient', angle: g.angle, stops: [{ offset: 0, color: g.stops[0] }, { offset: 1, color: g.stops[1] }] });
      return;
    }
  }

  function applyProp(prop, val) {
    var obj = S.canvas.getActiveObject(); if (!obj) return;
    var objs = obj.type === 'activeSelection' ? obj.getObjects() : [obj];
    objs.forEach(function (o) {
      switch (prop) {
        case 'text': if (isText(o)) o.set('text', val); break;
        case 'fontFamily': if (isText(o)) o.set('fontFamily', val); break;
        case 'fontSize': if (isText(o)) o.set('fontSize', val); break;
        case 'lineHeight': if (isText(o)) o.set('lineHeight', val); break;
        case 'charSpacing': if (isText(o)) o.set('charSpacing', val); break;
        case 'opacity': o.set('opacity', val); break;
        case 'fill': if (o.type !== 'line') o.set('fill', val); break;
        case 'stroke': o.set('stroke', val); if (!o.strokeWidth) o.set('strokeWidth', 2); break;
        case 'strokeWidth': o.set('strokeWidth', val); break;
        case 'rx': if (o.type === 'rect') o.set({ rx: val, ry: val }); break;
        case 'textBackgroundColor': if (isText(o)) o.set('textBackgroundColor', val); break;
        case 'shadow': if (isText(o)) o.set('shadow', val ? T.sh(8, 4) : null); break;
      }
      if (isText(o) && o.initDimensions) o.initDimensions();
      o.setCoords();
    });
    if (obj.type === 'activeSelection') obj.setCoords();
    S.canvas.requestRenderAll();
    markChange();
    if (S.doc.mode === 'slides') updateStripActiveThumb();
  }

  function resizeDoc(w, h) {
    w = U.clamp(Math.round(w), 100, 5000); h = U.clamp(Math.round(h), 100, 5000);
    S.doc.width = w; S.doc.height = h;
    applyHeader();
    fitZoomToScreen();
    markChange();
    renderProps();
    UI.toast('캔버스 크기를 ' + w + '×' + h + '(으)로 바꿨습니다');
  }

  /* ---------- 내보내기 ---------- */
  function toggleExportMenu() {
    var hidden = el.exportMenu.classList.toggle('hidden');
    el.btnExport.setAttribute('aria-expanded', hidden ? 'false' : 'true');
  }
  function closeExportMenu() {
    el.exportMenu.classList.add('hidden');
    el.btnExport.setAttribute('aria-expanded', 'false');
  }
  function handleExport(type) {
    closeExportMenu();
    if (!S.doc) return;
    commitPendingHistory();
    syncCurrentSlide();
    S.doc.title = (el.docTitle.value || '').trim() || '제목 없는 작업물';
    var label = { png: 'PNG 저장 중…', jpg: 'JPG 저장 중…', pdf: 'PDF 만드는 중…', pptx: 'PPTX 만드는 중…', split: '분할 PNG 만드는 중…' }[type] || '내보내는 중…';
    UI.loading(true, label);
    var p;
    if (type === 'png' || type === 'jpg') p = EX.exportImage(S.doc, type, S.active);
    else if (type === 'pdf') p = EX.exportPDF(S.doc, S.active);
    else if (type === 'split') p = EX.exportSplit(S.doc);
    else if (type === 'pptx') p = EX.exportPPtx(S.doc);
    else p = Promise.resolve();
    return Promise.resolve(p).then(function (res) {
      UI.loading(false);
      if (!res) return;
      if (type === 'png' || type === 'jpg') UI.toast(res.name + ' 저장 완료 (' + res.width + '×' + res.height + ')');
      else if (type === 'pdf') UI.toast(res.name + ' 저장 완료 (' + res.pages + '쪽)');
      else if (type === 'split') UI.toast(res.name + ' 저장 완료 (' + res.slices + '장 분할)');
      else if (type === 'pptx') UI.toast(res.name + ' 저장 완료 (' + res.stats.slides + '장)');
      return res;
    }).catch(function (e) {
      UI.loading(false);
      console.error(e);
      UI.toast('내보내기 중 문제가 생겼습니다: ' + ((e && e.message) || e), 'error', 4500);
    });
  }

  /* ---------- 모바일 시트 ---------- */
  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }
  function openSheet(which) {
    el.toolPanel.classList.remove('open');
    el.propPanel.classList.remove('open');
    if (which === 'prop') {
      el.propPanel.classList.add('open');
    } else {
      S.toolTab = which;
      renderToolPanel();
      el.toolPanel.classList.add('open');
    }
    el.sheetBackdrop.classList.add('show');
    Array.prototype.forEach.call(el.mobileDock.querySelectorAll('button'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-dock') === which);
    });
  }
  function closeSheets() {
    el.toolPanel.classList.remove('open');
    el.propPanel.classList.remove('open');
    el.sheetBackdrop.classList.remove('show');
    Array.prototype.forEach.call(el.mobileDock.querySelectorAll('button'), function (b) { b.classList.remove('active'); });
  }

  /* ---------- 키보드 ---------- */
  function onKeyDown(e) {
    if (!S.open || !S.doc) return;
    var tag = ((e.target && e.target.tagName) || '').toLowerCase();
    var inField = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (mod && k === 's') { e.preventDefault(); commitPendingHistory(); saveDoc(true); return; }
    if (inField) return;
    var obj = S.canvas.getActiveObject();
    if (obj && obj.isEditing) return;
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return; }
    if (mod && k === 'c') { if (obj && obj.type !== 'activeSelection') { e.preventDefault(); copySelection(); } return; }
    if (mod && k === 'v') { e.preventDefault(); pasteClipboard(); return; }
    if (mod && k === 'd') { e.preventDefault(); duplicateSelection(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { if (obj) { e.preventDefault(); deleteSelection(); } return; }
    if (e.key === 'Escape') { if (obj) { S.canvas.discardActiveObject(); S.canvas.requestRenderAll(); renderProps(); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!obj || obj.isEditing) return;
      e.preventDefault();
      var step = e.shiftKey ? 10 : 1;
      var dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
      var dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      if (obj.type === 'activeSelection') { obj.set({ left: obj.left + dx, top: obj.top + dy }); }
      else { obj.set({ left: obj.left + dx, top: obj.top + dy }); }
      obj.setCoords(); S.canvas.requestRenderAll(); scheduleHistory(); scheduleAutosave();
    }
  }

  /* 템플릿이 만들어지기 전에 모든 객체가 center 기준 좌표를 쓰도록 즉시 적용 */
  setupFabricDefaults();

  return {
    init: init, open: open, close: close,
    getDoc: function () { return S.doc; },
    isOpen: function () { return S.open; },
    state: S,
    fitZoomToScreen: fitZoomToScreen,
    saveNow: function () { commitPendingHistory(); return saveDoc(true); },
    getTemplatePreview: getTemplatePreview, fillTemplatePreviews: fillTemplatePreviews,
    _applyTemplate: applyTemplate, _addTextPreset: addTextPreset, _addShape: addShape, _insertVirtualModel: insertVirtualModel, _handleExport: handleExport, _renderProps: renderProps
  };
})();
