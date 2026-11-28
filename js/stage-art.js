/* gambar mesin arcade sesuai ukuran layar */
(function () {
  var art = document.getElementById("art"), root = document.documentElement.style;
  function src(q) { var e = document.querySelector(q); return e ? e.src : ""; }
  function star(x, y, s, c) {
    var r = s * 5.5, p = [], i, a, q;
    for (i = 0; i < 10; i++) { a = Math.PI * (i / 5 - .5); q = i % 2 ? r * .46 : r; p.push((x + r + q * Math.cos(a)).toFixed(1), (y + r + q * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + p.join(" ") + '" fill="' + c + '" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>';
  }
  function draw() {
    var W = 460, H = 820, low = false;
    document.documentElement.style.setProperty("--k", Math.min(window.innerWidth / 460, window.innerHeight / 820));
    var mh = low ? 70 : Math.round(Math.min(150, Math.max(92, H * .13)));
    var sw = 58;
    var dk = low ? 86 : Math.round(Math.min(140, Math.max(112, H * .14))), ft = low ? 30 : 42;
    root.setProperty("--mh", mh + "px"); root.setProperty("--sw", sw + "px"); root.setProperty("--dk", dk + "px"); root.setProperty("--ft", ft + "px");
    var sy = mh + 12, sb = H - ft - dk, fb = H - ft;
    function poly(p, c) { return '<polygon points="' + p + '" fill="' + c + '" stroke="#000" stroke-width="3" stroke-linejoin="round"/>'; }
    function rect(x, y, w, h, r, c, s) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '" stroke="#000" stroke-width="' + (s || 3) + '"/>'; }
    var g = '<rect width="' + W + '" height="' + H + '" fill="#0045F6"/>';
    g += poly([0, mh, sw, sy, sw, sb, 0, fb].join(" "), "#0045F6") + poly([W, mh, W - sw, sy, W - sw, sb, W, fb].join(" "), "#0045F6");
    g += poly([sw, sy, W - sw, sy, W, mh, 0, mh].join(" "), "#0045F6");
    g += poly([sw, sb, W - sw, sb, W, fb, 0, fb].join(" "), "#0045F6");
        g += rect(5, 5, W - 10, mh - 10, 10, "#000", 4);
    var s = Math.max(3, Math.round(mh / 26));
    var sr = Math.max(6, Math.min(mh * .15, W * .165 / 10)), sx0 = 14, cy = mh / 2 - sr * .55, k2;
    for (k2 = 0; k2 < 5; k2++) { g += star(sx0 + k2 * sr * 2.15, cy, sr / 5.5, "#fff") + star(W - sx0 - 5 * sr * 2.15 + k2 * sr * 2.15 + sr * .15, cy, sr / 5.5, "#fff"); }
    g += '<rect y="' + fb + '" width="' + W + '" height="' + ft + '" fill="#0045F6"/><path d="M0 ' + fb + 'H' + W + '" stroke="#000" stroke-width="3"/>';
    var out = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
    var span = fb - mh;
    var kk = window.STICKER_DATA || {};
    var keys = ["rare", "epic", "rare", "legendary", "epic", "mythic", "rare", "secret"], tags = []; /* hanya 5 stiker, tanpa tag teks */
    var z = Math.round(Math.max(26, Math.min(sw * 0.95, 56)));
    if (low) z = Math.min(z, 34);
    var sd0 = 20261130; /* seed tetap: posisi acak tapi tidak berubah saat layar di-resize */
    function rnd() { sd0 = (sd0 + 0x6D2B79F5) | 0; var t = Math.imul(sd0 ^ (sd0 >>> 15), 1 | sd0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    function blobUrl(k) { return kk[k] || ""; }
    var order = ["rare", "epic", "legendary", "mythic", "secret"]; /* kelima stiker campur di dinding */
    function scatter(side) {
      var nStk = 0;
      order.sort(function () { return rnd() - 0.5; });
      var c = z * 1.5, cols = Math.max(1, Math.round(sw / c)), rows = Math.max(4, Math.floor(span / (z * 1.5))), cw = sw / cols, ch = span / rows, pts = [], r, k;
      for (r = 0; r < rows; r++) {
        for (k = 0; k < cols; k++) {
          var zz = z * (0.88 + rnd() * 0.24), hx = zz * 0.34;
          var x = cw * (k + 0.5) + (rnd() - 0.5) * cw * 0.5 + (cols > 1 ? (r % 2 ? 0.25 : -0.25) * cw : 0);
          x = Math.min(sw - hx, Math.max(hx, x));
          var t = x / sw, y0 = mh + (sy - mh) * t + zz * 0.55, y1 = fb - (fb - sb) * t - zz * 0.55;
          if (y1 <= y0) continue;
          var y = mh + ch * (r + 0.5) + (rnd() - 0.5) * ch * 0.2;
          y = Math.min(y1, Math.max(y0, y));
          pts.push({ x: x, y: y, z: zz });
        }
      }
      var kept = [];
      pts.forEach(function (q) {
        var ok = true, j2;
        for (j2 = 0; j2 < kept.length; j2++) { var dx = (kept[j2].x - q.x) * 1.4, dy = kept[j2].y - q.y, md = (kept[j2].z + q.z) * 0.5 * 0.95; if (dx * dx + dy * dy < md * md) { ok = false; break; } }
        if (ok) kept.push(q);
      });
      pts = kept;
      pts.forEach(function (p) {
        var xx = side ? W - p.x : p.x, ang = Math.round(rnd() * 70 - 35), sdc = side ? "wr" : "wl";
        var pos = "left:" + xx.toFixed(1) + "px;top:" + p.y.toFixed(1) + "px;--r:" + ang + "deg;";
        if (rnd() < 0.1 && tags.length) { var tg = tags[Math.floor(rnd() * tags.length)]; out += '<span class="tg ' + tg[1] + ' ' + sdc + '" style="' + pos + 'font-size:' + Math.max(8, Math.round(p.z * .3)) + 'px">' + tg[0] + '</span>'; }
        else { var u = blobUrl(order[(nStk++) % order.length]); if (u) out += '<img class="st ' + sdc + '" alt="" src="' + u + '" style="' + pos + 'width:' + p.z.toFixed(1) + 'px">'; }
      });
    }
    scatter(0); scatter(1);
    art.innerHTML = out;
  }
  draw(); window.addEventListener("resize", draw);
})();
