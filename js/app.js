/* ============================================================
   CLApp — 홈 화면(템플릿 갤러리·내 작업함), 라우터, 안내 모달
   ============================================================ */
window.CLApp = (function () {
  var cfg = window.CL_CONFIG, UI = window.CLUI, T = window.CLTemplates;
  var state = { cat: 'all', size: null };
  var works = [];
  var inited = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return UI.escapeHtml(s); }
  function catName(id) { for (var i = 0; i < cfg.categories.length; i++) if (cfg.categories[i].id === id) return cfg.categories[i].name; return id; }
  function catIcon(id) { for (var i = 0; i < cfg.categories.length; i++) if (cfg.categories[i].id === id) return cfg.categories[i].icon; return '✨'; }

  /* ---------- 폰트 준비 ---------- */
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = '가나다라마바사 아자차카타파하 AI 123';
    var jobs = [];
    cfg.fonts.forEach(function (f) {
      f.weights.forEach(function (w) {
        try { jobs.push(document.fonts.load(w + ' 40px "' + f.family + '"', sample).catch(function () {})); } catch (e) {}
      });
    });
    return Promise.race([
      Promise.all(jobs).then(function () { return document.fonts.ready; }),
      new Promise(function (res) { setTimeout(res, 7000); })
    ]).catch(function () {});
  }

  /* ---------- 카테고리 탭 ---------- */
  function renderCategoryTabs() {
    var tabs = [{ id: 'all', name: '전체', icon: '✨' }].concat(cfg.categories);
    var html = tabs.map(function (t) {
      var cnt = t.id === 'all' ? T.registry.length : T.registry.filter(function (r) { return r.category === t.id; }).length;
      return '<button type="button" role="tab" aria-selected="' + (state.cat === t.id) + '" class="cat-tab' + (state.cat === t.id ? ' active' : '') + '" data-cat="' + t.id + '"><span>' + t.icon + '</span>' + esc(t.name) + '<span class="cnt">' + cnt + '</span></button>';
    }).join('');
    $('catTabs').innerHTML = html;
  }

  function renderSizeChips() {
    var box = $('sizeChips');
    if (state.cat === 'all') { box.innerHTML = ''; return; }
    var labels = [];
    T.registry.forEach(function (r) { if (r.category === state.cat && labels.indexOf(r.sizeLabel) < 0) labels.push(r.sizeLabel); });
    var html = '<button type="button" class="size-chip' + (!state.size ? ' active' : '') + '" data-size="">전체 크기</button>';
    html += labels.map(function (l) {
      return '<button type="button" class="size-chip' + (state.size === l ? ' active' : '') + '" data-size="' + esc(l) + '">' + esc(l) + '</button>';
    }).join('');
    box.innerHTML = html;
  }

  /* ---------- 템플릿 갤러리 ---------- */
  function filteredTemplates() {
    return T.registry.filter(function (r) {
      if (state.cat !== 'all' && r.category !== state.cat) return false;
      if (state.size && r.sizeLabel !== state.size) return false;
      return true;
    });
  }

  function renderTemplates() {
    var list = filteredTemplates();
    var grid = $('templateGrid');
    grid.innerHTML = list.map(function (t) {
      var slideTag = t.mode === 'slides' ? '<span class="tag slides">슬라이드 ' + (t.id === 'ppt-biz' || t.id === 'ppt-impact' ? '5' : '여러') + '장</span>' : '';
      return '<article class="tpl-card" data-tpl="' + t.id + '" tabindex="0" role="button" aria-label="' + esc(t.name) + ' 템플릿으로 시작">' +
        '<div class="tpl-preview"><span class="tpl-ph">미리보기 준비 중…</span><img data-tpl-prev="' + t.id + '" alt="' + esc(t.name) + ' 미리보기" style="display:none"></div>' +
        '<div class="tpl-body">' +
        '<div class="tpl-meta"><span class="tag cat">' + catIcon(t.category) + ' ' + esc(catName(t.category)) + '</span>' + slideTag + '<span class="tag">' + t.w + '×' + t.h + '</span></div>' +
        '<div class="tpl-name">' + esc(t.name) + '</div>' +
        '<div class="tpl-size">' + esc(t.sizeLabel) + '</div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-use-tpl="' + t.id + '">이 템플릿으로 시작 →</button>' +
        '</div></article>';
    }).join('') || '<p class="section-desc">해당 조건의 템플릿이 없습니다.</p>';

    // previews
    list.forEach(function (t) {
      window.CLEditor.getTemplatePreview(t.id, 480).then(function (url) {
        var img = grid.querySelector('img[data-tpl-prev="' + t.id + '"]');
        if (!img || !url) return;
        img.src = url; img.style.display = 'block';
        var ph = img.parentElement.querySelector('.tpl-ph');
        if (ph) ph.style.display = 'none';
      });
    });
  }

  /* ---------- 바로 만들기 ---------- */
  function renderQuick() {
    var quick = [
      { cat: 'thumbnail', icon: '🖼️', title: '빈 썸네일', sub: '1280×720 · 유튜브 16:9', bg: '#ede9fe' },
      { cat: 'detail', icon: '📄', title: '빈 상세페이지', sub: '860×2400 · 분할 PNG 저장', bg: '#dcfce7' },
      { cat: 'promo', icon: '📣', title: '빈 홍보물', sub: '1080×1080 · 포스터·카드뉴스', bg: '#ffedd5' },
      { cat: 'ppt', icon: '📊', title: '빈 PPT', sub: '1280×720 · 슬라이드 자유롭게 추가', bg: '#dbeafe' }
    ];
    $('quickGrid').innerHTML = quick.map(function (q) {
      return '<button type="button" class="quick-card" data-quick="' + q.cat + '"><span class="quick-ico" style="background:' + q.bg + '">' + q.icon + '</span><span><strong>' + esc(q.title) + '</strong><small>' + esc(q.sub) + '</small></span></button>';
    }).join('');
  }

  /* ---------- 내 작업함 ---------- */
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function renderWorks() {
    var grid = $('worksGrid');
    $('worksCount').textContent = works.length;
    $('worksEmpty').classList.toggle('hidden', works.length > 0);
    grid.innerHTML = works.map(function (w) {
      var tags = '<span class="tag cat">' + catIcon(w.category) + ' ' + esc(catName(w.category)) + '</span><span class="tag">' + w.width + '×' + w.height + '</span>';
      if (w.mode === 'slides') tags += '<span class="tag slides">' + (w.slides ? w.slides.length : 1) + '장</span>';
      return '<div class="work-card" data-id="' + esc(w.id) + '">' +
        '<div class="work-thumb" data-open="' + esc(w.id) + '" title="이어 편집">' + (w.thumb ? '<img src="' + w.thumb + '" alt="' + esc(w.title) + ' 미리보기">' : '<span class="ph">🗂️</span>') + '</div>' +
        '<div class="work-body">' +
        '<div class="tpl-meta">' + tags + '</div>' +
        '<h3 class="work-title" title="' + esc(w.title) + '">' + esc(w.title) + '</h3>' +
        '<div class="work-meta">수정 ' + esc(fmtDate(w.updatedAt)) + '</div>' +
        '<div class="work-actions">' +
        '<button type="button" class="btn btn-primary" data-open="' + esc(w.id) + '">이어 편집</button>' +
        '<button type="button" class="btn btn-ghost" data-dup="' + esc(w.id) + '">복제</button>' +
        '<button type="button" class="btn btn-danger-ghost" data-del="' + esc(w.id) + '">삭제</button>' +
        '</div></div></div>';
    }).join('');
  }

  function refreshWorks() {
    return CLStore.all().then(function (list) {
      works = list || [];
      renderWorks();
      return works;
    }).catch(function (e) { console.error(e); });
  }

  /* ---------- 작업 시작/열기 ---------- */
  function openWork(id) { location.hash = '#/edit/' + encodeURIComponent(id); }

  function startFromTemplate(tplId) {
    /* v1.0.1 — 가상 모델 컷 템플릿은 컷 이미지가 준비된 뒤에 만든다 */
    return waitModel().then(function () {
      var doc = T.buildTemplateDoc(tplId);
      if (!doc) return;
      return CLStore.put(JSON.parse(JSON.stringify(doc))).then(function () {
        location.hash = '#/edit/' + encodeURIComponent(doc.id);
      });
    });
  }
  function waitModel() {
    return (window.CLVModel && window.CLVModel.ready) ? window.CLVModel.ready : Promise.resolve();
  }

  function startBlank(catId) {
    var doc = T.blankDoc(catId || 'thumbnail');
    return CLStore.put(JSON.parse(JSON.stringify(doc))).then(function () {
      location.hash = '#/edit/' + encodeURIComponent(doc.id);
    });
  }

  function duplicateWork(id) {
    return CLStore.get(id).then(function (w) {
      if (!w) return;
      var copy = JSON.parse(JSON.stringify(w));
      copy.id = T.newId('w');
      copy.title = (w.title || '작업물') + ' 복사본';
      copy.createdAt = new Date().toISOString();
      copy.updatedAt = new Date().toISOString();
      return CLStore.put(copy).then(function () { UI.toast('작업물을 복제했습니다'); return refreshWorks(); });
    });
  }

  function deleteWork(id) {
    var w = works.filter(function (x) { return x.id === id; })[0];
    return UI.confirm({ title: '작업물 삭제', message: '「' + ((w && w.title) || '작업물') + '」을(를) 삭제할까요? 삭제하면 되돌릴 수 없습니다.', okLabel: '삭제', cancelLabel: '취소', danger: true }).then(function (ok) {
      if (!ok) return;
      return CLStore.del(id).then(function () { UI.toast('삭제했습니다'); return refreshWorks(); });
    });
  }

  /* ---------- 라우터 ---------- */
  function route() {
    var h = location.hash || '';
    var m = h.match(/^#\/edit\/(.+)$/);
    if (m) {
      var id = decodeURIComponent(m[1]);
      var cur = window.CLEditor.getDoc();
      if (window.CLEditor.isOpen() && cur && cur.id === id) return;
      CLStore.get(id).then(function (doc) {
        if (!doc) { UI.toast('작업물을 찾을 수 없어요', 'error'); location.hash = '#/'; return; }
        document.body.dataset.view = 'editor';
        window.CLEditor.open(doc);
      });
    } else {
      document.body.dataset.view = 'home';
      if (window.CLEditor.isOpen()) {
        window.CLEditor.close().then(function () { refreshWorks(); window.scrollTo(0, 0); });
      }
    }
  }

  function goHome() {
    if (location.hash && location.hash !== '#/') location.hash = '#/';
    else if (window.CLEditor.isOpen()) window.CLEditor.close().then(refreshWorks);
  }

  /* ---------- 안내 모달 ---------- */
  function modalContent(key) {
    var brand = cfg.brand, app = cfg.appName + ' ' + cfg.appNameEn;
    if (key === 'terms') return {
      title: '이용약관',
      html: '<div class="badge-line">' + app + '은 ' + brand + '이(가) 무료로 제공하는 브라우저 기반 디자인 도구입니다.</div>' +
        '<h4>제1조 (목적)</h4><p>이 약관은 ' + brand + '(이하 "운영자")이 제공하는 ' + app + ' 서비스(이하 "서비스")의 이용 조건을 정합니다.</p>' +
        '<h4>제2조 (서비스 내용)</h4><ul><li>썸네일·상세페이지·홍보물·PPT 템플릿과 편집 도구를 무료로 제공합니다.</li><li>별도의 회원가입이 없으며, 서비스는 사용자의 브라우저에서 실행됩니다.</li><li>작업물과 사진은 사용자의 브라우저 저장소에만 보관됩니다.</li></ul>' +
        '<h4>제3조 (이용자의 의무)</h4><ul><li>타인의 저작권·상표권·초상권을 침해하는 내용을 만들거나 배포해서는 안 됩니다.</li><li>사용자가 업로드한 사진과 결과물의 사용에 대한 책임은 사용자에게 있습니다.</li></ul>' +
        '<h4>제4조 (책임의 한계)</h4><p>서비스는 "있는 그대로" 제공됩니다. 브라우저 데이터 삭제, 기기 변경 등으로 저장된 작업물이 사라질 수 있으니 중요한 결과물은 내보내기 기능으로 미리 보관해 주세요. 운영자는 서비스 중단·변경으로 인한 손해에 대해 책임을 지지 않습니다.</p>' +
        '<h4>제5조 (약관의 변경)</h4><p>운영자는 필요 시 약관을 변경할 수 있으며, 변경된 내용은 이 페이지에 게시합니다.</p>' +
        '<p style="color:#64748b;font-size:12.5px;margin-top:14px">시행일: 2026년 12월 · 운영: ' + brand + '</p>'
    };
    if (key === 'privacy') return {
      title: '개인정보처리방침',
      html: '<div class="badge-line">' + app + '은 개인정보를 수집하거나 서버로 전송하지 않습니다.</div>' +
        '<h4>1. 수집하는 개인정보</h4><p>없습니다. 회원가입·로그인·결제가 없으며, 이름·전화번호·이메일 등을 요구하지 않습니다.</p>' +
        '<h4>2. 사진과 작업물의 처리</h4><ul><li>사용자가 올린 사진과 작업물은 전적으로 사용자의 브라우저(IndexedDB·localStorage)에만 저장됩니다.</li><li>사진은 서버로 전송되지 않으며, 편집·내보내기(PNG·JPG·PDF·PPTX)는 모두 브라우저 안에서 처리됩니다.</li><li>앱에 내장된 「가상 모델 컷」 4종(실존 인물이 아닌 AI 생성 가상 모델)은 정적 이미지 파일로 내려받으며, 사용자의 사진·작업물과 별개입니다.</li><li>브라우저의 사이트 데이터를 삭제하면 작업물도 함께 삭제됩니다.</li></ul>' +
        '<h4>3. 외부 서비스</h4><p>화면 표시를 위해 공개 CDN(jsDelivr, Google Fonts)에서 폰트와 라이브러리를 내려받습니다. 이 과정에서 접속 IP 등 일반적인 요청 정보가 해당 사업자에게 전달될 수 있습니다. 광고·분석 도구는 사용하지 않습니다.</p>' +
        '<h4>4. 쿠키</h4><p>로그인이나 추적 목적의 쿠키를 사용하지 않습니다.</p>' +
        '<h4>5. 문의</h4><p>' + brand + ' · 이 페이지는 서비스 개선을 위해 변경될 수 있습니다.</p>' +
        '<p style="color:#64748b;font-size:12.5px;margin-top:14px">시행일: 2026년 12월</p>'
    };
    if (key === 'copyright') return {
      title: '저작권·폰트 안내',
      html: '<h4>폰트 라이선스</h4><p>모든 폰트는 상업적 사용이 가능한 SIL Open Font License(OFL) 1.1 폰트입니다.</p><ul><li>프리텐다드(Pretendard) — OFL 1.1</li><li>Noto Sans KR · Noto Serif KR — OFL 1.1</li><li>Black Han Sans · Do Hyeon · Jua · Gowun Dodum · Nanum Pen Script — OFL 1.1</li></ul>' +
        '<h4>템플릿과 구성 요소</h4><p>' + app + '의 템플릿·도형·배지·프레임·아이콘은 모두 직접 제작했으며, 상업적 목적을 포함해 자유롭게 사용·수정·배포할 수 있습니다.</p>' +
        '<h4>사용자 업로드 자료</h4><p>사용자가 업로드한 사진, 상표, 로고, 초상 등에 대한 권리는 사용자가 확인하고 책임져야 합니다.</p>' +
        '<h4>가상 모델 컷 (AI 생성)</h4><p>사진 패널의 「가상 모델 컷」 4종과 이를 사용한 템플릿은 생성형 이미지 도구로 새로 만든 <strong>가상 인물·가상 사물</strong>이며 실존 인물과 무관합니다(초상권 걱정 없음). 상품 썸네일·상세페이지·홍보물에 상업적으로 사용할 수 있으며, 결과물에 「AI 생성 이미지」·「AI 생성 가상 모델」 표기를 권장합니다.</p>' +
        '<h4>결과물의 권리</h4><p>내보낸 PNG·JPG·PDF·PPTX 파일의 권리는 사용자에게 있습니다.</p>'
    };
    if (key === 'faq') return {
      title: '자주 묻는 질문',
      html: '<p class="faq-q">Q. 작업물은 어디에 저장되나요?</p><p class="faq-a">내 브라우저의 저장 공간(IndexedDB)에 자동 저장됩니다. 서버로 전송되지 않으며, 다른 기기나 다른 브라우저에서는 보이지 않습니다.</p>' +
        '<p class="faq-q">Q. 다른 기기로 옮기고 싶어요.</p><p class="faq-a">내보내기로 PNG·JPG·PDF·PPTX 파일을 받아 옮길 수 있습니다. 편집 상태 자체를 옮기는 기능은 다음 버전에서 준비 중입니다.</p>' +
        '<p class="faq-q">Q. PPTX를 파워포인트에서 수정할 수 있나요?</p><p class="faq-a">네. PPT 모드에서 만든 슬라이드는 글자·사각형·원·삼각형·선·사진이 파워포인트 객체로 저장되어 바로 고칠 수 있습니다. 별·리본·화살표·말풍선·프레임 같은 벡터 장식은 이미지로 들어갑니다.</p>' +
        '<p class="faq-q">Q. 상세페이지 분할 PNG는 어떻게 받나요?</p><p class="faq-a">상세페이지 모드에서 내보내기 → 분할 PNG(ZIP)를 누르면 800px 단위로 상단·중단·하단 구간이 자동으로 잘려 ZIP 한 파일로 저장됩니다.</p>' +
        '<p class="faq-q">Q. 상업적으로 써도 되나요?</p><p class="faq-a">네. 템플릿과 모든 폰트는 상업적 사용이 가능합니다. 단, 사용자가 올린 사진·상표의 권리는 직접 확인해 주세요.</p>' +
        '<p class="faq-q">Q. 요금이 있나요?</p><p class="faq-a">무료입니다. 회원가입도 없고, 백엔드 서버를 쓰지 않습니다.</p>' +
        '<p class="faq-q">Q. 인쇄해도 되나요?</p><p class="faq-a">PDF로 저장해 인쇄하시길 권장합니다. A4 포스터 템플릿은 1240×1754px(150dpi) 기준입니다.</p>' +
        '<p class="faq-q">Q. 가상 모델 컷은 초상권 걱정이 없나요?</p><p class="faq-a">네. 사진 패널의 「가상 모델 컷 (초상권 0원)」 4종은 AI로 새로 만든 가상 인물·가상 사물이며 실존 인물과 무관합니다. 클릭 한 번으로 캔버스에 넣고, 상품 사진을 그 위에 올려 합성한 뒤 PNG·JPG·PDF로 내보내면 됩니다. 결과물에는 「AI 생성 가상 모델」 표기를 권장합니다.</p>'
    };
    return { title: '', html: '' };
  }

  function openInfoModal(key) {
    var c = modalContent(key);
    UI.openModal({ title: c.title, html: c.html, buttons: [{ label: '닫기', kind: 'primary' }] });
  }

  /* ---------- 이벤트 바인딩 ---------- */
  function bindHome() {
    $('catTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      state.cat = b.getAttribute('data-cat');
      state.size = null;
      renderCategoryTabs(); renderSizeChips(); renderTemplates();
    });
    $('sizeChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-size]');
      if (!b) return;
      state.size = b.getAttribute('data-size') || null;
      renderSizeChips(); renderTemplates();
    });
    $('templateGrid').addEventListener('click', function (e) {
      var card = e.target.closest('[data-tpl]');
      if (card) startFromTemplate(card.getAttribute('data-tpl'));
    });
    $('templateGrid').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('[data-tpl]');
      if (card) { e.preventDefault(); startFromTemplate(card.getAttribute('data-tpl')); }
    });
    $('quickGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-quick]');
      if (b) startBlank(b.getAttribute('data-quick'));
    });
    $('worksGrid').addEventListener('click', function (e) {
      var del = e.target.closest('[data-del]');
      if (del) { deleteWork(del.getAttribute('data-del')); return; }
      var dup = e.target.closest('[data-dup]');
      if (dup) { duplicateWork(dup.getAttribute('data-dup')); return; }
      var op = e.target.closest('[data-open]');
      if (op) openWork(op.getAttribute('data-open'));
    });
    document.addEventListener('click', function (e) {
      var m = e.target.closest('[data-modal]');
      if (m) { openInfoModal(m.getAttribute('data-modal')); return; }
      var sc = e.target.closest('[data-scroll]');
      if (sc) {
        e.preventDefault();
        var t = $(sc.getAttribute('data-scroll'));
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    var scrollTo = function (id) { var t = $(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $('btnHeroStart').addEventListener('click', function () { scrollTo('templatesSection'); });
    $('btnHeroTemplates').addEventListener('click', function () { scrollTo('templatesSection'); });
    $('btnHeroBlank').addEventListener('click', function () { startBlank('thumbnail'); });
    $('btnEmptyStart').addEventListener('click', function () { scrollTo('templatesSection'); });
    window.addEventListener('hashchange', route);
  }

  /* ---------- 부팅 ---------- */
  function boot() {
    if (inited) return;
    inited = true;
    bindHome();
    renderCategoryTabs();
    renderSizeChips();
    renderQuick();
    loadFonts().then(function () { return waitModel(); }).then(function () {
      renderTemplates();
      document.body.classList.add('ready');
    });
    refreshWorks();
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__cl = { app: { state: state, refreshWorks: refreshWorks, startFromTemplate: startFromTemplate, startBlank: startBlank }, get editor() { return window.CLEditor; } };

  return { boot: boot, goHome: goHome, refreshWorks: refreshWorks, openInfoModal: openInfoModal, startFromTemplate: startFromTemplate, startBlank: startBlank };
})();
