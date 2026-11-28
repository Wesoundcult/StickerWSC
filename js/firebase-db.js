/* Database bersama (Firebase Firestore), real-time untuk semua member.
   Memakai antarmuka yang sama dengan localdb.js: doc().get/set/delete/onSnapshot/acquire dan collection().onSnapshot.
   Aktif hanya kalau js/firebase-config.js sudah diisi. Kalau belum, localdb.js (localStorage) yang dipakai. */
(function () {
  var cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.projectId || /^ISI/.test(cfg.projectId) || /^ISI/.test(cfg.apiKey || "ISI")) return;

  var R = window.ROSTER || { members: [], curators: [] };
  var seeds = {}; /* id -> data awal dari roster.js */
  R.members.forEach(function (n) { seeds[n.toLowerCase()] = { usn: n, role: "member", addedAt: 0 }; });
  R.curators.forEach(function (n) { seeds[n.toLowerCase()] = { usn: n, role: "curator", unlimited: true, addedAt: 0 }; });

  var fs = null;
  try { firebase.initializeApp(cfg); fs = firebase.firestore(); } catch (e) { console.error("[firebase-db] gagal start", e); }
  function fail() { return Promise.reject({ code: "no-firebase" }); }

  function wrap(s) { return { exists: !!s.exists, id: s.id, data: function () { return s.data(); } }; }

  /* Anggota dari roster.js dibuat otomatis saat pertama dibutuhkan, kecuali sudah dihapus lewat Curator view (removed/<id>). */
  function seedOne(id) {
    var seed = seeds[id]; if (!seed) return Promise.resolve(null);
    return fs.doc("removed/" + id).get().then(function (r) {
      if (r.exists) return null;
      var ref = fs.doc("members/" + id);
      return ref.get().then(function (m) {
        if (m.exists) return m;
        return ref.set(seed).then(function () { return ref.get(); });
      });
    });
  }
  function seedAll() {
    var ids = Object.keys(seeds), p = Promise.resolve();
    return fs.collection("removed").get().then(function (rm) {
      var gone = {}; rm.docs.forEach(function (d) { gone[d.id] = 1; });
      return fs.collection("members").get().then(function (ms) {
        var have = {}; ms.docs.forEach(function (d) { have[d.id] = 1; });
        var b = fs.batch(), n = 0;
        ids.forEach(function (id) { if (!have[id] && !gone[id]) { b.set(fs.doc("members/" + id), seeds[id]); n++; } });
        return n ? b.commit() : null;
      });
    }).catch(function () {});
  }

  function doc(path) {
    var parts = path.split("/"), col = parts[0], id = parts[1];
    return {
      get: function () {
        if (!fs) return fail();
        var ref = fs.doc(path);
        return ref.get().then(function (s) {
          if (s.exists || col !== "members") return wrap(s);
          return seedOne(id).then(function (m) { return wrap(m || s); });
        });
      },
      set: function (d) {
        if (!fs) return fail();
        var w = fs.doc(path).set(JSON.parse(JSON.stringify(d)));
        return col === "members" ? w.then(function () { return fs.doc("removed/" + id).delete().catch(function () {}); }) : w;
      },
      delete: function () {
        if (!fs) return fail();
        var w = fs.doc(path).delete();
        return col === "members" ? w.then(function () { return fs.doc("removed/" + id).set({ at: Date.now() }); }) : w;
      },
      onSnapshot: function (cb, err) {
        if (!fs) return function () {};
        return fs.doc(path).onSnapshot(function (s) { cb(wrap(s)); }, err || function () {});
      },
      /* kunci sementara: hanya satu orang menarik stok pada saat yang sama (transaksi Firestore) */
      acquire: function (o) {
        if (!fs) return fail();
        var ref = fs.doc(path);
        return fs.runTransaction(function (t) {
          return t.get(ref).then(function (s) {
            var now = Date.now(), d = s.exists ? s.data() : null;
            if (d && d.holder !== o.holder && d.expires > now) return { acquired: false };
            t.set(ref, { holder: o.holder, expires: now + (o.ttlMs || 6000) });
            return { acquired: true };
          });
        });
      }
    };
  }
  function collection(name) {
    return {
      onSnapshot: function (cb, err) {
        if (!fs) return function () {};
        var un = null, dead = false;
        (name === "members" ? seedAll() : Promise.resolve()).then(function () {
          if (dead) return;
          un = fs.collection(name).onSnapshot(function (snap) {
            cb({ docs: snap.docs.map(function (d) { return { id: d.id, exists: true, data: function () { return d.data(); } }; }) });
          }, err || function () {});
        });
        return function () { dead = true; if (un) un(); };
      }
    };
  }

  var DB = { doc: doc, collection: collection };
  window.claude = { firebase: true, use: function (n) { return Promise.resolve(n === "db" ? DB : null); } };
})();
