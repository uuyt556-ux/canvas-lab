/* ============================================================
   CLStore — 작업물 로컬 저장 (IndexedDB, 실패 시 localStorage)
   서버로 아무것도 보내지 않습니다.
   ============================================================ */
window.CLStore = (function () {
  var DB_NAME = 'canvaslab-db', STORE = 'works', DB_VER = 1;
  var dbPromise = null, useLocal = false;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no indexedDB')); return; }
      var req;
      try { req = indexedDB.open(DB_NAME, DB_VER); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var s = db.createObjectStore(STORE, { keyPath: 'id' });
          s.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb open error')); };
      req.onblocked = function () { reject(new Error('idb blocked')); };
    }).catch(function (e) {
      useLocal = true;
      return null;
    });
    return dbPromise;
  }

  function lsAll() {
    try { return JSON.parse(localStorage.getItem(window.CL_CONFIG.storageKey) || '{}'); } catch (e) { return {}; }
  }
  function lsSave(all) {
    try { localStorage.setItem(window.CL_CONFIG.storageKey, JSON.stringify(all)); } catch (e) { return false; }
    return true;
  }

  function tx(mode) {
    return openDB().then(function (db) {
      if (!db) return null;
      return db.transaction(STORE, mode).objectStore(STORE);
    });
  }

  function put(work) {
    return tx('readwrite').then(function (store) {
      if (!store) {
        var all = lsAll(); all[work.id] = work; return lsSave(all);
      }
      return new Promise(function (resolve, reject) {
        var req = store.put(work);
        req.onsuccess = function () { resolve(true); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function get(id) {
    return tx('readonly').then(function (store) {
      if (!store) { return lsAll()[id] || null; }
      return new Promise(function (resolve, reject) {
        var req = store.get(id);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function del(id) {
    return tx('readwrite').then(function (store) {
      if (!store) { var all = lsAll(); delete all[id]; return lsSave(all); }
      return new Promise(function (resolve, reject) {
        var req = store.delete(id);
        req.onsuccess = function () { resolve(true); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function all() {
    return tx('readonly').then(function (store) {
      if (!store) {
        return Object.keys(lsAll()).map(function (k) { return lsAll()[k]; });
      }
      return new Promise(function (resolve, reject) {
        var req = store.getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    }).then(function (list) {
      return list.sort(function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
    });
  }

  return { put: put, get: get, del: del, all: all };
})();
