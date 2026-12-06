/* ============================================================================
 * admin.js — Dashboard Admin Ridho Project (v1.2)
 * - Klien API ringkas sendiri: POST text/plain;charset=utf-8 (TANPA preflight)
 *   ke CONFIG.GAS_API_URL dengan kontrak { action, token, payload }.
 * - Token sesi admin HANYA di sessionStorage ('ridho_admin_token') — TIDAK
 *   pernah di penyimpanan-permanen. AUTH_REQUIRED dari server -> kembali ke login.
 * - Mode demo (GAS_API_URL kosong): login & simpan HANYA SIMULASI di peramban
 *   (kredensial demo admin/demo, ditandai jelas di layar) — tidak ada data
 *   yang diklaim tersimpan ke server.
 * Bahasa komentar: Bahasa Indonesia.
 * ========================================================================== */
'use strict';

var CFG = (typeof window !== 'undefined' && window.CONFIG) || { GAS_API_URL: '' };
var DEMO = !CFG.GAS_API_URL;
var KUNCI_TOKEN = 'ridho_admin_token';

var token = '';
try { token = sessionStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) {}
var STATE = null;           // hasil admin.boot terakhir
var TAB_AKTIF = 'profil';
var sunting = { projectId: null, skillLama: '', pengalamanLama: '' };

/* ---------------- Utilitas ---------------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
var toastTimer = null;
function toast(pesan, gagal) {
  var t = el('toast');
  t.textContent = pesan;
  t.className = 'adm-toast' + (gagal ? ' gagal' : '');
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.hidden = true; }, 3400);
}
function tampilGalat(idElemen, err) {
  var g = el(idElemen);
  var teks = '';
  if (err && err.fields) {
    teks = Object.keys(err.fields).map(function (k) { return err.fields[k]; }).join(' ');
  }
  g.textContent = teks || (err && err.message) || 'Terjadi kesalahan.';
  g.hidden = false;
}
function sembunyiGalat(idElemen) { el(idElemen).hidden = true; }

/* ---------------- Klien API ---------------- */
function ApiGagal(code, message, fields) { this.code = code; this.message = message; this.fields = fields || null; }

function panggil(action, payload) {
  if (DEMO) return demoPanggil(action, payload || {});
  return fetch(CFG.GAS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // simple request: TANPA preflight CORS
    body: JSON.stringify({ action: action, token: token, payload: payload || {} }),
    redirect: 'follow'
  }).then(function (r) { return r.text(); })
    .then(function (t) {
      var res;
      try { res = JSON.parse(t); } catch (e) { throw new ApiGagal('JARINGAN', 'Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); }
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED') sesiHabis(er.message);
        throw new ApiGagal(er.code || 'SERVER', er.message || 'Terjadi kesalahan.', er.fields);
      }
      return res.data;
    }, function () {
      throw new ApiGagal('JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi dan URL backend.');
    });
}

function sesiHabis(pesan) {
  token = '';
  try { sessionStorage.removeItem(KUNCI_TOKEN); } catch (e) {}
  STATE = null;
  el('layar-dash').hidden = true;
  el('layar-login').hidden = false;
  var g = el('login-galat');
  g.textContent = pesan || 'Sesi berakhir. Silakan masuk lagi.';
  g.hidden = false;
}

/* ---------------- Mode demo: data contoh + simulasi penuh ---------------- */
/* Kredensial demo (HANYA mode demo, ditampilkan terbuka di layar login):
   username "admin", sandi "demo". Di mode asli kredensial ini TIDAK berlaku. */
var DEMO_STATE = {
  profil: {
    Nama: 'Ridho', Jabatan: 'Full-Stack Web Developer',
    Tagline: 'Membangun aplikasi web yang cepat, aman, dan mudah dipakai.',
    Deskripsi: 'Halo, saya Ridho — web developer yang berfokus pada aplikasi berbasis Google Apps Script, Google Sheets, dan frontend statis modern.',
    Foto: '', Email: '', No_WA: '', Alamat: 'Palembang, Indonesia',
    Link_Sosial: '{"github":"","linkedin":"","instagram":""}', File_CV: ''
  },
  projects: [
    { ID: 'PRJ-01', Judul: 'SAPA — Sistem Antrean & Pendaftaran Terpadu', Kategori: 'Web App', Deskripsi: 'Antrean & pendaftaran digital 3 jalur untuk PTUN Palembang.', Teknologi: 'Google Apps Script, JavaScript', Gambar: '', Link_Demo: 'https://buku-tamu-six.vercel.app/', Link_Repo: '', Tanggal: '2026', Urutan: 1, Status: 'Aktif' },
    { ID: 'PRJ-02', Judul: 'Ridho Project — Website Portofolio', Kategori: 'Website', Deskripsi: 'Website portofolio ini sendiri.', Teknologi: 'Google Apps Script, GitHub Pages', Gambar: '', Link_Demo: '', Link_Repo: '', Tanggal: '2026', Urutan: 2, Status: 'Aktif' },
    { ID: 'PRJ-03', Judul: 'Draf Project (contoh Nonaktif)', Kategori: 'Lainnya', Deskripsi: 'Contoh project berstatus Nonaktif — tidak tampil di situs publik.', Teknologi: '-', Gambar: '', Link_Demo: '', Link_Repo: '', Tanggal: '2026', Urutan: 3, Status: 'Nonaktif' }
  ],
  skills: [
    { Nama_Skill: 'JavaScript', Kategori: 'Frontend', Level: 88, Ikon: '' },
    { Nama_Skill: 'Google Apps Script', Kategori: 'Backend', Level: 92, Ikon: '' },
    { Nama_Skill: 'Git & GitHub', Kategori: 'Tools', Level: 84, Ikon: '' }
  ],
  pengalaman: [
    { Posisi: 'Web Developer', Instansi: 'PTUN Palembang', Periode: '2024 – Sekarang', Deskripsi: 'Membangun dan memelihara SAPA serta MIS.' },
    { Posisi: 'Freelance Web Developer', Instansi: 'Ridho Project', Periode: '2022 – Sekarang', Deskripsi: 'Aplikasi web berbasis GAS dan frontend statis.' }
  ],
  pesan: [
    { Timestamp: '2026-12-06 09:15:00', Nama: 'Contoh Pengunjung', Email: 'pengunjung@contoh.com', Subjek: 'Tanya pembuatan aplikasi', Isi_Pesan: 'Halo, saya ingin bertanya soal pembuatan aplikasi antrean untuk kantor kami. Terima kasih.', Status: 'Belum Dibaca' },
    { Timestamp: '2026-12-05 15:40:00', Nama: 'Tamu Lama', Email: 'tamu@contoh.com', Subjek: 'Ucapan terima kasih', Isi_Pesan: 'Terima kasih, websitenya sangat membantu.', Status: 'Dibaca' }
  ]
};
function klon(o) { return JSON.parse(JSON.stringify(o)); }
function ringkasanDemo() {
  return {
    projects: DEMO_STATE.projects.length, skills: DEMO_STATE.skills.length,
    pengalaman: DEMO_STATE.pengalaman.length, pesanTotal: DEMO_STATE.pesan.length,
    pesanBelumDibaca: DEMO_STATE.pesan.filter(function (m) { return m.Status !== 'Dibaca'; }).length
  };
}
function jedaDemo() { return new Promise(function (ok) { setTimeout(ok, 120); }); }

function demoPanggil(action, p) {
  return jedaDemo().then(function () {
    var d = DEMO_STATE, i;
    switch (action) {
      case 'admin.login':
        if (p.user === 'admin' && p.pass === 'demo') return { token: 'token-demo', user: 'admin' };
        throw new ApiGagal('AUTH_GAGAL', 'Username atau kata sandi salah. (Mode demo: pakai admin / demo)');
      case 'admin.logout':
        return { keluar: true };
      case 'admin.boot': {
        if (token !== 'token-demo') throw new ApiGagal('AUTH_REQUIRED', 'Sesi admin tidak valid. Silakan masuk lagi.');
        var salin = klon(d); salin.ringkasan = ringkasanDemo();
        salin.pesan.sort(function (a, b) { return String(b.Timestamp).localeCompare(String(a.Timestamp)); });
        return salin;
      }
      case 'admin.simpanProfil':
        Object.keys(p).forEach(function (k) { d.profil[k] = p[k]; });
        return klon(d.profil);
      case 'admin.simpanProject': {
        if (!String(p.Judul || '').trim()) throw new ApiGagal('VALIDATION', 'Periksa kembali isian form.', { Judul: 'Judul project wajib diisi.' });
        i = d.projects.findIndex(function (r) { return r.ID === p.ID; });
        if (i >= 0) { Object.keys(p).forEach(function (k) { d.projects[i][k] = p[k]; }); return klon(d.projects[i]); }
        var maks = 0;
        d.projects.forEach(function (r) { var m = String(r.ID).match(/^PRJ-(\d+)$/); if (m) maks = Math.max(maks, +m[1]); });
        var baru = Object.assign({ ID: 'PRJ-' + String(maks + 1).padStart(2, '0'), Status: 'Aktif' }, p);
        d.projects.push(baru);
        return klon(baru);
      }
      case 'admin.hapusProject':
        d.projects = d.projects.filter(function (r) { return r.ID !== p.ID; });
        return { terhapus: true, ID: p.ID };
      case 'admin.simpanSkill': {
        if (!String(p.Nama_Skill || '').trim()) throw new ApiGagal('VALIDATION', 'Periksa kembali isian form.', { Nama_Skill: 'Nama skill wajib diisi.' });
        p.Level = Math.max(0, Math.min(100, Number(p.Level) || 0));
        if (p._kunciLama && p._kunciLama !== p.Nama_Skill) d.skills = d.skills.filter(function (r) { return r.Nama_Skill !== p._kunciLama; });
        i = d.skills.findIndex(function (r) { return r.Nama_Skill === p.Nama_Skill; });
        var bersih = Object.assign({}, p); delete bersih._kunciLama;
        if (i >= 0) d.skills[i] = bersih; else d.skills.push(bersih);
        return bersih;
      }
      case 'admin.hapusSkill':
        d.skills = d.skills.filter(function (r) { return r.Nama_Skill !== p.Nama_Skill; });
        return { terhapus: true, Nama_Skill: p.Nama_Skill };
      case 'admin.simpanPengalaman': {
        var kunci = String(p.Posisi || '').trim() + '|' + String(p.Instansi || '').trim();
        if (p._kunciLama && p._kunciLama !== kunci) d.pengalaman = d.pengalaman.filter(function (r) { return (r.Posisi + '|' + r.Instansi) !== p._kunciLama; });
        i = d.pengalaman.findIndex(function (r) { return (r.Posisi + '|' + r.Instansi) === kunci; });
        var b2 = Object.assign({}, p); delete b2._kunciLama;
        if (i >= 0) d.pengalaman[i] = b2; else d.pengalaman.push(b2);
        return b2;
      }
      case 'admin.hapusPengalaman':
        d.pengalaman = d.pengalaman.filter(function (r) { return (r.Posisi + '|' + r.Instansi) !== (p.Posisi + '|' + p.Instansi); });
        return { terhapus: true };
      case 'admin.pesanStatus': {
        var m = d.pesan.find(function (r) { return r.Timestamp === p.Timestamp && String(r.Email).toLowerCase() === String(p.Email).toLowerCase(); });
        if (!m) throw new ApiGagal('TIDAK_ADA', 'Pesan tidak ditemukan.');
        m.Status = p.Status;
        return { Timestamp: m.Timestamp, Email: m.Email, Status: m.Status };
      }
      case 'admin.hapusPesan':
        d.pesan = d.pesan.filter(function (r) { return !(r.Timestamp === p.Timestamp && String(r.Email).toLowerCase() === String(p.Email).toLowerCase()); });
        return { terhapus: true };
      default:
        throw new ApiGagal('VALIDATION', 'Aksi tidak dikenal: ' + action);
    }
  });
}

/* ---------------- Definisi field form ---------------- */
var FIELD_PROFIL = [
  { k: 'Nama', label: 'Nama' },
  { k: 'Jabatan', label: 'Jabatan' },
  { k: 'Tagline', label: 'Tagline', lebar: true },
  { k: 'Deskripsi', label: 'Deskripsi', area: true, lebar: true },
  { k: 'Foto', label: 'Foto (URL / link Drive)', petunjuk: 'Link file Drive akan otomatis ditampilkan sebagai gambar.' },
  { k: 'Email', label: 'Email', type: 'email' },
  { k: 'No_WA', label: 'No. WhatsApp' },
  { k: 'Alamat', label: 'Alamat' },
  { k: 'Link_Sosial', label: 'Link Sosial (JSON)', petunjuk: 'Contoh: {"github":"https://…","linkedin":"https://…","instagram":"https://…"}' },
  { k: 'File_CV', label: 'File CV (URL / link Drive)' }
];
var FIELD_PROJECT = [
  { k: 'ID', label: 'ID (otomatis bila kosong)', readonlyBaru: true },
  { k: 'Judul', label: 'Judul *' },
  { k: 'Kategori', label: 'Kategori', pilihan: ['Website', 'Web App', 'Lainnya'] },
  { k: 'Status', label: 'Status', pilihan: ['Aktif', 'Nonaktif'] },
  { k: 'Deskripsi', label: 'Deskripsi', area: true, lebar: true },
  { k: 'Teknologi', label: 'Teknologi (pisahkan koma)', lebar: true },
  { k: 'Gambar', label: 'Gambar (URL / link Drive)' },
  { k: 'Tanggal', label: 'Tanggal / Tahun' },
  { k: 'Link_Demo', label: 'Link Demo' },
  { k: 'Link_Repo', label: 'Link Repository' },
  { k: 'Urutan', label: 'Urutan tampil', type: 'number' }
];
var FIELD_SKILL = [
  { k: 'Nama_Skill', label: 'Nama Skill *' },
  { k: 'Kategori', label: 'Kategori', pilihan: ['Frontend', 'Backend', 'Tools', 'Lainnya'] },
  { k: 'Level', label: 'Level (0–100)', level: true, lebar: true },
  { k: 'Ikon', label: 'Ikon (URL, boleh kosong)', lebar: true }
];
var FIELD_PENGALAMAN = [
  { k: 'Posisi', label: 'Posisi *' },
  { k: 'Instansi', label: 'Instansi *' },
  { k: 'Periode', label: 'Periode' },
  { k: 'Deskripsi', label: 'Deskripsi', area: true, lebar: true }
];

function bangunField(wadahId, defs, awalan) {
  el(wadahId).innerHTML = defs.map(function (f) {
    var id = awalan + '-' + f.k;
    var kontrol;
    if (f.level) {
      kontrol = '<div class="adm-level">' +
        '<input type="range" id="' + id + '-range" min="0" max="100" step="1" value="0">' +
        '<input type="number" id="' + id + '" min="0" max="100" step="1" value="0"></div>';
    } else if (f.pilihan) {
      kontrol = '<select id="' + id + '">' + f.pilihan.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.area) {
      kontrol = '<textarea id="' + id + '"></textarea>';
    } else {
      kontrol = '<input type="' + (f.type || 'text') + '" id="' + id + '"' + (f.readonlyBaru ? ' readonly' : '') + '>';
    }
    return '<div class="adm-field' + (f.lebar ? ' lebar' : '') + '"><label for="' + id + '">' + esc(f.label) + '</label>' +
      kontrol + (f.petunjuk ? '<span class="petunjuk-field">' + esc(f.petunjuk) + '</span>' : '') + '</div>';
  }).join('');
  defs.forEach(function (f) { // sinkron slider <-> angka untuk field level
    if (!f.level) return;
    var range = el(awalan + '-' + f.k + '-range'), angka = el(awalan + '-' + f.k);
    range.addEventListener('input', function () { angka.value = range.value; });
    angka.addEventListener('input', function () { range.value = angka.value; });
  });
}
function isiField(awalan, defs, data) {
  defs.forEach(function (f) {
    var v = data && data[f.k] !== undefined && data[f.k] !== null ? data[f.k] : '';
    el(awalan + '-' + f.k).value = v;
    if (f.level) el(awalan + '-' + f.k + '-range').value = Math.max(0, Math.min(100, Number(v) || 0));
    if (f.pilihan && v && f.pilihan.indexOf(String(v)) < 0) { // nilai lama di luar daftar: tambahkan sementara
      var sel = el(awalan + '-' + f.k), opt = document.createElement('option');
      opt.value = String(v); opt.textContent = String(v); sel.appendChild(opt); sel.value = String(v);
    }
  });
}
function ambilField(awalan, defs) {
  var o = {};
  defs.forEach(function (f) { o[f.k] = el(awalan + '-' + f.k).value; });
  return o;
}

/* ---------------- Render dashboard ---------------- */
function renderRingkasan() {
  var r = STATE.ringkasan || {};
  el('adm-ringkasan').textContent =
    'Projects: ' + (r.projects || 0) + ' · Skills: ' + (r.skills || 0) +
    ' · Pengalaman: ' + (r.pengalaman || 0) + ' · Pesan: ' + (r.pesanTotal || 0) +
    ' (' + (r.pesanBelumDibaca || 0) + ' belum dibaca)';
  var lencana = el('lencana-pesan');
  lencana.textContent = r.pesanBelumDibaca || 0;
  lencana.hidden = !(r.pesanBelumDibaca > 0);
}
function renderProfil() { isiField('pf', FIELD_PROFIL, STATE.profil); }
function lencanaStatus(status) {
  var s = String(status || 'Aktif');
  return '<span class="adm-lencana-status ' + (s === 'Aktif' ? 'st-aktif' : 'st-nonaktif') + '">' + esc(s) + '</span>';
}
function tombolAksi(aksi, idx, label, kelas) {
  return '<button type="button" class="btn ' + (kelas || 'btn-kedua') + ' btn-kecil" data-aksi="' + aksi + '" data-idx="' + idx + '">' + label + '</button>';
}
function renderProjects() {
  var tb = el('tabel-projects');
  if (!STATE.projects.length) { tb.innerHTML = '<tr><td colspan="6" class="adm-kosong">Belum ada project. Klik “Tambah Project”.</td></tr>'; return; }
  tb.innerHTML = STATE.projects.map(function (r, i) {
    return '<tr><td class="mono">' + esc(r.ID) + '</td><td>' + esc(r.Judul) + '</td><td>' + esc(r.Kategori) + '</td>' +
      '<td>' + esc(r.Urutan) + '</td><td>' + lencanaStatus(r.Status) + '</td>' +
      '<td><div class="adm-aksi">' + tombolAksi('edit', i, 'Edit') + tombolAksi('hapus', i, 'Hapus', 'btn-hapus') + '</div></td></tr>';
  }).join('');
}
function renderSkills() {
  var tb = el('tabel-skills');
  if (!STATE.skills.length) { tb.innerHTML = '<tr><td colspan="4" class="adm-kosong">Belum ada skill. Klik “Tambah Skill”.</td></tr>'; return; }
  tb.innerHTML = STATE.skills.map(function (r, i) {
    var lv = Math.max(0, Math.min(100, Number(r.Level) || 0));
    return '<tr><td>' + esc(r.Nama_Skill) + '</td><td>' + esc(r.Kategori) + '</td>' +
      '<td><span class="level-bar"><i style="width:' + lv + '%"></i></span>' + lv + '</td>' +
      '<td><div class="adm-aksi">' + tombolAksi('edit', i, 'Edit') + tombolAksi('hapus', i, 'Hapus', 'btn-hapus') + '</div></td></tr>';
  }).join('');
}
function renderPengalaman() {
  var tb = el('tabel-pengalaman');
  if (!STATE.pengalaman.length) { tb.innerHTML = '<tr><td colspan="4" class="adm-kosong">Belum ada pengalaman. Klik “Tambah Pengalaman”.</td></tr>'; return; }
  tb.innerHTML = STATE.pengalaman.map(function (r, i) {
    return '<tr><td>' + esc(r.Posisi) + '</td><td>' + esc(r.Instansi) + '</td><td>' + esc(r.Periode) + '</td>' +
      '<td><div class="adm-aksi">' + tombolAksi('edit', i, 'Edit') + tombolAksi('hapus', i, 'Hapus', 'btn-hapus') + '</div></td></tr>';
  }).join('');
}
function renderPesan() {
  var wadah = el('daftar-pesan');
  if (!STATE.pesan.length) { wadah.innerHTML = '<p class="adm-kosong">Belum ada pesan masuk.</p>'; return; }
  wadah.innerHTML = STATE.pesan.map(function (m, i) {
    var dibaca = String(m.Status) === 'Dibaca';
    return '<article class="adm-pesan">' +
      '<div class="adm-pesan-kepala"><span class="adm-pesan-nama">' + esc(m.Nama) + '</span>' +
      '<span class="adm-lencana-status ' + (dibaca ? 'st-dibaca' : 'st-belum') + '">' + (dibaca ? 'Dibaca' : 'Belum Dibaca') + '</span>' +
      '<span class="adm-pesan-waktu">' + esc(m.Timestamp) + '</span></div>' +
      '<p class="adm-pesan-email">' + esc(m.Email) + '</p>' +
      '<p class="adm-pesan-subjek">' + esc(m.Subjek) + '</p>' +
      '<p class="adm-pesan-isi">' + esc(m.Isi_Pesan) + '</p>' +
      '<div class="adm-pesan-aksi">' +
      tombolAksi('status', i, dibaca ? 'Tandai Belum Dibaca' : 'Tandai Dibaca') +
      tombolAksi('hapus', i, 'Hapus', 'btn-hapus') +
      '</div></article>';
  }).join('');
}
function renderSemua() {
  renderRingkasan(); renderProfil(); renderProjects(); renderSkills(); renderPengalaman(); renderPesan();
}

/* ---------------- Alur utama ---------------- */
function muatBoot() {
  return panggil('admin.boot', {}).then(function (data) {
    STATE = data;
    renderSemua();
  });
}
function tampilDash() {
  el('layar-login').hidden = true;
  el('layar-dash').hidden = false;
  return muatBoot().catch(function (err) { toast(err.message || 'Gagal memuat data.', true); });
}
function gantiTab(nama) {
  TAB_AKTIF = nama;
  document.querySelectorAll('.adm-tab').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-tab') === nama); });
  ['profil', 'projects', 'skills', 'pengalaman', 'pesan'].forEach(function (t) { el('tab-' + t).hidden = t !== nama; });
}
function setelahSimpan(pesan) {
  toast(pesan + ' — perubahan langsung tampil di situs.');
  return muatBoot();
}

/* ---------------- Formulir: buka/tutup editor ---------------- */
function bukaForm(idForm, idJudul, teks) { el(idJudul).textContent = teks; el(idForm).hidden = false; el(idForm).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function tutupForm(idForm) { el(idForm).hidden = true; }

/* ---------------- Pasang peristiwa ---------------- */
document.addEventListener('DOMContentLoaded', function () {
  bangunField('profil-fields', FIELD_PROFIL, 'pf');
  bangunField('project-fields', FIELD_PROJECT, 'pj');
  bangunField('skill-fields', FIELD_SKILL, 'sk');
  bangunField('pengalaman-fields', FIELD_PENGALAMAN, 'pg');

  if (DEMO) { el('demo-banner').hidden = false; el('demo-petunjuk').hidden = false; }

  /* Login */
  el('form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    sembunyiGalat('login-galat');
    var btn = el('btn-masuk'); btn.disabled = true; btn.textContent = 'Memeriksa…';
    panggil('admin.login', { user: el('login-user').value.trim(), pass: el('login-pass').value })
      .then(function (data) {
        token = data.token;
        try { sessionStorage.setItem(KUNCI_TOKEN, token); } catch (e2) {}
        el('login-pass').value = '';
        return tampilDash();
      })
      .catch(function (err) { tampilGalat('login-galat', err); })
      .then(function () { btn.disabled = false; btn.textContent = 'Masuk'; });
  });

  /* Keluar */
  el('btn-keluar').addEventListener('click', function () {
    panggil('admin.logout', {}).catch(function () {}).then(function () {
      token = '';
      try { sessionStorage.removeItem(KUNCI_TOKEN); } catch (e) {}
      STATE = null;
      el('layar-dash').hidden = true;
      el('layar-login').hidden = false;
      toast('Sesi admin ditutup. Semua token yang beredar sudah dicabut di server.');
    });
  });

  /* Tab */
  document.querySelectorAll('.adm-tab').forEach(function (b) {
    b.addEventListener('click', function () { gantiTab(b.getAttribute('data-tab')); });
  });

  /* Profil */
  el('form-profil').addEventListener('submit', function (e) {
    e.preventDefault(); sembunyiGalat('galat-profil');
    var data = ambilField('pf', FIELD_PROFIL);
    if (data.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.Email)) {
      tampilGalat('galat-profil', { fields: { Email: 'Format email profil tidak valid.' } }); return;
    }
    panggil('admin.simpanProfil', data)
      .then(function () { return setelahSimpan('Profil tersimpan.'); })
      .catch(function (err) { tampilGalat('galat-profil', err); });
  });

  /* Projects */
  el('btn-project-baru').addEventListener('click', function () {
    sunting.projectId = null;
    isiField('pj', FIELD_PROJECT, { Status: 'Aktif' });
    el('pj-ID').value = '';
    sembunyiGalat('galat-project');
    bukaForm('form-project', 'judul-form-project', 'Tambah Project');
  });
  el('btn-project-batal').addEventListener('click', function () { tutupForm('form-project'); });
  el('form-project').addEventListener('submit', function (e) {
    e.preventDefault(); sembunyiGalat('galat-project');
    var data = ambilField('pj', FIELD_PROJECT);
    if (!data.Judul.trim()) { tampilGalat('galat-project', { fields: { Judul: 'Judul project wajib diisi.' } }); return; }
    if (sunting.projectId) data.ID = sunting.projectId; else delete data.ID;
    panggil('admin.simpanProject', data)
      .then(function () { tutupForm('form-project'); return setelahSimpan('Project tersimpan.'); })
      .catch(function (err) { tampilGalat('galat-project', err); });
  });
  el('tabel-projects').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-aksi]'); if (!b) return;
    var r = STATE.projects[Number(b.getAttribute('data-idx'))]; if (!r) return;
    if (b.getAttribute('data-aksi') === 'edit') {
      sunting.projectId = r.ID;
      isiField('pj', FIELD_PROJECT, r);
      sembunyiGalat('galat-project');
      bukaForm('form-project', 'judul-form-project', 'Edit Project — ' + r.ID);
    } else if (confirm('Hapus project "' + r.Judul + '" (' + r.ID + ')? Tindakan ini tidak bisa dibatalkan.')) {
      panggil('admin.hapusProject', { ID: r.ID })
        .then(function () { return setelahSimpan('Project terhapus.'); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  /* Skills */
  el('btn-skill-baru').addEventListener('click', function () {
    sunting.skillLama = '';
    isiField('sk', FIELD_SKILL, { Level: 0 });
    sembunyiGalat('galat-skill');
    bukaForm('form-skill', 'judul-form-skill', 'Tambah Skill');
  });
  el('btn-skill-batal').addEventListener('click', function () { tutupForm('form-skill'); });
  el('form-skill').addEventListener('submit', function (e) {
    e.preventDefault(); sembunyiGalat('galat-skill');
    var data = ambilField('sk', FIELD_SKILL);
    if (!data.Nama_Skill.trim()) { tampilGalat('galat-skill', { fields: { Nama_Skill: 'Nama skill wajib diisi.' } }); return; }
    var lv = Number(data.Level);
    if (isNaN(lv) || lv < 0 || lv > 100) { tampilGalat('galat-skill', { fields: { Level: 'Level harus antara 0 sampai 100.' } }); return; }
    data.Level = lv;
    if (sunting.skillLama) data._kunciLama = sunting.skillLama;
    panggil('admin.simpanSkill', data)
      .then(function () { tutupForm('form-skill'); return setelahSimpan('Skill tersimpan.'); })
      .catch(function (err) { tampilGalat('galat-skill', err); });
  });
  el('tabel-skills').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-aksi]'); if (!b) return;
    var r = STATE.skills[Number(b.getAttribute('data-idx'))]; if (!r) return;
    if (b.getAttribute('data-aksi') === 'edit') {
      sunting.skillLama = r.Nama_Skill;
      isiField('sk', FIELD_SKILL, r);
      sembunyiGalat('galat-skill');
      bukaForm('form-skill', 'judul-form-skill', 'Edit Skill — ' + r.Nama_Skill);
    } else if (confirm('Hapus skill "' + r.Nama_Skill + '"?')) {
      panggil('admin.hapusSkill', { Nama_Skill: r.Nama_Skill })
        .then(function () { return setelahSimpan('Skill terhapus.'); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  /* Pengalaman */
  el('btn-pengalaman-baru').addEventListener('click', function () {
    sunting.pengalamanLama = '';
    isiField('pg', FIELD_PENGALAMAN, {});
    sembunyiGalat('galat-pengalaman');
    bukaForm('form-pengalaman', 'judul-form-pengalaman', 'Tambah Pengalaman');
  });
  el('btn-pengalaman-batal').addEventListener('click', function () { tutupForm('form-pengalaman'); });
  el('form-pengalaman').addEventListener('submit', function (e) {
    e.preventDefault(); sembunyiGalat('galat-pengalaman');
    var data = ambilField('pg', FIELD_PENGALAMAN);
    if (!data.Posisi.trim() || !data.Instansi.trim()) {
      tampilGalat('galat-pengalaman', { fields: { Posisi: 'Posisi dan Instansi wajib diisi.' } }); return;
    }
    if (sunting.pengalamanLama) data._kunciLama = sunting.pengalamanLama;
    panggil('admin.simpanPengalaman', data)
      .then(function () { tutupForm('form-pengalaman'); return setelahSimpan('Pengalaman tersimpan.'); })
      .catch(function (err) { tampilGalat('galat-pengalaman', err); });
  });
  el('tabel-pengalaman').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-aksi]'); if (!b) return;
    var r = STATE.pengalaman[Number(b.getAttribute('data-idx'))]; if (!r) return;
    if (b.getAttribute('data-aksi') === 'edit') {
      sunting.pengalamanLama = String(r.Posisi || '').trim() + '|' + String(r.Instansi || '').trim();
      isiField('pg', FIELD_PENGALAMAN, r);
      sembunyiGalat('galat-pengalaman');
      bukaForm('form-pengalaman', 'judul-form-pengalaman', 'Edit Pengalaman');
    } else if (confirm('Hapus pengalaman "' + r.Posisi + ' di ' + r.Instansi + '"?')) {
      panggil('admin.hapusPengalaman', { Posisi: r.Posisi, Instansi: r.Instansi })
        .then(function () { return setelahSimpan('Pengalaman terhapus.'); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  /* Pesan */
  el('daftar-pesan').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-aksi]'); if (!b) return;
    var m = STATE.pesan[Number(b.getAttribute('data-idx'))]; if (!m) return;
    var kunci = { Timestamp: m.Timestamp, Email: m.Email };
    if (b.getAttribute('data-aksi') === 'status') {
      var target = String(m.Status) === 'Dibaca' ? 'Belum Dibaca' : 'Dibaca';
      panggil('admin.pesanStatus', Object.assign({ Status: target }, kunci))
        .then(function () { return setelahSimpan('Status pesan diubah menjadi "' + target + '".'); })
        .catch(function (err) { toast(err.message, true); });
    } else if (confirm('Hapus pesan dari "' + m.Nama + '" (' + m.Subjek + ')? Tindakan ini tidak bisa dibatalkan.')) {
      panggil('admin.hapusPesan', kunci)
        .then(function () { return setelahSimpan('Pesan terhapus.'); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  /* Sesi tersimpan di tab ini? Langsung coba masuk. */
  if (token) tampilDash();
});
