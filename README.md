# Sticker Gacha

Situs statis (HTML + CSS + JS), tanpa build. Buka `index.html` langsung atau lewat ekstensi **Live Server** di VS Code.

## Edit
- Daftar member dan curator: `js/roster.js`
- **Urutan hasil gacha (ke-1 sampai ke-56): `js/gacha-order.js`**. Baris ke-N = tier untuk gacha ke-N dalam seminggu. Jumlah tiap tier harus 6 secret, 7 mythic, 10 legendary, 14 epic, 19 rare.
- Gambar sticker: `images/sticker-rare.png`, `sticker-epic.png`, `sticker-legendary.png`, `sticker-mythic.png`, `sticker-secret.png` (path-nya di `js/sticker-data.js`)
- Tanggal buka gacha, stok, kuota: bagian SETTINGS di atas `js/app.js` (`START_AT`, `TRIAL`, `CONFIG`)
- Tampilan: `css/style.css`

Saat tes, `TRIAL = true` (gacha langsung terbuka). Ubah ke `false` agar terkunci sampai Senin 30 Nov 2026 00:00 WIB.

## Publish ke GitHub Pages
1. Buat repo baru di GitHub (mis. `sticker-gacha`).
2. Di folder ini jalankan:
   ```
   git init
   git add .
   git commit -m "sticker gacha"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sticker-gacha.git
   git push -u origin main
   ```
3. Di GitHub: **Settings > Pages > Source: Deploy from a branch > main / (root) > Save**.
4. Tunggu 1-2 menit, situs ada di `https://USERNAME.github.io/sticker-gacha/`.

## Catatan penting
- Data (kuota mingguan, stok, riwayat) disimpan di **browser masing-masing** (localStorage), bukan di server. Ganti browser/perangkat = kuota ulang, dan Curator view hanya melihat data browser itu.
- Semua isi `js/roster.js` bisa dibaca publik di GitHub Pages, termasuk USN curator. Siapa pun yang tahu USN curator bisa login sebagai curator.
- Untuk kuota dan stok terpusat antar semua member, perlu backend (mis. Firebase Firestore).

## Firebase (stok dan urutan gacha bersama, real-time)
Tanpa Firebase, data tersimpan di browser masing-masing (hanya cocok untuk tes). Supaya semua member berbagi stok dan urutan gacha ke-1 sampai ke-56:

1. Buka https://console.firebase.google.com, klik **Create a project** (Analytics boleh dimatikan).
2. Menu **Build > Firestore Database > Create database**. Pilih lokasi `asia-southeast2 (Jakarta)`, mode **production**.
3. Tab **Rules**: hapus isinya, tempel isi file `firestore.rules`, klik **Publish**.
4. **Project settings** (ikon gerigi) > **Your apps** > ikon **</>** (Web) > beri nama > **Register app**. Salin bagian `firebaseConfig`.
5. Buka `js/firebase-config.js`, ganti semua nilai `ISI...` dengan config itu, simpan, lalu upload ulang ke GitHub.
6. Buka situsnya. Selama `projectId` masih `ISI_PROJECT_ID`, situs memakai penyimpanan lokal browser.

Catatan: tanpa login, orang yang paham teknis masih bisa membaca `js/gacha-order.js` dan mengubah data lewat console browser.
