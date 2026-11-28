/* ====== URUTAN GACHA (edit di VS Code) ======
   Baris ke-N = tier yang didapat orang yang gacha ke-N dalam minggu itu (urutan siapa pun yang duluan menarik).
   Contoh: baris "// 1" = gacha pertama, "// 56" = gacha terakhir.

   Pilihan tier: "rare", "epic", "legendary", "mythic", "secret"

   ATURAN: jumlah tiap tier harus sama dengan stok di CONFIG (js/app.js):
   secret 6, mythic 7, legendary 10, epic 14, rare 19 = 56 (satu sticker per member).
   Kalau jumlahnya tidak cocok, peringatan muncul di Console browser (F12).
   Urutan ini diulang tiap minggu (stok reset Senin 00:00 WIB).
   Hanya berlaku untuk member. Curator dan akun test tetap acak.
   Kosongkan array (window.GACHA_ORDER = []) kalau mau kembali ke acak. */
window.GACHA_ORDER = [
  "epic",        // 1
  "legendary",   // 2
  "secret",      // 3
  "rare",        // 4
  "epic",        // 5
  "mythic",      // 6
  "rare",        // 7
  "legendary",   // 8
  "epic",        // 9
  "rare",        // 10
  "epic",        // 11
  "secret",      // 12
  "legendary",   // 13
  "mythic",      // 14
  "rare",        // 15
  "rare",        // 16
  "epic",        // 17
  "rare",        // 18
  "legendary",   // 19
  "epic",        // 20
  "mythic",      // 21
  "secret",      // 22
  "rare",        // 23
  "legendary",   // 24
  "epic",        // 25
  "rare",        // 26
  "rare",        // 27
  "epic",        // 28
  "legendary",   // 29
  "mythic",      // 30
  "secret",      // 31
  "rare",        // 32
  "epic",        // 33
  "rare",        // 34
  "rare",        // 35
  "legendary",   // 36
  "epic",        // 37
  "mythic",      // 38
  "rare",        // 39
  "secret",      // 40
  "legendary",   // 41
  "epic",        // 42
  "rare",        // 43
  "rare",        // 44
  "epic",        // 45
  "mythic",      // 46
  "legendary",   // 47
  "rare",        // 48
  "epic",        // 49
  "secret",      // 50
  "rare",        // 51
  "legendary",   // 52
  "epic",        // 53
  "mythic",      // 54
  "rare",        // 55
  "rare"         // 56
];

(function () {
  var want = { secret: 6, mythic: 7, legendary: 10, epic: 14, rare: 19 }, got = {}, o = window.GACHA_ORDER;
  if (!o.length) return;
  o.forEach(function (k) { got[k] = (got[k] || 0) + 1; });
  var bad = Object.keys(want).filter(function (k) { return got[k] !== want[k]; });
  if (o.length !== 56 || bad.length || Object.keys(got).length !== 5) console.warn("[gacha-order] jumlah tidak cocok dengan stok. Total " + o.length + ", dapat:", got, "seharusnya:", want);
})();
