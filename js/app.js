(function () {
  /* ====== SETTINGS ====== */
  var TZ = "Asia/Jakarta";            // WIB, UTC+7, no daylight saving
  var WEEK_START_DOW = 1;
  var START_AT = Date.UTC(2026, 10, 29, 17, 0, 0); // Monday 30 Nov 2026, 00:00 WIB: the first day the gacha opens
  var TRIAL = true; // trial mode: gacha is open now. Set to false to lock it until START_AT.
  function started() { return TRIAL || Date.now() >= START_AT || !!(session && session.unl); }             // week resets Monday 00:00 WIB
  // Two completely separate systems: each has its own weekly stock and its own pulls-per-week quota.
  // Member stock is shared by all members. Curator stock is shared by all curators only.
  var CONFIG = {
    member:  { label: "Member",  pullsPerWeek: 1, stock: { secret: 6,  mythic: 7,  legendary: 10, epic: 14, rare: 19 } }, // total = 56 = one sticker per member
    curator: { label: "Curator", pullsPerWeek: 2, stock: { secret: 2,  mythic: 4,  legendary: 6,  epic: 8,  rare: 10 } }
  };
  var KEYS = ["rare", "epic", "legendary", "mythic", "secret"]; // low -> high rarity (display order)
  var RAR = {
    rare:      { name: "RARE",      bg: "#0d0d12", fg: "#ffffff", d: "The most common tier." },
    epic:      { name: "EPIC",      bg: "#0CF600", fg: "#0d0d12", d: "Fairly common, but a step above Rare." },
    legendary: { name: "LEGENDARY", bg: "#D70303", fg: "#ffffff", d: "Getting rare." },
    mythic:    { name: "MYTHIC",    bg: "#E8F600", fg: "#0d0d12", d: "Hard to find." },
    secret:    { name: "SECRET",    bg: "linear-gradient(100deg,#D70303,#E8F600 35%,#0CF600 65%,#0045F6)", fg: "#0d0d12", d: "The top tier." }
  };
  function sum(o) { return KEYS.reduce(function (n, k) { return n + (o[k] || 0); }, 0); }
  function totalOf(scope) { return sum(CONFIG[scope].stock); }
  function pct(n, total) { return (Math.round(n / total * 1000) / 10).toString() + "%"; }

  var $ = function (id) { return document.getElementById(id); };
  (function () {
    var MEMBERS = totalOf("member"); // stock total equals the 56 members, no more, no less
    var S = CONFIG.member.stock;
    $("rule-stock").innerHTML = "Weekly stock for <b>" + MEMBERS + " members</b>: <b>" + S.secret + " Secret, " + S.mythic + " Mythic, " + S.legendary + " Legendary, " + S.epic + " Epic, " + S.rare + " Rare</b>. One sticker per member each week.";
    var DESC = { secret: "The top tier. The rarest sticker in the machine.", mythic: "Very hard to find.", legendary: "Getting rare.", epic: "A step above Rare.", rare: "The most common tier." };
    var g = $("tiergrid");
    KEYS.slice().reverse().forEach(function (k) {
      var row = document.createElement("div"); row.className = "trow2";
      var im = document.createElement("img"); im.setAttribute("data-k", k); im.alt = "Sample " + RAR[k].name + " sticker";
      var tx = document.createElement("div"); tx.className = "tt2";
      var chip = document.createElement("span"); chip.className = "chip c-" + k; chip.textContent = RAR[k].name;
      var d = document.createElement("p"); d.textContent = DESC[k];
      tx.appendChild(chip); tx.appendChild(d);
      var m1 = document.createElement("p"); m1.className = "meta2"; m1.textContent = CONFIG.member.stock[k] + " stickers a week for " + MEMBERS + " members"; tx.appendChild(m1); row.appendChild(im); row.appendChild(tx); g.appendChild(row);
    });
  })();
  /* Setelah gacha dibuka, kalimat Rules tidak lagi menyebut tanggal buka */
  if (started()) $("rule-open").innerHTML = "The gacha is open. Every member gets <b>1 gacha chance per week</b>, reset every <b>Monday 00:00 WIB</b>, so choose your moment!";
  function hash(s) {
    var h = 1779033703 ^ s.length;
    for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* ====== GAMBAR STICKER ====== */
  function shapePts(kind, r) {
    var pts = [], i, n, a;
    if (kind === 0) { n = 5 + Math.floor(r() * 3); var ph = r() * 6; for (i = 0; i < 360; i++) { a = i / 360 * Math.PI * 2; var rr = 290 * (0.8 + 0.2 * Math.cos(n * a)); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } }
    else if (kind === 1) { n = 5 + Math.floor(r() * 3); for (i = 0; i < n * 2; i++) { a = i / (n * 2) * Math.PI * 2 - Math.PI / 2; var rr2 = i % 2 ? 175 : 300; pts.push([Math.cos(a) * rr2, Math.sin(a) * rr2]); } }
    else if (kind === 2) { for (i = 0; i < 160; i++) { a = i / 160 * Math.PI * 2; var rr5 = 280 * (0.97 + 0.03 * Math.cos(8 * a)); pts.push([Math.cos(a) * rr5, Math.sin(a) * rr5]); } }
    else if (kind === 3) { n = 12; for (i = 0; i < n * 2; i++) { a = i / (n * 2) * Math.PI * 2; var rr3 = i % 2 ? 232 : 295; pts.push([Math.cos(a) * rr3, Math.sin(a) * rr3]); } }
    else { var p = r() * 6, q = r() * 6; for (i = 0; i < 360; i++) { a = i / 360 * Math.PI * 2; var rr4 = 290 * (0.86 + 0.08 * Math.cos(3 * a + p) + 0.06 * Math.cos(5 * a + q)); pts.push([Math.cos(a) * rr4, Math.sin(a) * rr4]); } }
    return pts;
  }
  function path(ctx, pts, smooth) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function sparkle(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? s * 0.28 : s; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  function heart(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.4, y - s * 0.95, x, y - s * 0.4);
    ctx.bezierCurveTo(x + s * 0.4, y - s * 0.95, x + s, y - s * 0.3, x, y + s * 0.35); ctx.fill();
  }
  function fillFor(ctx, key) {
    if (key !== "secret") return RAR[key].bg;
    var g;
    if (ctx.createConicGradient) { g = ctx.createConicGradient(-0.6, 0, 0); g.addColorStop(0, "#D70303"); g.addColorStop(0.25, "#E8F600"); g.addColorStop(0.5, "#0CF600"); g.addColorStop(0.75, "#0045F6"); g.addColorStop(1, "#D70303"); }
    else { g = ctx.createLinearGradient(-290, -290, 290, 290); g.addColorStop(0, "#D70303"); g.addColorStop(0.35, "#E8F600"); g.addColorStop(0.65, "#0CF600"); g.addColorStop(1, "#0045F6"); }
    return g;
  }
  function rrect(ctx, x, y, w, h, rad) { ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad); ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath(); }

  function drawSticker(key, label, seed) {
    var r = rng(seed), c = document.createElement("canvas"); c.width = 800; c.height = 880;
    var ctx = c.getContext("2d"), pts = shapePts(Math.floor(r() * 5), r), INK = "#0d0d12";
    ctx.save(); ctx.translate(400, 370); ctx.lineJoin = "round"; ctx.lineCap = "round";
    // die-cut white edge
    path(ctx, pts); ctx.shadowColor = "rgba(13,13,18,.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.lineWidth = 64; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.shadowColor = "transparent";
    path(ctx, pts); ctx.fillStyle = fillFor(ctx, key); ctx.fill();
    // inner pattern, clipped
    ctx.save(); path(ctx, pts); ctx.clip();
    if (key === "legendary" || key === "secret") {
      ctx.fillStyle = "rgba(255,255,255,.38)";
      for (var k = 0; k < 16; k += 2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 420, k / 16 * Math.PI * 2, (k + 1) / 16 * Math.PI * 2); ctx.closePath(); ctx.fill(); }
    } else {
      ctx.fillStyle = "rgba(13,13,18,.13)";
      for (var gy = -300; gy < 300; gy += 36) for (var gx = -300; gx < 300; gx += 36) { ctx.beginPath(); ctx.arc(gx + ((gy / 36) % 2 ? 18 : 0), gy, 6, 0, 7); ctx.fill(); }
    }
    if (key === "mythic") { for (var h = 0; h < 7; h++) sparkle(ctx, (r() - .5) * 400, (r() - .5) * 400, 20 + r() * 20, "rgba(255,255,255,.8)"); }
    if (key === "secret" || key === "epic") { for (var s = 0; s < 6; s++) sparkle(ctx, (r() - .5) * 460, (r() - .5) * 440, 22 + r() * 22, s % 2 ? "#ffffff" : INK); }
    ctx.restore();
    // ink outline
    path(ctx, pts); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
    // face
    var face = Math.floor(r() * 3), ex = 78, ey = -28;
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 14;
    [-1, 1].forEach(function (sd) {
      if (face === 1) { ctx.beginPath(); ctx.arc(sd * ex, ey + 14, 28, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(sd * ex, ey, 22, face === 2 ? 34 : 26, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sd * ex - 7, ey - 9, 8, 0, 7); ctx.fill(); ctx.fillStyle = INK; }
    });
    ctx.beginPath(); if (face === 2) { ctx.ellipse(0, 70, 36, 44, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = "#D70303"; ctx.beginPath(); ctx.ellipse(0, 92, 20, 14, 0, 0, 7); ctx.fill(); }
    else { ctx.arc(0, 38, 62, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.35)";
    [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.ellipse(sd * 150, 50, 28, 17, 0, 0, 7); ctx.fill(); });
    ctx.restore();
    // name plate
    var pw = 400, ph = 124, px = 400 - pw / 2, py = 690;
    ctx.save(); ctx.lineJoin = "round"; ctx.translate(0, 0);
    rrect(ctx, px, py, pw, ph, 22); ctx.shadowColor = "rgba(13,13,18,.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.lineWidth = 28; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, px, py, pw, ph, 22); ctx.fillStyle = INK; ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    var nm = RAR[key].name, fs = nm.length > 8 ? 62 : 74; ctx.font = fs + 'px "Damsterdam", Impact, sans-serif';
ctx.fillStyle = "#ffffff"; ctx.fillText(nm, 400, py + 70);
    ctx.fillStyle = "#ffffff"; ctx.font = '700 28px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(label, 400, py + 107);
    ctx.restore();
    return c;
  }

  /* ====== SUARA (disintesis, tanpa file) ====== */
  var AC = null, muted = false;
  function ac() {
    if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { try { AC = new C(); } catch (e) {} } }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  }
  function tone(f, d, type, vol, when, to) {
    if (muted) return; var a = ac(); if (!a) return;
    var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol || 0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  }
  var SFX = {
    move: function () { tone(520, 0.05, "square", 0.06, 0, 820); },
    press: function () { tone(220, 0.14, "square", 0.1, 0, 80); tone(660, 0.06, "square", 0.05, 0.02); },
    tick: function (i) { tone(280 + i * 30, 0.05, "square", 0.05); },
    fan: function (key) {
      var i;
      if (key === "rare") { /* polos & pendek: dua bip rendah */
        tone(392, 0.12, "square", 0.06, 0); tone(494, 0.16, "square", 0.06, 0.11);
      } else if (key === "epic") { /* naik ceria: arpeggio mayor, bunyi sine halus */
        [523, 659, 784, 1047].forEach(function (f, j) { tone(f, 0.2, "sine", 0.11, j * 0.08); });
        tone(1047, 0.45, "triangle", 0.06, 0.32);
      } else if (key === "legendary") { /* fanfare: nada tiup + akor panjang */
        [392, 523, 659, 784, 1047].forEach(function (f, j) { tone(f, 0.22, "triangle", 0.1, j * 0.09); });
        [523, 659, 784].forEach(function (f) { tone(f, 0.85, "triangle", 0.07, 0.5); });
        tone(131, 0.9, "sine", 0.14, 0.5);
      } else if (key === "mythic") { /* dramatis: dentum rendah, sawtooth naik, akor minor-mayor */
        tone(70, 0.7, "sine", 0.2, 0, 40);
        tone(220, 0.9, "sawtooth", 0.05, 0.1, 880);
        [440, 523, 659, 880].forEach(function (f, j) { tone(f, 0.3, "sawtooth", 0.05, 0.55 + j * 0.07); });
        [220, 330, 440].forEach(function (f) { tone(f, 1.1, "triangle", 0.09, 0.85); });
      } else { /* secret: kilau ajaib, glissando tinggi + shimmer panjang */
        tone(300, 0.9, "sine", 0.08, 0, 2400);
        for (i = 0; i < 12; i++) tone(1047 * Math.pow(2, [0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40, 43][i] / 12), 0.22, "sine", 0.07, 0.25 + i * 0.07);
        [523, 659, 784, 1047, 1319].forEach(function (f) { tone(f, 1.6, "triangle", 0.06, 1.15); });
        tone(65, 1.6, "sine", 0.16, 1.15);
        for (i = 0; i < 6; i++) tone(2093 + i * 260, 0.12, "square", 0.03, 1.2 + i * 0.12);
      }
    }
  };
  document.addEventListener("pointerdown", ac, { once: true });
  document.addEventListener("keydown", ac, { once: true });

  /* ====== UI ====== */
  var downloads = null, current = null, busy = false, tier = 0, timer = null, mem = {};
  try { if (window.claude && window.claude.use) window.claude.use("downloads").then(function (d) { downloads = d; }, function () {}); } catch (e) {}
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  (function () {
    var fd = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var ft = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    function tick() { var d = new Date(), t = ft.format(d); $("date").textContent = fd.format(d) + " \u00B7 " + t + " WIB"; $("clk").textContent = t; $("clkd").textContent = "WIB \u00B7 " + fd.format(d); }
    tick(); setInterval(tick, 1000);
  })();


  var practice = false;
  function show(which) { $("mode").style.display = which === "mode" ? "grid" : "none"; if (which === "mode") { practice = false; $("welcome").textContent = session ? welcomeText() : "WELCOME!"; }
    $("load").style.display = which === "load" ? "grid" : "none"; $("intro").style.display = which === "intro" ? "grid" : "none"; $("idle").style.display = which === "idle" ? "grid" : "none"; if (which === "intro") { if (typeof introRun === "function") introRun(); } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function lsSet(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }

  (function () { var h = $("hearts"); for (var i = 0; i < 14; i++) { var e = document.createElement("span"); e.textContent = "\u2605"; e.style.left = (Math.random() * 94) + "%"; e.style.top = (Math.random() * 90) + "%"; e.style.fontSize = (12 + Math.random() * 26) + "px"; e.style.animationDelay = (-Math.random() * 6) + "s"; h.appendChild(e); } })();
  var machineOn = false;
  var loadT = null, barT = null;
  function runLoading() { /* layar loading biru, selalu 3 detik */
    var b = $("barf"); clearTimeout(loadT); clearTimeout(barT); show("load");
    b.style.transition = "none"; b.style.width = "0"; void b.offsetWidth; b.style.transition = "";
    barT = setTimeout(function () { b.style.width = "100%"; }, 60);
    loadT = setTimeout(function () { if ($("load").style.display !== "none") show(session ? "mode" : "idle"); }, 3000);
  }
  function startMachine() { if (machineOn) return; machineOn = true; runLoading(); }
  /* three pages: 1 Rules, 2 USN, 3 Gacha */
  function goPage(n) {
    if (n === 3 && !session) n = 2;
    [1, 2, 3, 4].forEach(function (i) { $("p" + i).hidden = i !== n; });
    Array.prototype.forEach.call(document.querySelectorAll("#steps li"), function (li) { var k = +li.dataset.s; li.classList.toggle("on", k === n); li.classList.toggle("done", k < n); if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    if (n === 3) { startMachine(); setSel(sel); if (itiles.length && icur >= 0) introCenter(icur); }
    try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) {}
  }
  $("to2").addEventListener("click", function () { goPage(2); $("usn").focus({ preventScroll: true }); });
  $("back1").addEventListener("click", function () { goPage(1); });
  $("to3").addEventListener("click", function () { goPage(3); });
  $("back3").addEventListener("click", function () { goPage(session ? 3 : 2); });
  $("toview").addEventListener("click", function () { goPage(4); });
  $("back2").addEventListener("click", function () { if (!busy) goPage(2); });

  /* siluet sticker asli (bulat + maskot) menggantikan tanda "?" */
  var SILC = {};
  function drawSil(cv, key) {
    var cx = cv.getContext("2d");
    cx.clearRect(0, 0, 120, 120); cx.fillStyle = "#1a1a1f"; cx.beginPath(); cx.arc(60, 60, 55, 0, Math.PI * 2); cx.fill();
    var paint = function (src) { cx.clearRect(0, 0, 120, 120); cx.drawImage(src, 0, 0); };
    if (SILC[key]) { paint(SILC[key]); return; }
    var im = new Image();
    im.onload = function () {
      var c = document.createElement("canvas"); c.width = c.height = 120; var x = c.getContext("2d");
      x.drawImage(im, -6, -6, 132, 132);
      var d; try { d = x.getImageData(0, 0, 120, 120); } catch (e) { return; } /* file:// membuat canvas "tainted": biarkan lingkaran gelap */
      var p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 8) continue;
        var l = (p[i] + p[i + 1] + p[i + 2]) / 3, dark = l < 60;
        p[i] = dark ? 62 : 26; p[i + 1] = dark ? 62 : 26; p[i + 2] = dark ? 76 : 31;
      }
      x.putImageData(d, 0, 0); SILC[key] = c; paint(c);
    };
    im.src = STICKER_DATA[key];
  }
  /* layar: kumpulan kartu sticker yang dipilih dengan joystick */
  var COLS = 12, N = 12, sel = 0, deck = $("deck"), tiles = [], track = document.createElement("div"); track.className = "track"; deck.appendChild(track);
  for (var ti = 0; ti < N; ti++) (function (i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.tabIndex = -1; b.setAttribute("aria-label", "Card " + (i + 1));
    var qm = document.createElement("span"); qm.textContent = "?";
    b.appendChild(qm); b.addEventListener("click", function () { if (!busy) { if (sel !== i) SFX.move(); setSel(i); } deck.focus({ preventScroll: true }); });
    track.appendChild(b); tiles.push(b);
  })(ti);
  function setSel(i) {
    sel = i; tiles.forEach(function (el, j) { el.classList.toggle("sel", j === i); });
    $("tcap").textContent = "Card " + (i + 1) + " of " + N;
    var tw = tiles[0].offsetWidth || 84; track.style.transform = "translateX(" + Math.round(deck.clientWidth / 2 - (i * (tw + 10) + tw / 2)) + "px)";
  }
  window.addEventListener("resize", function () { setSel(sel); });
  function move(dx, dy) {
    if ($("intro").style.display !== "none") { if (dx) { iauto = false; clearTimers(); SFX.move(); introGo(icur + dx); } return; }
    if (busy || $("load").style.display !== "none") return;
    var c = Math.min(COLS - 1, Math.max(0, sel % COLS + dx)), r = Math.min(N / COLS - 1, Math.max(0, Math.floor(sel / COLS) + dy));
    var nx = r * COLS + c; if (nx !== sel) SFX.move(); setSel(nx);
  }
  function arrows(e) {
    var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!m) return; e.preventDefault(); move(m[0], m[1]); tilt(m[0] * 18, m[1] * 18); clearTimeout(tilt.t); tilt.t = setTimeout(function () { tilt(0, 0); }, 160);
  }
  deck.addEventListener("keydown", arrows);
  var stick = $("stick"), arm = $("arm");
  function tilt(dx, dy) { arm.style.transform = "rotate(" + (dx * 1.3) + "deg) scaleY(" + (1 - dy * 0.012) + ")"; }
  stick.addEventListener("keydown", arrows);
  var drag = null;
  function dir(dx, dy) { var m = Math.max(Math.abs(dx), Math.abs(dy)); if (m < 16) return null; return Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; }
  function fire() { if (drag && drag.d) move(drag.d[0], drag.d[1]); }
  stick.addEventListener("pointerdown", function (e) {
    e.preventDefault(); stick.setPointerCapture(e.pointerId);
    var rc = stick.getBoundingClientRect(); drag = { x: rc.left + rc.width / 2, y: rc.top + rc.height / 2, d: null, t: null };
    stick.focus({ preventScroll: true });
  });
  stick.addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = Math.min(1, 30 / Math.max(1, Math.hypot(dx, dy)));
    tilt(dx * k, dy * k);
    var d = dir(dx, dy), same = d && drag.d && d[0] === drag.d[0] && d[1] === drag.d[1];
    if (!same) { clearInterval(drag.t); drag.d = d; if (d) { fire(); drag.t = setInterval(fire, 260); } }
  });
  function release() { if (!drag) return; clearInterval(drag.t); drag = null; tilt(0, 0); }
  stick.addEventListener("pointerup", release); stick.addEventListener("pointercancel", release);
  setSel(0);

  /* daftar tingkatan */
  var CLS = { rare: "c-rare", epic: "c-epic", legendary: "c-legendary", mythic: "c-mythic", secret: "c-secret" };
  var itrack = $("itrack"), ideck = $("ideck"), itiles = [], icur = -1, itimers = [], iauto = true;
  KEYS.forEach(function (k, i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "tile itile"; b.tabIndex = -1; b.setAttribute("aria-label", RAR[k].name);
    b.style.setProperty("--rc", RAR[k].bg);
    var cv = document.createElement("canvas"); cv.width = 120; cv.height = 120; drawSil(cv, k);
    var im = document.createElement("img"); im.alt = "Sample sticker " + RAR[k].name; im.setAttribute("data-k", k);
    b.appendChild(cv); b.appendChild(im);
    b.addEventListener("click", function () { iauto = false; clearTimers(); SFX.move(); introGo(i); });
    itrack.appendChild(b); itiles.push(b);
  });
  function clearTimers() { itimers.forEach(clearTimeout); itimers = []; }
  function introCenter(i) { var tw = itiles[0].offsetWidth || 84; itrack.style.transform = "translateX(" + Math.round(ideck.clientWidth / 2 - (i * (tw + 10) + tw / 2)) + "px)"; }
  function introGo(i) {
    i = Math.max(0, Math.min(KEYS.length - 1, i)); icur = i; var k = KEYS[i];
    itiles.forEach(function (t, j) { t.classList.remove("rev"); });
    introCenter(i); $("icap").innerHTML = '<b>What sticker is this?</b>';
    itimers.push(setTimeout(function () {
      itiles[i].classList.add("rev"); SFX.tick(i + 2);
      $("icap").innerHTML = '<span class="chip ' + CLS[k] + '">' + RAR[k].name + '</span><span><b>' + CONFIG.member.stock[k] + ' of ' + totalOf("member") + '</b> stickers (' + pct(CONFIG.member.stock[k], totalOf("member")) + ') in the member pool.</span>';
      if (i === KEYS.length - 1) itimers.push(setTimeout(goPlay, reduce ? 800 : 2400));
    }, 420));
  }
  function goPlay() { if ($("intro").style.display !== "none") { SFX.move(); show("idle"); } }
  function introRun() {
    clearTimers(); iauto = true; $("start").hidden = true; var i = 0;
    (function nxt() { introGo(i); if (i < KEYS.length - 1) { i++; itimers.push(setTimeout(function () { if (iauto) nxt(); }, reduce ? 1200 : 2300)); } })();
  }
  window.addEventListener("resize", function () { if (icur >= 0) introCenter(icur); });
  function previews() {
    Array.prototype.forEach.call(document.querySelectorAll("img[data-k]"), function (im) { im.src = STICKER_DATA[im.dataset.k]; });
  }
  var fl = (document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('74px "Damsterdam"'), document.fonts.load('700 28px "Space Grotesk"')]), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve());
  fl.then(previews, previews);

  function reveal(key, seed, day, note, isPractice) {
    var go = function () {
      var u = STICKER_DATA[key];
      current = { url: u, file: "wsc-sticker-" + key + "-" + day + "-" + (seed % 1000) + ".png" };
      var img = $("img"); img.src = u; img.alt = "Sticker: " + RAR[key].name;
      var b = $("badge"); b.textContent = RAR[key].name; b.style.background = RAR[key].bg; b.style.color = RAR[key].fg;
      $("again").textContent = note || ""; $("again").hidden = !note;
      $("dl").hidden = !!isPractice; $("savehint").hidden = true;
      $("more").textContent = isPractice ? "BACK TO START" : "PULL AGAIN"; var tk = document.querySelector("#result .thanks"); if (tk) tk.hidden = !!isPractice;
      var ti = $("trayimg"); ti.src = u; ti.hidden = false; $("slot").classList.add("has"); ti.classList.remove("falling"); void ti.offsetWidth; ti.classList.add("falling");
      if (!reduce) { tone(110, 0.18, "triangle", 0.12, 0.45, 60); }
      setTimeout(openRes, reduce ? 100 : 250);
      paintLeft();
      $("more").hidden = isPractice ? false : !canPull();
      if (!note) SFX.fan(key); else SFX.move();
      busy = false; $("go").disabled = false;
    };
    fl.then(go, go);
  }

  function clearSpun() { tiles.forEach(function (x) { x.classList.remove("spun"); x.style.background = ""; }); $("tcap").textContent = "Card " + (sel + 1) + " of " + N; }
  function openRes() { var rs = $("result"); rs.hidden = false; rs.classList.remove("pop"); void rs.offsetWidth; rs.classList.add("pop"); }
  function spin(finalKey, done) {
    clearSpun(); $("result").hidden = true; var tw = $("trayimg"); tw.hidden = true; tw.classList.remove("falling"); $("slot").classList.remove("has");
    var steps = reduce ? N : N * 2 + 1, i = 0, start = sel;
    show("idle"); $("press").textContent = "PICK YOUR STICKER";
    (function tick() {
      var k = i >= steps - 1 ? finalKey : KEYS[Math.floor(Math.random() * KEYS.length)], idx = (start + i) % N, t = tiles[idx];
      t.classList.add("spun"); t.style.setProperty("--sp", RAR[k].bg.indexOf("gradient") > -1 ? RAR[k].bg : RAR[k].bg); t.style.background = RAR[k].bg; setSel(idx);
      SFX.tick(i); i++;
      if (i < steps) setTimeout(tick, 60 + i * i * 0.55); else setTimeout(function () { tiles.forEach(function (x, j) { if (j !== idx) { x.classList.remove("spun"); x.style.background = ""; } }); $("tcap").textContent = RAR[finalKey].name; done(); }, 650);
    })();
  }

  /* ====== MEMBERS, WEEKLY QUOTA, SHARED STOCK (db capability) ====== */
  var db = null, userCap = null, isAdmin = false, session = null, hist = [], unsubs = [], stockUnsub = null, stockLeft = null, curWeek = "";
  var holder = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var USN_RE = /^[a-z0-9][a-z0-9_.@+:~-]{1,63}$/;
  function normUsn(s) { return String(s || "").trim().toLowerCase(); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // A week runs Monday 00:00 WIB to the next Monday 00:00 WIB. The key is the Monday date (YYYY-MM-DD).
  function weekInfo(now) {
    var off = 7 * 3600 * 1000, w = new Date((now == null ? Date.now() : now) + off);
    var back = (w.getUTCDay() - WEEK_START_DOW + 7) % 7;
    var startW = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate() - back);
    return { key: new Date(startW).toISOString().slice(0, 10), start: startW - off, end: startW - off + 7 * 864e5 }; /* reset tiap Senin 00:00 WIB: kuota dan stok mingguan */
  }
  var fmtWhen = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  function countdown(ms) {
    var m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mi = m % 60;
    return d ? d + "d " + h + "h" : h ? h + "h " + mi + "m" : mi + "m";
  }
  function stockId(scope, wk) { return scope + "-" + wk; }
  function usedThisWeek() { var wk = weekInfo().key; return hist.filter(function (p) { return p.week === wk; }).length; }
  function quotaOf(s) { return CONFIG[s.role].pullsPerWeek; }
  function canPull() { return !!session && started() && (session.unl || usedThisWeek() < quotaOf(session)); }

  var dbReady = (function () {
    try { if (!(window.claude && window.claude.use)) return Promise.resolve(); } catch (e) { return Promise.resolve(); }
    /* timeout 6 detik: kalau database tidak merespons, jangan bikin tombol ENTER macet selamanya */
    var tmo = new Promise(function (res) { setTimeout(res, 6000, "timeout"); });
    return Promise.race([Promise.all([window.claude.use("db"), window.claude.use("user")]), tmo]).then(function (r) {
      if (r === "timeout" || !r) return;
      db = r[0] || null; userCap = r[1] || null;
    }).catch(function () {});
  })();

  /* Cooperative lock so two people never draw from the same stock at the same moment. */
  function takeLock(scope) {
    var ref = db.doc("locks/" + scope), tries = 0;
    function go() {
      return ref.acquire({ holder: holder, ttlMs: 6000 }).then(function (r) {
        if (r.acquired) return ref;
        if (++tries > 100) throw { code: "busy" };
        return sleep(150 + Math.random() * 350).then(go);
      });
    }
    return go();
  }
  function renewLock(ref) { return ref.acquire({ holder: holder, ttlMs: 6000 }).catch(function () {}); }
  function dropLock(ref) { return ref.acquire({ holder: holder, ttlMs: 1000 }).catch(function () {}); }
  function retry(fn) { return fn().catch(function () { return sleep(500).then(fn); }); }

  function randInt(n) {
    try { var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % n; }
    catch (e) { return Math.floor(Math.random() * n); }
  }
  // Every remaining sticker is one equally likely ticket, so any tier can drop at any time while it still has stock.
  function drawFrom(left) {
    var total = sum(left); if (total <= 0) return null;
    var r = randInt(total);
    for (var i = 0; i < KEYS.length; i++) { r -= left[KEYS[i]]; if (r < 0) return KEYS[i]; }
    return null;
  }

  /* Gacha ke-(n+1) minggu ini dapat tier sesuai window.GACHA_ORDER (js/gacha-order.js).
     Member tidak boleh dapat tier yang pernah dia dapat di minggu sebelumnya: kalau urutan jatuh ke tier lama,
     diganti ke tier lain yang stoknya masih ada. Kalau semua tier yang tersisa pernah dia dapat, tier lama boleh keluar. */
  function fixedDraw(scope, left, n, pulls) {
    var ord = scope === "member" && window.GACHA_ORDER, want = ord && ord[n];
    var had = {}; (pulls || []).forEach(function (p) { had[p.key] = 1; });
    if (scope !== "member") return drawFrom(left);
    if (want && left[want] > 0 && !had[want]) return want;
    var fresh = {}; KEYS.forEach(function (k) { fresh[k] = had[k] ? 0 : left[k]; });
    if (sum(fresh) > 0) return drawFrom(fresh);
    if (want && left[want] > 0) return want;
    return drawFrom(left);
  }

  function doPull(s) {
    var wk = weekInfo(), cfg = CONFIG[s.role];
    return takeLock(s.role).then(function (lk) {
      var memRef = db.doc("members/" + s.usn), hRef = db.doc("history/" + s.usn), sRef = db.doc("stock/" + stockId(s.role, wk.key));
      var work = Promise.all([memRef.get(), hRef.get(), sRef.get()]).then(function (r) {
        var m = r[0], h = r[1], st = r[2];
        if (!m.exists) return { err: "unregistered" };
        if (m.data().unlimited === true) { /* akun test: tanpa limit, tidak memakai stok dan tidak menyimpan riwayat */
          var fk = drawFrom(JSON.parse(JSON.stringify(cfg.stock)));
          return { ok: true, entry: { week: wk.key, key: fk, seed: Math.floor(Math.random() * 1e9), at: Date.now() }, week: wk.key, pulls: (h.exists && h.data() && Array.isArray(h.data().pulls)) ? h.data().pulls : [] };
        }
        if ((m.data().role === "curator" ? "curator" : "member") !== s.role) return { err: "role" };
        var pulls = h.exists && Array.isArray(h.data().pulls) ? h.data().pulls.slice() : [];
        var used = pulls.filter(function (p) { return p.week === wk.key; }).length;
        if (used >= cfg.pullsPerWeek) return { err: "quota", pulls: pulls };
        var sd = st.exists ? st.data() : null, left = {};
        KEYS.forEach(function (k) { left[k] = sd && sd.left && typeof sd.left[k] === "number" ? Math.max(0, sd.left[k]) : cfg.stock[k]; });
        var key = fixedDraw(s.role, left, sum(cfg.stock) - sum(left), pulls); /* urutan gacha ke-N dari js/gacha-order.js */
        if (!key) return { err: "empty" };
        left[key]--;
        var entry = { week: wk.key, key: key, seed: hash(s.usn + "|" + wk.key + "|" + Math.random() + "|" + Date.now()), at: Date.now() };
        pulls.push(entry);
        return renewLock(lk)
          .then(function () { return sRef.set({ scope: s.role, week: wk.key, total: sum(cfg.stock), left: left, updatedAt: Date.now() }); })
          .then(function () { return retry(function () { return hRef.set({ usn: s.usn, role: s.role, pulls: pulls }); }); })
          .then(function () { return { ok: true, entry: entry, week: wk.key, pulls: pulls }; });
      });
      return work.then(function (res) { return dropLock(lk).then(function () { return res; }); },
                       function (er) { return dropLock(lk).then(function () { throw er; }); });
    });
  }

  /* ----- account panel ----- */
  function msg(t) { $("usnmsg").textContent = t || ""; }
  function renderChips(box, left, base) {
    box.textContent = "";
    KEYS.slice().reverse().forEach(function (k) {
      var n = left && typeof left[k] === "number" ? left[k] : base[k];
      var c = el("span", "chip sc " + CLS[k], RAR[k].name + " " + n + "/" + base[k]); if (n <= 0) c.classList.add("out"); box.appendChild(c);
    });
  }
  function renderStock() {
    if (!session) return;
    var hide = session.role === "curator"; $("stocktxt").hidden = hide; $("stockbar").hidden = hide; if (hide) return;
    var base = CONFIG[session.role].stock, left = stockLeft;
    renderChips($("stockbar"), left, base);
    var rem = left ? sum(left) : sum(base);
    $("stocktxt").textContent = CONFIG[session.role].label + " stock left: " + rem + " of " + sum(base);
  }
  function lastThisWeek() {
    var wk = weekInfo().key, a = hist.filter(function (p) { return p.week === wk; });
    return a.length ? a[a.length - 1] : (hist.length ? hist[hist.length - 1] : null);
  }
  function renderAcct() {
    $("acct").hidden = !session;
    if (!session) return;
    var wk = weekInfo();
    $("whoname").textContent = session.name; $("whorole").textContent = CONFIG[session.role].label.toUpperCase();
    $("quotatxt").textContent = session.unl ? "Test account: no limit, stock is not used and results are not saved." : "Gacha used: " + usedThisWeek() + " of " + quotaOf(session);
    renderStock();
  }
  function welcomeText() { return "WELCOME, " + (session ? String(session.name).toUpperCase() : "") + "!"; }
  function paintLeft() {
    if (!session) { $("left").textContent = "–"; $("tmode").textContent = "Enter your USN to play"; $("press").textContent = "ENTER YOUR USN FIRST"; return; }
    if (!started()) { $("left").textContent = "–"; $("tmode").textContent = "Opens Monday 30 Nov, 00:00 WIB"; $("press").textContent = "GACHA OPENS MONDAY"; $("more").hidden = true; return; }
    var left = session.unl ? 99 : Math.max(0, quotaOf(session) - usedThisWeek());
    $("left").textContent = session.unl ? "∞" : String(left);
    $("tmode").textContent = session.unl ? CONFIG[session.role].label + " · no limit" : CONFIG[session.role].label + " · " + quotaOf(session) + (quotaOf(session) > 1 ? " chances" : " chance") + " per week";
    $("press").textContent = left > 0 ? "PICK YOUR STICKER" : welcomeText();
    $("more").hidden = !canPull();
  }
  function subscribeStock() {
    if (stockUnsub) { try { stockUnsub(); } catch (e) {} stockUnsub = null; }
    stockLeft = null; if (!session || !db) return;
    curWeek = weekInfo().key;
    stockUnsub = db.doc("stock/" + stockId(session.role, curWeek)).onSnapshot(function (snap) {
      stockLeft = snap.exists && snap.data() && snap.data().left ? snap.data().left : null; renderStock();
    }, function () {});
  }
  function setSession(s, pulls) {
    unsubs.forEach(function (u) { try { u(); } catch (e) {} }); unsubs = [];
    if (stockUnsub) { try { stockUnsub(); } catch (e) {} stockUnsub = null; }
    session = s; hist = pulls || []; stockLeft = null; $("gmsg").textContent = "";
    $("result").hidden = true; clearSpun();
    if (s && db) {
      unsubs.push(db.doc("history/" + s.usn).onSnapshot(function (snap) {
        hist = snap.exists && snap.data() && Array.isArray(snap.data().pulls) ? snap.data().pulls : [];
        renderAcct(); paintLeft();
      }, function () {}));
      subscribeStock();
    }
    renderAcct(); paintLeft();
    if (s && machineOn && $("load").style.display === "none") show("mode");
    $("toview").hidden = !(s && s.role === "curator"); if (s && s.role === "curator") initCurator(); $("to3").disabled = !s; $("who3").textContent = s ? s.name + " \u00B7 " + CONFIG[s.role].label : "";
  }
  setInterval(function () {
    if (!session) return;
    if (weekInfo().key !== curWeek) { subscribeStock(); }
    renderAcct(); paintLeft();
  }, 15000);

  $("usnform").addEventListener("submit", function (e) {
    e.preventDefault(); if (busy) return;
    var typed = $("usn").value.trim(), u = normUsn(typed); msg("");
    if (!u) { msg("Type your USN first."); return; }
    if (!USN_RE.test(u)) { msg("That USN has characters we can't accept. Use letters, numbers and . _ - only."); return; }
    $("usnbtn").disabled = true; msg("Checking...");
    dbReady.then(function () {
      if (!db) { msg("Member list is not connected (database not available). Open the published page while signed in to Claude, not the local file."); return; }
      return db.doc("members/" + u).get().then(function (snap) {
        if (!snap.exists) { msg("This USN is not registered. Check the spelling or ask an admin."); return; }
        var d = snap.data() || {};
        return db.doc("history/" + u).get().then(function (h) {
          var pulls = h.exists && h.data() && Array.isArray(h.data().pulls) ? h.data().pulls : [];
          setSession({ usn: u, name: typed.toUpperCase(), role: d.role === "curator" ? "curator" : "member", unl: d.unlimited === true }, pulls);
          msg("");
          goPage(3); runLoading();
        });
      });
    }).catch(function () { msg("Could not reach the member list. Please try again."); }).then(function () { $("usnbtn").disabled = false; });
  });
  
  paintLeft();
  goPage(1);

  $("start").addEventListener("click", function () { SFX.press(); show("idle"); });
  $("m-try").addEventListener("click", function () { SFX.press(); practice = true; show("idle"); clearSpun(); $("press").textContent = "PRACTICE ROUND"; $("gmsg").textContent = "Practice only: nothing is saved or used. Press GACHA to try it!"; });
  $("m-go").addEventListener("click", function () { SFX.press(); practice = false; show("idle"); clearSpun(); $("gmsg").textContent = ""; paintLeft(); });
  $("more").addEventListener("click", function () { if (busy) return; SFX.move(); $("result").hidden = true; clearSpun(); if (practice) { show("mode"); paintLeft(); } });
  $("trayimg").addEventListener("click", openRes);
  $("result").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("result").hidden = true; });
  /* tombol Enter: Rules -> USN, USN -> Gacha, dan di halaman Gacha = tekan GACHA / PULL AGAIN */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || e.repeat) return;
    var t = e.target, tag = t && t.tagName ? t.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button" || tag === "a") return;
    if (!$("p1").hidden) { e.preventDefault(); $("to2").click(); return; }
    if (!$("p2").hidden) { if (!$("to3").disabled) { e.preventDefault(); $("to3").click(); } return; }
    if ($("p3").hidden) return;
    e.preventDefault();
    if (!$("result").hidden) { if (!$("more").hidden) $("more").click(); return; }
    if ($("load").style.display !== "none") return;
    if ($("mode").style.display !== "none") return;
    if (!$("go").disabled) $("go").click();
  });

  function flash(short, long) { $("press").textContent = short; $("gmsg").textContent = long || ""; busy = false; $("go").disabled = false; }
  $("form").addEventListener("submit", function (e) {
    e.preventDefault(); if (busy || $("load").style.display !== "none") return;
    if ($("intro").style.display !== "none") { clearTimers(); show("idle"); }
    if (!session) {
      $("press").textContent = "ENTER YOUR USN FIRST";
      goPage(2); $("usn").focus({ preventScroll: true });
      return;
    }
    $("gmsg").textContent = "";
    if (practice) {
      busy = true; $("go").disabled = true; SFX.press();
      var pk = drawFrom({ rare: 19, epic: 14, legendary: 10, mythic: 7, secret: 6 }) || "rare", ps = Math.floor(Math.random() * 1e9);
      spin(pk, function () { $("press").textContent = "PRACTICE ROUND"; reveal(pk, ps, "practice", "PRACTICE ROUND: nothing was saved or used. Your real gacha is still waiting!", true); });
      return;
    }
    if (!started()) { flash("GACHA OPENS MONDAY", "The gacha opens on Monday, 30 November 2026 at 00:00 WIB. See you then!"); return; }
    busy = true; $("go").disabled = true; SFX.press();
    setTimeout(function () { if (busy) { busy = false; $("go").disabled = false; } }, 60000);
    if (!canPull()) {
      var last = lastThisWeek();
      if (last) reveal(last.key, last.seed, last.week, "Welcome back! Here is your sticker.");
      else flash(welcomeText(), "Great to see you again! Thanks for playing.");
      return;
    }
    $("press").textContent = "CONNECTING...";
    if (!db) { flash("NOT CONNECTED", "The database isn't available in this view, so the pull can't be saved. Open the page in Claude while signed in."); return; }
    doPull(session).then(function (res) {
      if (res.err === "quota") { hist = res.pulls || hist; renderAcct(); paintLeft(); flash(welcomeText(), "Great to see you again! You already used your gacha chance for this week. Come back Monday!"); return; }
      if (res.err === "empty") { flash("STOCK IS EMPTY", "The " + CONFIG[session.role].label.toLowerCase() + " stock has run out."); return; }
      if (res.err === "unregistered") { flash("USN NOT REGISTERED", "This USN was removed from the list."); setSession(null); return; }
      if (res.err === "role") { flash("ACCOUNT CHANGED", "Your account type changed. Please enter your USN again."); setSession(null); return; }
      hist = res.pulls; var en = res.entry;
      spin(en.key, function () { reveal(en.key, en.seed, res.week, ""); });
    }, function (er) {
      if (er && er.code === "busy") flash("MACHINE IS BUSY", "Many people are pulling right now. Please press GACHA again in a moment.");
      else flash("COULD NOT SAVE", "Your pull could not be saved, so nothing was used. Check your connection and access level, then try again.");
    });
  });

  /* ====== CURATOR VIEW: input USN + who pulled what (for anyone logged in with a curator USN) ====== */
  var curatorOn = false;
  function initCurator() {
    if (curatorOn || !db) return; curatorOn = true;
    var roster = {}, week = {}, sUn = [], sure = "";
    $("roster-add").addEventListener("click", function () {
      if (!session || session.role !== "curator") return;
      var rmsg = $("roster-msg"), role = $("roster-role").value, jobs = [], bad = [], seen = {};
      $("roster-in").value.split(/[\s,;]+/).forEach(function (raw) {
        if (!raw) return; var id = normUsn(raw);
        if (!USN_RE.test(id) || (session && session.usn === id)) { bad.push(raw); return; }
        if (!seen[id]) { seen[id] = 1; jobs.push({ id: id, raw: raw }); }
      });
      if (!jobs.length) { rmsg.textContent = bad.length ? "Rejected: " + bad.slice(0, 5).join(", ") : "Nothing to add."; return; }
      $("roster-add").disabled = true; rmsg.textContent = "Saving..."; var added = 0, updated = 0, failed = [];
      jobs.reduce(function (p, j) {
        return p.then(function () {
          var old = roster[j.id], data = { usn: j.raw, role: role, addedAt: (old && old.addedAt) || Date.now() };
          if (old && old.unlimited) data.unlimited = true;
          return db.doc("members/" + j.id).set(data).then(function () { if (old) updated++; else added++; }, function () { failed.push(j.raw); });
        });
      }, Promise.resolve()).then(function () {
        rmsg.textContent = "Added " + added + ", updated " + updated + (failed.length ? ", failed " + failed.length : "") + (bad.length ? ", rejected " + bad.join(", ") : "") + ".";
        $("roster-in").value = failed.join("\n"); $("roster-add").disabled = false;
      });
    });
    function nameOf(id) { return String((roster[id] && roster[id].usn) || id).toUpperCase(); }
    function renderAll() {
      var ids = Object.keys(roster).filter(function (i) { return !roster[i].unlimited; }).sort(), tb = $("rbody"), wk = weekInfo().key; tb.textContent = ""; $("rcount").textContent = String(ids.length);
      ids.forEach(function (id) {
        var m = roster[id], tr = el("tr"), h = week[id] || [], used = h.filter(function (p) { return p.week === wk; }), last = h.length ? h[h.length - 1] : null;
        var role = m.role === "curator" ? "curator" : "member";
        tr.appendChild(el("td", "", nameOf(id))); tr.appendChild(el("td", "", role));
        var td3 = el("td"); if (last && RAR[last.key]) td3.appendChild(el("span", "chip " + CLS[last.key], RAR[last.key].name)); else td3.textContent = "\u2014";
        tr.appendChild(td3); tr.appendChild(el("td", "", m.unlimited ? "\u221E" : used.length + "/" + CONFIG[role].pullsPerWeek));
        var td5 = el("td"); if (!session || session.usn !== id) { var rm = el("button", "lnk", sure === id ? "Sure?" : "Remove"); rm.type = "button";
          rm.addEventListener("click", function () {
            if (sure === id) { sure = ""; db.doc("members/" + id).delete().catch(function () { $("roster-msg").textContent = "Could not remove " + id + "."; }); return; }
            sure = id; renderAll(); setTimeout(function () { if (sure === id) { sure = ""; renderAll(); } }, 3000);
          }); td5.appendChild(rm); }
        tr.appendChild(td5); tb.appendChild(tr);
      });
      var box = $("tierlist"); box.textContent = "";
      KEYS.slice().reverse().forEach(function (k) {
        var who = [];
        Object.keys(week).sort().forEach(function (id) { var n = (week[id] || []).filter(function (p) { return p.key === k; }).length; if (n) who.push(nameOf(id) + (n > 1 ? " \u00D7" + n : "")); });
        var row = el("div", "trow"); row.appendChild(el("span", "chip " + CLS[k], RAR[k].name + " (" + who.length + ")"));
        row.appendChild(el("span", "tnames", who.length ? who.join(", ") : "\u2014")); box.appendChild(row);
      });
    }
    function sub(q, fn) { sUn.push(q.onSnapshot(fn, function () {})); }
    sub(db.collection("members"), function (snap) { roster = {}; snap.docs.forEach(function (d) { roster[d.id] = d.data() || {}; }); renderAll(); });
    sub(db.collection("history"), function (snap) { week = {}; snap.docs.forEach(function (d) { var x = d.data(); week[d.id] = x && Array.isArray(x.pulls) ? x.pulls : []; }); renderAll(); });
    var stockU = [], adminWeek = "";
    function subStock() {
      stockU.forEach(function (u) { u(); }); stockU = []; adminWeek = weekInfo().key;
      ["member"].forEach(function (sc) {
        var holderEl = $("astock-" + sc); renderChips(holderEl, null, CONFIG[sc].stock);
        stockU.push(db.doc("stock/" + stockId(sc, adminWeek)).onSnapshot(function (snap) {
          renderChips(holderEl, snap.exists && snap.data() ? snap.data().left : null, CONFIG[sc].stock);
        }, function () {}));
      });
    }
    subStock(); setInterval(function () { if (weekInfo().key !== adminWeek) subStock(); }, 30000);
  }

  $("dl").addEventListener("click", function () {
    if (!current) return;
    function viaLink(href) {
      var l = document.createElement("a"); l.href = href; l.download = current.file; document.body.appendChild(l); l.click(); l.remove();
    }
    if (!downloads) { viaLink(current.url); return; }
    fetch(current.url).then(function (r) { return r.blob(); }).then(function (blob) {
      return downloads.save({ filename: current.file, data: blob });
    }).catch(function (er) {
      if (er && er.code === "declined") return;
      $("dl").hidden = true; $("savehint").hidden = false;
    });
  });
})();
