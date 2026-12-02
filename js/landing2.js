/* =====================================================================
   landing2.js — v1.1: Hero bergambar/slideshow/video + overlay gradasi, section logo klien (marquee/grid),
   musik latar (nada bawaan Web Audio 0 KB atau berkas MP3), dan halaman pendaftaran klien khusus (#/pendaftaran).
   Semua nilai dari admin disaring dulu (warna hex, angka dibatasi, hanya URL https) sebelum masuk ke HTML/CSS.
   ===================================================================== */
function angkaAman(v, def, min, max) { var n = Number(v); if (!isFinite(n) || String(v).trim() === '') n = def; return Math.min(max, Math.max(min, n)); }
function warnaAman(v, def) { return /^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : def; }
function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : ''; }
function urlTautan(u) { u = String(u || '').trim(); return /^https?:\/\/[^\s"'<>()]+$/.test(u) ? u : ''; }

/* ================================ HERO ================================ */
var Hero = {
  t: null,
  atur: function (s) {
    var gambar = String(s.HERO_GAMBAR || '').split(/[\n,]+/).map(urlAman).filter(Boolean).slice(0, 8), mode = s.HERO_MODE || 'BAWAAN', vid = ytId(s.HERO_VIDEO);
    if (mode === 'GAMBAR') gambar = gambar.slice(0, 1);
    if ((mode === 'GAMBAR' || mode === 'SLIDE') && !gambar.length) mode = 'BAWAAN';
    if (mode === 'VIDEO' && !vid) mode = gambar.length ? 'SLIDE' : 'BAWAAN';
    return { mode: mode, gambar: mode === 'VIDEO' || mode === 'BAWAAN' ? [] : gambar, vid: vid, latarVideo: s.HERO_VIDEO_LATAR !== 'TIDAK',
      interval: angkaAman(s.HERO_INTERVAL, 6, 3, 30), w1: warnaAman(s.HERO_WARNA_1, '#00150C'), w2: warnaAman(s.HERO_WARNA_2, '#012114'),
      arah: angkaAman(s.HERO_ARAH, 135, 0, 360), op: angkaAman(s.HERO_OPACITY, 78, 0, 100) / 100 };
  },
  /** Lapisan latar (gambar/slide/video) + overlay gradasi. Mengembalikan '' untuk mode bawaan. */
  latar: function (h) {
    if (h.mode === 'BAWAAN') return '';
    var isi = h.mode === 'VIDEO'
      ? '<div class="hero-video" data-yt="' + esc(h.vid) + '" data-latar="' + (h.latarVideo ? '1' : '') + '"><img src="https://i.ytimg.com/vi/' + esc(h.vid) + '/maxresdefault.jpg" alt="" fetchpriority="high" referrerpolicy="no-referrer" data-cadangan="https://i.ytimg.com/vi/' + esc(h.vid) + '/hqdefault.jpg"></div>'
      : h.gambar.map(function (g, i) { return '<img class="hero-slide' + (i === 0 ? ' on' : '') + '" ' + (i === 0 ? 'src="' + esc(g) + '" fetchpriority="high"' : 'data-src="' + esc(g) + '"') + ' alt="" decoding="async" referrerpolicy="no-referrer">'; }).join('');
    return '<div class="hero-latar" aria-hidden="true">' + isi + '<div class="hero-ov" style="background:linear-gradient(' + h.arah + 'deg,' + h.w1 + ',' + h.w2 + ');opacity:' + h.op + '"></div></div>' +
      (h.gambar.length > 1 ? '<div class="hero-titik" role="tablist" aria-label="Foto hero">' + h.gambar.map(function (g, i) { return '<button type="button" data-hero-ke="' + i + '" class="' + (i === 0 ? 'on' : '') + '" aria-label="Foto ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '');
  },
  mulai: function (root, h) {
    clearInterval(this.t); if (!root) return;
    var slides = $$('.hero-slide', root), idx = 0, self = this;
    var muat = function (i) { var s = slides[i]; if (s && s.dataset.src) { s.src = s.dataset.src; s.removeAttribute('data-src'); } };
    var ke = function (i) {
      idx = (i + slides.length) % slides.length; muat(idx); muat((idx + 1) % slides.length);   // muat foto berikutnya satu langkah lebih dulu
      slides.forEach(function (s, j) { s.classList.toggle('on', j === idx); });
      $$('[data-hero-ke]', root).forEach(function (b, j) { b.classList.toggle('on', j === idx); });
    };
    root._heroKe = function (i) { ke(i); mulaiTimer(); };
    var mulaiTimer = function () { clearInterval(self.t); if (slides.length < 2) return; self.t = setInterval(function () { if (!document.body.contains(root)) { clearInterval(self.t); return; } if (!document.hidden) ke(idx + 1); }, h.interval * 1000); };
    if (slides.length > 1) { muat(1); mulaiTimer(); }
    var v = $('.hero-video', root);
    if (v) {
      var img = $('img', v); if (img) img.onerror = function () { if (img.dataset.cadangan && img.src !== img.dataset.cadangan) img.src = img.dataset.cadangan; };
      var lega = !(navigator.connection && navigator.connection.saveData) && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(min-width: 900px)').matches;
      if (v.dataset.latar && lega) setTimeout(function () {                               // video latar dimuat belakangan agar hero tetap instan
        if (!document.body.contains(v) || $('iframe', v)) return;
        var id = v.dataset.yt, f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&loop=1&playlist=' + id + '&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3';
        f.title = 'Video latar'; f.tabIndex = -1; f.setAttribute('allow', 'autoplay; encrypted-media'); f.setAttribute('aria-hidden', 'true');
        f.onload = function () { setTimeout(function () { v.classList.add('main'); }, 900); };
        v.appendChild(f);
      }, 1200);
    }
  },
  putarVideo: function (id) {
    UI.modal({ judul: 'Video Company Profile', kelas: 'lebar', gelap: true, isi: '<div style="aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?autoplay=1&rel=0" style="width:100%;height:100%;border:0;border-radius:12px" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video company profile"></iframe></div>' });
  }
};
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-hero-ke]'); if (b) { var r = b.closest('.hero'); if (r && r._heroKe) r._heroKe(Number(b.dataset.heroKe)); return; }
  var v = e.target.closest('[data-putar-profil]'); if (v) Hero.putarVideo(v.dataset.putarProfil);
});

/* ================================ LOGO KLIEN ================================ */
function logoKlienHtml(d) {
  var s = d.setelan || {}, list = (d.klien || []).filter(function (k) { return urlAman(k.logo); });
  if (s.LOGO_KLIEN_AKTIF === 'TIDAK' || !list.length) return '';
  var tinggi = angkaAman(s.LOGO_KLIEN_TINGGI, 48, 24, 120), dur = angkaAman(s.LOGO_KLIEN_DURASI, 30, 5, 300), abu = s.LOGO_KLIEN_ABU !== 'TIDAK' ? ' abu' : '';
  var item = function (k, kembar) {
    var img = '<img src="' + esc(urlAman(k.logo)) + '" alt="' + (kembar ? '' : esc(k.nama || 'Logo klien')) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">', t = urlTautan(k.tautan), x = kembar ? ' tabindex="-1" aria-hidden="true"' : '';
    return t ? '<a class="logo-kl" href="' + esc(t) + '" target="_blank" rel="noopener nofollow" title="' + esc(k.nama) + '"' + x + '>' + img + '</a>' : '<span class="logo-kl" title="' + esc(k.nama) + '"' + x + '>' + img + '</span>';
  };
  var kepala = '<div class="wrap"><p class="sek-logo-judul">' + esc(s.LOGO_KLIEN_JUDUL || 'Dipercaya oleh') + '</p></div>';
  if (s.LOGO_KLIEN_MODE === 'GRID') return '<section class="sek-logo" aria-label="Klien kami">' + kepala + '<div class="wrap"><div class="logo-grid' + abu + '" style="--tinggi:' + tinggi + 'px">' + list.map(function (k) { return item(k); }).join('') + '</div></div></section>';
  var isi = list.slice(); while (isi.length < 8) isi = isi.concat(list);                   // isi lebar layar agar putaran mulus
  return '<section class="sek-logo" aria-label="Klien kami">' + kepala + '<div class="marquee' + abu + '" style="--tinggi:' + tinggi + 'px;--durasi:' + Math.round(dur * isi.length / Math.max(list.length, 1)) + 's">' +
    '<div class="marquee-trek"><div class="marquee-grup">' + isi.map(function (k, i) { return item(k, i >= list.length); }).join('') + '</div><div class="marquee-grup" aria-hidden="true">' + isi.map(function (k) { return item(k, true); }).join('') + '</div></div></div></section>';
}

/* ================================ MUSIK LATAR ================================ */
/* Nada bawaan dibangkitkan Web Audio API (tanpa unduhan). Berkas MP3 baru diunduh saat diputar. */
var Musik = {
  ac: null, master: null, audio: null, main: false, timer: null, langkah: 0, berikut: 0, cfgAktif: null, _otomatis: false,
  cfg: function (o) {
    var s = Object.assign({}, (window.Landing && Landing.data().setelan) || {}, o || {});
    var url = urlAman(s.MUSIK_URL);
    return { aktif: s.MUSIK_AKTIF === 'YA', sumber: s.MUSIK_SUMBER === 'BERKAS' && url ? 'BERKAS' : 'NADA', nada: { TENANG: 1, CERIA: 1, FOKUS: 1 }[s.MUSIK_NADA] ? s.MUSIK_NADA : 'TENANG',
      url: url, vol: angkaAman(s.MUSIK_VOLUME, 30, 0, 100) / 100, otomatis: s.MUSIK_OTOMATIS !== 'TIDAK' };
  },
  pref: function (v) { try { if (v === undefined) return localStorage.getItem('df_musik') || ''; localStorage.setItem('df_musik', v); } catch (e) { return ''; } },
  tombolHtml: function () { var c = this.cfg(); return c.aktif ? '<button class="musik-apung' + (this.main ? ' main' : '') + '" data-aksi="musik" aria-pressed="' + this.main + '" title="Musik latar">' + ic(this.main ? 'volume-2' : 'music') + '<span class="sr">Musik latar</span><i></i><i></i><i></i></button>' : ''; },
  /** Dipanggil setiap halaman publik dirender. */
  pasang: function () {
    var c = this.cfg(); this.segarkanTombol();
    if (!c.aktif) { this.henti(); return; }
    if (c.otomatis && this.pref() !== 'mati' && !this.main && !this._otomatis) {
      this._otomatis = true;
      var mulai = function (e) {
        if (e.target.closest && e.target.closest('.musik-apung, input, textarea, select')) return;
        document.removeEventListener('pointerdown', mulai, true); document.removeEventListener('keydown', mulai, true); Musik._otomatis = false;
        if (Musik.halamanPublik() && !Musik.main && Musik.pref() !== 'mati') Musik.mulai();
      };
      document.addEventListener('pointerdown', mulai, true); document.addEventListener('keydown', mulai, true);
    }
  },
  halamanPublik: function () { var h = location.hash || '#/'; return h === '#/' || h === '#' || h.indexOf('#/?') === 0 || h.indexOf('#/pendaftaran') === 0; },
  segarkanTombol: function () { $$('.musik-apung').forEach(function (b) { b.classList.toggle('main', Musik.main); b.setAttribute('aria-pressed', String(Musik.main)); var s = $('svg use', b); if (s) s.setAttribute('href', '#i-' + (Musik.main ? 'volume-2' : 'music')); }); },
  mulai: function (o) {
    var c = this.cfg(o); this.cfgAktif = c;
    if (this.main) this.henti(true);
    this.main = true; this.segarkanTombol();
    if (c.sumber === 'BERKAS') {
      if (!this.audio) { this.audio = new Audio(); this.audio.loop = true; this.audio.preload = 'auto'; }
      if (this.audio.src !== c.url) this.audio.src = c.url;
      this.audio.volume = 0;
      var a = this.audio;
      a.play().then(function () { Musik.pudar(a, c.vol, 1500); }).catch(function () { Musik.main = false; Musik.segarkanTombol(); UI.toast('Musik belum bisa diputar. Periksa tautan berkas musik.', 'warn'); });
      return;
    }
    try {
      if (!this.ac) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { this.main = false; this.segarkanTombol(); return; }
        this.ac = new AC(); this.master = this.ac.createGain(); this.master.gain.value = 0;
        var tunda = this.ac.createDelay(1.5), umpan = this.ac.createGain(), basah = this.ac.createGain();
        tunda.delayTime.value = 0.38; umpan.gain.value = 0.32; basah.gain.value = 0.28;
        this.master.connect(this.ac.destination); this.master.connect(tunda); tunda.connect(umpan); umpan.connect(tunda); tunda.connect(basah); basah.connect(this.ac.destination);
      }
      this.ac.resume();
      var t = this.ac.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t); this.master.gain.linearRampToValueAtTime(c.vol * 0.32, t + 2);
      this.langkah = 0; this.berikut = t + 0.1;
      var self = this, p = NADA_PRESET[c.nada];
      this.timer = setInterval(function () { while (self.berikut < self.ac.currentTime + 0.7) { p.langkah(self, self.langkah, self.berikut); self.berikut += p.dur; self.langkah++; } }, 200);
    } catch (e) { this.main = false; this.segarkanTombol(); }
  },
  henti: function (cepat) {
    if (!this.main && !this.timer) return;
    this.main = false; this.segarkanTombol();
    clearInterval(this.timer); this.timer = null;
    if (this.audio && !this.audio.paused) { var a = this.audio; if (cepat) a.pause(); else this.pudar(a, 0, 600, function () { a.pause(); }); }
    if (this.ac && this.master) { var t = this.ac.currentTime, ac = this.ac; this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t); this.master.gain.linearRampToValueAtTime(0, t + (cepat ? 0.1 : 0.8)); setTimeout(function () { if (!Musik.main) ac.suspend(); }, cepat ? 150 : 900); }
  },
  setVolume: function (v) { if (!this.main || !this.cfgAktif) return; this.cfgAktif.vol = v; if (this.audio && !this.audio.paused) this.audio.volume = v; if (this.ac && this.master) this.master.gain.setTargetAtTime(v * 0.32, this.ac.currentTime, 0.2); },
  pudar: function (a, ke, ms, selesai) { var dari = a.volume, t0 = performance.now(); var f = function (t) { var k = Math.min(1, (t - t0) / ms); a.volume = Math.max(0, Math.min(1, dari + (ke - dari) * k)); if (k < 1) requestAnimationFrame(f); else if (selesai) selesai(); }; requestAnimationFrame(f); },
  /** Satu nada dengan amplop lembut (attack/release) → master. */
  bunyi: function (frek, t, dur, o) {
    var ac = this.ac, osc = ac.createOscillator(), g = ac.createGain(), tujuan = this.master;
    osc.type = o.tipe || 'sine'; osc.frequency.value = frek; if (o.detune) osc.detune.value = o.detune;
    if (o.lowpass) { var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lowpass; g.connect(f); f.connect(tujuan); } else g.connect(tujuan);
    var a = o.attack || 0.02, r = o.release || 0.4, puncak = o.gain || 0.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(puncak, t + a);
    g.gain.setValueAtTime(puncak, t + Math.max(a, dur - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    osc.connect(g); osc.start(t); osc.stop(t + dur + r + 0.05);
  }
};
function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
var NADA_PRESET = {
  /* Tenang: pad lembut berganti akor tiap 2 langkah (Cmaj7 → Am7 → Fmaj7 → G6) + denting halus. */
  TENANG: { dur: 4, akor: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]],
    langkah: function (m, i, t) {
      var a = this.akor[Math.floor(i / 2) % 4];
      if (i % 2 === 0) a.forEach(function (n, j) { m.bunyi(hz(n), t, 7.5, { tipe: j ? 'sine' : 'triangle', gain: 0.05, attack: 2.2, release: 2.8, lowpass: 1400, detune: j % 2 ? 4 : -4 }); });
      [0, 1.3, 2.7].forEach(function (d, k) { if ((i + k) % 2) m.bunyi(hz(a[(i + k) % 4] + 24), t + d, 0.4, { tipe: 'sine', gain: 0.025, attack: 0.01, release: 1.6 }); });
    } },
  /* Ceria: arpeggio petik 8-an (I–V–vi–IV) + bas, ±104 bpm. */
  CERIA: { dur: 0.2885, akor: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]],
    langkah: function (m, i, t) {
      var a = this.akor[Math.floor(i / 16) % 4], pola = [0, 1, 2, 3, 2, 1, 2, 3];
      m.bunyi(hz(a[pola[i % 8]] + 12), t, 0.12, { tipe: 'triangle', gain: 0.045, attack: 0.005, release: 0.35, lowpass: 3200 });
      if (i % 4 === 0) m.bunyi(hz(a[0] - 24), t, 0.5, { tipe: 'sine', gain: 0.09, attack: 0.01, release: 0.4 });
      if (i % 16 === 0) a.forEach(function (n) { m.bunyi(hz(n), t, 4.2, { tipe: 'sine', gain: 0.018, attack: 0.6, release: 1.2, lowpass: 1800 }); });
    } },
  /* Fokus: drone hangat (Dm9 → B♭maj7 → Fmaj7 → C6) + detak pelan, ±70 bpm. */
  FOKUS: { dur: 0.857, akor: [[38, 45, 53, 60, 64], [34, 46, 53, 57, 62], [41, 48, 52, 57, 64], [36, 48, 52, 55, 57]],
    langkah: function (m, i, t) {
      var a = this.akor[Math.floor(i / 12) % 4];
      if (i % 12 === 0) a.forEach(function (n, j) { m.bunyi(hz(n), t, 10, { tipe: j < 2 ? 'triangle' : 'sine', gain: j < 2 ? 0.045 : 0.03, attack: 3, release: 3, lowpass: 900 }); });
      if (i % 2 === 0) m.bunyi(hz(a[0] + 12), t, 0.15, { tipe: 'sine', gain: 0.035, attack: 0.01, release: 0.5, lowpass: 600 });
      if (i % 6 === 3) m.bunyi(hz(a[3 + (i % 2)] + 12), t, 0.3, { tipe: 'sine', gain: 0.02, attack: 0.02, release: 1.4 });
    } }
};
document.addEventListener('click', function (e) {
  if (!e.target.closest('[data-aksi="musik"]')) return;
  if (Musik.main) { Musik.henti(); Musik.pref('mati'); } else { Musik.pref('nyala'); Musik.mulai(); }
});
window.addEventListener('hashchange', function () { if (Musik.main && !Musik.halamanPublik() && !Musik.pratinjauAktif) Musik.henti(); });
document.addEventListener('visibilitychange', function () { if (!Musik.ac || !Musik.main || Musik.cfgAktif.sumber !== 'NADA') return; if (document.hidden) Musik.ac.suspend(); else Musik.ac.resume(); });

/* ================================ HALAMAN PENDAFTARAN ================================ */
Router.daftar('pendaftaran', {
  judul: 'Pendaftaran Klien', shell: 'publik', kerangka: 'kartu',
  render: function (ctx) {
    var d = Landing.data(), s = d.setelan, wa = String(s.WA_KONTAK || '').replace(/\D/g, ''), klien = (d.klien || []).filter(function (k) { return urlAman(k.logo); });
    ctx.el.innerHTML = navPublik('') +
      '<section class="daftar-hero"><div class="wrap"><span class="pil-atas"><span class="titik"></span>Formulir pendaftaran klien</span><h1>' + esc(s.PENDAFTARAN_JUDUL || 'Mulai Proyek Bersama Kami') + '</h1><p class="lead">' + esc(s.PENDAFTARAN_DESKRIPSI || '') + '</p>' +
      '<ol class="langkah-daftar">' + [['user-plus', 'Isi formulir & brief', '±3 menit, tanpa kata sandi'], ['badge-check', 'Ditinjau tim kami', 'Akun aktif < 2 jam kerja'], ['log-in', 'Masuk portal', 'Pakai kode yang dikirim ke email']]
        .map(function (x, i) { return '<li><span class="no">' + (i + 1) + '</span>' + ic(x[0], 'lime') + '<div><b>' + x[1] + '</b><span>' + x[2] + '</span></div></li>'; }).join('') + '</ol></div></section>' +
      '<section class="sek daftar-isi"><div class="wrap"><div class="daftar-grid">' +
      '<div class="kartu-form" id="form-pendaftaran"><div class="flex mb16"><span class="ikon-bulat lg" style="background:var(--bg-panel-dark);color:var(--lime-light)">' + ic('user-plus') + '</span><div><span class="eyebrow hijau">Data calon klien</span><h2 style="font-size:20px;font-weight:700">Formulir Pendaftaran</h2></div></div>' +
      '<form class="stack" data-form="daftar" data-sukses="lengkap" data-brief="1" novalidate><input class="sr" name="_hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      Pendaftaran.kepala(1, 'Data Anda', 'Dipakai untuk akun portal & menghubungi Anda.') +
      UI.bidang({ k: 'nama', label: 'Nama lengkap', wajib: true, ph: 'Misal: Alexander Bramantyo' }) + UI.bidang({ k: 'jabatan', label: 'Jabatan / peran di perusahaan', wajib: true, ph: 'Misal: Owner / Manajer Operasional' }) +
      UI.bidang({ k: 'nama_bisnis', label: 'Nama bisnis / instansi', ph: 'PT / CV / Usaha / Sekolah' }) + UI.bidang({ k: 'no_hp', label: 'Nomor WhatsApp aktif', tipe: 'hp', wajib: true }) +
      UI.bidang({ k: 'email', label: 'Email (dipakai untuk masuk portal)', tipe: 'email', wajib: true, ph: 'nama@perusahaan.co.id' }) +
      Pendaftaran.formBrief() +                                                                  // v1.2: brief aplikasi + lampiran
      '<div class="info-hijau">' + ic('shield-check') + '<span>Data hanya dipakai untuk layanan proyek Anda. Kami tidak pernah meminta kata sandi email, GitHub, atau akun lain.</span></div>' +
      '<button class="btn btn-lime btn-blok" type="submit">Kirim Pendaftaran ' + ic('arrow-right') + '</button>' +
      '<p class="muted" style="font-size:13px;text-align:center">Sudah punya akun? <a href="#/masuk">Masuk portal</a></p></form></div>' +
      '<aside class="stack lg"><div class="card"><span class="eyebrow hijau">Bukti kepercayaan</span><h3 class="mt8">Mereka sudah bekerja dengan kami</h3>' +
      '<div class="g3 mt16 stat-mini">' + [[s.STAT_PROYEK, 'Proyek live'], [s.STAT_KEPUASAN, 'Kepuasan'], [s.STAT_TRANSPARAN, 'Transparan']].map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>' +
      (klien.length ? '<div class="logo-grid kecil abu mt16" style="--tinggi:32px">' + klien.slice(0, 9).map(function (k) { return '<span class="logo-kl" title="' + esc(k.nama) + '"><img src="' + esc(urlAman(k.logo)) + '" alt="' + esc(k.nama) + '" loading="lazy" referrerpolicy="no-referrer"></span>'; }).join('') + '</div>' : '') +
      (d.testimoni[0] ? '<figure class="testi-mini"><p>“' + esc(d.testimoni[0].isi) + '”</p><figcaption>' + esc(d.testimoni[0].nama) + ' · ' + esc(d.testimoni[0].perusahaan) + '</figcaption></figure>' : '') + '</div>' +
      '<div class="card"><div class="flex antara wr"><div><span class="eyebrow hijau">Portofolio</span><h3 class="mt8">Contoh aplikasi buatan kami</h3></div><a class="btn btn-teks" href="#/?ke=portofolio">Lihat semua ' + ic('arrow-right') + '</a></div><div class="pf-mini mt16">' +
      d.portofolio.slice(0, 4).map(function (p, i) { var g = urlAman(String(p.gambar || '').split(',')[0]); return '<button type="button" class="pf-mini-it" data-pf="' + i + '">' + (g ? '<img src="' + esc(g) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : mockUi(i)) + '<span><b>' + esc(p.judul) + '</b><small>' + esc(p.kategori || p.badge || '') + '</small></span></button>'; }).join('') + '</div></div>' +
      (wa ? '<a class="card flex" style="text-decoration:none" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent('Halo ' + (s.NAMA_STUDIO || '') + ', saya ingin bertanya sebelum mendaftar.') + '" target="_blank" rel="noopener"><span class="ikon-bulat">' + ic('message-circle') + '</span><div><b>Ada pertanyaan dulu?</b><div class="muted" style="font-size:13px">Chat tim kami via WhatsApp</div></div>' + ic('arrow-up-right', 'muted') + '</a>' : '') +
      '</aside></div></div></section>' + footPublik() + Musik.tombolHtml();
    if (!ctx.segar) Pendaftaran.reset();
    Landing.segarkan(ctx);
    ctx.nanti.push(function () { Musik.pasang(); Pendaftaran.tampil(); });
  }
});

/* ================= v1.2 — BRIEF APLIKASI & LAMPIRAN DI HALAMAN PENDAFTARAN =================
   3 pertanyaan utama (wajib) + detail opsional. Lampiran (logo & contoh data Excel/CSV) diunggah SETELAH
   pendaftaran tersimpan memakai tiket sekali pakai dari server, satu per satu dengan status per berkas. */
var Pendaftaran = {
  berkas: [], tiket: '', MAKS_DATA: 3,
  EXT_LOGO: /\.(png|jpe?g|webp)$/i, EXT_DATA: /\.(xlsx|xls|csv|ods)$/i,
  reset: function () { this.berkas = []; this.tiket = ''; },
  kepala: function (no, judul, sub) { return '<div class="brief-kepala"><span class="no">' + no + '</span><div><b>' + judul + '</b><small>' + sub + '</small></div></div>'; },
  formBrief: function () {
    return '<div class="brief-sek">' + Pendaftaran.kepala(2, 'Tentang aplikasi yang ingin dibuat', 'Makin detail jawabannya, makin tepat rancangan & estimasi dari kami.') +
      UI.bidang({ k: 'nama_aplikasi', label: '1. Apa nama aplikasinya?', wajib: true, ph: 'Misal: KasirKu, SIM Gudang, Absensi Sekolah', bantu: 'Boleh nama sementara.' }) +
      UI.bidang({ k: 'masalah', label: '2. Masalah apa yang ingin diselesaikan aplikasi ini?', tipe: 'area', wajib: true, ph: 'Ceritakan kondisi sekarang: apa yang masih manual, sering salah, lambat, atau merepotkan. Contoh: stok gudang dicatat di buku sehingga sering selisih; laporan bulanan butuh 3 hari.' }) +
      '<div class="hitung-huruf" data-hitung="masalah"></div>' +
      UI.bidang({ k: 'pengguna', label: '3. Siapa saja yang akan menggunakannya?', tipe: 'area', wajib: true, ph: 'Sebutkan peran & perkiraan jumlahnya. Contoh: kasir (3 orang) mencatat penjualan; pemilik melihat laporan; admin gudang mengelola stok.' }) +
      '<details class="brief-lain"><summary>' + ic('plus', 'sm') + ' Tambah detail lain (opsional)</summary><div class="stack mt8">' +
      UI.bidang({ k: 'fitur', label: 'Fitur / menu yang dibayangkan', tipe: 'area', ph: 'Misal: input penjualan, cetak struk, stok otomatis berkurang, laporan harian ke WhatsApp.' }) +
      UI.bidang({ k: 'catatan', label: 'Catatan lain', tipe: 'area', ph: 'Target waktu, perkiraan anggaran, contoh aplikasi yang Anda suka, dll.' }) + '</div></details></div>' +
      '<div class="brief-sek">' + Pendaftaran.kepala(3, 'Lampiran (opsional, sangat membantu)', 'Logo aplikasi & contoh data yang biasa Anda pakai sehari-hari.') +
      '<div class="lampiran-pilih"><label class="unggah-kotak">' + ic('image-plus', 'lg') + '<b>Logo aplikasi</b><small>PNG / JPG / WEBP · maks 3 MB</small><input type="file" accept="image/png,image/jpeg,image/webp" hidden data-berkas-logo></label>' +
      '<label class="unggah-kotak">' + ic('file-spreadsheet', 'lg') + '<b>Contoh data Excel / CSV</b><small>Maks 3 berkas · 5 MB per berkas</small><input type="file" multiple accept=".xlsx,.xls,.csv,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" hidden data-berkas-data></label></div>' +
      '<ul class="berkas-daftar" data-berkas-daftar></ul>' +
      '<p class="kecil muted flex" style="gap:8px;align-items:flex-start">' + ic('shield-check', 'sm') + '<span>Lampiran disimpan privat dan hanya dibuka tim kami. Boleh memakai data samaran — yang kami butuhkan adalah kolom & formatnya.</span></p></div>';
  },
  tampil: function () {
    var ul = $('[data-berkas-daftar]'); if (!ul) return;
    ul.innerHTML = Pendaftaran.berkas.map(function (b, i) {
      var st = { siap: ['', 'Siap dikirim'], antre: ['', 'Menunggu…'], unggah: ['proses', 'Mengunggah…'], ok: ['ok', 'Terkirim'], gagal: ['gagal', b.galat || 'Gagal'] }[b.status] || ['', ''];
      return '<li class="berkas-it ' + st[0] + '">' + ic(b.jenis === 'logo' ? 'image' : 'file-spreadsheet') + '<span class="grow"><b>' + esc(b.file.name) + '</b><small>' + (b.jenis === 'logo' ? 'Logo · ' : 'Contoh data · ') + ukuranB(b.file.size) + ' · <span data-st>' + esc(st[1]) + '</span></small></span>' +
        (b.status === 'siap' ? '<button type="button" class="btn btn-teks btn-xs" data-hapus-berkas="' + i + '" aria-label="Hapus ' + esc(b.file.name) + '">' + ic('x', 'sm') + '</button>' : b.status === 'gagal' && Pendaftaran.tiket ? '<button type="button" class="btn btn-line btn-xs" data-ulang-berkas="' + i + '">' + ic('refresh-cw', 'sm') + ' Ulangi</button>' : b.status === 'ok' ? ic('circle-check', 'hijau') : b.status === 'unggah' ? ic('refresh-cw', 'putar') : '') + '</li>';
    }).join('');
  },
  tambah: function (files, jenis) {
    files = Array.prototype.slice.call(files || []);
    files.forEach(function (f) {
      if (jenis === 'logo') {
        if (!Pendaftaran.EXT_LOGO.test(f.name)) { UI.toast('Logo harus PNG, JPG, atau WEBP.', 'bad'); return; }
        if (f.size > 15 * 1024 * 1024) { UI.toast('Logo terlalu besar (maks 3 MB).', 'bad'); return; }
        Pendaftaran.berkas = Pendaftaran.berkas.filter(function (b) { return b.jenis !== 'logo'; });
        Pendaftaran.berkas.unshift({ jenis: 'logo', file: f, status: 'siap' });
      } else {
        if (!Pendaftaran.EXT_DATA.test(f.name)) { UI.toast(f.name + ': hanya Excel (.xlsx/.xls), CSV, atau ODS.', 'bad'); return; }
        if (f.size > 5 * 1024 * 1024) { UI.toast(f.name + ' lebih dari 5 MB. Kurangi barisnya (cukup contoh ±100 baris).', 'bad'); return; }
        if (Pendaftaran.berkas.filter(function (b) { return b.jenis === 'data'; }).length >= Pendaftaran.MAKS_DATA) { UI.toast('Maksimal 3 berkas contoh data.', 'bad'); return; }
        Pendaftaran.berkas.push({ jenis: 'data', file: f, status: 'siap' });
      }
    });
    Pendaftaran.tampil();
  },
  /** Siapkan base64: logo > 3 MB dikompres di browser (PNG, lalu JPG bila masih besar). */
  b64: function (b) {
    if (b.jenis !== 'logo' || b.file.size <= 3 * 1024 * 1024) return bacaB64(b.file).then(function (x) { return { b64: x, nama: b.file.name }; });
    return siapkanBerkas(b.file, 3 * 1024 * 1024, { paksaPng: true, lebar: 1200 }).catch(function () { return siapkanBerkas(b.file, 3 * 1024 * 1024, { lebar: 1200 }); });
  },
  unggahSatu: function (b) {
    b.status = 'unggah'; b.galat = ''; Pendaftaran.tampil();
    return Pendaftaran.b64(b).then(function (x) { return T('publik.lampiran', { tiket: Pendaftaran.tiket, jenis: b.jenis, nama: x.nama, b64: x.b64 }, { batasMs: 180000 }); })
      .then(function () { b.status = 'ok'; }, function (er) { b.status = 'gagal'; b.galat = er.message; })
      .then(function () { Pendaftaran.tampil(); Pendaftaran.ringkas(); });
  },
  unggahSemua: function () {
    return Pendaftaran.berkas.reduce(function (janji, b) { return b.status === 'ok' ? janji : janji.then(function () { return Pendaftaran.unggahSatu(b); }); }, Promise.resolve());
  },
  ringkas: function () {
    var el = $('[data-ringkas-lampiran]'); if (!el) return;
    var ok = Pendaftaran.berkas.filter(function (b) { return b.status === 'ok'; }).length, gagal = Pendaftaran.berkas.filter(function (b) { return b.status === 'gagal'; }).length, n = Pendaftaran.berkas.length;
    el.innerHTML = !n ? '' : gagal ? '<span class="galat">' + ic('triangle-alert', 'sm') + ' ' + gagal + ' lampiran gagal terkirim — klik <b>Ulangi</b>, atau kirim lewat WhatsApp admin.</span>' :
      ok === n ? '<span class="hijau">' + ic('circle-check', 'sm') + ' ' + n + ' lampiran terkirim ke tim kami.</span>' : '<span class="muted">' + ic('refresh-cw', 'sm putar') + ' Mengirim lampiran ' + (ok + 1) + ' dari ' + n + '…</span>';
  },
  kirim: function (f, btn) {
    var d = UI.bacaForm(f), fields = {};
    UI.tandaiGalat(f);
    [['nama', 'Nama lengkap'], ['jabatan', 'Jabatan'], ['no_hp', 'Nomor WhatsApp'], ['email', 'Email'], ['nama_aplikasi', 'Nama aplikasi'], ['masalah', 'Masalah yang ingin diselesaikan'], ['pengguna', 'Pengguna aplikasi']]
      .forEach(function (x) { if (!d[x[0]]) fields[x[0]] = x[1] + ' wajib diisi.'; });
    if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email)) fields.email = 'Format email tidak valid.';
    if (d.masalah && d.masalah.length < 20) fields.masalah = 'Ceritakan sedikit lebih detail (minimal 20 karakter).';
    if (Object.keys(fields).length) { var er = new ApiError('VALIDATION', fields[Object.keys(fields)[0]], fields); UI.tandaiGalat(f, er); UI.galat(er); var el = $('[name="' + Object.keys(fields)[0] + '"]', f); if (el) el.focus(); return; }
    var data = { nama: d.nama, jabatan: d.jabatan, nama_bisnis: d.nama_bisnis, kode_negara: d.kode_negara, no_hp: d.no_hp, email: d.email, _hp: d._hp, perangkat: perangkatId(), dariLink: true,
      brief: { nama_aplikasi: d.nama_aplikasi, masalah: d.masalah, pengguna: d.pengguna, fitur: d.fitur || '', catatan: d.catatan || '' } };
    UI.sibuk(btn, T('auth.daftar', data).then(function (r) {
      Pendaftaran.tiket = r.tiket || '';
      var wa = String(((Landing.data() || {}).setelan || {}).WA_KONTAK || '').replace(/\D/g, '');
      f.innerHTML = '<div class="kosong"><span class="ikon-bulat lg">' + ic('circle-check', 'lg') + '</span><b>Pendaftaran diterima!</b><span>Brief <b>' + esc(d.nama_aplikasi) + '</b> sudah kami terima. Akun Anda aktif setelah disetujui admin — kami kabari lewat email / WhatsApp, lalu Anda bisa masuk dengan email ' + esc(d.email) + '.</span></div>' +
        (Pendaftaran.berkas.length ? '<div class="stack"><b style="font-size:14px">Lampiran</b><ul class="berkas-daftar" data-berkas-daftar></ul><div data-ringkas-lampiran style="font-size:13px"></div>' +
          (wa ? '<a class="btn btn-teks btn-sm" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent('Halo, saya ' + d.nama + ' (aplikasi ' + d.nama_aplikasi + '). Saya ingin mengirim lampiran pendaftaran.') + '" target="_blank" rel="noopener">' + ic('message-circle') + ' Kirim lampiran lewat WhatsApp</a>' : '') + '</div>' : '') +
        '<div class="stack"><a class="btn btn-dark btn-blok" href="#/?ke=portofolio">' + ic('eye') + ' Lihat portofolio sambil menunggu</a><a class="btn btn-line btn-blok" href="#/masuk">' + ic('log-in') + ' Ke halaman masuk</a></div>';
      f.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (!Pendaftaran.berkas.length) return;
      Pendaftaran.berkas.forEach(function (b) { b.status = 'antre'; });
      Pendaftaran.tampil(); Pendaftaran.ringkas();
      if (!Pendaftaran.tiket) { Pendaftaran.berkas.forEach(function (b) { b.status = 'gagal'; b.galat = 'Sesi unggah tidak tersedia'; }); Pendaftaran.tampil(); Pendaftaran.ringkas(); return; }
      return Pendaftaran.unggahSemua();
    }).catch(function (er) { UI.tandaiGalat(f, er); UI.galat(er); }));
  }
};
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.closest) return;
  if (t.matches('[data-berkas-logo]')) { Pendaftaran.tambah(t.files, 'logo'); t.value = ''; }
  if (t.matches('[data-berkas-data]')) { Pendaftaran.tambah(t.files, 'data'); t.value = ''; }
});
document.addEventListener('click', function (e) {
  var h = e.target.closest('[data-hapus-berkas]'); if (h) { Pendaftaran.berkas.splice(Number(h.dataset.hapusBerkas), 1); Pendaftaran.tampil(); return; }
  var u = e.target.closest('[data-ulang-berkas]'); if (u) { var b = Pendaftaran.berkas[Number(u.dataset.ulangBerkas)]; if (b) Pendaftaran.unggahSatu(b); }
});
document.addEventListener('input', function (e) {
  var f = e.target.closest && e.target.closest('form[data-brief]');
  if (f && e.target.name) { var er = $('[data-err="' + e.target.name + '"]', f); if (er && er.textContent && e.target.value.trim()) er.textContent = ''; }   // hapus pesan galat begitu diisi
  if (!e.target.matches || !e.target.matches('[data-brief] [name=masalah]')) return;
  var n = e.target.value.trim().length, el = $('[data-hitung="masalah"]');
  if (el) el.innerHTML = n < 20 ? '<span class="muted">' + n + ' karakter · minimal 20</span>' : n < 120 ? '<span class="hijau">' + ic('circle-check', 'sm') + ' Cukup — tambah contoh nyata agar makin jelas</span>' : '<span class="hijau">' + ic('circle-check', 'sm') + ' Detail sekali, terima kasih!</span>';
});
