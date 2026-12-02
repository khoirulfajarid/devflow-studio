/* =====================================================================
   landing.js — Halaman publik: Landing Page & Lead (Modul 1), Daftar/Masuk klien (OTP 6 digit, Magic Link,
   Google Sign-In admin), akses darurat, verifikasi invoice publik. Tampil instan dari konten bawaan/cache,
   lalu diperbarui dari server di latar.
   ===================================================================== */
var Landing = {
  KUNCI: 'df_landing_v1',
  bawaan: {
    setelan: { NAMA_STUDIO: 'DevFlow Studio', TAGLINE: 'Aplikasi Web Anda, Dikerjakan Transparan.', HERO_DESKRIPSI: 'Agensi web modern all-in-one berbasis Google Apps Script & Cloud. Pantau progres live, invoice otomatis, dan serah terima rilis versi mandiri.',
      RATING: '4.9', JUMLAH_KLIEN: '50+', STAT_PROYEK: '50+', STAT_TRANSPARAN: '100%', STAT_KEPUASAN: '4.9/5', WA_KONTAK: '', EMAIL_KONTAK: 'hello@devflow.studio', ALAMAT: 'Jakarta, Indonesia', VIDEO_PROSES: '' },
    layanan: [['Web App Google Apps Script', 'Transformasi Google Sheets menjadi backend aplikasi siap pakai tanpa biaya server.', 'code', 18], ['Real-time Dashboard & KPI', 'Visualisasi metrik operasional dengan grafik interaktif dan filter multi-cabang.', 'layout-dashboard', 14],
      ['High-Converting Landing Page', 'Landing page cepat, ringan, dan terhubung langsung ke CRM lead Anda.', 'monitor', 25], ['Sistem Administrasi & CRM', 'Manajemen pelanggan, transaksi, dan kontrol hak akses per peran.', 'users', 16],
      ['Integrasi WhatsApp Gateway', 'Notifikasi otomatis, pengiriman PDF, dan blast terjadwal ke pelanggan.', 'message-circle', 20], ['Maintenance & Upgrade SLA', 'Monitoring, perbaikan bug, dan penambahan fitur berkala.', 'shield-check', 30]]
      .map(function (x) { return { judul: x[0], deskripsi: x[1], ikon: x[2], jumlah: x[3] }; }),
    portofolio: [['Sistem ERP Manufaktur Terintegrasi', 'ERP', 'Inventori bahan baku, perencanaan produksi, dan laporan biaya real-time.', 'GAS Engine,Sheets DB,PWA'], ['Gateway Penagihan Otomatis', 'Billing', 'Invoice PDF otomatis, pengingat jatuh tempo, dan verifikasi bukti transfer.', 'Docs PDF,WA Gateway'],
      ['B2B Komoditas Pertanian', 'Marketplace', 'Katalog B2B dengan harga bertingkat dan pemesanan via WhatsApp.', 'Sheets DB,PWA'], ['Chat Automation & CRM Followup', 'CRM', 'CRM kontak terpadu dengan blast WhatsApp bertahap.', 'Fonnte API,GAS'],
      ['Portal Pembelajaran Karyawan', 'LMS', 'Modul video berepisode, kuis, dan sertifikat otomatis.', 'Slides Cert,GAS'], ['Manajemen Aset Digital Korporat', 'Vault', 'Arsip berkas berversi di Google Drive dengan kontrol akses per divisi.', 'Drive API,GAS']]
      .map(function (x, i) { return { id: 'b' + i, judul: x[0], badge: x[1], kategori: x[1], deskripsi: x[2], teknologi: x[3].split(','), gambar: '', demo: '' }; }),
    testimoni: [{ nama: 'Budi Pratama', jabatan: 'Direktur Operasional', perusahaan: 'PT Solusi Digital Mandiri', isi: 'Progres proyek bisa kami pantau sendiri tanpa bertanya lewat chat. Invoice dan rilis tertata rapi.', rating: 5 },
      { nama: 'Siti Rahmawati', jabatan: 'Owner', perusahaan: 'AgroHub Indonesia', isi: 'Dashboard-nya cepat dan tim sangat responsif saat revisi. Serah terima jelas.', rating: 5 },
      { nama: 'Andi Wijaya', jabatan: 'Product Lead', perusahaan: 'Fintech Nusantara', isi: 'Release vault per versi sangat membantu audit internal kami.', rating: 5 }]
  },
  data: function () { try { return JSON.parse(localStorage.getItem(this.KUNCI) || 'null') || this.bawaan; } catch (e) { return this.bawaan; } },
  simpan: function (d) { try { localStorage.setItem(this.KUNCI, JSON.stringify(d)); } catch (e) { } },
  segarkan: function (ctx) {
    if (!apiSiap()) return;
    Q('publik.landing', {}, { ttl: 60000 }).then(function (d) {
      if (!d) return; var lama = Landing.data();
      if (hashData(d) !== hashData(lama)) { Landing.simpan(d); if (!ctx.basi()) Router.segarkanDiam(); }
    }).catch(function () { });
  }
};
function navPublik(aktif) {
  var s = Landing.data().setelan;
  return '<header class="nav"><div class="wrap"><a class="logo" href="#/">' + logoHtml() + '</a>' +
    '<nav class="nav-menu">' + [['beranda', 'Beranda'], ['layanan', 'Layanan'], ['portofolio', 'Portofolio'], ['tentang', 'Tentang'], ['kontak', 'Kontak']].map(function (m) { return '<a href="#/" data-gulir="' + m[0] + '" class="' + (aktif === m[0] ? 'on' : '') + '">' + m[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="nav-kanan"><button class="kotak-ikon pasang-pwa" data-aksi="pasang-pwa" title="Pasang aplikasi" aria-label="Pasang aplikasi">' + ic('smartphone') + '</button>' +
    (Sesi.token ? '<a class="btn btn-lime btn-sm" href="' + Sesi.rumah() + '">' + ic('layout-grid') + ' Buka Portal</a>' : '<a class="btn btn-lime btn-sm" href="#/masuk">Masuk Portal</a>') +
    '<button class="kotak-ikon nav-burger" data-aksi="laci-nav" aria-label="Menu">' + ic('menu') + '</button></div></div><div class="nav-laci" hidden>' +
    [['layanan', 'Layanan'], ['portofolio', 'Portofolio'], ['tentang', 'Tentang'], ['kontak', 'Kontak']].map(function (m) { return '<a href="#/" data-gulir="' + m[0] + '">' + m[1] + '</a>'; }).join('') + '</div></header>';
}
function footPublik() {
  var s = Landing.data().setelan, th = new Date().getFullYear();
  return '<footer class="foot" id="kontak"><div class="wrap"><div class="g4"><div><a class="logo" href="#/">' + logoHtml() + '</a><p class="mt16" style="font-size:13.5px">Solusi rekayasa aplikasi digital terpadu, transparansi alur kerja, dan pengiriman produk perangkat lunak berkecepatan tinggi.</p><span class="badge b-hijau mt16">enterprise ready</span></div>' +
    '<div><h4>Perusahaan</h4><a href="#/" data-gulir="tentang">Tentang ' + esc(s.NAMA_STUDIO) + '</a><a href="#/" data-gulir="portofolio">Studi Kasus</a><a href="#/" data-gulir="proses">Metodologi</a></div>' +
    '<div><h4>Layanan</h4><a href="#/" data-gulir="layanan">Full-Stack Web App</a><a href="#/" data-gulir="layanan">Client Portal</a><a href="#/" data-gulir="layanan">Maintenance & SLA</a></div>' +
    '<div><h4>Kontak & Portal</h4><a href="#/masuk">Masuk Portal Klien</a><a href="#/pendaftaran">Daftar Jadi Klien</a>' + (s.EMAIL_KONTAK ? '<a href="mailto:' + esc(s.EMAIL_KONTAK) + '">' + esc(s.EMAIL_KONTAK) + '</a>' : '') + '<a>' + esc(s.ALAMAT || '') + '</a></div></div>' +
    '<div class="bawah"><span>© ' + th + ' ' + esc(s.NAMA_STUDIO) + '. Seluruh hak cipta dilindungi.</span><span><a href="#/" data-aksi="kebijakan">Kebijakan Privasi</a><a href="#/" data-aksi="kebijakan">Syarat Layanan</a></span></div></div></footer>';
}
function judulHero(t) { var i = String(t).indexOf(','); return i < 0 ? esc(t) : esc(t.slice(0, i + 1)) + '<br><em>' + esc(t.slice(i + 1).trim()) + '</em>'; }
function mockUi(n) { var h = [40, 65, 50, 80, 58, 92]; return '<div class="mock-ui"><div class="k"><i style="background:var(--lime-primary);width:70%"></i><i></i><i></i><i></i><i></i></div><div class="isi"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px"><i style="height:16px"></i><i style="height:16px"></i><i style="height:16px"></i></div><div class="bars">' + h.map(function (x, i) { return '<i style="height:' + ((x + n * 7) % 90 + 10) + '%"></i>'; }).join('') + '</div></div></div>'; }

Router.daftar('beranda', {
  judul: 'Agensi Aplikasi Web Transparan', shell: 'publik', kerangka: 'kartu',
  render: function (ctx) {
    var d = Landing.data(), s = d.setelan, wa = String(s.WA_KONTAK || '').replace(/\D/g, ''), h = Hero.atur(s), vidProfil = ytId(s.HERO_VIDEO);
    ctx.el.innerHTML = navPublik('beranda') +
      '<section class="hero' + (h.mode !== 'BAWAAN' ? ' hero-media' : '') + '" id="beranda">' + Hero.latar(h) + '<div class="wrap"><div><span class="pil-atas"><span class="titik"></span>Sistem agensi generasi baru</span><h1>' + judulHero(s.TAGLINE) + '</h1><p class="lead">' + esc(s.HERO_DESKRIPSI) + '</p>' +
      '<div class="cta-baris"><button class="btn btn-lime" data-gulir="kontak-form">Pesan Sekarang ' + ic('arrow-right') + '</button><button class="btn btn-ghost" data-gulir="portofolio">Lihat Portofolio ' + ic('eye') + '</button>' + (vidProfil ? '<button class="btn btn-ghost" data-putar-profil="' + esc(vidProfil) + '">' + ic('play') + ' Video Profil</button>' : '') + '</div>' +
      '<div class="bukti"><div class="avatar-tumpuk">' + d.testimoni.slice(0, 4).map(function (t) { return '<span>' + esc(inisial(t.nama)) + '</span>'; }).join('') + '</div><div><div class="bintang">★★★★★</div><span class="muted-d" style="font-size:13px"><b style="color:#fff">' + esc(s.JUMLAH_KLIEN) + ' klien puas</b> & terverifikasi · rating ' + esc(s.RATING) + '/5</span></div></div></div>' +
      '<div class="ilustrasi" aria-hidden="true"><div class="layar"><div class="bar-atas"><i></i><i></i><i></i><span class="mono muted-d" style="margin-left:auto;font-size:11px">ops.devflow.cloud</span></div><div class="huruf">D</div><span class="badge b-lime pil-status"><span class="titik"></span>engine active · gas v8</span></div>' +
      '<div class="mengambang m1"><b>' + ic('workflow', 'sm lime') + ' Webhook sync</b><span class="mono">200 OK · 84 ms</span></div>' +
      '<div class="mengambang m2"><span class="mono" style="font-size:11px">INVOICE INV-2026-0042</span><b style="font-size:18px">Rp 15.000.000</b><span class="badge b-hijau">paid</span></div>' +
      '<div class="mengambang m3"><b>' + ic('circle-check', 'sm lime') + ' Rilis v1.0 selesai</b><span>ZIP tersimpan di Drive</span></div></div></div></section>' +
      '<section class="strip"><div class="wrap">' + [['gauge', 'Progres Transparan', 'Pantau tahapan pengerjaan live 24/7 tanpa tanya.'], ['receipt', 'Invoice Otomatis', 'PDF instan, verifikasi pembayaran, dan pengingat.'], ['archive', 'Arsip Versi Rapi', 'Release ZIP v1.0, v2.0 aman di Drive Anda.'], ['book-open', 'Dukungan Instalasi', 'Tutorial video mandiri & opsi setup dibantu tim.']]
        .map(function (x) { return '<div class="it"><span class="ikon-bulat gelap">' + ic(x[0]) + '</span><div><b>' + x[1] + '</b><span>' + x[2] + '</span></div></div>'; }).join('') + '</div></section>' + logoKlienHtml(d) +
      '<section class="sek" id="layanan"><div class="wrap"><div class="sek-kepala"><div><span class="eyebrow">Spesialisasi kami</span><h2 class="judul-sek mt8">Layanan per Kategori</h2><p>Solusi arsitektur digital disesuaikan dengan skala dan model operasi bisnis.</p></div><button class="btn btn-teks" data-gulir="kontak-form">Konsultasi gratis ' + ic('arrow-right') + '</button></div><div class="g3">' +
      d.layanan.map(function (l) { return '<article class="card naik" style="display:grid;gap:14px"><span class="ikon-bulat">' + ic(l.ikon || 'code') + '</span><h3>' + esc(l.judul) + '</h3><p class="muted" style="font-size:14px">' + esc(l.deskripsi) + '</p><div class="flex antara mt8"><span class="muted" style="font-size:13px">' + esc(l.jumlah) + ' proyek</span><button class="panah-pil" data-gulir="kontak-form" aria-label="Pesan layanan ini">' + ic('arrow-right', 'sm') + '</button></div></article>'; }).join('') + '</div></div></section>' +
      '<section class="panel-gelap" id="proses"><div class="wrap"><div class="kotak"><div><span class="badge b-lime">proses cepat & terukur</span><h2 style="font-size:28px;font-weight:800;margin-top:14px">Dari Ide Bisnis Menjadi <em style="font-style:normal;color:var(--lime-light)">Aplikasi Siap Pakai.</em></h2><p class="muted-d mt16" style="font-size:14.5px">Kami memangkas birokrasi pengembangan perangkat lunak tradisional. Melalui Portal Klien, Anda mendapatkan visibilitas penuh, demo staging, dan persetujuan rilis dalam satu tempat.</p>' +
      '<ul class="stack mt16" style="list-style:none;padding:0;font-size:14px">' + ['Onboarding & PRD dalam 2 hari kerja', 'Revisi terukur hingga 3 putaran', 'Serah terima tanpa berbagi password'].map(function (x) { return '<li class="flex">' + ic('circle-check', 'lime') + x + '</li>'; }).join('') + '</ul>' +
      '<button class="btn btn-lime mt24" data-gulir="kontak-form">Pelajari Alur Kerja ' + ic('arrow-right') + '</button></div>' +
      '<div class="stat-kotak">' + [[s.STAT_PROYEK, 'Proyek Web Live', 'Terintegrasi ekosistem Google Workspace'], [s.STAT_TRANSPARAN, 'Transparan Tanpa Chat Tanya Progres', 'Update milestone real-time di portal'], [s.STAT_KEPUASAN, 'Kepuasan Klien', 'Berdasarkan ulasan terverifikasi']].map(function (x) { return '<div><div class="angka">' + esc(x[0]) + '</div><b style="display:block;margin-top:6px">' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('<hr style="border:0;border-top:1px solid var(--border-dark);margin:0">') + '</div>' +
      '<div><div class="video-prev" data-aksi="video">' + mockUi(2) + '<span class="main" style="position:absolute">' + ic('play', 'lg') + '</span><span class="ket">demo_arsitektur_gas.mp4</span></div><p class="muted-d mt8" style="font-size:12.5px">Klik untuk melihat demonstrasi alur kerja portal klien.</p></div></div></div></section>' +
      '<section class="sek" id="portofolio"><div class="wrap"><div style="text-align:center;margin-bottom:28px"><span class="eyebrow hijau">Studi kasus nyata</span><h2 class="judul-sek mt8">Portofolio Unggulan</h2><p class="muted mt8">Kumpulan solusi rekayasa web kustom yang beroperasi meningkatkan efisiensi operasional.</p></div><div class="g3">' +
      d.portofolio.map(function (p, i) { return '<article class="card naik kartu-pf" data-pf="' + i + '" style="display:grid;gap:12px;padding:16px;cursor:pointer"><div class="thumb">' + (p.gambar ? '<img loading="lazy" src="' + esc(String(p.gambar).split(',')[0]) + '" alt="' + esc(p.judul) + '">' : mockUi(i)) + (p.badge ? '<span class="badge b-hijau">' + esc(p.badge) + '</span>' : '') + '</div>' +
        '<div class="tek">' + (p.teknologi || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div><h3>' + esc(p.judul) + '</h3><p class="muted" style="font-size:13.5px">' + esc(p.deskripsi) + '</p><button class="btn btn-dark btn-sm btn-blok" data-pf="' + i + '">Lihat Demo Live ' + ic('arrow-right') + '</button></article>'; }).join('') + '</div></div></section>' +
      '<section class="sek alt" id="tentang"><div class="wrap"><div class="grid g-1-1" style="align-items:start"><div><span class="eyebrow hijau">Tentang kami</span><h2 class="judul-sek mt8">Tim kecil, standar enterprise.</h2><p class="muted mt16">Kami membangun aplikasi web di atas Google Apps Script, Google Sheets, dan Google Drive — tanpa biaya server, tetap dalam ekosistem Google Workspace Anda. Setiap proyek memiliki portal klien, invoice terstruktur, dan arsip rilis berversi.</p>' +
      '<div class="flex wr mt16">' + ['Google Apps Script', 'REST API', 'PWA', 'WhatsApp Gateway', 'Docs PDF', 'Tailwind-like UI'].map(function (t) { return '<span class="badge b-mint">' + t + '</span>'; }).join('') + '</div></div><div class="g2">' +
      d.testimoni.map(function (t) { return '<figure class="card testi" style="margin:0"><span class="kutip">' + ic('quote', 'lg') + '</span><p>' + esc(t.isi) + '</p><figcaption class="flex">' + avatar(t.nama) + '<div><b style="display:block;font-size:14px">' + esc(t.nama) + '</b><span class="muted" style="font-size:12.5px">' + esc(t.jabatan) + ' · ' + esc(t.perusahaan) + '</span></div><span class="bintang" style="margin-left:auto;color:var(--lime-dark)">' + '★'.repeat(Math.max(1, Math.min(5, t.rating || 5))) + '</span></figcaption></figure>'; }).join('') + '</div></div></div></section>' +
      '<section class="band-cta" id="kontak-form"><div class="wrap"><div class="kotak"><div class="flex atas"><span class="ikon-bulat lime lg">' + ic('message-circle') + '</span><div><span class="eyebrow lime">Respon cepat 1×24 jam</span><h2 style="font-size:22px;font-weight:700;margin-top:6px">Konsultasi Gratis Pembuatan Aplikasi Web Anda</h2><p class="muted-d mt8" style="font-size:14px">Diskusikan kebutuhan spesifik alur kerja bisnis bersama lead engineer kami.</p></div></div>' +
      '<form class="stack" data-form="lead" novalidate><input class="sr" name="_hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="g2"><input class="in in-dark" name="nama" placeholder="Nama Anda" required autocomplete="name"><input class="in in-dark" name="kontak" placeholder="Email atau nomor WhatsApp" required></div>' +
      '<div class="kapsul-in">' + ic('send', 'muted-d') + '<input name="kebutuhan" placeholder="Ceritakan singkat kebutuhan aplikasi Anda…" required><button class="btn btn-lime btn-sm" type="submit">Mulai Diskusi ' + ic('arrow-right') + '</button></div>' +
      '<small class="muted-d">' + ic('shield-check', 'sm lime') + ' Kerahasiaan ide & NDA dijamin. Data hanya dipakai untuk menghubungi Anda.</small></form></div></div></section>' + footPublik() +
      (wa ? '<a class="wa-apung" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent('Halo ' + s.NAMA_STUDIO + ', saya ingin konsultasi pembuatan aplikasi.') + '" target="_blank" rel="noopener" aria-label="Chat WhatsApp">' + ic('message-circle', 'lg') + '</a>' : '') + Musik.tombolHtml();
    Landing.segarkan(ctx);
    ctx.nanti.push(function () { Hero.mulai($('.hero', ctx.el), h); Musik.pasang(); if (ctx.q.ke && !ctx.segar) { var t = document.getElementById(ctx.q.ke); if (t) t.scrollIntoView({ block: 'start' }); } });
  }
});

/* ---------- interaksi landing (delegasi tunggal) ---------- */
document.addEventListener('click', function (e) {
  var g = e.target.closest('[data-gulir]');
  if (g) { e.preventDefault(); var id = g.dataset.gulir, el = document.getElementById(id); var laci = $('.nav-laci'); if (laci) laci.hidden = true; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else location.hash = '#/'; return; }
  if (e.target.closest('[data-aksi="laci-nav"]')) { var l = $('.nav-laci'); if (l) l.hidden = !l.hidden; return; }
  var pf = e.target.closest('[data-pf]'); if (pf) { bukaPortofolio(Number(pf.dataset.pf)); return; }
  if (e.target.closest('[data-aksi="video"]')) { var v = Landing.data().setelan.VIDEO_PROSES, m = String(v || '').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    UI.modal({ judul: 'Demo alur kerja', kelas: 'lebar', gelap: true, isi: m ? '<div style="aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1" style="width:100%;height:100%;border:0;border-radius:12px" allow="autoplay; encrypted-media" allowfullscreen title="Video proses"></iframe></div>' : '<p class="muted-d">Video demo belum diatur. Admin dapat mengisi URL YouTube di Konten Landing → Pengaturan Landing.</p>' }); return; }
  if (e.target.closest('[data-aksi="kebijakan"]')) { e.preventDefault(); UI.modal({ judul: 'Kebijakan Privasi & Syarat', isi: '<div class="stack" style="font-size:14px"><p>Data pribadi (nama, jabatan, nomor WhatsApp, email) hanya dikumpulkan seperlunya untuk layanan proyek dan hanya diakses admin berwenang.</p><p>Sistem <b>tidak pernah</b> menyimpan password email, GitHub, atau Vercel Anda. Serah terima akses memakai undangan collaborator/member.</p><p>Anda dapat meminta penghapusan data melalui kontak resmi kami.</p></div>' }); }
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form="lead"]'); if (!f) return;
  e.preventDefault();
  var d = UI.bacaForm(f), btn = $('button[type=submit]', f), k = d.kontak;
  if (!d.nama || !k || !d.kebutuhan) { UI.toast('Lengkapi nama, kontak, dan kebutuhan Anda.', 'bad'); return; }
  var p = { nama: d.nama, kebutuhan: d.kebutuhan, _hp: d._hp, perangkat: perangkatId(), sumber: 'Landing Page' };
  if (/@/.test(k)) p.email = k; else { p.no_hp = k; p.kode_negara = '+62'; }
  UI.sibuk(btn, T('publik.lead', p).then(function () { f.reset(); UI.toast('Terima kasih! Tim kami akan menghubungi Anda maksimal 1×24 jam kerja.'); }).catch(UI.galat));
});
function bukaPortofolio(i) {
  var p = Landing.data().portofolio[i]; if (!p) return;
  var gambar = String(p.gambar || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean), idx = 0;
  var m = UI.modal({ judul: p.judul, kelas: 'lebar', gelap: true,
    isi: '<div class="flex wr mb16">' + (p.teknologi || []).map(function (t) { return '<span class="badge b-lime">' + esc(t) + '</span>'; }).join('') + '</div><div class="video-prev" style="cursor:default" data-slide>' + (gambar.length ? '<img src="' + esc(gambar[0]) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : mockUi(i)) + '</div>' +
      (gambar.length > 1 ? '<div class="flex antara mt8"><span class="muted-d" data-ket>Slide 1 dari ' + gambar.length + '</span><span class="flex"><button class="btn btn-ghost btn-xs" data-geser="-1">' + ic('chevron-left') + '</button><button class="btn btn-ghost btn-xs" data-geser="1">' + ic('chevron-right') + '</button></span></div>' : '') +
      '<div class="g2 mt16"><div class="card-dark"><span class="eyebrow lime">Ringkasan & solusi</span><p class="mt8" style="font-size:14px">' + esc(p.deskripsi) + '</p></div><div class="card-dark"><span class="eyebrow lime">Informasi</span><div class="stack mt8" style="font-size:14px"><span class="flex antara"><span class="muted-d">Kategori</span><b>' + esc(p.kategori || p.badge || '-') + '</b></span><span class="flex antara"><span class="muted-d">Status</span><span class="badge b-lime">in production</span></span></div></div></div>',
    kaki: (p.demo ? '<a class="btn btn-lime btn-sm" href="' + esc(p.demo) + '" target="_blank" rel="noopener">Kunjungi Live ' + ic('external-link') + '</a>' : '') + '<button class="btn btn-ghost btn-sm" data-gulir="kontak-form" data-tutup>Pesan Aplikasi Serupa</button>' });
  m.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-geser]'); if (!b) return;
    idx = (idx + Number(b.dataset.geser) + gambar.length) % gambar.length;
    $('[data-slide]', m.el).innerHTML = '<img src="' + esc(gambar[idx]) + '" alt="" style="width:100%;height:100%;object-fit:cover">'; $('[data-ket]', m.el).textContent = 'Slide ' + (idx + 1) + ' dari ' + gambar.length;
  });
}

/* ================================ MASUK / DAFTAR ================================ */
var Auth = { email: '', hitung: null, google: '' };
function halamanAuth(ctx, mode) {
  var cid = (Landing.data() || {}).googleClientId || '';
  ctx.el.innerHTML = navPublik('') + '<section class="auth"><div class="wrap"><div style="text-align:center;max-width:720px;margin:0 auto"><span class="pil-atas"><span class="titik"></span>Portal klien · tanpa password</span><h1 style="font-size:clamp(28px,4.5vw,40px);font-weight:800">Gerbang Akses & Manajemen Sesi Terpadu</h1><p class="muted-d mt16">Masuk cukup dengan email — kode OTP 6 digit atau tautan sekali pakai dikirim ke kotak masuk Anda. Sesi aktif maksimal 12 jam dan ditutup otomatis setelah 30 menit tanpa aktivitas.</p></div>' +
    '<div class="auth-grid"><div class="kartu-form" style="order:' + (mode === 'daftar' ? 0 : 2) + '"><div class="flex mb16"><span class="ikon-bulat lg" style="background:var(--bg-panel-dark);color:var(--lime-light)">' + ic('user-plus') + '</span><div><span class="eyebrow hijau">Portal onboarding</span><h2 style="font-size:20px;font-weight:700">Daftar Akun Portal</h2></div></div>' +
    '<form class="stack" data-form="daftar" novalidate><input class="sr" name="_hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    UI.bidang({ k: 'nama', label: 'Nama lengkap', wajib: true, ph: 'Misal: Alexander Bramantyo' }) + UI.bidang({ k: 'jabatan', label: 'Jabatan / peran di perusahaan', wajib: true, ph: 'Misal: Owner / Product Manager' }) +
    UI.bidang({ k: 'no_hp', label: 'Nomor WhatsApp', tipe: 'hp', wajib: true }) + UI.bidang({ k: 'email', label: 'Email bisnis', tipe: 'email', wajib: true, ph: 'nama@perusahaan.co.id' }) + UI.bidang({ k: 'nama_bisnis', label: 'Nama bisnis (opsional)', ph: 'PT / CV / Usaha' }) +
    '<div class="info-hijau">' + ic('shield-check') + '<span>Nomor diverifikasi otomatis lewat WhatsApp API & akun disetujui admin sebelum aktif. Kami tidak pernah meminta password Anda.</span></div>' +
    '<button class="btn btn-lime btn-blok" type="submit">Daftar Akun Klien ' + ic('arrow-right') + '</button><div class="flex antara muted" style="font-size:12.5px"><span>' + ic('lock', 'sm') + ' Koneksi terenkripsi HTTPS</span><span>' + ic('zap', 'sm') + ' Aktivasi < 2 jam kerja</span></div></form></div>' +
    '<div class="stack lg" style="order:1"><div class="kartu-form-gelap"><div class="flex antara"><span class="badge b-garis">' + ic('key-round', 'sm') + ' passwordless auth</span><span class="muted-d" style="font-size:12.5px"><span class="badge" style="padding:0;color:var(--lime-primary)"><span class="titik"></span></span> ' + (apiSiap() ? 'Gateway online' : 'Konfigurasi belum lengkap') + '</span></div>' +
    '<h2 style="font-size:24px;font-weight:800;margin-top:16px">Masuk Tanpa Password</h2><p class="muted-d mt8" style="font-size:14px">Masukkan email terdaftar untuk menerima kode OTP aman.</p>' +
    '<form class="stack mt16" data-form="minta" novalidate><div class="field"><label>Email terdaftar</label><div class="in-ikon">' + ic('mail') + '<input class="in in-dark" type="email" name="email" placeholder="nama@perusahaan.co.id" autocomplete="email" value="' + esc(Auth.email) + '" required></div></div><button class="btn btn-lime btn-blok" type="submit">' + ic('send') + ' Kirim Kode Masuk</button></form>' +
    '<form class="stack mt16" data-form="otp" ' + (Auth.email ? '' : 'hidden') + ' novalidate><div class="flex antara"><b style="font-size:14.5px">6 digit kode keamanan (OTP)</b><span class="eyebrow lime">terkirim ke email</span></div><div class="otp">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<input inputmode="numeric" pattern="[0-9]*" aria-label="Digit ' + (i + 1) + '" data-otp="' + i + '"' + (i === 0 ? ' autocomplete="one-time-code"' : ' autocomplete="off"') + '>'; }).join('') + '</div>' +
    '<div class="flex antara muted-d" style="font-size:12.5px"><span>' + ic('timer', 'sm') + ' Kode berlaku 10 menit, sekali pakai</span><button type="button" class="btn-teks lime" style="all:unset;cursor:pointer;color:var(--lime-light);font-weight:600" data-aksi="kirim-ulang">Kirim ulang</button></div>' +
    '<button type="button" class="btn btn-ghost btn-sm" data-aksi="magic">' + ic('link') + ' Kirim Magic Link instan via email</button><button class="btn btn-lime btn-blok" type="submit">' + ic('lock') + ' Verifikasi & Masuk Portal</button></form>' +
    '<div class="mt16" ' + (cid ? '' : 'hidden') + ' data-google><div class="flex muted-d" style="font-size:12.5px;margin:6px 0 10px"><span style="flex:1;height:1px;background:var(--border-dark)"></span>Admin &amp; Tim<span style="flex:1;height:1px;background:var(--border-dark)"></span></div><div id="tombolGoogle" style="display:flex;justify-content:center;min-height:44px"></div></div></div>' +
    '<div class="kartu-form-gelap" style="padding:20px"><div class="flex antara"><b>' + ic('timer', 'lime') + ' Manajemen Sesi Otomatis</b><span class="badge b-garis">prd §5.2</span></div><div class="info-gelap mt16">' + ic('shield-check', 'lime') + '<span>Sesi berlaku maksimal <b style="color:#fff">12 jam</b> dan berakhir otomatis setelah <b style="color:#fff">30 menit</b> tanpa aktivitas. Peringatan muncul 5 menit sebelumnya dengan opsi perpanjang. Logout langsung mencabut token di server.</span></div></div></div></div>' +
    '<div class="flex wr" style="justify-content:center;gap:28px;margin-top:36px;font-size:13px">' + [['message-circle', 'Verifikasi nomor WhatsApp'], ['refresh-cw', 'Pencabutan sesi zero-trust'], ['fingerprint', 'Jejak audit multi-perangkat']].map(function (x) { return '<span class="muted-d">' + ic(x[0], 'lime') + ' ' + x[1] + '</span>'; }).join('') + '</div></div></section>' + footPublik();
  if (ctx.q.ml) ctx.nanti.push(function () { masukMagic(ctx.q.ml); });
  if (cid) ctx.nanti.push(function () { pasangGoogle(cid); });
  else if (apiSiap()) Q('auth.config', {}, { ttl: 300000 }).then(function (c) { if (c && c.googleClientId && !ctx.basi()) { var g = $('[data-google]'); if (g) { g.hidden = false; pasangGoogle(c.googleClientId); } } }).catch(function () { });
  if (Auth.email) ctx.nanti.push(function () { var o = $('[data-otp="0"]'); if (o) o.focus(); });
}
Router.daftar('masuk', { judul: 'Masuk Portal', shell: 'publik', render: function (ctx) { halamanAuth(ctx, 'masuk'); } });
Router.daftar('daftar', { judul: 'Daftar Akun Klien', shell: 'publik', render: function (ctx) { halamanAuth(ctx, 'daftar'); ctx.nanti.push(function () { var f = $('[data-form="daftar"]'); if (f) f.scrollIntoView({ block: 'start' }); }); } });

function selesaiMasuk(res) {
  UI.toast('Selamat datang, ' + ((res.data.me || {}).nama || '') + '!');
  location.hash = Sesi.rumah();
  if (res.data.me.peran === 'ADMIN') Data.prefetch([['lap.ringkasan', {}], ['klien.list', {}], ['proyek.list', {}], ['invoice.list', {}]]);
}
function masukMagic(t) {
  UI.toast('Memverifikasi tautan masuk…', 'warn');
  Sesi.masuk('auth.magic', { t: t }).then(selesaiMasuk).catch(function (er) { UI.galat(er); history.replaceState(null, '', '#/masuk'); });
}
function mintaKode(jenis, btn) {
  var email = Auth.email; if (!email) return;
  return UI.sibuk(btn, T('auth.minta', { email: email, jenis: jenis, asal: asal() }).then(function (r) {
    UI.toast(jenis === 'LINK' ? 'Jika email terdaftar & aktif, tautan masuk sudah dikirim. Buka dari perangkat ini.' : 'Jika email terdaftar & aktif, kode 6 digit sudah dikirim. Periksa juga folder spam.');
    var f = $('[data-form="otp"]'); if (f) { f.hidden = false; var o = $('[data-otp="0"]'); if (o) o.focus(); }
  }).catch(UI.galat));
}
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form]'); if (!f) return;
  var jenis = f.dataset.form, btn = $('button[type=submit]', f);
  if (jenis === 'minta') { e.preventDefault(); var em = UI.bacaForm(f).email.toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) { UI.toast('Format email tidak valid.', 'bad'); return; } Auth.email = em; mintaKode('OTP', btn); }
  if (jenis === 'otp') {
    e.preventDefault(); var kode = $$('[data-otp]', f).map(function (i) { return i.value; }).join('');
    if (!/^\d{6}$/.test(kode)) { UI.toast('Masukkan 6 digit kode.', 'bad'); return; }
    UI.sibuk(btn, Sesi.masuk('auth.verifikasi', { email: Auth.email, kode: kode }).then(function (r) { Auth.email = ''; selesaiMasuk(r); }).catch(function (er) { UI.galat(er); $$('[data-otp]', f).forEach(function (i) { i.value = ''; }); $('[data-otp="0"]', f).focus(); }));
  }
  if (jenis === 'daftar' && f.dataset.brief) { e.preventDefault(); Pendaftaran.kirim(f, btn); return; }   // v1.2: halaman pendaftaran (brief + lampiran)
  if (jenis === 'daftar') {
    e.preventDefault(); var d = UI.bacaForm(f); d.perangkat = perangkatId(); UI.tandaiGalat(f);
    UI.sibuk(btn, T('auth.daftar', d).then(function (r) {
      f.innerHTML = '<div class="kosong"><span class="ikon-bulat lg">' + ic('circle-check', 'lg') + '</span><b>Pendaftaran diterima!</b><span>Akun Anda akan aktif setelah disetujui admin. Kami kabari lewat email / WhatsApp, lalu Anda bisa masuk dengan email ' + esc(d.email) + '.</span></div>' +
        (f.dataset.sukses === 'lengkap' ? '<div class="stack"><a class="btn btn-dark btn-blok" href="#/?ke=portofolio">' + ic('eye') + ' Lihat portofolio sambil menunggu</a><a class="btn btn-line btn-blok" href="#/masuk">' + ic('log-in') + ' Ke halaman masuk</a></div>' : '');
      if (f.dataset.sukses === 'lengkap') f.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }).catch(function (er) { UI.tandaiGalat(f, er); UI.galat(er); }));
  }
  if (jenis === 'darurat') {
    e.preventDefault(); var x = UI.bacaForm(f);
    UI.sibuk(btn, Sesi.masuk('auth.darurat', { username: x.username, password: x.password }).then(function (r) { UI.toast(r.message, 'warn'); location.hash = '#/admin/pengaturan?tab=keamanan'; }).catch(UI.galat));
  }
});
document.addEventListener('input', function (e) {
  var o = e.target.closest('[data-otp]'); if (!o) return;
  var v = o.value.replace(/\D/g, '');
  if (v.length > 1) { isiOtp(v, v.length >= 6 ? 0 : Number(o.dataset.otp), o.form); return; }
  o.value = v; if (v) { var n = $('[data-otp="' + (Number(o.dataset.otp) + 1) + '"]'); if (n) n.focus(); else o.form.requestSubmit(); }
});
/** Isi kotak OTP mulai indeks tertentu (tempel 6 digit / autofill), lalu kirim otomatis bila lengkap. */
function isiOtp(v, mulai, form) {
  var semua = $$('[data-otp]', form); v = String(v).replace(/\D/g, '').slice(0, 6 - mulai);
  v.split('').forEach(function (c, i) { if (semua[mulai + i]) semua[mulai + i].value = c; });
  var kosong = semua.filter(function (x) { return !x.value; })[0];
  if (kosong) kosong.focus(); else { semua[5].focus(); form.requestSubmit(); }
}
document.addEventListener('paste', function (e) { var o = e.target.closest && e.target.closest('[data-otp]'); if (!o) return; var t = (e.clipboardData || window.clipboardData).getData('text') || ''; if (t.replace(/\D/g, '').length > 1) { e.preventDefault(); isiOtp(t, t.replace(/\D/g, '').length >= 6 ? 0 : Number(o.dataset.otp), o.form); } });
document.addEventListener('keydown', function (e) { var o = e.target.closest && e.target.closest('[data-otp]'); if (o && e.key === 'Backspace' && !o.value) { var p = $('[data-otp="' + (Number(o.dataset.otp) - 1) + '"]'); if (p) p.focus(); } });
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-aksi="kirim-ulang"]')) mintaKode('OTP', e.target.closest('button'));
  if (e.target.closest('[data-aksi="magic"]')) mintaKode('LINK', e.target.closest('button'));
});
function pasangGoogle(cid) {
  Auth.google = cid;
  var pasang = function () {
    try {
      google.accounts.id.initialize({ client_id: cid, callback: function (r) { Sesi.masuk('auth.google', { credential: r.credential }).then(selesaiMasuk).catch(UI.galat); } });
      var el = document.getElementById('tombolGoogle'); if (el) google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id' });
    } catch (e) { }
  };
  if (window.google && google.accounts) return pasang();
  var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = pasang; document.head.appendChild(s);
}
Router.daftar('darurat', { judul: 'Akses Darurat', shell: 'publik', render: function (ctx) {
  ctx.el.innerHTML = navPublik('') + '<section class="auth"><div class="wrap"><div class="kartu-form-gelap" style="max-width:440px;margin:24px auto"><span class="badge b-garis">' + ic('key-round', 'sm') + ' akses darurat admin</span><h2 style="font-size:22px;font-weight:800;margin-top:14px">Masuk Darurat</h2><p class="muted-d mt8" style="font-size:13.5px">Hanya untuk pemilik saat login email/Google belum tersedia. 5× salah → terkunci 15 menit.</p>' +
    '<form class="stack mt16" data-form="darurat"><input class="in in-dark" name="username" placeholder="Nama pengguna" autocomplete="username" required><input class="in in-dark" type="password" name="password" placeholder="Kata sandi" autocomplete="current-password" required><button class="btn btn-lime btn-blok" type="submit">' + ic('lock') + ' Masuk</button></form></div></div></section>';
} });

/* ================================ VERIFIKASI INVOICE ================================ */
Router.daftar('verifikasi', { judul: 'Verifikasi Invoice', shell: 'publik', render: function (ctx) {
  var kode = (ctx.params[0] || ctx.q.k || '').toUpperCase();
  var kerangka = function (isi) { return navPublik('') + '<section class="auth"><div class="wrap"><div class="kartu-form" style="max-width:520px;margin:24px auto">' + isi + '</div></div></section>' + footPublik(); };
  if (!kode) { ctx.el.innerHTML = kerangka('<h2 style="font-size:20px">Verifikasi Invoice</h2><p class="muted mt8">Masukkan kode verifikasi yang tercetak di invoice.</p><form class="flex mt16" data-form="cek-kode"><input class="in" name="kode" placeholder="KODE VERIFIKASI" required><button class="btn btn-lime">Cek</button></form>'); return; }
  return Q('publik.verifikasi', { kode: kode }).then(function (d) {
    ctx.el.innerHTML = kerangka(!d.sah && !d.no ? '<div class="kosong"><span class="ikon-bulat lg">' + ic('circle-x', 'lg') + '</span><b>Kode tidak ditemukan</b><span>Invoice mungkin tidak asli atau kode salah ketik. Hubungi kami untuk memastikan.</span></div>' :
      '<div class="flex"><span class="ikon-bulat lg">' + ic('badge-check', 'lg') + '</span><div><span class="eyebrow hijau">' + (d.sah ? 'Invoice asli' : 'Invoice dibatalkan') + '</span><h2 style="font-size:20px">' + esc(d.no) + '</h2></div><span style="margin-left:auto">' + badge(d.status) + '</span></div>' +
      '<div class="stack mt16" style="font-size:14px">' + [['Diterbitkan oleh', d.penerbit], ['Ditagihkan kepada', d.ditagihkan], ['Termin', d.termin], ['Nominal', rp(d.nominal)], ['Terbit', tgl(d.terbit)], ['Jatuh tempo', tgl(d.jatuhTempo)], ['Tanggal lunas', d.tglBayar ? tgl(d.tglBayar) : '-']].map(function (x) { return '<div class="flex antara" style="border-bottom:1px solid #EEF0EE;padding-bottom:8px"><span class="muted">' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>' +
      (d.ttd ? '<div class="ttd-verif mt16">' + ic('pen-line', 'lg') + '<div><span class="eyebrow hijau">Ditandatangani secara elektronik</span><b>' + esc(d.ttd.nama) + '</b><span>' + esc([d.ttd.jabatan, d.ttd.kota].filter(Boolean).join(' · ')) + '</span>' +
        '<small>' + tglJam(d.ttd.waktu) + ' · QR pada invoice mengarah ke halaman ini</small></div></div>' : ''));
  });
} });
document.addEventListener('submit', function (e) { var f = e.target.closest('[data-form="cek-kode"]'); if (!f) return; e.preventDefault(); location.hash = '#/verifikasi/' + encodeURIComponent(UI.bacaForm(f).kode.trim()); });
Router.daftar('404', { judul: 'Tidak ditemukan', shell: 'publik', render: function (ctx) { ctx.el.innerHTML = navPublik('') + '<section class="auth"><div class="wrap">' + '<div class="kartu-form" style="max-width:480px;margin:24px auto">' + UI.kosong('Halaman tidak ditemukan', 'Tautan mungkin salah atau sudah dipindahkan.', 'circle-help') + '<a class="btn btn-lime btn-blok" href="#/">Kembali ke beranda</a></div></div></section>'; } });
