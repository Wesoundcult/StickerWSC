/* Database lokal (localStorage) supaya halaman jalan saat dibuka langsung dari file index.html.
   Dipakai hanya kalau window.claude tidak ada. Data tersimpan per browser, bukan terpusat. */
(function () {
  if (window.claude && window.claude.use) return;

  var R = window.ROSTER || { members: [], curators: [] }, MEMBERS = R.members, CURATORS = R.curators;

  var KEY = "sticker-gacha-localdb-v1", store = {}, subs = [];
  try { var raw = localStorage.getItem(KEY); if (raw) store = JSON.parse(raw) || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function notify() { subs.slice().forEach(function (s) { try { s(); } catch (e) {} }); }

  /* seed daftar (anggota yang dihapus lewat Curator view tidak dimunculkan lagi) */
  var removed = store["meta/removed"] || {};
  MEMBERS.forEach(function (n) {
    var id = n.toLowerCase(); if (removed[id] || store["members/" + id]) return;
    store["members/" + id] = { usn: n, role: "member", addedAt: 0 };
  });
  CURATORS.forEach(function (n) {
    var id = n.toLowerCase();
    store["members/" + id] = { usn: n, role: "curator", unlimited: true, addedAt: 0 };
  });
  save();

  function docSnap(path) { var d = store[path]; return { exists: d !== undefined, id: path.split("/").pop(), data: function () { return clone(d); } }; }
  function doc(path) {
    var parts = path.split("/"), id = parts[parts.length - 1];
    return {
      get: function () { return Promise.resolve(docSnap(path)); },
      set: function (d) {
        store[path] = clone(d);
        if (parts[0] === "members" && store["meta/removed"] && store["meta/removed"][id]) delete store["meta/removed"][id];
        save(); notify(); return Promise.resolve();
      },
      delete: function () {
        delete store[path];
        if (parts[0] === "members") { store["meta/removed"] = store["meta/removed"] || {}; store["meta/removed"][id] = 1; }
        save(); notify(); return Promise.resolve();
      },
      onSnapshot: function (cb) {
        var last = null;
        function fire() { var j = JSON.stringify(store[path]); if (j === last) return; last = j; cb(docSnap(path)); }
        subs.push(fire); setTimeout(function () { last = null; fire(); }, 0);
        return function () { subs = subs.filter(function (s) { return s !== fire; }); };
      },
      acquire: function () { return Promise.resolve({ acquired: true }); }
    };
  }
  function collection(name) {
    function snap() {
      var docs = Object.keys(store).filter(function (k) { return k.indexOf(name + "/") === 0 && k.split("/").length === 2; })
        .map(function (k) { return docSnap(k); });
      return { docs: docs };
    }
    return {
      onSnapshot: function (cb) {
        var last = null;
        function fire() { var s = snap(), j = JSON.stringify(s.docs.map(function (d) { return [d.id, d.data()]; })); if (j === last) return; last = j; cb(s); }
        subs.push(fire); setTimeout(function () { last = null; fire(); }, 0);
        return function () { subs = subs.filter(function (s) { return s !== fire; }); };
      }
    };
  }
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY) return;
    try { store = JSON.parse(e.newValue) || {}; } catch (x) {} notify();
  });

  var DB = { doc: doc, collection: collection };
  window.claude = {
    local: true,
    use: function (name) { return Promise.resolve(name === "db" ? DB : null); }
  };
})();
