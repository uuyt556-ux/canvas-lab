/* ============================================================
   UI helpers — toast, modal, confirm
   ============================================================ */
window.CLUI = (function () {
  var toastRoot, modalRoot, modalResolve = null;

  function el(id) { return document.getElementById(id); }

  function toast(msg, type, ms) {
    toastRoot = toastRoot || el('toastRoot');
    if (!toastRoot) return;
    var t = document.createElement('div');
    t.className = 'toast' + (type ? ' ' + type : '');
    t.textContent = msg;
    toastRoot.appendChild(t);
    setTimeout(function () {
      t.style.transition = 'opacity .25s ease';
      t.style.opacity = '0';
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 260);
    }, ms || 2600);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function openModal(opts) {
    modalRoot = modalRoot || el('modalRoot');
    var buttons = (opts.buttons || [{ label: '확인', kind: 'primary' }]);
    var html = '<div class="modal-card" role="document">' +
      '<div class="modal-head"><h3>' + escapeHtml(opts.title || '') + '</h3>' +
      '<button type="button" class="modal-close" data-modal-close aria-label="닫기">✕</button></div>' +
      '<div class="modal-body">' + (opts.html || '') + '</div>' +
      '<div class="modal-foot">' + buttons.map(function (b, i) {
        return '<button type="button" class="btn ' + (b.kind === 'danger' ? 'btn-danger-ghost' : b.kind === 'primary' ? 'btn-primary' : 'btn-ghost') + '" data-modal-btn="' + i + '">' + escapeHtml(b.label) + '</button>';
      }).join('') + '</div></div>';
    modalRoot.innerHTML = html;
    modalRoot.classList.remove('hidden');
    return new Promise(function (resolve) {
      modalResolve = resolve;
      modalRoot.onclick = function (ev) {
        var t = ev.target;
        if (t.closest('[data-modal-close]')) { closeModal(-1); return; }
        var b = t.closest('[data-modal-btn]');
        if (b) { closeModal(parseInt(b.getAttribute('data-modal-btn'), 10)); return; }
        if (t === modalRoot) closeModal(-1);
      };
    });
  }

  function closeModal(idx) {
    if (!modalRoot) return;
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    modalRoot.onclick = null;
    var r = modalResolve; modalResolve = null;
    if (r) r(idx);
  }

  function confirm(opts) {
    return openModal({
      title: opts.title || '확인',
      html: '<p>' + escapeHtml(opts.message || '') + '</p>',
      buttons: [
        { label: opts.cancelLabel || '취소', kind: 'ghost' },
        { label: opts.okLabel || '확인', kind: opts.danger ? 'danger' : 'primary' }
      ]
    }).then(function (idx) { return idx === 1; });
  }

  function loading(show, text) {
    var ov = el('loadingOverlay');
    if (!ov) return;
    if (text) el('loadingText').textContent = text;
    ov.classList.toggle('hidden', !show);
  }

  return { toast: toast, openModal: openModal, closeModal: closeModal, confirm: confirm, loading: loading, escapeHtml: escapeHtml };
})();
