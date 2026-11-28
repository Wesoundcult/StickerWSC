/* kontrol arcade: joystick menggerakkan panah, tombol ENTER dan BACK */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DIRS = [[0, -1], [-1, 0], [1, 0], [0, 1]], NAMES = ["up", "left", "right", "down"];
  var vf = null, akEls = [];
  function vis(el) { return !!el && !el.hidden && !el.disabled && el.offsetParent !== null; }
  function setVf(el) { if (vf === el) return; if (vf) vf.classList.remove("vf"); vf = el; if (el) el.classList.add("vf"); }
  function pageScroll(o) { var pp = document.querySelector(".page:not([hidden])"); if (pp) pp.scrollBy(o); }
  function pageNow() { for (var i = 1; i <= 4; i++) { var p = $("p" + i); if (p && !p.hidden) return i; } return 1; }
  function list() {
    var pg = pageNow();
    if (pg === 1) return [$("to2")];
    if (pg === 2) return [$("usn"), $("usnbtn"), $("to3"), $("back1")].filter(vis);
    if (pg === 3 && $("result").hidden && $("mode").style.display !== "none" && $("load").style.display === "none") return [$("m-try"), $("m-go")].filter(vis);
    return [];
  }
  function sync() { var L = list(); if (!L.length) { setVf(null); return; } if (L.indexOf(vf) < 0) setVf(L[0]); }
  setInterval(sync, 200);

  /* arah joystick atau panah: pindah sorotan, geser kartu, atau scroll */
  function nav(dx, dy, src) {
    var pg = pageNow(), L = list();
    if (pg === 3 && !L.length) {
      if (src === "stick") return; /* joystick mesin sudah menggerakkan kartu sendiri */
      if (dx && $("result").hidden) $("stick").dispatchEvent(new KeyboardEvent("keydown", { key: dx < 0 ? "ArrowLeft" : "ArrowRight", bubbles: true, cancelable: true }));
      return;
    }
    if (!L.length) { if (dy) pageScroll({ top: dy * 160, behavior: "smooth" }); return; }
    if (pg === 1) { if (dy) pageScroll({ top: dy * 160, behavior: "smooth" }); return; }
    var i = L.indexOf(vf); if (i < 0) i = 0;
    i = (i + ((dx + dy) > 0 ? 1 : -1) + L.length) % L.length;
    if (document.activeElement === $("usn") && L[i] !== $("usn")) $("usn").blur();
    setVf(L[i]);
  }
  function enter() {
    var pg = pageNow(), L = list();
    if (pg === 1) { $("to2").click(); return; }
    if (pg === 2) {
      var f = L.indexOf(vf) > -1 ? vf : $("usn");
      if (f === $("usn")) { if (!$("usnbtn").disabled) $("usnbtn").click(); } else f.click();
      return;
    }
    if (pg === 3) {
      if (!$("result").hidden) { if (!$("more").hidden) $("more").click(); else $("result").hidden = true; return; }
      if (L.length) { (L.indexOf(vf) > -1 ? vf : L[0]).click(); return; }
      if ($("load").style.display !== "none" || $("go").disabled) return;
      $("go").click();
    }
  }
  function back() {
    var pg = pageNow();
    if (pg === 2) $("back1").click();
    else if (pg === 3) { if (!$("result").hidden) $("result").hidden = true; else $("back2").click(); }
    else if (pg === 4) $("back3").click();
  }

  function nameOf(d) { return d ? (d[0] < 0 ? "left" : d[0] > 0 ? "right" : d[1] < 0 ? "up" : "down") : null; }
  function light(d) { var n = nameOf(d); akEls.forEach(function (e) { e.classList.toggle("on", !!n && e.dataset.d === n); }); }

  /* tombol panah (4 tombol hijau) */
  function hold(b, d) {
    var t1 = null, t2 = null;
    function stop() { clearTimeout(t1); clearInterval(t2); b.classList.remove("on"); }
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {}
      b.classList.add("on"); nav(d[0], d[1], "btn");
      t1 = setTimeout(function () { t2 = setInterval(function () { nav(d[0], d[1], "btn"); }, 190); }, 420);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { b.addEventListener(n, stop); });
  }
  var svg = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.6 9.2 8.4H.8z"/></svg>';
  document.querySelectorAll(".deco .dots, .page .cab .minis").forEach(function (g) {
    g.removeAttribute("aria-hidden"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Arrow keys");
    Array.prototype.forEach.call(g.querySelectorAll("i"), function (b, i) {
      b.classList.add("ak"); b.dataset.d = NAMES[i]; b.setAttribute("role", "button"); b.tabIndex = 0;
      b.setAttribute("aria-label", "Arrow " + NAMES[i]); b.innerHTML = svg; akEls.push(b); hold(b, DIRS[i]);
      b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nav(DIRS[i][0], DIRS[i][1], "btn"); } });
    });
  });

  /* joystick: arahnya menekan panah yang sama */
  function attachStick(el, src) {
    if (!el) return; var st = null;
    function dirOf(dx, dy) { var m = Math.max(Math.abs(dx), Math.abs(dy)); if (m < 16) return null; return Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; }
    el.addEventListener("pointerdown", function () { var r = el.getBoundingClientRect(); st = { x: r.left + r.width / 2, y: r.top + r.height / 2, d: null, t: null }; });
    el.addEventListener("pointermove", function (e) {
      if (!st) return;
      var d = dirOf(e.clientX - st.x, e.clientY - st.y), same = d && st.d && d[0] === st.d[0] && d[1] === st.d[1];
      if (same) return;
      clearInterval(st.t); st.d = d; light(d);
      if (d) { nav(d[0], d[1], src); st.t = setInterval(function () { nav(d[0], d[1], src); }, 260); }
    });
    function up() { if (!st) return; clearInterval(st.t); st = null; light(null); }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  attachStick(document.querySelector(".deco .joy"), "deco");
  attachStick($("stick"), "stick");

  /* tombol ENTER dan BACK */
  var star = document.querySelector(".deco .star");
  if (star) {
    star.setAttribute("role", "button"); star.tabIndex = 0; star.setAttribute("aria-label", "Gacha");
    var toGacha = function () { var t = $("to3"); if (vis(t)) t.click(); else if (pageNow() === 1) $("to2").click(); };
    star.addEventListener("click", toGacha);
    star.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toGacha(); } });
  }
  [$("vback"), $("vback3")].forEach(function (b) { if (b) b.addEventListener("click", back); });
  [$("vent"), $("ent3")].forEach(function (b) { if (b) b.addEventListener("click", enter); });
})();
