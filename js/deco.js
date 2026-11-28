/* kontrol dekoratif (halaman 1-2): joystick bisa digerakkan, tombol bisa dipencet */
(function () {
  var joy = document.querySelector(".deco .joy"), star = document.querySelector(".deco .star");
  if (joy) {
    var arm = joy.querySelector(".arm"), d = null;
    function tl(dx, dy) { arm.style.transform = "rotate(" + (dx * 1.3) + "deg) scaleY(" + (1 - dy * 0.012) + ")"; }
    joy.addEventListener("pointerdown", function (e) { e.preventDefault(); joy.setPointerCapture(e.pointerId); var r = joy.getBoundingClientRect(); d = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; joy.classList.add("drag"); });
    joy.addEventListener("pointermove", function (e) { if (!d) return; var dx = e.clientX - d.x, dy = e.clientY - d.y, k = Math.min(1, 30 / Math.max(1, Math.hypot(dx, dy))); tl(dx * k, dy * k); });
    function up() { if (!d) return; d = null; joy.classList.remove("drag"); tl(0, 0); }
    joy.addEventListener("pointerup", up); joy.addEventListener("pointercancel", up);
  }
  function press(el) {
    el.addEventListener("pointerdown", function (e) { el.classList.add("down"); try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { el.addEventListener(n, function () { el.classList.remove("down"); }); });
  }
  if (star) { var nx = document.querySelector("#go img"); if (nx) star.querySelector("img").src = nx.src; press(star); }
  document.querySelectorAll(".deco .dots i").forEach(press);
})();
