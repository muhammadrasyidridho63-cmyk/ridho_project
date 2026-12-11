/* ============================================================================
 * app.js — SPA Ridho Project (router hash instan + render 6 section)
 * - Router berbasis hash: #/beranda #/tentang #/projects #/skills
 *   #/pengalaman #/kontak.
 * - Navigasi antar menu INSTAN dari data memori: setelah boot, berpindah
 *   menu = 0 panggilan jaringan. Skeleton hanya tampil bila render > 90 ms.
 * - Konten dirakit di elemen terpisah lalu ditukar sekali; seq guard
 *   mencegah respons lama menimpa halaman yang lebih baru.
 * - Navigasi baru selalu mulai dari atas; filter proyek direset saat
 *   masuk halaman Projects (v1.4).
 * - Filter Projects 100% client-side. Form kontak: 1 panggilan tulis.
 * - Smooth scrolling Lenis v1.3 (duration 1.2): hanya halaman publik,
 *   bukan dashboard admin. anchors:false WAJIB — semua tautan adalah rute
 *   hash SPA (#/projects dst.), bukan anchor dalam halaman. Pemulihan
 *   posisi gulir antar halaman memakai scrollTo immediate agar seketika.
 *   Hormati prefers-reduced-motion; bila CDN Lenis gagal, gulir bawaan.
 * ========================================================================== */
'use strict';

/* ---------- Utilitas murni (bisa diuji di Node) ---------- */
function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function urlDriveTampil(v) {
  var s = String(v || '').trim(); if (!s) return '';
  var m = s.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/) || s.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
  if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000';
  if (/^[A-Za-z0-9_-]{20,}$/.test(s)) return 'https://drive.google.com/thumbnail?id=' + s + '&sz=w1000';
  return s;
}
/* Filter murni: kategori + pencarian judul/teknologi/deskripsi. */
function filterProjects(list, kategori, cari) {
  var kat = String(kategori || 'Semua');
  var q = String(cari || '').trim().toLowerCase();
  return (list || []).filter(function (p) {
    if (kat !== 'Semua' && String(p.Kategori) !== kat) return false;
    if (!q) return true;
    var gabung = (String(p.Judul) + ' ' + String(p.Teknologi) + ' ' + String(p.Deskripsi)).toLowerCase();
    return gabung.indexOf(q) !== -1;
  });
}
function parseSosial(json) {
  try { var o = JSON.parse(json || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { filterProjects: filterProjects, esc: esc, urlDriveTampil: urlDriveTampil, parseSosial: parseSosial };
}

/* ---------- Sisa berkas hanya berjalan di peramban ---------- */
if (typeof window !== 'undefined' && typeof document !== 'undefined') (function () {

var DATA = null;              // hasil 'portfolio.boot' (satu-satunya data halaman)
var SEQ = 0;                  // penjaga urutan navigasi
var HALAMAN_SAH = ['beranda', 'tentang', 'projects', 'skills', 'pengalaman', 'kontak'];
var HST = {};                 // state per halaman: {gulir, filter, cari}
HALAMAN_SAH.forEach(function (h) { HST[h] = { gulir: 0, filter: 'Semua', cari: '' }; });
var halamanAktif = '';

/* ---------- Smooth scrolling (Lenis) ---------- */
var lenis = null;
try {
  var kurangiGerak = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!kurangiGerak && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({ autoRaf: true, duration: 1.2, anchors: false });
  }
} catch (e) { lenis = null; } // CDN gagal / peramban lama: gulir bawaan, situs tetap jalan
/* Pindah posisi gulir SEKETIKA (ganti halaman / segarkan data).
   Lewat Lenis agar momentum gulir lama tidak menyeret halaman baru. */
function gulirKe(y) {
  if (lenis) lenis.scrollTo(y || 0, { immediate: true, force: true });
  else window.scrollTo(0, y || 0);
}

function ikon(nama, ukuran) {
  return '<svg class="ikon" width="' + (ukuran || 20) + '" height="' + (ukuran || 20) + '" aria-hidden="true"><use href="#i-' + nama + '"></use></svg>';
}
/* Inisial tile skill: huruf awal tiap kata (maks 3), mis. "Google Apps Script" -> "GAS". */
function inisialSkill(nama) {
  var kata = String(nama || '').split(/[\s&]+/).filter(Boolean);
  return kata.slice(0, 3).map(function (k) { return k.charAt(0).toUpperCase(); }).join('') || '?';
}
/* Inisial nama untuk lingkaran hero bila foto kosong. */
function inisialNama(nama) {
  var kata = String(nama || 'R').split(/\s+/).filter(Boolean);
  return kata.slice(0, 2).map(function (k) { return k.charAt(0).toUpperCase(); }).join('') || 'R';
}

/* ================= Render per section ================= */
function renderBeranda(d) {
  var p = d.profil || {};
  var sosial = parseSosial(p.Link_Sosial);
  var tautanSosial = '';
  [['github', sosial.github], ['linkedin', sosial.linkedin], ['instagram', sosial.instagram]].forEach(function (s) {
    if (s[1]) tautanSosial += '<a class="sosial" href="' + esc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + s[0] + '">' + ikon(s[0], 20) + '</a>';
  });
  var cv = p.File_CV
    ? '<a class="btn btn-garis-terang" href="' + esc(p.File_CV) + '" target="_blank" rel="noopener">' + ikon('download', 18) + ' Unduh CV</a>'
    : ''; // CV belum ada di CMS: jangan tampilkan tombol mati
  /* Judul raksasa: kata terakhir jabatan disorot kuning, sisanya hijau tua. */
  var kataJabatan = String(p.Jabatan || 'Full-Stack Web Developer').split(/\s+/).filter(Boolean);
  var judulHero = kataJabatan.length > 1
    ? esc(kataJabatan.slice(0, -1).join(' ')) + ' <span class="sorot">' + esc(kataJabatan[kataJabatan.length - 1]) + '</span>'
    : '<span class="sorot">' + esc(kataJabatan[0] || 'Developer') + '</span>';
  /* Area foto: lingkaran kuning besar; foto kosong -> inisial nama. */
  var foto = urlDriveTampil(p.Foto);
  var isiLingkaran = foto
    ? '<img src="' + esc(foto) + '" alt="Foto ' + esc(p.Nama || 'Ridho') + '">'
    : '<span class="hero-inisial" aria-hidden="true">' + esc(inisialNama(p.Nama)) + '</span>';
  /* Band hijau: kolom Contact dari profil. */
  var bandKontak = '';
  if (p.Email) bandKontak += barisBand('mail', p.Email, 'mailto:' + p.Email);
  if (p.No_WA) bandKontak += barisBand('phone', p.No_WA, 'https://wa.me/' + String(p.No_WA).replace(/\D/g, '').replace(/^0/, '62'));
  if (p.Alamat) bandKontak += barisBand('map-pin', p.Alamat, '');
  if (!bandKontak) bandKontak = barisBand('user', p.Nama || 'Ridho', '');
  /* Band hijau: kolom Skills, maks 6 tile pertama. */
  var tiles = (d.skills || []).slice(0, 6).map(function (s) {
    return '<div class="tile"><span class="tile-inisial">' + esc(inisialSkill(s.Nama_Skill)) + '</span>' +
      '<span class="tile-nama">' + esc(s.Nama_Skill) + '</span></div>';
  }).join('');
  return '<section class="hero">' +
    '<div class="wadah hero-dalam">' +
      '<div class="hero-teks">' +
        '<p class="hero-merek-script">' + esc(p.Nama || 'Ridho Project') + '</p>' +
        '<h1 class="hero-judul">' + judulHero + '</h1>' +
        '<p class="hero-script">' + esc(p.Tagline || '') + '</p>' +
        '<p class="hero-paragraf">' + esc(p.Deskripsi || '') + '</p>' +
        '<div class="hero-aksi">' +
          '<a class="btn btn-utama" href="#/projects">Lihat Project ' + ikon('arrow-right', 18) + '</a>' +
          '<a class="btn btn-garis-terang" href="#/tentang">Tentang Saya</a>' + cv +
        '</div>' +
        (tautanSosial ? '<div class="hero-sosial">' + tautanSosial + '</div>' : '') +
      '</div>' +
      '<div class="hero-foto"><div class="hero-lingkaran">' + isiLingkaran + '</div></div>' +
    '</div>' +
    '<div class="wadah"><div class="band">' +
      '<div class="band-kolom"><h3 class="band-judul">Contact</h3>' + bandKontak + '</div>' +
      '<div class="band-kolom"><h3 class="band-judul">Skills</h3>' +
      (tiles ? '<div class="tile-baris">' + tiles + '</div>' : '<p class="band-info">Skills sedang diperbarui.</p>') +
      '</div>' +
    '</div></div>' +
  '</section>' +
  '<section class="wadah seksi">' +
    '<div class="kepala-projects"><span class="ikon-koper">' + ikon('briefcase', 26) + '</span>' +
    '<h2 class="judul-besar">My Projects</h2><span class="garis-putus" aria-hidden="true"></span>' +
    ((d.projects || []).length > 3 ? '<a class="btn btn-utama" href="#/projects">Lihat Semua ' + ikon('arrow-right', 18) + '</a>' : '') + '</div>' +
    '<div class="grid-project">' + (d.projects || []).slice(0, 3).map(kartuProject).join('') + '</div>' +
  '</section>';
}
function barisBand(ic, nilai, href) {
  var isi = href ? '<a href="' + esc(href) + '" target="' + (href.indexOf('http') === 0 ? '_blank" rel="noopener' : '_self') + '">' + esc(nilai) + '</a>' : esc(nilai);
  return '<div class="band-info"><span class="band-ikon">' + ikon(ic, 18) + '</span><span>' + isi + '</span></div>';
}

function kartuProject(p) {
  var gambar = urlDriveTampil(p.Gambar);
  var visual = gambar
    ? '<img class="kartu-gambar" src="' + esc(gambar) + '" alt="' + esc(p.Judul) + '" loading="lazy">'
    : '<div class="kartu-gambar kartu-gambar-kosong" aria-hidden="true"><span>' + esc(inisialNama(p.Judul)) + '</span></div>';
  var tags = String(p.Teknologi || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean)
    .map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
  var aksi = '';
  if (p.Link_Demo) aksi += '<a class="tautan-utama" href="' + esc(p.Link_Demo) + '" target="_blank" rel="noopener">Live Demo ' + ikon('external', 16) + '</a>';
  if (p.Link_Repo) aksi += '<a class="tautan-hantu" href="' + esc(p.Link_Repo) + '" target="_blank" rel="noopener">' + ikon('github', 16) + ' Repository</a>';
  /* Satu CTA utama per kartu; Repository hanya tautan sekunder bila ada. */
  return '<article class="kartu kartu-project">' +
    '<div class="kartu-visual">' + visual + '<span class="lencana lencana-kategori">' + esc(p.Kategori) + '</span></div>' +
    '<div class="kartu-isi"><h3>' + esc(p.Judul) + '</h3><p class="kartu-desk">' + esc(p.Deskripsi) + '</p>' +
    (tags ? '<div class="tag-baris">' + tags + '</div>' : '') +
    (aksi ? '<div class="kartu-aksi">' + aksi + '</div>' : '') +
    '</div></article>';
}

function renderTentang(d) {
  var p = d.profil || {};
  var foto = urlDriveTampil(p.Foto);
  var visual = foto
    ? '<div class="kartu foto-bungkus"><img class="foto-profil" src="' + esc(foto) + '" alt="Foto ' + esc(p.Nama || 'Ridho') + '"></div>'
    : ''; // tanpa foto asli, jangan sisakan kotak placeholder besar
  var fakta = '';
  if (p.Alamat) fakta += barisFakta('map-pin', 'Domisili', p.Alamat);
  if (p.Email) fakta += barisFakta('mail', 'Email', p.Email);
  if (p.Jabatan) fakta += barisFakta('briefcase', 'Peran', p.Jabatan);
  return '<section class="wadah seksi">' + '<h2 class="judul-seksi">Tentang Saya</h2>' +
    '<div class="tentang-grid' + (foto ? '' : ' tanpa-foto') + '">' + visual +
    '<div><p class="teks-isi">' + esc(p.Deskripsi || '') + '</p>' +
    '<p><span class="lencana lencana-tersedia"><span class="titik-status"></span> Tersedia untuk project</span></p>' +
    (fakta ? '<dl class="fakta">' + fakta + '</dl>' : '') +
    '</div></div></section>';
}
function barisFakta(ic, label, nilai) {
  return '<div class="fakta-baris"><dt>' + ikon(ic, 18) + ' ' + esc(label) + '</dt><dd>' + esc(nilai) + '</dd></div>';
}

function renderProjects(d) {
  var st = HST.projects;
  var ada = {};
  (d.projects || []).forEach(function (p) { if (p.Kategori) ada[String(p.Kategori)] = true; });
  var kategori = ['Website', 'Web App', 'Lainnya'].filter(function (k) { return ada[k]; });
  Object.keys(ada).sort().forEach(function (k) { if (kategori.indexOf(k) === -1) kategori.push(k); });
  if (kategori.length > 1) kategori.unshift('Semua');
  else kategori = []; // satu kategori: pill filter tidak memberi pilihan
  var pills = kategori.map(function (k) {
    return '<button type="button" class="pill' + (st.filter === k ? ' aktif' : '') + '" data-filter="' + esc(k) + '">' + esc(k) + '</button>';
  }).join('');
  return '<section class="wadah seksi latar-surface">' +
    '<div class="kepala-projects"><span class="ikon-koper">' + ikon('briefcase', 26) + '</span>' +
    '<h2 class="judul-besar">My Projects</h2><span class="garis-putus" aria-hidden="true"></span></div>' +
    '<div class="bilah-filter"><div class="pill-baris" role="group" aria-label="Filter kategori">' + pills + '</div>' +
    '<label class="kotak-cari">' + ikon('search', 18) + '<input id="cari-project" type="search" placeholder="Cari project atau teknologi…" value="' + esc(st.cari) + '" autocomplete="off"></label></div>' +
    '<div id="grid-project">' + gridProjects(d) + '</div></section>';
}
function gridProjects(d) {
  var hasil = filterProjects(d.projects || [], HST.projects.filter, HST.projects.cari);
  if (!hasil.length) {
    return '<div class="keadaan-kosong">' + ikon('search', 40) +
      '<p>Tidak ada project yang cocok dengan filter ini.</p>' +
      '<button type="button" class="btn btn-utama" id="reset-filter">Reset Filter</button></div>';
  }
  return '<div class="grid-project">' + hasil.map(kartuProject).join('') + '</div>';
}

function renderSkills(d) {
  var grup = {};
  (d.skills || []).forEach(function (s) { (grup[s.Kategori] = grup[s.Kategori] || []).push(s); });
  var ikonGrup = { Frontend: 'layout', Backend: 'server', Tools: 'wrench' };
  var isi = Object.keys(grup).map(function (g) {
    var baris = grup[g].map(function (s) {
      // Level persen CMS sengaja tidak ditampilkan: tidak ada dasar ukur/bukti.
      return '<li class="skill-baris"><span class="skill-inisial" aria-hidden="true">' + esc(inisialSkill(s.Nama_Skill)) + '</span><span>' + esc(s.Nama_Skill) + '</span></li>';
    }).join('');
    return '<div class="kartu skill-grup"><h3>' + ikon(ikonGrup[g] || 'star', 20) + ' ' + esc(g) + '</h3><ul class="skill-daftar">' + baris + '</ul></div>';
  }).join('');
  if (!isi) isi = '<div class="keadaan-kosong">' + ikon('star', 40) + '<p>Skills sedang diperbarui.</p></div>';
  return '<section class="wadah seksi">' + '<h2 class="judul-seksi">Keahlian</h2><div class="grid-skill">' + isi + '</div></section>';
}

function renderPengalaman(d) {
  var item = (d.pengalaman || []).map(function (x) {
    return '<li class="linimasa-item"><span class="linimasa-titik"></span>' +
      '<article class="kartu linimasa-kartu"><h3>' + esc(x.Posisi) + '</h3>' +
      '<p class="linimasa-instansi">' + esc(x.Instansi) + '</p>' +
      (x.Periode ? '<span class="lencana lencana-periode">' + esc(x.Periode) + '</span>' : '') +
      '<p class="kartu-desk">' + esc(x.Deskripsi) + '</p></article></li>';
  }).join('');
  if (!item) item = '<div class="keadaan-kosong">' + ikon('briefcase', 40) + '<p>Pengalaman sedang diperbarui.</p></div>';
  return '<section class="wadah seksi latar-surface">' + '<h2 class="judul-seksi">Pengalaman</h2><ol class="linimasa">' + item + '</ol></section>';
}

function renderKontak(d) {
  var p = d.profil || {};
  var info = '';
  if (p.Email) info += barisInfo('mail', 'Email', p.Email, 'mailto:' + p.Email);
  if (p.No_WA) info += barisInfo('phone', 'WhatsApp', p.No_WA, 'https://wa.me/' + String(p.No_WA).replace(/\D/g, '').replace(/^0/, '62'));
  if (p.Alamat) info += barisInfo('map-pin', 'Domisili', p.Alamat, '');
  var cv = p.File_CV
    ? '<a class="btn btn-utama" href="' + esc(p.File_CV) + '" target="_blank" rel="noopener">' + ikon('download', 18) + ' Unduh CV</a>'
    : '';
  return '<section class="wadah seksi">' + '<h2 class="judul-seksi">Hubungi Saya</h2>' +
    '<div class="kontak-grid"><div>' + info + (cv ? '<p>' + cv + '</p>' : '') + '</div>' +
    '<form id="form-kontak" class="kartu form-kartu" novalidate>' +
      kolomForm('nama', 'Nama', '<input id="f-nama" name="nama" type="text" autocomplete="name">') +
      kolomForm('email', 'Email', '<input id="f-email" name="email" type="email" autocomplete="email">') +
      kolomForm('subjek', 'Subjek', '<input id="f-subjek" name="subjek" type="text">') +
      kolomForm('pesan', 'Isi Pesan', '<textarea id="f-pesan" name="pesan" rows="5"></textarea>') +
      '<button class="btn btn-utama btn-penuh" type="submit" id="btn-kirim">' + ikon('send', 18) + ' Kirim Pesan</button>' +
    '</form></div></section>';
}
function barisInfo(ic, label, nilai, href) {
  var nilaiHtml = href ? '<a href="' + esc(href) + '" target="' + (href.indexOf('http') === 0 ? '_blank" rel="noopener' : '_self') + '">' + esc(nilai) + '</a>' : esc(nilai);
  return '<div class="info-baris"><span class="info-ikon">' + ikon(ic, 20) + '</span><span><span class="info-label">' + esc(label) + '</span><span class="info-nilai">' + nilaiHtml + '</span></span></div>';
}
function kolomForm(id, label, kontrol) {
  return '<div class="kolom"><label for="f-' + id + '">' + esc(label) + '</label>' + kontrol +
    '<p class="galat" id="g-' + id + '" hidden></p></div>';
}

var RENDER = { beranda: renderBeranda, tentang: renderTentang, projects: renderProjects, skills: renderSkills, pengalaman: renderPengalaman, kontak: renderKontak };

/* ================= Skeleton & keadaan ================= */
function skeleton() {
  return '<section class="wadah seksi" aria-busy="true"><div class="kerangka k-judul"></div>' +
    '<div class="kerangka k-baris"></div><div class="kerangka k-baris pendek"></div>' +
    '<div class="grid-project"><div class="kerangka k-kartu"></div><div class="kerangka k-kartu"></div><div class="kerangka k-kartu"></div></div></section>';
}
function keadaanGagal(pesan) {
  return '<section class="wadah seksi"><div class="keadaan-kosong">' + ikon('alert', 40) +
    '<p>' + esc(pesan) + '</p><button type="button" class="btn btn-utama" id="coba-lagi">Coba Lagi</button></div></section>';
}

/* ================= Router instan ================= */
function ruteDariHash() {
  var h = String(location.hash || '').replace(/^#\/?/, '').split(/[?/]/)[0];
  return HALAMAN_SAH.indexOf(h) !== -1 ? h : 'beranda';
}
function tampil(opsi) {
  var rute = ruteDariHash(), seq = ++SEQ;
  var sebelumnya = halamanAktif;
  if (sebelumnya && HST[sebelumnya]) HST[sebelumnya].gulir = window.scrollY || 0;
  if (rute === 'projects' && sebelumnya !== 'projects') { HST.projects.filter = 'Semua'; HST.projects.cari = ''; }
  halamanAktif = rute;
  document.querySelectorAll('.nav-tautan').forEach(function (a) {
    a.classList.toggle('aktif', a.getAttribute('href') === '#/' + rute);
  });
  var menu = document.getElementById('menu-ponsel'); if (menu) menu.hidden = true;
  var isi = document.getElementById('isi');
  var wadahBaru = document.createElement('div');
  function pasang(html) {
    if (seq !== SEQ) return; // halaman sudah berganti: jangan timpa
    wadahBaru.innerHTML = html;
    isi.replaceChildren.apply(isi, Array.prototype.slice.call(wadahBaru.childNodes));
    gulirKe(opsi && opsi.pertahankanGulir ? (HST[rute].gulir || 0) : 0);
    ikatHalaman(rute);
  }
  if (DATA) { pasang(RENDER[rute](DATA)); return; } // dari memori: instan, 0 jaringan
  var tampilKerangka = setTimeout(function () { if (seq === SEQ && !DATA) isi.innerHTML = skeleton(); }, 90); // skeleton hanya bila > 90 ms
  Q('portfolio.boot', {}).then(function (d) {
    clearTimeout(tampilKerangka);
    if (seq !== SEQ) return;
    DATA = d; pasang(RENDER[rute](DATA));
  }, function (er) {
    clearTimeout(tampilKerangka);
    if (seq !== SEQ) return;
    pasang(keadaanGagal(er.message || 'Data belum dapat dimuat.'));
  });
}
var Router = window.Router = {
  tampil: tampil,
  segarkanDiam: debounce(function () { // data latar berubah: gambar ulang tanpa menggeser gulir
    if (!halamanAktif) return;
    Q('portfolio.boot', {}).then(function (d) { DATA = d; var y = window.scrollY; tampil({ pertahankanGulir: true }); gulirKe(y); });
  }, 120)
};

/* ================= Ikatan peristiwa per halaman ================= */
function ikatHalaman(rute) {
  if (rute !== 'projects') return;
  var grid = document.getElementById('grid-project');
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      HST.projects.filter = b.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.toggle('aktif', x === b); });
      grid.innerHTML = gridProjects(DATA); ikatReset();
    });
  });
  var cari = document.getElementById('cari-project');
  if (cari) cari.addEventListener('input', debounce(function () {
    HST.projects.cari = cari.value;
    grid.innerHTML = gridProjects(DATA); ikatReset();
  }, 120));
  ikatReset();
}
function ikatReset() {
  var r = document.getElementById('reset-filter');
  if (r) r.addEventListener('click', function () {
    HST.projects.filter = 'Semua'; HST.projects.cari = ''; HST.projects.gulir = window.scrollY || 0; tampil({ pertahankanGulir: true });
  });
}

/* ================= Toast ================= */
function toast(jenis, pesan) {
  var t = document.createElement('div');
  t.className = 'toast toast-' + jenis; t.setAttribute('role', 'status');
  t.innerHTML = ikon(jenis === 'sukses' ? 'check' : 'alert', 18) + '<span>' + esc(pesan) + '</span>';
  document.getElementById('toasts').appendChild(t);
  setTimeout(function () { t.classList.add('tampil'); }, 10);
  setTimeout(function () { t.classList.remove('tampil'); setTimeout(function () { t.remove(); }, 300); }, 4200);
}

/* ================= Form kontak (delegasi, 1 panggilan tulis) ================= */
document.addEventListener('submit', function (e) {
  if (e.target.id !== 'form-kontak') return;
  e.preventDefault();
  var ambil = function (id) { return document.getElementById('f-' + id).value.trim(); };
  var data = { nama: ambil('nama'), email: ambil('email'), subjek: ambil('subjek'), pesan: ambil('pesan') };
  var fields = {};
  if (!data.nama) fields.nama = 'Nama wajib diisi.';
  if (!data.email) fields.email = 'Email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) fields.email = 'Format email tidak valid.';
  if (!data.subjek) fields.subjek = 'Subjek wajib diisi.';
  if (!data.pesan) fields.pesan = 'Isi pesan wajib diisi.';
  ['nama', 'email', 'subjek', 'pesan'].forEach(function (f) {
    var g = document.getElementById('g-' + f);
    if (fields[f]) { g.textContent = fields[f]; g.hidden = false; }
    else g.hidden = true;
  });
  if (Object.keys(fields).length) return; // isian TIDAK dihapus saat gagal
  var btn = document.getElementById('btn-kirim');
  btn.disabled = true; btn.textContent = 'Mengirim…';
  T('kontak.kirim', data).then(function (res) {
    btn.disabled = false; btn.innerHTML = ikon('send', 18) + ' Kirim Pesan';
    e.target.reset();
    toast('sukses', res && res.demo ? 'Mode demo: pesan disimulasikan terkirim.' : 'Pesan terkirim. Terima kasih!');
  }, function (er) {
    btn.disabled = false; btn.innerHTML = ikon('send', 18) + ' Kirim Pesan';
    if (er.fields) Object.keys(er.fields).forEach(function (f) {
      var g = document.getElementById('g-' + f);
      if (g) { g.textContent = er.fields[f]; g.hidden = false; }
    });
    toast('error', er.message || 'Pesan gagal terkirim. Coba lagi.');
  });
});
document.addEventListener('click', function (e) {
  if (e.target.id === 'coba-lagi') { Data.hapusSemua(); DATA = null; tampil(); }
});

/* ================= Prefetch niat + pemanasan ================= */
var niatTerakhir = 0;
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a || Date.now() - niatTerakhir < 30000) return;
    niatTerakhir = Date.now();
    Data.prefetch([['portfolio.boot', {}]], true); // ambil segera sebelum klik terjadi
  }, { passive: true });
});

/* ================= Menu ponsel ================= */
document.addEventListener('click', function (e) {
  if (e.target.closest && e.target.closest('#btn-menu')) {
    var m = document.getElementById('menu-ponsel'); m.hidden = !m.hidden;
  }
});

/* ================= Boot ================= */
Data.pulihkanSesi();
window.addEventListener('hashchange', function () { tampil(); });
tampil();
API.hangatkan('publik');
Data.prefetch([['portfolio.boot', {}]]); // idle: siapkan data untuk menu lain
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
var thn = document.getElementById('tahun'); if (thn) thn.textContent = String(new Date().getFullYear());

})();
