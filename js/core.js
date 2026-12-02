/* =====================================================================
   core.js — Inti frontend DevFlow Studio (standar gas-scale-turbo2)
   API (POST text/plain, ulang otomatis untuk baca) · Data (SWR 30 dtk, dedupe, batch per tik, prefetch,
   simpan sesi) · Sesi (token di sessionStorage, boot tersimpan, idle 30 mnt) · Router instan · UI kit.
   Tanpa framework & tanpa CDN JS.
   ===================================================================== */
var CFG = window.CONFIG || {};
var VERSI = '1.2.0';                                   // versi frontend (dipakai untuk ?v= modul). Tidak lagi dibaca dari config.js agar update cukup timpa berkas selain config.js

/* ------------------------------ utilitas ------------------------------ */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function rp(n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function rpRingkas(n) { n = Number(n) || 0; if (n >= 1e9) return 'Rp ' + (n / 1e9).toFixed(1).replace('.', ',') + ' M'; if (n >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt'; return rp(n); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tglObj(v) { if (!v) return null; var d = new Date(String(v).length === 10 ? v + 'T00:00:00+07:00' : v); return isNaN(d) ? null : d; }
function tgl(v) { var d = tglObj(v); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function tglJam(v) { var d = tglObj(v); return d ? tgl(v) + ', ' + String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0') : '-'; }
function relatif(v) { var d = tglObj(v); if (!d) return '-'; var s = (Date.now() - d) / 1000; if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' mnt lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu'; if (s < 604800) return Math.floor(s / 86400) + ' hari lalu'; return tgl(v); }
function hariIni() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function tambahHari(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase(); }
function ukuranB(n) { n = Number(n) || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
function perangkatId() { try { var k = localStorage.getItem('df_perangkat'); if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('df_perangkat', k); } return k; } catch (e) { return 'anon'; } }
function namaPerangkat() { var u = navigator.userAgent; var os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'macOS' : 'Linux'; var b = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser'; return b + ' · ' + os; }
function asal() { return location.origin + location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, ''); }
function unduhB64(b64, nama, mime) {
  var bin = atob(b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([arr], { type: mime || 'application/octet-stream' })), a = document.createElement('a');
  a.href = url; a.download = nama || 'unduhan'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}
function bacaB64(file) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = gagal; r.readAsDataURL(file); }); }
/** Kompres gambar di browser (maks 1600 px, JPEG 0,82) sebelum diunggah. PDF dikembalikan apa adanya. */
function siapkanBerkas(file, maks, opsi) {
  maks = maks || 5 * 1024 * 1024; opsi = opsi || {};
  var lebarMaks = opsi.lebar || 1600, pakaiPng = (opsi.png && file.type === 'image/png') || opsi.paksaPng;   // v1.1: logo tetap PNG (transparan), hero 1920 px · v1.2: paksaPng (logo/TTD invoice)
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return bacaB64(file).then(function (b) { return { b64: b, mime: file.type, nama: file.name, ukuran: file.size }; });
  return new Promise(function (ok) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var s = Math.min(1, lebarMaks / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var d = pakaiPng ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', opsi.kualitas || 0.82), b = d.split(',')[1];
      ok({ b64: b, mime: pakaiPng ? 'image/png' : 'image/jpeg', nama: file.name.replace(/\.\w+$/, '') + (pakaiPng ? '.png' : '.jpg'), ukuran: Math.round(b.length * 0.75), w: c.width, h: c.height });
    };
    img.onerror = function () { bacaB64(file).then(function (b) { ok({ b64: b, mime: file.type, nama: file.name, ukuran: file.size }); }); };
    img.src = url;
  }).then(function (r) { if (r.ukuran > maks) throw new Error('Ukuran berkas melebihi ' + ukuranB(maks) + '.'); return r; });
}
/** v1.1 — Logo brand (gambar bila diatur admin, selain itu monogram "D") + favicon dinamis. */
function urlAman(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>()]+$/.test(u) ? u : ''; }
function infoBrand() {
  var b = Sesi.boot || {}, l = (window.Landing && Landing.data().setelan) || {};
  return { logo: urlAman(b.logo !== undefined ? b.logo : l.LOGO_APP), nama: b.studio || l.NAMA_STUDIO || 'DevFlow Studio', tampilNama: b.logoNama !== undefined ? b.logoNama : l.LOGO_APP_NAMA !== 'TIDAK' };
}
function logoHtml(hanyaTanda) {
  var i = infoBrand(), tanda = i.logo ? '<img class="logo-img" src="' + esc(i.logo) + '" alt="' + esc(i.nama) + '" referrerpolicy="no-referrer">' : '<span class="logo-m">' + esc(String(i.nama).charAt(0).toUpperCase() || 'D') + '</span>';
  aturFavicon(i.logo);
  return hanyaTanda ? tanda : tanda + (i.logo && !i.tampilNama ? '<span class="sr">' + esc(i.nama) + '</span>' : ' <span class="logo-teks">' + esc(i.nama) + '</span>');
}
var _favicon = null;
function aturFavicon(u) {
  if (u === _favicon) return; _favicon = u;
  var l = document.querySelector('link[rel="icon"]'); if (!l) return;
  l.href = u || './img/icon-192.png'; l.type = u ? '' : 'image/png';
}
/** v1.1 — logo khusus proyek (bila diatur admin). */
function logoProyek(u, kelas) { u = urlAman(u); return u ? '<img class="logo-proyek ' + (kelas || '') + '" src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : ''; }
/** v1.1 — Menu admin sesuai peran: akun Tim tidak melihat Pengaturan & Pengguna. */
var KHUSUS_SUPER_HAL = { pengaturan: 1, pengguna: 1 };
function menuUntuk(jenis) { var tim = Sesi.me && Sesi.me.tim; return MENU[jenis].filter(function (m) { return !(jenis === 'admin' && tim && KHUSUS_SUPER_HAL[m[0]]); }); }
function salin(teks) { if (navigator.clipboard) return navigator.clipboard.writeText(teks).then(function () { UI.toast('Disalin.'); }); }

/* ------------------------------ bilah muat ------------------------------ */
var Muat = { n: 0, el: null, mulai: function () { this.n++; this.el = this.el || $('#muat'); if (this.el) { this.el.style.opacity = 1; this.el.style.width = '35%'; } },
  selesai: function () { var self = this; this.n = Math.max(0, this.n - 1); if (!this.n && this.el) { this.el.style.width = '100%'; setTimeout(function () { if (!self.n) { self.el.style.opacity = 0; self.el.style.width = '0'; } }, 220); } } };

/* ================================ API ================================ */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('de.ttd publik.landing publik.verifikasi auth.config auth.boot auth.ping auth.sesiSaya proyek.list proyek.detail invoice.list invoice.form rilis.list inst.detail modul.list ' +
  'klien.list klien.detail lead.list crm.list crm.stats crm.detail lap.ringkasan lap.tabel konten.list set.list notif.config notif.antrean blast.list blast.audiens de.list sistem.status sistem.log');
/** Aksi yang tidak mengubah data tampilan (kirim notifikasi, uji, ekspor) → tidak membatalkan cache. */
var NETRAL = {};
'notif.kuras notif.prosesSekarang wa.perangkat wa.tes email.tes lap.ekspor de.contoh rilis.unduh rilis.sesi rilis.potong invoice.lihatBukti ai.model ai.tulis auth.ping brief.unduh publik.lampiran'.split(' ').forEach(function (a) { NETRAL[a] = 1; });
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
function apiSiap() { return CFG.GAS_API_URL && !/GANTI|XXXX/.test(CFG.GAS_API_URL); }
var API = {
  putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    if (!apiSiap()) return Promise.reject(new ApiError('CONFIG', 'Konfigurasi belum lengkap: isi GAS_API_URL di js/config.js.'));
    var self = this, req = { action: action, token: Sesi.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    Sesi.catatPanggilan();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.ms != null) self.lastMs = res.ms; if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && Sesi.token) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message || res.message, er.fields);
      }
      if (!BACA[action] && !NETRAL[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
      });
  },
  hangatkan: function (lingkup) {
    if (!apiSiap()) return;
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { if (Sesi.token) API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

/* ================================ DATA (SWR) ================================ */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, wajibSegar: false,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = Date.now(); if (Router.ctx && Router.ctx.kunci) Router.ctx.kunci[k] = 1;
    // Selalu tampil seketika dari cache (stale-while-revalidate). Data yang berubah karena simpan wajib segar hanya untuk form (o.tunggu) & muat ulang setelah simpan.
    if (e && !o.paksa && !(e.tulis && (o.tunggu || this.wajibSegar))) { if (e.basi || e.tulis || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false, o.paksa);
  },
  _jaringan: function (a, p, k, latar, segar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pp = segar ? Object.assign({}, p, { _fresh: true }) : p;
    var pr = this._antre(a, pp, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h }; self.simpanSesi();
      if (latar && lama && lama.h !== h && Router.ctx && Router.ctx.kunci && Router.ctx.kunci[k]) Router.segarkanDiam();   // hanya bila dipakai halaman yang sedang tampil
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.ok) j.ok(r.data);
            else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message || r.message)); }
          });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
    clearTimeout(this._latarT); this._latarT = setTimeout(function () { self.segarkanLatar(); }, 150);
  },
  /** Ambil ulang (latar, 1 batch) data yang dipakai ≤ 10 menit terakhir → pindah menu setelah menyimpan tetap tanpa menunggu. */
  segarkanLatar: function () {
    var self = this, batas = Date.now() - 600000;
    Object.keys(this.c).filter(function (k) { return self.c[k].tulis && !self.inflight[k] && (self.dipakai[k] || 0) > batas; })
      .sort(function (a, b) { return self.dipakai[b] - self.dipakai[a]; }).slice(0, 10)
      .forEach(function (k) { var i = k.indexOf('|'); self._jaringan(k.slice(0, i), JSON.parse(k.slice(i + 1)), k, true); });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid()); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1] || {}); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  _simpan: function () { if (!Sesi.token) return; try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid(), JSON.stringify(o)); } catch (e) { } },
  simpanSesi: debounce(function () { Data._simpan(); }, 800),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid()) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; delete o[k].tulis; Data.c[k] = o[k]; }); } catch (e) { } }
};
/* v1.1: tandai halaman "kotor" saat pengguna mengubah isian form, agar penyegaran data di latar tidak menimpa ketikannya. */
['input', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { var w = Shell.wadah(); if (Router.ctx && w && e.isTrusted !== false && e.target.closest && e.target.closest('form') && w.contains(e.target)) Router.ctx.kotor = true; }, true); });
window.addEventListener('pagehide', function () { Data._simpan(); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') Data._simpan(); });
function Q(a, p, o) { return Data.ambil(a, p || {}, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ================================ SESI ================================ */
var Sesi = {
  token: '', me: null, boot: null, terakhirApi: Date.now(), aktif: Date.now(),
  uid: function () { return this.me ? this.me.id : 'anon'; },
  pulihkan: function () {
    try { this.token = sessionStorage.getItem('df_token') || ''; this.me = JSON.parse(sessionStorage.getItem('df_me') || 'null'); this.boot = this.me ? JSON.parse(sessionStorage.getItem('boot_' + this.me.id) || 'null') : null; } catch (e) { this.token = ''; }
    if (!this.me) this.token = '';
  },
  simpan: function (token, me) { this.token = token; this.me = me; try { sessionStorage.setItem('df_token', token); sessionStorage.setItem('df_me', JSON.stringify(me)); } catch (e) { } this.aktif = Date.now(); },
  terapkanBoot: function (b) { this.boot = b; if (b && b.me) { this.me = Object.assign({}, this.me || {}, b.me); try { sessionStorage.setItem('df_me', JSON.stringify(this.me)); sessionStorage.setItem('boot_' + this.me.id, JSON.stringify(b)); } catch (e) { } } },
  hapus: function () { Data.hapusSemua(); try { if (this.me) sessionStorage.removeItem('boot_' + this.me.id); sessionStorage.removeItem('df_token'); sessionStorage.removeItem('df_me'); } catch (e) { } this.token = ''; this.me = null; this.boot = null; HST = {}; Idle.henti(); },
  berakhir: function (pesan) { if (!this.token) return; this.hapus(); UI.tutupSemua(); UI.toast(pesan || 'Sesi berakhir. Silakan masuk kembali.', 'bad'); location.hash = '#/masuk'; },
  keluar: function () { var t = this.token; if (t) API.panggil('auth.keluar', {}, { diam: true }).catch(function () { }); this.hapus(); location.hash = '#/masuk'; UI.toast('Anda telah keluar.'); },
  catatPanggilan: function () { this.terakhirApi = Date.now(); },
  rumah: function () { return this.me && this.me.peran === 'ADMIN' ? '#/admin/ringkasan' : '#/portal/beranda'; },
  /** Login 1 panggilan: verifikasi + boot + data halaman awal (pola _sesudah). */
  masuk: function (aksi, payload) {
    Data.hapusSemua();
    payload.perangkat = namaPerangkat(); payload.asal = asal();
    return T(aksi, payload, { lengkap: true, sesudah: [['auth.boot', {}]] }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var b = res.sesudah && res.sesudah[0];
      if (b && b.ok) Sesi.terapkanBoot(b.data);
      Idle.mulai();
      return res;
    });
  },
  muatBoot: function () { return API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); return b; }); }
};
var HST = {};

/* Sesi idle: server memutus 30 menit tanpa panggilan API. Aktivitas UI menjaga sesi tetap hidup; peringatan 5 menit sebelum habis. */
var Idle = {
  t: null, peringatan: null,
  mulai: function () {
    var self = this; this.henti();
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, self._aktif, { passive: true, capture: true }); });
    this.t = setInterval(function () { self.periksa(); }, 20000);
  },
  henti: function () { clearInterval(this.t); this.t = null; },
  _aktif: function () { Sesi.aktif = Date.now(); },
  periksa: function () {
    if (!Sesi.token) return;
    var idleMnt = (Sesi.boot && Sesi.boot.idleMenit) || 30, now = Date.now(), diamUi = now - Sesi.aktif, diamApi = now - Sesi.terakhirApi;
    if (Sesi.me && Sesi.me.exp && now > Sesi.me.exp) return Sesi.berakhir('Sesi mencapai batas 12 jam. Silakan masuk kembali.');
    if (diamUi < 60000 && diamApi > 8 * 60000) { API.panggil('auth.ping', {}, { diam: true }).catch(function () { }); return; }
    var sisa = idleMnt * 60000 - Math.min(diamUi, diamApi);
    if (diamApi > (idleMnt - 5) * 60000 && diamUi > (idleMnt - 5) * 60000 && !this.peringatan) this.tampilkan(sisa);
    if (sisa <= 0) Sesi.berakhir('Sesi berakhir karena ' + idleMnt + ' menit tanpa aktivitas.');
  },
  tampilkan: function (sisa) {
    var self = this;
    this.peringatan = UI.modal({ judul: 'Peringatan sesi', kelas: 'sempit', gelap: true,
      isi: '<div class="flex atas">' + ic('triangle-alert', 'lg lime') + '<div><b>Tidak ada aktivitas terdeteksi.</b><p class="muted-d mt8">Demi keamanan, sesi Anda akan ditutup otomatis dalam <b class="lime" data-hitung>' + Math.max(1, Math.round(sisa / 60000)) + ' menit</b> (batas idle 30 menit).</p></div></div>',
      kaki: '<button class="btn btn-ghost btn-sm" data-aksi="idle-keluar">' + ic('log-out') + ' Keluar</button><button class="btn btn-lime btn-sm" data-aksi="idle-perpanjang">' + ic('refresh-cw') + ' Perpanjang Sesi</button>',
      saatTutup: function () { self.peringatan = null; } });
    this.peringatan.el.addEventListener('click', function (e) {
      var a = e.target.closest('[data-aksi]'); if (!a) return;
      if (a.dataset.aksi === 'idle-keluar') { self.peringatan.tutup(); Sesi.keluar(); }
      if (a.dataset.aksi === 'idle-perpanjang') { Sesi.aktif = Date.now(); API.panggil('auth.ping', {}).then(function () { UI.toast('Sesi diperpanjang.'); }).catch(function () { }); self.peringatan.tutup(); }
    });
  }
};

/* ================================ UI KIT ================================ */
var UI = {
  _lapis: [],
  toast: function (pesan, jenis) {
    var w = $('#toast'); if (!w) return;
    var t = document.createElement('div'); t.className = 'toast' + (jenis === 'bad' ? ' bad' : '');
    t.innerHTML = ic(jenis === 'bad' ? 'circle-alert' : jenis === 'warn' ? 'info' : 'circle-check') + '<span>' + esc(pesan) + '</span>';
    w.appendChild(t); setTimeout(function () { t.remove(); }, jenis === 'bad' ? 5200 : 3400);
  },
  galat: function (er) { UI.toast((er && er.message) || 'Terjadi kesalahan.', 'bad'); },
  /** modal({judul, isi, kaki, kelas:'lebar|sempit', laci:true, gelap, saatTutup}) → { el, tutup } */
  modal: function (o) {
    var lapis = document.createElement('div'); lapis.className = 'lapis' + (o.laci ? ' laci' : '');
    lapis.innerHTML = '<div class="modal ' + (o.kelas || '') + (o.gelap ? ' gelap' : '') + '" role="dialog" aria-modal="true"><div class="modal-k"><h3>' + esc(o.judul || '') + '</h3><button class="btn btn-ikon ' + (o.gelap ? 'btn-ghost' : 'btn-line') + ' btn-sm" data-tutup aria-label="Tutup">' + ic('x') + '</button></div><div class="modal-i">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="modal-b">' + o.kaki + '</div>' : '') + '</div>';
    document.body.appendChild(lapis); document.body.style.overflow = 'hidden';
    var api = { el: lapis, isi: $('.modal-i', lapis), tutup: function () { if (!lapis.parentNode) return; lapis.remove(); UI._lapis = UI._lapis.filter(function (x) { return x !== api; }); if (!UI._lapis.length) document.body.style.overflow = ''; if (o.saatTutup) o.saatTutup(); } };
    lapis.addEventListener('mousedown', function (e) { if (e.target === lapis) api.tutup(); });
    lapis.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) api.tutup(); });
    UI._lapis.push(api);
    var f = $('input:not([type=hidden]),select,textarea', lapis); if (f && !o.tanpaFokus && window.innerWidth > 900) setTimeout(function () { f.focus(); }, 50);
    return api;
  },
  tutupSemua: function () { UI._lapis.slice().forEach(function (m) { m.tutup(); }); },
  konfirmasi: function (html, o) {
    o = o || {};
    return new Promise(function (ok) {
      var selesai = false, m = UI.modal({ judul: o.judul || 'Konfirmasi', kelas: 'sempit', isi: '<div style="font-size:14.5px">' + html + '</div>' + (o.alasan ? '<div class="field mt16"><label>' + esc(o.alasan) + '</label><textarea class="in" data-alasan rows="3"></textarea></div>' : ''),
        kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn ' + (o.bahaya ? 'btn-dark' : 'btn-lime') + ' btn-sm" data-ya>' + esc(o.ok || 'Ya, lanjutkan') + '</button>',
        saatTutup: function () { if (!selesai) ok(false); } });
      $('[data-ya]', m.el).onclick = function () { var a = $('[data-alasan]', m.el); selesai = true; m.tutup(); ok(o.alasan ? (a.value.trim() || '') : true); };
    });
  },
  sibuk: function (btn, janji) {
    if (!btn) return janji; var h = btn.innerHTML; btn.disabled = true; btn.innerHTML = ic('refresh-cw', 'putar') + ' Memproses…';
    return Promise.resolve(janji).finally ? Promise.resolve(janji).finally(function () { btn.disabled = false; btn.innerHTML = h; }) : janji;
  },
  kosong: function (judul, sub, ikon) { return '<div class="kosong"><span class="ikon-bulat">' + ic(ikon || 'inbox', 'lg') + '</span><b>' + esc(judul) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>'; },
  galatBlok: function (er, ulang) { return '<div class="kosong"><span class="ikon-bulat">' + ic('circle-alert', 'lg') + '</span><b>Data belum bisa dimuat</b><span>' + esc((er && er.message) || '') + '</span>' + (ulang !== false ? '<button class="btn btn-line btn-sm" data-aksi="muat-ulang">' + ic('refresh-cw') + ' Coba lagi</button>' : '') + '</div>'; },
  skel: function (jenis) {
    var b = function (h, w) { return '<div class="skel" style="height:' + h + 'px;width:' + (w || '100%') + '"></div>'; };
    if (jenis === 'tabel') return '<div class="stack">' + b(40, '40%') + b(52) + b(44) + b(44) + b(44) + b(44) + '</div>';
    if (jenis === 'kartu') return '<div class="stack">' + b(32, '35%') + '<div class="g4">' + b(120) + b(120) + b(120) + b(120) + '</div><div class="g-1-1 grid">' + b(260) + b(260) + '</div></div>';
    return '<div class="stack">' + b(140) + b(220) + '</div>';
  },
  /** Bidang form: [{k, label, tipe:'teks|email|angka|tanggal|area|pilih|cek|hp|uang', wajib, opsi:[[v,l]], bantu, nilai, ph, lebar:'penuh'}] */
  bidang: function (b, v) {
    var nilai = v != null ? v : (b.nilai != null ? b.nilai : ''), id = 'f_' + b.k + '_' + Math.random().toString(36).slice(2, 6), req = b.wajib ? ' required' : '', inp;
    if (b.tipe === 'area') inp = '<textarea class="in" id="' + id + '" name="' + b.k + '" placeholder="' + esc(b.ph || '') + '"' + req + '>' + esc(nilai) + '</textarea>';
    else if (b.tipe === 'pilih') inp = '<select class="in" id="' + id + '" name="' + b.k + '"' + req + '>' + (b.opsi || []).map(function (o) { var ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(nilai) ? ' selected' : '') + '>' + esc(ol) + '</option>'; }).join('') + '</select>';
    else if (b.tipe === 'cek') return '<label class="cek"><input type="checkbox" name="' + b.k + '"' + (nilai === true || nilai === 'YA' || nilai === 'Y' ? ' checked' : '') + '> ' + esc(b.label) + '</label>';
    else if (b.tipe === 'hp') return '<div class="field"><label>' + esc(b.label) + (b.wajib ? ' <span class="wajib">*</span>' : '') + '</label><div class="hp-baris"><select class="in" name="kode_negara">' + Negara.opsi(b.kode || '+62') + '</select><input class="in" type="tel" inputmode="tel" name="' + b.k + '" value="' + esc(nilai) + '" placeholder="0812xxxxxxx"' + req + '></div><small>' + ic('circle-check', 'sm') + ' Boleh diawali 0, otomatis diformat internasional.</small></div>';
    else inp = '<input class="in" id="' + id + '" name="' + b.k + '" type="' + ({ email: 'email', angka: 'number', uang: 'number', tanggal: 'date', sandi: 'password', url: 'url' }[b.tipe] || 'text') + '" value="' + esc(nilai) + '" placeholder="' + esc(b.ph || '') + '"' + req + (b.tipe === 'uang' || b.tipe === 'angka' ? ' inputmode="numeric" min="0"' : '') + '>';
    return '<div class="field"' + (b.lebar === 'penuh' ? ' style="grid-column:1/-1"' : '') + '><label for="' + id + '">' + esc(b.label) + (b.wajib ? ' <span class="wajib">*</span>' : '') + '</label>' + inp + (b.bantu ? '<small>' + esc(b.bantu) + '</small>' : '') + '<span class="err" data-err="' + b.k + '"></span></div>';
  },
  form: function (daftar, data, kolom) { data = data || {}; return '<div class="' + (kolom === 1 ? 'stack' : 'g2') + '">' + daftar.map(function (b) { return UI.bidang(b, data[b.k]); }).join('') + '</div>'; },
  bacaForm: function (el) {
    var o = {};
    $$('input[name],select[name],textarea[name]', el).forEach(function (i) { if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else o[i.name] = i.value.trim(); });
    return o;
  },
  tandaiGalat: function (el, er) {
    $$('[data-err]', el).forEach(function (x) { x.textContent = ''; });
    if (er && er.fields) Object.keys(er.fields).forEach(function (k) { var x = $('[data-err="' + k + '"]', el); if (x) x.textContent = er.fields[k]; });
  },
  /** Tabel: kolom [{k,label,f(row)}], baris, opsi {kosong, pilih:true, kunci} */
  tabel: function (kolom, rows, o) {
    o = o || {};
    if (!rows || !rows.length) return '<div class="card">' + UI.kosong(o.kosong || 'Belum ada data', o.kosongSub) + '</div>';
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + (o.pilih ? '<th style="width:36px"><input type="checkbox" data-pilih-semua aria-label="Pilih semua"></th>' : '') + kolom.map(function (c) { return '<th' + (c.kanan ? ' style="text-align:right"' : '') + '>' + esc(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr data-id="' + esc(o.kunci ? r[o.kunci] : r.id) + '">' + (o.pilih ? '<td><input type="checkbox" data-pilih="' + esc(o.kunci ? r[o.kunci] : r.id) + '"></td>' : '') + kolom.map(function (c) { return '<td class="' + (c.kelas || '') + '"' + (c.kanan ? ' style="text-align:right"' : '') + '>' + (c.f ? c.f(r) : esc(r[c.k])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  },
  halaman: function (total, hal, per) {
    var n = Math.max(1, Math.ceil(total / per));
    return '<div class="halaman"><span>' + total + ' data · halaman ' + hal + ' dari ' + n + '</span><span class="flex"><button class="btn btn-line btn-xs" data-hal="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + '>' + ic('chevron-left') + '</button><button class="btn btn-line btn-xs" data-hal="' + (hal + 1) + '"' + (hal >= n ? ' disabled' : '') + '>' + ic('chevron-right') + '</button></span></div>';
  }
};
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && UI._lapis.length) { var m = UI._lapis[UI._lapis.length - 1]; if (!$('[data-tanpa-esc]', m.el)) m.tutup(); } });
/** Badge status konsisten (warna hanya dari palet). */
function badge(s) {
  var peta = { PAID: 'b-hijau', AKTIF: 'b-hijau', SELESAI: 'b-hijau', DISETUJUI: 'b-hijau', DEAL: 'b-hijau', Terkirim: 'b-hijau', Selesai: 'b-hijau', TERVERIFIKASI: 'b-mint', DITERIMA: 'b-hijau',
    PENDING: 'b-lime', DIKERJAKAN: 'b-lime', DIREVIEW: 'b-lime', DIHUBUNGI: 'b-lime', Antri: 'b-lime', Proses: 'b-lime', Berjalan: 'b-lime', TERKIRIM: 'b-lime', BARU: 'b-lime', NEW: 'b-lime', DIAJUKAN: 'b-lime',
    UNPAID: 'b-gelap', NONAKTIF: 'b-abu', ARSIP: 'b-abu', BATAL: 'b-abu', Batal: 'b-abu', Dihentikan: 'b-abu', BELUM: 'b-abu', BELUM_DICEK: 'b-abu',
    DITOLAK: 'b-galat', Gagal: 'b-galat', TIDAK_TERDAFTAR: 'b-galat' };
  var label = { TERVERIFIKASI: '✓ wa', TIDAK_TERDAFTAR: '✕ bukan wa', BELUM_DICEK: '? belum dicek', PENDING: 'menunggu verifikasi' };
  return '<span class="badge ' + (peta[s] || 'b-abu') + '">' + esc(label[s] || String(s || '-').toLowerCase().replace(/_/g, ' ')) + '</span>';
}
function avatar(nama) { return '<span class="avatar">' + esc(inisial(nama)) + '</span>'; }
function persen(n) { return '<div class="bar-progres tipis"><i style="width:' + Math.max(0, Math.min(100, Number(n) || 0)) + '%"></i></div>'; }

/* Kode negara (default +62, semua negara didukung lewat isian manual). */
var Negara = {
  daftar: [['+62', '🇮🇩 +62'], ['+60', '🇲🇾 +60'], ['+65', '🇸🇬 +65'], ['+673', '🇧🇳 +673'], ['+66', '🇹🇭 +66'], ['+63', '🇵🇭 +63'], ['+84', '🇻🇳 +84'], ['+670', '🇹🇱 +670'],
    ['+61', '🇦🇺 +61'], ['+64', '🇳🇿 +64'], ['+81', '🇯🇵 +81'], ['+82', '🇰🇷 +82'], ['+86', '🇨🇳 +86'], ['+852', '🇭🇰 +852'], ['+886', '🇹🇼 +886'], ['+91', '🇮🇳 +91'], ['+92', '🇵🇰 +92'],
    ['+880', '🇧🇩 +880'], ['+94', '🇱🇰 +94'], ['+966', '🇸🇦 +966'], ['+971', '🇦🇪 +971'], ['+974', '🇶🇦 +974'], ['+965', '🇰🇼 +965'], ['+968', '🇴🇲 +968'], ['+20', '🇪🇬 +20'], ['+90', '🇹🇷 +90'],
    ['+44', '🇬🇧 +44'], ['+49', '🇩🇪 +49'], ['+33', '🇫🇷 +33'], ['+31', '🇳🇱 +31'], ['+39', '🇮🇹 +39'], ['+34', '🇪🇸 +34'], ['+7', '🇷🇺 +7'], ['+1', '🇺🇸 +1'], ['+55', '🇧🇷 +55'], ['+27', '🇿🇦 +27'], ['+234', '🇳🇬 +234'], ['+254', '🇰🇪 +254']],
  opsi: function (pilih) { var ada = this.daftar.some(function (x) { return x[0] === pilih; }); return (ada ? '' : '<option value="' + esc(pilih) + '" selected>' + esc(pilih) + '</option>') + this.daftar.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === pilih ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); },
  /** Normalisasi tampilan di klien (server tetap memvalidasi). */
  e164: function (kode, no) { var s = String(no || '').trim(); if (!s) return ''; if (s.charAt(0) === '+') return '+' + s.replace(/\D/g, ''); var d = s.replace(/\D/g, ''), cc = String(kode || '+62').replace(/\D/g, ''); return '+' + cc + d.replace(/^0+/, ''); }
};

/* ================================ MODUL MALAS ================================ */
var Modul = { muat: {}, butuh: function (nama) {
  if (this.muat[nama]) return this.muat[nama];
  this.muat[nama] = new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = './js/' + nama + '.js?v=' + VERSI; s.onload = ok; s.onerror = function () { delete Modul.muat[nama]; gagal(new Error('Gagal memuat modul ' + nama)); }; document.head.appendChild(s); });
  return this.muat[nama];
} };

/* ================================ ROUTER ================================ */
var Halaman = {};
var Router = {
  seq: 0, kini: null, ctx: null,
  daftar: function (id, def) { Halaman[id] = def; },
  urai: function () {
    var h = (location.hash || '#/').replace(/^#\/?/, ''), qi = h.indexOf('?'), path = qi > -1 ? h.slice(0, qi) : h, q = {};
    if (qi > -1) h.slice(qi + 1).split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    var seg = path.split('/').filter(Boolean);
    return { path: path, seg: seg, q: q };
  },
  cari: function (u) {
    var s = u.seg;
    if (!s.length) return { id: 'beranda', params: [] };
    if (s[0] === 'portal' || s[0] === 'admin') return { id: s[0] + '/' + (s[1] || (s[0] === 'admin' ? 'ringkasan' : 'beranda')), params: s.slice(2), modul: s[0] };
    return { id: s[0], params: s.slice(1) };
  },
  tampilkan: function () {
    var self = this, u = this.urai(), r = this.cari(u), seq = ++this.seq;
    if (UI._lapis && UI._lapis.length) UI.tutupSemua();                       // pindah halaman menutup modal/laci yang masih terbuka
    if (r.modul && !Sesi.token) { location.replace('#/masuk'); return; }
    if (r.modul === 'admin' && Sesi.me && Sesi.me.peran !== 'ADMIN') { location.replace('#/portal/beranda'); return; }
    if (r.modul === 'portal' && Sesi.me && Sesi.me.peran !== 'KLIEN') { location.replace('#/admin/ringkasan'); return; }
    if (r.modul === 'admin' && Sesi.me && Sesi.me.tim && KHUSUS_SUPER_HAL[r.id.split('/')[1]]) { UI.toast('Menu ini khusus Super Admin.', 'warn'); location.replace('#/admin/ringkasan'); return; }
    if ((r.id === 'masuk' || r.id === 'daftar') && Sesi.token && !u.q.ml) { location.replace(Sesi.rumah()); return; }
    var siap = r.modul === 'admin' ? Promise.all([Modul.butuh('admin'), Modul.butuh('admin2'), Modul.butuh('admin3')]) : r.modul ? Modul.butuh(r.modul) : Promise.resolve();
    siap.then(function () {
      if (seq !== self.seq) return;
      var def = Halaman[r.id] || Halaman['404'];
      Shell.pasang(r.modul || def.shell || 'publik', r.id);
      var wadah = Shell.wadah(), el = document.createElement('div'); el.className = 'isi-hal';
      var ctx = { id: r.id, el: el, q: u.q, params: r.params, seq: seq, basi: function () { return seq !== self.seq; }, nanti: [], segar: false, kunci: {} };
      self.kini = def; self.ctx = ctx;
      var skel = setTimeout(function () { if (!ctx.basi()) wadah.innerHTML = '<div class="isi-hal">' + UI.skel(def.kerangka) + '</div>'; }, 90);
      document.title = (def.judul ? def.judul + ' · ' : '') + 'DevFlow Studio';
      Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
        clearTimeout(skel); if (ctx.basi()) return;
        self.pasangIsi(wadah, el, ctx, false);
      }, function (er) { clearTimeout(skel); if (ctx.basi()) return; el.innerHTML = UI.galatBlok(er); self.pasangIsi(wadah, el, ctx, false); });
      Shell.tandai(r.id);
    }, function (er) { $('#app').innerHTML = '<div class="wrap" style="padding:48px 0">' + UI.galatBlok(er) + '</div>'; });
  },
  pasangIsi: function (wadah, el, ctx, diam) {
    var y = window.scrollY;
    wadah.innerHTML = ''; wadah.appendChild(el);
    if (diam) window.scrollTo(0, y); else if (!ctx.jangkar) window.scrollTo(0, 0);
    ctx.nanti.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); ctx.nanti = [];
  },
  /** Render ulang halaman aktif tanpa kedip (data berubah di latar atau setelah tulis). */
  segarkanDiam: debounce(function () {
    var a = document.activeElement, w = Shell.wadah();
    if (a && w && w.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { clearTimeout(Router._tundaT); Router._tundaT = setTimeout(function () { Router.segarkanDiam(); }, 1500); return; }   // jangan ganggu yang sedang mengetik
    if (Router.ctx && Router.ctx.kotor) { Router.ctx.tertunda = true; return; }   // v1.1: form diubah & belum disimpan → jangan ditimpa data latar (v1.2: dicatat, disusulkan nanti)
    Router.renderUlang(true);
  }, 120),
  muatUlang: function () { var w = Shell.wadah(); if (w && w.firstChild) w.firstChild.classList.add('memuat-ulang'); return Router.renderUlang(true, true); },
  renderUlang: function (diam, wajibSegar) {
    var self = this, def = this.kini, lama = this.ctx; if (!def || !lama) return Promise.resolve();
    var el = document.createElement('div'); el.className = diam ? '' : 'isi-hal';
    var ctx = Object.assign({}, lama, { el: el, nanti: [], segar: true, kotor: false });
    this.ctx = ctx;
    return Promise.resolve().then(function () { Data.wajibSegar = !!wajibSegar; try { return def.render(ctx); } finally { Data.wajibSegar = false; } }).then(function () { if (lama.seq !== self.seq) return; self.pasangIsi(Shell.wadah(), el, ctx, true); }, function (er) { if (diam) return; UI.galat(er); });
  },
  mulai: function () { window.addEventListener('hashchange', function () { Router.tampilkan(); }); this.tampilkan(); }
};
document.addEventListener('click', function (e) { if (e.target.closest('[data-aksi="muat-ulang"]')) { Data.hapusSemua(); Router.renderUlang(false); } });

/* Prefetch niat: kursor/jari mendekati tautan menu → data halaman diambil lebih dulu. */
(function () {
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.token) return;
      var u = a.getAttribute('href').slice(2).split('?')[0].split('/'), id = u[0] === 'portal' || u[0] === 'admin' ? u[0] + '/' + (u[1] || '') : u[0], d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niat[id] || 0) < 30000) return;
      niat[id] = Date.now(); Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });
})();

/* ================================ SHELL ================================ */
var MENU = {
  portal: [['beranda', 'Beranda', 'house'], ['proyek', 'Proyek', 'square-kanban'], ['tagihan', 'Tagihan', 'receipt', 'tagihan'], ['rilis', 'Rilis & Unduhan', 'file-archive'], ['panduan', 'Panduan Instalasi', 'book-open'], ['profil', 'Profil', 'user']],
  admin: [['ringkasan', 'Ringkasan Agensi', 'layout-grid'], ['klien', 'Manajemen Klien', 'users', 'klien'], ['proyek', 'Pipeline & Kanban', 'square-kanban', 'revisi'], ['invoice', 'Tagihan & Invoice', 'receipt', 'invoice'],
    ['rilis', 'Release Vault (.zip)', 'file-archive'], ['instalasi', 'Panduan Instalasi', 'book-open'], ['lead', 'Lead & CRM', 'briefcase-business', 'lead'], ['blast', 'Blast & Notifikasi', 'megaphone'],
    ['konten', 'Konten Landing', 'monitor'], ['laporan', 'Laporan & Keuangan', 'chart-column'], ['pengguna', 'Pengguna & Tim', 'user-cog'], ['pengaturan', 'Pengaturan', 'settings']]
};
var PENDEK = { klien: 'Klien', proyek: 'Proyek', invoice: 'Invoice', lead: 'CRM', rilis: 'Rilis', panduan: 'Panduan', ringkasan: 'Ringkasan' };
var Shell = {
  jenis: null,
  pasang: function (jenis, id) {
    var app = $('#app');
    if (jenis === 'publik' || jenis === 'polos') {
      document.body.classList.toggle('gelap', jenis === 'polos');
      if (this.jenis !== jenis) { app.innerHTML = '<div id="isi"></div>'; this.jenis = jenis; }
      return;
    }
    document.body.classList.remove('gelap');
    if (this.jenis === jenis && $('#isi-app')) return;
    this.jenis = jenis;
    var me = Sesi.me || {}, menu = menuUntuk(jenis), dasar = '#/' + jenis + '/';
    app.innerHTML = '<div class="shell"><aside class="sidebar"><a class="logo" href="' + dasar + menu[0][0] + '">' + logoHtml() + '</a><nav class="menu-sb">' +
      menu.map(function (m) { return '<a href="' + dasar + m[0] + '" data-menu="' + jenis + '/' + m[0] + '">' + ic(m[2]) + '<span>' + m[1] + '</span>' + (m[3] ? '<span class="bdg" data-bdg="' + m[3] + '" hidden></span>' : '') + '</a>'; }).join('') +
      '</nav><div class="sb-user">' + avatar(me.nama) + '<div class="grow"><b style="display:block;color:#fff">' + esc(me.nama || '') + '</b><span class="muted-d" style="font-size:12px;overflow-wrap:anywhere">' + esc(me.peran === 'ADMIN' ? (me.tim ? 'Tim' : 'Super Admin') : (me.bisnis || 'Klien')) + '</span></div><button class="kotak-ikon" data-aksi="keluar" title="Keluar" aria-label="Keluar">' + ic('log-out') + '</button></div></aside>' +
      '<div class="grow" style="min-width:0"><header class="topbar"><div class="isi-tb"><a class="logo tb-logo" href="' + dasar + menu[0][0] + '">' + logoHtml(true) + '</a><span class="pil-sistem"><span class="badge" style="padding:0;background:none"><span class="titik"></span></span>' + (jenis === 'admin' ? 'Sistem aktif' : 'Portal klien') + '</span>' +
      (jenis === 'admin' ? '<div class="cari-tb in-ikon">' + ic('search') + '<input class="in" type="search" placeholder="Cari klien, invoice, proyek…" data-cari-global></div>' : '<span class="grow"></span>') +
      '<span class="grow" style="flex:0 0 auto;margin-left:auto"></span><button class="btn btn-ghost btn-sm pasang-pwa" data-aksi="pasang-pwa">' + ic('smartphone') + ' <span>Pasang</span></button>' +
      (jenis === 'admin' ? '<a class="btn btn-ghost btn-sm" href="#/" title="Lihat web publik">' + ic('globe') + '<span class="sr">Web publik</span></a>' : '<a class="btn btn-ghost btn-sm" href="https://wa.me/' + esc(((Sesi.boot || {}).waKontak || '')) + '" target="_blank" rel="noopener">' + ic('message-circle') + '<span class="sr">WhatsApp</span></a>') +
      '<button class="kotak-ikon" data-aksi="keluar" title="Keluar" aria-label="Keluar">' + ic('log-out') + '</button></div></header><main class="konten" id="isi-app"></main></div></div>' +
      '<nav class="tab-bawah">' + menu.filter(function (m, i) { return jenis === 'portal' || ['ringkasan', 'klien', 'proyek', 'invoice', 'lead'].indexOf(m[0]) > -1; }).map(function (m) { return '<a href="' + dasar + m[0] + '" data-menu="' + jenis + '/' + m[0] + '">' + ic(m[2]) + '<span>' + (PENDEK[m[0]] || m[1].split(' ')[0]) + '</span>' + (m[3] ? '<span class="bdg" data-bdg="' + m[3] + '" hidden></span>' : '') + '</a>'; }).join('') + (jenis === 'admin' ? '<a href="#/admin/menu" data-menu="admin/menu">' + ic('menu') + '<span>Lainnya</span></a>' : '') + '</nav>';
    this.badge(); PWA.segarkan();
  },
  wadah: function () { return $('#isi-app') || $('#isi'); },
  /** v1.1 — perbarui logo & nama di sidebar/topbar tanpa membangun ulang shell. */
  segarkanBrand: function () { $$('.sidebar .logo').forEach(function (a) { a.innerHTML = logoHtml(); }); $$('.tb-logo').forEach(function (a) { a.innerHTML = logoHtml(true); }); },
  tandai: function (id) { $$('[data-menu]').forEach(function (a) { a.classList.toggle('on', a.dataset.menu === id); }); },
  badge: function () {
    var b = (Sesi.boot && Sesi.boot.badge) || {};
    $$('[data-bdg]').forEach(function (x) { var n = b[x.dataset.bdg] || 0; x.textContent = n > 99 ? '99+' : n; x.hidden = !n; });
  }
};
document.addEventListener('click', function (e) { if (e.target.closest('[data-aksi="keluar"]')) { e.preventDefault(); UI.konfirmasi('Keluar dari portal? Sesi Anda di perangkat ini akan dicabut.', { ok: 'Keluar' }).then(function (y) { if (y) Sesi.keluar(); }); } });

/* ================================ PWA ================================ */
var PWA = {
  ev: null,
  segarkan: function () { $$('.pasang-pwa').forEach(function (b) { b.classList.toggle('ada', !!PWA.ev); }); },
  daftar: function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.ev = e; PWA.segarkan(); });
    window.addEventListener('appinstalled', function () { PWA.ev = null; PWA.segarkan(); UI.toast('Aplikasi terpasang di perangkat Anda.'); });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-aksi="pasang-pwa"]')) return;
      if (PWA.ev) { PWA.ev.prompt(); PWA.ev.userChoice.then(function () { PWA.ev = null; PWA.segarkan(); }); }
      else UI.modal({ judul: 'Pasang di HP', kelas: 'sempit', isi: '<p><b>Android (Chrome):</b> menu ⋮ → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>.</p><p class="mt16"><b>iPhone (Safari):</b> tombol Bagikan ⬆ → <b>Tambahkan ke Layar Utama</b>.</p>' });
    });
  }
};

/* ================================ BOOT ================================ */
function mulaiAplikasi() {
  PWA.daftar();
  Sesi.pulihkan();
  if (Sesi.token && Sesi.boot) {                         // F5 tanpa menunggu: shell dari boot tersimpan, segarkan diam-diam
    Data.pulihkanSesi(); Idle.mulai();
    API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
      var lama = Sesi.boot; Sesi.terapkanBoot(b);
      if (hashData(b.badge) !== hashData(lama.badge)) Shell.badge();
      if (b.logo !== lama.logo || b.studio !== lama.studio || b.logoNama !== lama.logoNama) Shell.segarkanBrand();
    }).catch(function () { });
  } else if (Sesi.token) {
    Idle.mulai(); Sesi.muatBoot().then(function () { Shell.badge(); }).catch(function () { });
  }
  Router.mulai();
  API.hangatkan(Sesi.token ? 'app' : 'publik');
}
document.addEventListener('DOMContentLoaded', mulaiAplikasi);
