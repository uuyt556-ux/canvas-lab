/* ============================================================
   CanvasLab v1.0.1 — 가상 모델 컷 (초상권 0원 · AI 생성 가상 모델)
   assets/models/manifest.json + WebP 4장 + 256px 썸네일 4장을 불러온다.
   - 템플릿(썸네일·홍보물)이 캔버스에 배경 컷으로 쓸 수 있도록 원본 이미지 요소를 미리 로드
   - 사진/소재 패널의 「가상 모델 컷」 그룹이 클릭 한 번으로 캔버스에 삽입할 수 있게 제공
   ※ 모든 이미지는 같은 출처(GitHub Pages 정적 파일) · 서버 전송 없음 · 비용 0원
   ============================================================ */
window.CLVModel = (function () {
  var FALLBACK = {
    version: 'v1',
    ai_notice: 'AI 생성 가상 모델',
    cuts: [
      { id: 'kr-woman-beauty', web: 'model-kr-woman-beauty.webp', thumb: 'thumb-model-kr-woman-beauty.webp', title: '한국 여성 뷰티 컷', short: '한국 여성 뷰티', persona: '20대 후반 한국 여성 · 스킨케어/화장품', use_for: '스킨케어·화장품', bg_hex: '#F3EDE6' },
      { id: 'kr-man-casual', web: 'model-kr-man-casual.webp', thumb: 'thumb-model-kr-man-casual.webp', title: '한국 남성 캐주얼 컷', short: '한국 남성 캐주얼', persona: '30대 초반 한국 남성 · 캐주얼/생활용품', use_for: '생활용품·소형가전', bg_hex: '#EFEEEC' },
      { id: 'sea-woman-fashion', web: 'model-sea-woman-fashion.webp', thumb: 'thumb-model-sea-woman-fashion.webp', title: '동남아 여성 패션·뷰티 컷', short: '동남아 여성 패션', persona: '20대 동남아 여성 · 패션/뷰티(쇼피 타깃)', use_for: '쇼피 SEA 타깃', bg_hex: '#F5E2DD' },
      { id: 'hand-product-stage', web: 'model-hand-product-stage.webp', thumb: 'thumb-model-hand-product-stage.webp', title: '얼굴 없는 손·제품 거치대', short: '얼굴 없는 손·거치대', persona: '손만 등장 · 모든 상품 공용 베이스', use_for: '모든 상품 공용', bg_hex: '#E8E2D8' }
    ]
  };

  var state = { manifest: null, elements: {}, ready: false, error: '' };

  function url(file) { return new URL('assets/models/' + file, document.baseURI).href; }
  function loadImage(file) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = url(file);
    });
  }
  function cuts() { return (state.manifest && state.manifest.cuts) || FALLBACK.cuts; }
  function getCut(id) {
    var list = cuts();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function getElement(id) { return state.elements[id] || null; }
  function thumbUrl(c) { return url(c.thumb); }
  function isReady() { return state.ready; }
  /* 절대 URL → 같은 폴더 기준 상대 경로(문서에 저장되는 src) */
  function relFile(src) {
    var m = /(model-[A-Za-z0-9_-]+\.webp)(\?.*)?$/.exec(String(src || ''));
    return m ? 'assets/models/' + m[1] : null;
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var p = fetch(url('manifest.json'), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (m) { if (!m || !Array.isArray(m.cuts) || !m.cuts.length) throw new Error('빈 manifest'); return m; })
      .catch(function (e) { state.error = String((e && e.message) || e); return null; })
      .then(function (m) {
        if (m) state.manifest = m;
        var list = cuts();
        return Promise.all(list.map(function (c) {
          return loadImage(c.web).then(function (im) { if (im) state.elements[c.id] = im; });
        }));
      })
      .then(function () { state.ready = true; return true; })
      .catch(function () { return false; });
    /* 앱이 오래 멈추지 않도록 최대 7초 뒤에는 진행 */
    state._boot = p;
  }

  var ready = new Promise(function (resolve) {
    var done = false;
    function fin() { if (done) return; done = true; resolve(state.ready); }
    var start = function () {
      boot();
      state._boot.then(fin, fin);
      setTimeout(fin, 7000);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  });

  return {
    ready: ready,
    cuts: cuts, getCut: getCut, getElement: getElement, thumbUrl: thumbUrl,
    isReady: isReady, fileOf: relFile, url: url,
    reload: function () { booted = false; state.manifest = null; state.elements = {}; state.ready = false; boot(); return state._boot; },
    _state: state
  };
})();
