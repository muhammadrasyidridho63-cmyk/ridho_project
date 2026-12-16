# Ridho Project — Patch Frontend v1.6

Patch perbaikan di atas paket logo v1.5, hasil audit Tim AI 15 Desember 2026. Belum boleh disebut rilis bersih sebelum dideploy dan diverifikasi live.
Live saat audit (19.56–19.59 WIB): aset/kode baru sudah tampil, tetapi service
worker masih cache `ridho-project-v1`. Target patch ini: frontend **v1.6**,
cache **`ridho-project-v5`**. Frontend saja — tidak ada langkah Apps Script
"New version" untuk paket ini.

Isi perbaikan: service worker/cache baru dengan precache aset v1.5 (API Apps
Script tetap tidak dicache; `admin.html`, `js/admin.js`, dan `css/admin.css`
online saja, tidak masuk precache maupun cache runtime); petunjuk pemulihan internal
dihapus dari login admin dan logo R ditampilkan; timeline Pengalaman
terpusat; wadah chip kosong tidak dirender; judul dokumen per rute,
`aria-current`, `aria-expanded`/`aria-controls` menu, label pencarian,
`aria-pressed` filter, fokus isi saat ganti rute; canonical + Open Graph/
Twitter dasar; `robots.txt`; menu tombol dipakai sampai 1023px karena ukur
CSS lokal menunjukkan menu penuh butuh sekitar 900px lebih; penanda
`frontend-v1.6`.

Form kontak juga mengirim honeypot `website` (di luar layar, tidak bisa
ditab, disembunyikan dari pembaca layar) dan `kunciIdempotensi` per
percobaan: retry isi yang sama memakai kunci yang sama, isi berubah atau
percobaan sesudah sukses memakai kunci baru. Respons `duplikat:true`
diperlakukan sebagai sukses dan error `RATE_LIMITED` ditampilkan jelas.
Kompatibel backend lama lokal: dispatcher meneruskan payload dan aksi kontak
hanya membaca `nama`/`email`/`subjek`/`pesan`, jadi kedua field tambahan
diabaikan sampai backend baru dipasang; `js/api.js` tidak diubah.

Tidak diubah: audiens, CTA, bahasa menu, isi CMS, foto, screenshot, backend.
Tanpa `sitemap.xml` dengan sengaja: rute situs adalah hash SPA (`#/projects`
dan seterusnya bukan URL terpisah bagi mesin pencari) dan isi CMS dirender
JavaScript, jadi sitemap praktis hanya beranda dan nilainya kecil; canonical
+ robots + OG lebih jujur untuk arsitektur ini.

## Peta berkas (root ZIP = root proyek Vercel)

Timpa:
- `index.html`, `admin.html`, `sw.js`, `css/style.css`, `js/app.js`
- `manifest.json` dan aset logo/ikon (`logo-ridho.svg`, `favicon.svg`,
  `favicon.ico`, `favicon-32.png`, `apple-touch-icon-180.png`,
  `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) — tidak berubah
  dari v1.5, disertakan agar satu deploy benar-benar utuh.

Tambah baru:
- `robots.txt`

Jangan sentuh / tidak ada di paket ini:
- `js/config.js` (memuat alamat backend live), `js/api.js`, `js/admin.js`,
  `css/admin.css`, backend Apps Script, Spreadsheet CMS, pengaturan,
  trigger, dan token. `README-PATCH.md` boleh ikut tersalin/terdeploy tetapi tidak perlu; boleh juga dihapus dari folder tujuan.

## Deploy

1. Cadangkan folder frontend live atau catat deployment Vercel terakhir;
   cadangkan juga Spreadsheet CMS dan berkas backend saat ini sebelum
   penimpaan pertama (patch ini tidak menyentuhnya, cadangannya untuk aman).
2. Ekstrak ZIP, salin isinya persis ke folder proyek Vercel dengan izin timpa.
   `README-PATCH.md` boleh ikut tersalin tetapi tidak wajib dideploy; hapus
   dari folder tujuan bila tidak ingin ikut. Bila lewat Git, cek
   `git status --short` dulu: berkas peta di atas boleh berubah, dan
   `README-PATCH.md` juga wajar muncul baru/berubah bila tidak dihapus;
   `js/config.js` tidak boleh ikut berubah.
3. Deploy, lalu buka https://acididho.my.id/ dan hard-refresh
   (Ctrl+Shift+R). Bila tampilan lama masih muncul, tutup semua tab situs
   lalu buka lagi agar service worker v5 mengambil alih.

## Verifikasi live (jangan percaya unggahan saja)

- `/sw.js` terbaca `ridho-project-v5`; sumber halaman memuat
  `frontend-v1.6`.
- Judul tab berubah per menu; Pengalaman terpusat; Projects tanpa ruang chip
  kosong; login admin tanpa petunjuk internal dan berlogo R.
- Menu tombol di ponsel/tablet (390 dan 768px), rasa gulir Lenis, console.
- Satu uji form dummy terkendali dan login admin oleh pemilik bila disetujui
  terpisah — belum terbukti oleh patch ini.
- PWA terpasang lama mungkin perlu dihapus dan dipasang ulang.

## Rollback

Kembalikan deployment Vercel sebelumnya, atau timpa kembali paket
`RIDHO-PROJECT-LOGO-v1.5-patch.zip` (cache v4) plus hapus `robots.txt` bila
diinginkan, lalu hard-refresh. Catatan jujur: live sebelum v1.6 adalah
campuran dengan cache v1, jadi rollback persis ke keadaan itu hanya lewat
cadangan/deployment sebelumnya, bukan lewat paket v1.5.

## Belum terbukti

Render browser/ponsel/tablet fisik, Lenis runtime, console/network, form
terkirim, login/CRUD, email, PWA offline/instalasi, dan cache pengunjung
lama. Uji lokal patch adalah sintaks, struktur, stub DOM, dan ukur CSS.
