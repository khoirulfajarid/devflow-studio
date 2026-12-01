/* =====================================================================
   portal.js — Portal Klien (mobile-first): beranda + stepper progres, proyek (timeline, revisi, tiket upgrade),
   tagihan (unduh PDF, unggah bukti), rilis & unduhan, panduan instalasi (video + checklist), profil & sesi.
   Semua data dibatasi di server per id_klien (anti-IDOR); halaman hanya memakai Q()/T().
   ===================================================================== */
var STEP = [['Onboarding', ['Onboarding']], ['Pengerjaan v1', ['Pengerjaan v1']], ['Revisi 1–3', ['Revisi 1', 'Revisi 2', 'Revisi 3']], ['Meeting Review', ['Meeting Review']], ['Finalisasi', ['Finalisasi']], ['Maintenance', ['Maintenance']]];
function idxStep(tahap) { for (var i = 0; i < STEP.length; i++) if (STEP[i][1].indexOf(tahap) > -1) return i; return 0; }
function pidAktif() { var b = Sesi.boot || {}, ps = b.proyek || []; if (HST.pid && ps.some(function (p) { return p.id === HST.pid; })) return HST.pid; return ps.length ? ps[0].id : ''; }
function stepperHtml(proyek, riwayat) {
  var kini = idxStep(proyek.tahap), tglCapai = {};
  (riwayat || []).slice().reverse().forEach(function (r) { var i = idxStep(r.tahap_baru); if (!tglCapai[i]) tglCapai[i] = r.waktu; });
  return '<div class="stepper" role="list">' + STEP.map(function (s, i) {
    var st = i < kini || (kini === 5 && i === 5) ? 'ok' : i === kini ? 'kini' : '';
    var tg = st === 'ok' ? 'Selesai ' + tgl(tglCapai[i + 1] || tglCapai[i]).replace(/ \d{4}$/, '') : st === 'kini' ? '<span class="badge b-mint">sedang berlangsung</span>' : 'Menunggu';
    return '<div class="st ' + st + '" role="listitem"><span class="node">' + (st === 'ok' ? ic('check') : st === 'kini' ? ic('refresh-cw') : (i + 1)) + '</span><span class="nm">' + (i + 1) + '. ' + s[0] + '</span><span class="tg">' + tg + '</span></div>';
  }).join('') + '</div>';
}
function pilihProyekHtml() {
  var ps = (Sesi.boot || {}).proyek || []; if (ps.length < 2) return '';
  return '<div class="flex wr mb16">' + ps.map(function (p) { return '<button class="chip' + (p.id === pidAktif() ? ' on' : '') + '" data-pid="' + esc(p.id) + '">' + logoProyek(p.logo, 'kecil') + esc(p.nama) + ' <b>' + p.persen + '%</b></button>'; }).join('') + '</div>';
}
document.addEventListener('click', function (e) { var c = e.target.closest('[data-pid]'); if (c) { HST.pid = c.dataset.pid; Router.renderUlang(false); } });
function kepalaPortal(ikon, judul, sub) { return '<div class="kepala-hal"><span class="ikon-kotak">' + ic(ikon) + '</span><div><div class="remah">Portal klien › <b>' + esc(sub || judul) + '</b></div><h1>' + esc(judul) + '</h1></div></div>'; }
function tanpaProyek(el) { el.innerHTML = '<div class="card">' + UI.kosong('Belum ada proyek aktif', 'Tim kami akan menambahkan proyek Anda setelah onboarding. Hubungi kami bila ada pertanyaan.', 'square-kanban') + '</div>'; }

/* ------------------------------- BERANDA ------------------------------- */
Router.daftar('portal/beranda', {
  judul: 'Beranda', kerangka: 'kartu',
  muat: function () { var p = pidAktif(); return p ? [['proyek.detail', { id: p }]] : []; },
  render: function (ctx) {
    var b = Sesi.boot || {}, me = b.profil || Sesi.me || {}, pid = pidAktif();
    var sambut = function (d) {
      var p = d ? d.proyek : null, rl = d && d.rilis[0];
      return '<section class="sambut"><div class="flex antara wr atas"><div><div class="flex wr"><span class="badge b-lime">client operations portal</span><span class="muted-d mono" style="font-size:12px">ID Klien: ' + esc(me.id || Sesi.me.id) + '</span></div>' +
        '<h1 class="mt8">Halo, ' + esc((me.nama || '').split(' ').slice(0, 2).join(' ')) + ' 👋 <span class="muted-d" style="font-size:15px;font-weight:500">' + (me.nama_bisnis ? '(' + esc(me.nama_bisnis) + ')' : '') + '</span></h1></div>' +
        '<span class="badge ' + (me.status_wa === 'TERVERIFIKASI' ? 'b-mint' : 'b-garis') + '" style="font-size:12px;padding:6px 12px">' + ic('circle-check', 'sm') + (me.status_wa === 'TERVERIFIKASI' ? ' WhatsApp aktif ' : ' Notifikasi via email ') + esc(me.no_hp || '') + '</span></div>' +
        '<div class="ringkas"><div><small>Status proyek</small><b>' + (p ? '<span class="lime">●</span> ' + esc(p.tahap) : '-') + '</b></div><div><small>SLA respons</small><b>≤ 2 jam kerja</b></div><div><small>Target rilis</small><b>' + (p && p.target ? tgl(p.target) : '-') + '</b></div><div><small>Tersedia di vault</small><b class="lime">' + (rl ? esc(rl.versi) : 'Belum ada') + '</b></div></div></section>';
    };
    if (!pid) { ctx.el.innerHTML = sambut(null) + '<div class="mt24">' + UI.kosong('Belum ada proyek aktif', 'Setelah onboarding, progres proyek Anda tampil di sini.', 'rocket') + '</div>'; return; }
    return Q('proyek.detail', { id: pid }).then(function (d) {
      if (ctx.basi()) return;
      var p = d.proyek, inv = d.invoice.filter(function (i) { return i.status === 'UNPAID' || i.status === 'PENDING'; })[0] || d.invoice[0], rl = d.rilis[0], inst = d.instalasi;
      ctx.el.innerHTML = sambut(d) + '<div class="mt24">' + pilihProyekHtml() + '</div>' +
        '<section class="card pad-lg"><div class="flex antara atas wr"><div class="grow"><div class="flex wr"><span class="badge b-lime">proyek aktif</span><span class="muted mono" style="font-size:12px">ID: ' + esc(p.id) + '</span></div><div class="flex" style="margin-top:8px">' + logoProyek(p.logo, 'besar') + '<h2 style="font-size:24px;font-weight:800">' + esc(p.nama) + '</h2></div>' +
        '<p class="muted mt8" style="font-size:13.5px">' + ic('layers', 'sm hijau') + ' Paket: ' + esc(p.paket || '-') + ' · ' + ic('calendar', 'sm') + ' Target rilis: ' + (p.target ? tgl(p.target) : '-') + '</p></div><div style="text-align:right"><div class="persen-besar">' + p.persen + '<sup>%</sup></div><span class="muted" style="font-size:12.5px">Penyelesaian rekayasa</span></div></div>' +
        '<div class="bar-progres mt16"><i style="width:' + p.persen + '%"></i></div><div class="flex antara mt24 mb16"><b>Lintasan milestone rekayasa</b><span class="hijau" style="font-size:12.5px">' + (idxStep(p.tahap) + 1) + ' dari 6 fase aktif</span></div>' + stepperHtml(p, d.riwayat) + '</section>' +
        '<div class="grid g-1-1 mt24" style="align-items:start"><div class="stack lg">' + kartuInvoice(inv) + kartuRilis(rl, d.unduhFinal) + '</div><div class="stack lg">' +
        '<section class="card"><div class="flex mb16"><span class="ikon-bulat">' + ic('pencil') + '</span><div><h3>Ajukan Revisi & Masukan</h3><span class="muted" style="font-size:12.5px">Catatan langsung diteruskan ke lead developer</span></div></div>' +
        '<form class="stack" data-form="revisi" data-proyek="' + esc(p.id) + '">' + UI.bidang({ k: 'modul', label: 'Bagian / modul proyek', ph: 'Misal: Modul gudang, halaman laporan' }) + UI.bidang({ k: 'deskripsi', label: 'Deskripsi catatan review', tipe: 'area', wajib: true, ph: 'Tuliskan detail perbaikan, langkah reproduksi bug, atau penyesuaian konten…' }) +
        '<button class="btn btn-lime btn-blok" type="submit">' + ic('send') + ' Kirim Revisi ke Tim</button></form></section>' + kartuPanduanRingkas(inst) + '</div></div>' +
        '<section class="card mt24 flex wr antara"><div class="flex"><span class="ikon-bulat">' + ic('message-circle') + '</span><div><b>Butuh bantuan operasional langsung?</b><p class="muted" style="font-size:13px">Technical account manager siap membantu di jam kerja (09.00–18.00 WIB).</p></div></div><div class="flex wr">' +
        ((Sesi.boot || {}).waKontak ? '<a class="btn btn-dark btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(Sesi.boot.waKontak).replace(/\D/g, '')) + '?text=' + encodeURIComponent('Halo, saya ' + (me.nama || '') + ' (proyek ' + p.nama + ')') + '">' + ic('message-circle') + ' WhatsApp Priority</a>' : '') + '<a class="btn btn-line btn-sm" href="#/portal/panduan">' + ic('book-open') + ' Buku Panduan Portal</a></div></section>';
    });
  }
});
function kartuInvoice(inv) {
  if (!inv) return '<section class="card">' + UI.kosong('Belum ada tagihan', 'Invoice akan muncul di sini saat diterbitkan.', 'receipt') + '</section>';
  var bisaUnggah = inv.status === 'UNPAID' || inv.status === 'PENDING', sisa = Math.ceil((tglObj(inv.jatuhTempo) - Date.now()) / 864e5);
  var ket = String(inv.deskripsi || '').indexOf('Termin ' + inv.termin) === 0 ? inv.deskripsi : 'Termin ' + inv.termin + (inv.deskripsi ? ' · ' + inv.deskripsi : '');
  return '<section class="card kartu-inv"><div class="flex antara atas wr"><div class="flex atas" style="min-width:0"><span class="ikon-bulat">' + ic('receipt') + '</span><div style="min-width:0"><div class="flex wr"><h3 class="mono" style="font-size:16px">' + esc(inv.no) + '</h3>' + badge(inv.status) + '</div><span class="muted" style="font-size:12.5px;overflow-wrap:anywhere">' + esc(ket) + '</span></div></div>' +
    '<button class="btn btn-line btn-sm" data-unduh-inv="' + esc(inv.no) + '">' + ic('download') + ' Unduh PDF</button></div>' +
    '<div class="bayar-ringkas"><div><span class="muted" style="font-size:12px">Nominal tagihan</span><div class="nilai">' + rp(inv.nominal) + '</div></div>' +
    '<div><span class="muted" style="font-size:12px">Jatuh tempo</span><div class="nilai"' + (inv.terlambat ? ' style="color:var(--aksen-galat)"' : '') + '>' + tgl(inv.jatuhTempo) + '</div><span class="muted" style="font-size:12px">' + (inv.status === 'PAID' ? 'Lunas ' + tgl(inv.tglBayar) : inv.terlambat ? 'Melewati jatuh tempo' : 'Sisa ' + Math.max(0, sisa) + ' hari') + '</span></div></div>' +
    (inv.catatan && inv.status === 'UNPAID' ? '<div class="bukti-kotak mt16" style="background:#FBEDEC">' + ic('circle-alert', 'galat') + '<div><b>Bukti sebelumnya ditolak</b><span>' + esc(inv.catatan) + '</span></div></div>' : '') +
    (inv.status === 'PENDING' ? '<div class="bukti-kotak mt16">' + ic('hourglass', 'hijau') + '<div><b>Bukti transfer sudah diterima</b><span class="muted">' + (inv.tglUnggah ? 'Dikirim ' + tglJam(inv.tglUnggah) + ' · ' : '') + 'menunggu verifikasi admin. Ganti berkas di bawah bila keliru.</span></div></div>' : '') +
    (bisaUnggah ? '<div class="mt16"><b class="lbl" style="display:block;margin-bottom:8px">' + (inv.status === 'PENDING' ? 'Ganti bukti transfer' : 'Unggah bukti transfer') + '</b>' +
      '<label class="unggah" data-unggah-inv="' + esc(inv.no) + '"><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><span class="ikon-bulat">' + ic('cloud-upload') + '</span>' +
      '<b>Tarik slip ke sini atau pilih berkas</b><small class="muted">JPG, PNG, WEBP, atau PDF · maks 5 MB · foto dikompres otomatis</small><span class="pil-pilih">Pilih berkas</span></label></div>' : '') + '</section>';
}
function kartuRilis(rl, terbuka) {
  if (!rl) return '<section class="card">' + UI.kosong('Release Vault masih kosong', 'Paket ZIP per versi akan tersedia di sini.', 'file-archive') + '</section>';
  return '<section class="card"><div class="flex antara wr"><div class="flex"><span class="ikon-bulat" style="background:var(--bg-panel-dark);color:var(--lime-light)">' + ic('folder') + '</span><div><div class="flex"><h3 class="mono">' + esc(rl.versi) + '.zip</h3><span class="badge b-mint">' + (rl.terkunci ? 'terkunci' : 'tersedia') + '</span></div><span class="muted" style="font-size:12.5px">Ukuran ' + ukuranB(rl.ukuran) + ' · diperbarui ' + tglJam(rl.tgl) + '</span></div></div></div>' +
    '<b class="lbl" style="display:block;margin:14px 0 8px">Manifes isi paket rilis</b><div class="flex wr">' + (rl.isi.length ? rl.isi : ['PRD', 'UIUX', 'GAS', 'Frontend']).map(function (x) { return '<span class="chip" style="cursor:default">' + ic({ PRD: 'file-text', UIUX: 'layout-grid', GAS: 'code', Frontend: 'monitor' }[x] || 'file-text', 'sm') + ' ' + esc(x) + '</span>'; }).join('') + '</div>' +
    '<button class="btn ' + (rl.terkunci ? 'btn-line' : 'btn-lime') + ' btn-blok mt16" data-unduh-rilis="' + esc(rl.id) + '"' + (rl.terkunci ? ' disabled' : '') + '>' + ic(rl.terkunci ? 'lock' : 'download') + (rl.terkunci ? ' Terbuka setelah pelunasan PAID' : ' Unduh Berkas ZIP Sekarang') + '</button>' +
    (rl.final ? '<div class="kotak-aman mt16" style="padding:12px 14px"><p style="margin:0;color:#fff;font-size:13px">' + ic('lock', 'sm lime') + ' <b class="lime">Catatan proteksi:</b> versi final <span class="mono lime">' + esc(rl.versi) + '</span> terbuka otomatis setelah status pembayaran pelunasan diverifikasi <b class="lime">PAID</b>.</p></div>' : '') + '</section>';
}
function kartuPanduanRingkas(inst) {
  if (!inst) return '';
  return '<section class="card"><div class="flex mb16"><span class="ikon-bulat" style="background:var(--bg-panel-dark);color:var(--lime-light)">' + ic('terminal') + '</span><div><h3>Panduan Instalasi</h3><span class="hijau" style="font-size:12.5px">Jalur ' + (inst.metode === 'DIBANTU' ? 'B: pendampingan penuh tim' : 'A: instalasi mandiri') + '</span></div></div>' +
    '<div class="stack">' + inst.langkah.slice(0, 5).map(function (l, i) { return '<div class="cl-item' + (l.ok ? ' ok' : '') + '"><span class="ikon-bulat" style="width:24px;height:24px;font-size:12px;' + (l.ok ? 'background:var(--lime-primary);color:var(--bg-panel-dark)' : '') + '">' + (l.ok ? ic('check', 'sm') : (i + 1)) + '</span><span class="t" style="font-size:13.5px">' + esc(l.t) + '</span></div>'; }).join('') + '</div>' +
    '<a class="btn btn-line btn-sm btn-blok mt16" href="#/portal/panduan">Buka panduan lengkap ' + ic('arrow-right') + '</a>' +
    '<div class="kotak-aman mt16"><h4>' + ic('shield-check') + ' Protokol Keamanan Terpadu</h4><p>🔒 Sistem kami <b style="color:#fff">tidak pernah</b> meminta password Anda. Cukup tambahkan email tim kami sebagai collaborator repositori dan member tim hosting.</p></div></section>';
}
/* aksi bersama portal: unduh PDF, unggah bukti, unduh rilis, kirim revisi */
document.addEventListener('click', function (e) {
  var u = e.target.closest('[data-unduh-inv]');
  if (u) { UI.sibuk(u, T('invoice.pdf', { no: u.dataset.unduhInv }).then(function (f) { unduhB64(f.b64, f.nama, f.mime); }).catch(UI.galat)); return; }
  var r = e.target.closest('[data-unduh-rilis]');
  if (r) { UI.sibuk(r, T('rilis.unduh', { id: r.dataset.unduhRilis }).then(function (f) { window.open(f.url, '_blank', 'noopener'); UI.toast('Unduhan dimulai di tab baru: ' + f.nama); }).catch(UI.galat)); }
});
document.addEventListener('change', function (e) {
  var lab = e.target.closest('[data-unggah-inv]'); if (!lab || !e.target.files || !e.target.files[0]) return;
  var f = e.target.files[0], no = lab.dataset.unggahInv;
  if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) { UI.toast('Format harus JPG, PNG, WEBP, atau PDF.', 'bad'); return; }
  lab.classList.add('proses'); lab.innerHTML = '<span class="ikon-bulat">' + ic('refresh-cw', 'putar') + '</span><b>Mengunggah bukti…</b><small class="muted" style="overflow-wrap:anywhere">' + esc(f.name) + ' · ' + ukuranB(f.size) + '</small>';
  siapkanBerkas(f).then(function (b) { return T('invoice.unggahBukti', { no: no, mime: b.mime, b64: b.b64, nama: b.nama }); })
    .then(function (r) { UI.toast(r && r.status ? 'Bukti transfer terkirim. Status: menunggu verifikasi admin.' : 'Terkirim.'); Router.muatUlang(); })
    .catch(function (er) { UI.galat(er); Router.renderUlang(true); });
});
document.addEventListener('dragover', function (e) { var l = e.target.closest('.unggah'); if (l) { e.preventDefault(); l.classList.add('seret'); } });
document.addEventListener('dragleave', function (e) { var l = e.target.closest('.unggah'); if (l) l.classList.remove('seret'); });
document.addEventListener('drop', function (e) { var l = e.target.closest('.unggah'); if (!l) return; e.preventDefault(); var i = $('input[type=file]', l); if (i && e.dataTransfer.files[0]) { var dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); } });
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form="revisi"]'), t = e.target.closest('[data-form="tiket"]');
  if (f) { e.preventDefault(); var d = UI.bacaForm(f); if (!d.deskripsi) { UI.toast('Isi deskripsi revisi.', 'bad'); return; } d.id_proyek = f.dataset.proyek;
    UI.sibuk($('button[type=submit]', f), T('revisi.ajukan', d, { sesudah: [['proyek.detail', { id: d.id_proyek }]] }).then(function (r) { UI.toast('Revisi #' + r.nomor + ' terkirim ke tim.'); f.reset(); Router.muatUlang(); }).catch(UI.galat)); }
  if (t) { e.preventDefault(); var x = UI.bacaForm(t); x.id_proyek = t.dataset.proyek;
    UI.sibuk($('button[type=submit]', t), T('tiket.ajukan', x, { sesudah: [['proyek.detail', { id: x.id_proyek }]] }).then(function () { UI.toast('Tiket upgrade terkirim. Kami akan mengirim estimasi.'); t.reset(); Router.muatUlang(); }).catch(UI.galat)); }
});

/* ------------------------------- PROYEK ------------------------------- */
Router.daftar('portal/proyek', {
  judul: 'Proyek', kerangka: 'tabel',
  muat: function () { var p = pidAktif(); return p ? [['proyek.detail', { id: p }]] : []; },
  render: function (ctx) {
    var pid = pidAktif(); if (!pid) return tanpaProyek(ctx.el);
    return Q('proyek.detail', { id: pid }).then(function (d) {
      if (ctx.basi()) return;
      var p = d.proyek, bisaTiket = ['Finalisasi', 'Maintenance'].indexOf(p.tahap) > -1;
      ctx.el.innerHTML = kepalaPortal('square-kanban', p.nama, 'Proyek').replace('<span class="ikon-kotak">' + ic('square-kanban') + '</span>', urlAman(p.logo) ? logoProyek(p.logo, 'besar') : '<span class="ikon-kotak">' + ic('square-kanban') + '</span>') + pilihProyekHtml() +
        '<section class="card"><div class="flex antara wr"><div><span class="eyebrow">Tahap saat ini</span><h3 class="mt8">' + esc(p.tahap) + ' · ' + p.persen + '%</h3></div>' + (p.maintenance ? '<span class="badge b-mint">maintenance ' + esc(p.maintenance.toLowerCase()) + (p.maintBerikut ? ' · ' + tgl(p.maintBerikut) : '') + '</span>' : '') + '</div><div class="mt16">' + stepperHtml(p, d.riwayat) + '</div></section>' +
        '<div class="grid g-1-1 mt24" style="align-items:start"><section class="card"><h3>Timeline proyek</h3><div class="garis-waktu mt16">' + (d.riwayat.length ? d.riwayat.map(function (r) { return '<div class="gw"><span class="bul"></span><div><b>' + esc(r.tahap_baru) + '</b> <span class="muted" style="font-size:12.5px">· ' + tglJam(r.waktu) + '</span>' + (r.catatan ? '<p class="muted" style="font-size:13.5px;margin-top:4px">' + esc(r.catatan) + '</p>' : '') + '</div></div>'; }).join('') : UI.kosong('Belum ada riwayat')) + '</div></section>' +
        '<div class="stack lg"><section class="card"><div class="flex antara"><h3>Revisi diajukan</h3><span class="badge b-abu">' + d.revisi.length + ' revisi</span></div><div class="stack mt16">' + (d.revisi.length ? d.revisi.map(function (r) { return '<div class="cl-item"><span class="ikon-bulat" style="width:28px;height:28px;font-size:12px">#' + r.nomor_revisi + '</span><div class="grow"><b style="font-size:14px">' + esc(r.modul || 'Revisi') + '</b><p class="muted" style="font-size:13px">' + esc(r.deskripsi) + '</p><span class="muted" style="font-size:12px">' + tglJam(r.tgl) + '</span></div>' + badge(r.status) + '</div>'; }).join('') : UI.kosong('Belum ada revisi')) + '</div>' +
        '<form class="stack mt16" data-form="revisi" data-proyek="' + esc(p.id) + '"><b class="lbl">Ajukan revisi baru</b>' + UI.bidang({ k: 'modul', label: 'Modul', ph: 'Opsional' }) + UI.bidang({ k: 'deskripsi', label: 'Deskripsi', tipe: 'area', wajib: true }) + '<button class="btn btn-lime" type="submit">' + ic('send') + ' Kirim Revisi</button></form></section>' +
        '<section class="card"><div class="flex antara"><h3>Tiket upgrade</h3>' + (bisaTiket ? '' : '<span class="badge b-abu">setelah finalisasi</span>') + '</div><div class="stack mt16">' + (d.tiket.length ? d.tiket.map(function (t) { return '<div class="cl-item"><div class="grow"><b style="font-size:14px">' + esc(t.judul) + '</b><p class="muted" style="font-size:13px">' + esc(t.deskripsi) + '</p>' + (t.estimasi_biaya ? '<p style="font-size:13px"><b>Estimasi:</b> ' + rp(t.estimasi_biaya) + '</p>' : '') + (t.catatan_admin ? '<p class="hijau" style="font-size:13px">' + esc(t.catatan_admin) + '</p>' : '') + '</div>' + badge(t.status) + '</div>'; }).join('') : UI.kosong('Belum ada tiket upgrade')) + '</div>' +
        (bisaTiket ? '<form class="stack mt16" data-form="tiket" data-proyek="' + esc(p.id) + '">' + UI.bidang({ k: 'judul', label: 'Judul fitur / upgrade', wajib: true }) + UI.bidang({ k: 'deskripsi', label: 'Deskripsi kebutuhan', tipe: 'area', wajib: true }) + '<button class="btn btn-dark" type="submit">' + ic('ticket') + ' Ajukan Tiket Upgrade</button></form>' : '<p class="muted mt16" style="font-size:13px">Tiket permintaan upgrade bisa diajukan setelah proyek masuk tahap Finalisasi.</p>') + '</section></div></div>';
    });
  }
});

/* ------------------------------- TAGIHAN ------------------------------- */
Router.daftar('portal/tagihan', {
  judul: 'Tagihan', kerangka: 'tabel',
  muat: function () { return [['invoice.list', {}]]; },
  render: function (ctx) {
    return Q('invoice.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var rows = d.rows, terbuka = rows.filter(function (i) { return i.status === 'UNPAID' || i.status === 'PENDING'; });
      ctx.el.innerHTML = kepalaPortal('receipt', 'Tagihan & Invoice', 'Tagihan') +
        '<div class="g4 mb16">' + [['Belum dibayar', d.ringkas.UNPAID, 'receipt'], ['Menunggu verifikasi', d.ringkas.PENDING, 'hourglass'], ['Lunas', d.ringkas.PAID, 'circle-check'], ['Total terbuka', rpRingkas(terbuka.reduce(function (s, i) { return s + i.nominal; }, 0)), 'wallet']]
          .map(function (k) { return '<div class="kpi"><span class="eyebrow">' + k[0] + '</span><div class="angka">' + k[1] + '</div><span class="ikon-bulat">' + ic(k[2]) + '</span></div>'; }).join('') + '</div>' +
        (terbuka.length ? '<div class="g2 mb16">' + terbuka.map(kartuInvoice).join('') + '</div>' : '') +
        '<h3 class="mt24 mb8">Riwayat invoice</h3>' + UI.tabel([{ label: 'No invoice', f: function (i) { return '<b class="mono">' + esc(i.no) + '</b><div class="kecil">' + esc(i.proyek) + '</div>'; } }, { label: 'Termin', f: function (i) { return esc(i.termin); } },
          { label: 'Nominal', f: function (i) { return '<b>' + rp(i.nominal) + '</b>'; } }, { label: 'Jatuh tempo', f: function (i) { return tgl(i.jatuhTempo); } }, { label: 'Status', f: function (i) { return badge(i.status); } },
          { label: '', kelas: 'aksi', f: function (i) { return i.status === 'BATAL' ? '' : '<button class="btn btn-line btn-xs" data-unduh-inv="' + esc(i.no) + '">' + ic('download') + ' PDF</button>'; } }], rows, { kosong: 'Belum ada invoice', kunci: 'no' });
    });
  }
});

/* ------------------------------- RILIS ------------------------------- */
Router.daftar('portal/rilis', {
  judul: 'Rilis & Unduhan', kerangka: 'tabel',
  muat: function () { return [['rilis.list', {}]]; },
  render: function (ctx) {
    return Q('rilis.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepalaPortal('file-archive', 'Rilis & Unduhan', 'Release Vault') + '<p class="muted mb16" style="font-size:14px">Setiap versi tersimpan sebagai paket ZIP (PRD + UI/UX + GAS backend + frontend). Versi final terbuka setelah invoice pelunasan berstatus PAID.</p>' +
        (rows.length ? '<div class="g2">' + rows.map(function (r) { return kartuRilis(r).replace('<section class="card">', '<section class="card"><span class="eyebrow">' + esc(r.proyek) + '</span>') + (r.catatan ? '' : ''); }).join('') + '</div>' : '<div class="card">' + UI.kosong('Belum ada rilis', 'Paket rilis akan muncul setelah tim mengunggah versi pertama.', 'file-archive') + '</div>');
    });
  }
});

/* ------------------------------- PANDUAN ------------------------------- */
Router.daftar('portal/panduan', {
  judul: 'Panduan Instalasi', kerangka: 'tabel',
  muat: function () { var p = pidAktif(); return p ? [['inst.detail', { id_proyek: p }]] : []; },
  render: function (ctx) {
    var pid = pidAktif(); if (!pid) return tanpaProyek(ctx.el);
    return Q('inst.detail', { id_proyek: pid }).then(function (d) {
      if (ctx.basi()) return;
      var modul = {}; d.episode.forEach(function (e) { (modul[e.modul] = modul[e.modul] || []).push(e); });
      var ditonton = d.episode.filter(function (e) { return e.ditonton; }).length;
      ctx.el.innerHTML = kepalaPortal('book-open', 'Panduan Instalasi', 'Panduan') + pilihProyekHtml() +
        '<div class="card flex wr antara mb16"><div><span class="eyebrow">Jalur instalasi</span><h3 class="mt8">' + (d.metode === 'DIBANTU' ? 'Jalur B — Instalasi dibantu tim' : 'Jalur A — Instalasi mandiri oleh klien') + '</h3><p class="muted" style="font-size:13.5px">' + (d.metode === 'DIBANTU' ? 'Anda menyiapkan akun khusus proyek, lalu mengundang email tim kami. Tanpa berbagi password.' : 'Ikuti video tutorial berepisode dan centang setiap langkah yang selesai.') + '</p></div>' +
        '<div style="min-width:220px"><div class="flex antara" style="font-size:13px"><span>Checklist</span><b>' + d.selesai + '/' + d.langkah.length + '</b></div>' + persen(d.selesai / Math.max(1, d.langkah.length) * 100) + '<div class="flex antara mt8" style="font-size:13px"><span>Episode ditonton</span><b>' + ditonton + '/' + d.episode.length + '</b></div>' + persen(ditonton / Math.max(1, d.episode.length) * 100) + '</div></div>' +
        '<div class="grid g-1-1" style="align-items:start"><section class="card"><h3>Video tutorial berepisode</h3>' + (Object.keys(modul).length ? Object.keys(modul).map(function (m) { return '<b class="lbl" style="display:block;margin:16px 0 8px">' + esc(m) + '</b><div class="stack">' + modul[m].map(function (e) { return '<button class="cl-item' + (e.ditonton ? ' ok' : '') + '" style="text-align:left;cursor:pointer;width:100%" data-episode="' + esc(e.id) + '" data-link="' + esc(e.link) + '" data-judul="' + esc(e.judul) + '"><span class="ikon-bulat" style="width:32px;height:32px">' + ic(e.ditonton ? 'check' : 'play', 'sm') + '</span><span class="grow"><span class="t" style="font-weight:600;font-size:14px">Episode ' + e.urutan + ': ' + esc(e.judul) + '</span><span class="muted" style="display:block;font-size:12px">' + esc(e.durasi || '') + (e.link ? '' : ' · video segera tersedia') + '</span></span></button>'; }).join('') + '</div>'; }).join('') : UI.kosong('Modul tutorial belum diaktifkan', 'Admin akan membukakan akses modul untuk proyek Anda.', 'video')) + '</section>' +
        '<section class="card"><h3>Checklist langkah</h3><div class="stack mt16">' + d.langkah.map(function (l, i) { return '<label class="cl-item' + (l.ok ? ' ok' : '') + '"><input type="checkbox" data-centang="' + esc(l.k) + '"' + (l.ok ? ' checked' : '') + '><span class="grow"><span class="t" style="font-size:14px;font-weight:600">' + (i + 1) + '. ' + esc(l.t) + '</span>' + (l.ok ? '<span class="muted" style="display:block;font-size:12px">Dicentang ' + esc(l.oleh) + ' · ' + relatif(l.tgl) + '</span>' : '') + '</span></label>'; }).join('') + '</div>' +
        (d.metode === 'DIBANTU' ? '<div class="card-dark mt16" style="padding:16px"><b>Undangan akses (tanpa password)</b><p class="muted-d" style="font-size:13px;margin-top:6px">Tambahkan email berikut sebagai collaborator GitHub & member tim Vercel:</p><div class="flex mt8"><code class="kode-blok grow" style="padding:8px 12px">' + esc(d.emailAdmin || '-') + '</code><button class="btn btn-ghost btn-sm" data-salin="' + esc(d.emailAdmin) + '">' + ic('copy') + '</button></div>' +
          '<div class="g2 mt16">' + [['github', 'GitHub collaborator', d.undanganGithub], ['vercel', 'Vercel member', d.undanganVercel]].map(function (u) { return '<div><span class="muted-d" style="font-size:12.5px">' + u[1] + '</span><div class="flex mt8">' + badge(u[2]) + (u[2] === 'BELUM' ? '<button class="btn btn-lime btn-xs" data-undangan="' + u[0] + '">Sudah saya kirim</button>' : '') + '</div></div>'; }).join('') + '</div></div>' : '') +
        '<div class="kotak-aman mt16"><h4>' + ic('shield-check') + ' Protokol Keamanan Terpadu</h4><p>Sistem <b style="color:#fff">tidak menyediakan</b> kolom username/password email Anda. Setelah instalasi selesai, cabut akses tim atau lakukan <i>ownership transfer</i>. Bila terpaksa berbagi kredensial di luar sistem, gunakan layanan berbagi rahasia sekali pakai dan segera ganti password.</p></div></section></div>';
      ctx.el.dataset.proyek = pid;
    });
  }
});
document.addEventListener('change', function (e) {
  var c = e.target.closest('[data-centang]'); if (!c || !$('[data-centang]') || !Router.ctx) return;
  var pid = c.closest('[data-proyek]') ? c.closest('[data-proyek]').dataset.proyek : pidAktif();
  T('inst.centang', { id_proyek: pid, langkah: c.dataset.centang, nilai: c.checked }, { sesudah: [['inst.detail', { id_proyek: pid }]] }).then(function () { Router.renderUlang(true); }).catch(function (er) { c.checked = !c.checked; UI.galat(er); });
});
document.addEventListener('click', function (e) {
  var ep = e.target.closest('[data-episode]');
  if (ep) {
    var m = String(ep.dataset.link || '').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/), d = String(ep.dataset.link || '').match(/drive\.google\.com\/file\/d\/([-\w]{25,})/);
    UI.modal({ judul: ep.dataset.judul, kelas: 'lebar', gelap: true, isi: m ? '<div style="aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" style="width:100%;height:100%;border:0;border-radius:12px" allowfullscreen title="Video tutorial"></iframe></div>' : d ? '<div style="aspect-ratio:16/9"><iframe src="https://drive.google.com/file/d/' + d[1] + '/preview" style="width:100%;height:100%;border:0;border-radius:12px" allowfullscreen title="Video tutorial"></iframe></div>' : '<p class="muted-d">Video untuk episode ini belum diunggah admin.</p>' });
    var pid = pidAktif();
    T('inst.tonton', { id_proyek: pid, id_episode: ep.dataset.episode }, { diam: true, sesudah: [['inst.detail', { id_proyek: pid }]] }).then(function () { Router.renderUlang(true); }).catch(function () { });
    return;
  }
  var un = e.target.closest('[data-undangan]');
  if (un) { var p = {}; p.id_proyek = pidAktif(); p[un.dataset.undangan] = 'TERKIRIM'; UI.sibuk(un, T('inst.undangan', p, { sesudah: [['inst.detail', { id_proyek: p.id_proyek }]] }).then(function () { UI.toast('Status undangan dicatat. Tim kami akan menerima undangan.'); Router.renderUlang(true); }).catch(UI.galat)); return; }
  var sl = e.target.closest('[data-salin]'); if (sl) salin(sl.dataset.salin);
});

/* ------------------------------- PROFIL ------------------------------- */
Router.daftar('portal/profil', {
  judul: 'Profil', kerangka: 'tabel',
  muat: function () { return [['auth.sesiSaya', {}]]; },
  render: function (ctx) {
    var p = (Sesi.boot || {}).profil || {};
    return Q('auth.sesiSaya', {}).then(function (sesi) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepalaPortal('user', 'Profil & Keamanan', 'Profil') + '<div class="grid g-1-1" style="align-items:start"><section class="card"><h3>Data diri</h3><form class="stack mt16" data-form="profil">' +
        UI.bidang({ k: 'nama', label: 'Nama lengkap', wajib: true }, p.nama) + UI.bidang({ k: 'jabatan', label: 'Jabatan', wajib: true }, p.jabatan) + UI.bidang({ k: 'nama_bisnis', label: 'Nama bisnis' }, p.nama_bisnis) +
        UI.bidang({ k: 'no_hp', label: 'Nomor WhatsApp', tipe: 'hp', wajib: true, kode: p.kode_negara || '+62' }, String(p.no_hp || '').replace(String(p.kode_negara || '+62'), '0')) +
        '<div class="field"><label>Email (untuk masuk)</label><input class="in" value="' + esc(p.email) + '" disabled><small>Hubungi admin untuk mengganti email.</small></div><div class="flex">' + badge(p.status_wa) + '<span class="muted" style="font-size:12.5px">Status WhatsApp</span></div>' +
        '<button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan Profil</button></form></section>' +
        '<section class="card"><div class="flex antara"><h3>Riwayat sesi</h3><button class="btn btn-line btn-sm" data-aksi="akhiri-lain">' + ic('log-out') + ' Akhiri sesi lain</button></div><div class="stack mt16">' +
        sesi.map(function (s) { return '<div class="cl-item"><span class="ikon-bulat" style="width:32px;height:32px">' + ic(/Android|iOS/.test(s.perangkat) ? 'smartphone' : 'monitor', 'sm') + '</span><div class="grow"><b style="font-size:14px">' + esc(s.perangkat || 'Perangkat') + (s.kini ? ' <span class="badge b-lime">sesi ini</span>' : '') + '</b><span class="muted" style="display:block;font-size:12px">Masuk ' + tglJam(s.dibuat) + ' · aktif ' + relatif(s.aktivitas) + '</span></div>' + badge(s.status) + '</div>'; }).join('') +
        '</div><button class="btn btn-dark btn-blok mt16" data-aksi="keluar">' + ic('log-out') + ' Keluar dari portal</button></section></div>';
    });
  }
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form="profil"]'); if (!f) return; e.preventDefault();
  UI.sibuk($('button[type=submit]', f), T('profil.simpan', UI.bacaForm(f), { sesudah: [['auth.boot', {}]] }).then(function (r) { UI.toast('Profil diperbarui.'); return Sesi.muatBoot(); }).then(function () { Router.renderUlang(true); }).catch(UI.galat));
});
document.addEventListener('click', function (e) { var a = e.target.closest('[data-aksi="akhiri-lain"]'); if (a) UI.sibuk(a, T('auth.akhiriLain', {}).then(function (r) { UI.toast(r.dicabut + ' sesi lain diakhiri.'); Router.renderUlang(true); }).catch(UI.galat)); });

/* prefetch saat idle setelah portal terbuka */
Data.prefetch([['invoice.list', {}], ['rilis.list', {}]].concat(pidAktif() ? [['proyek.detail', { id: pidAktif() }], ['inst.detail', { id_proyek: pidAktif() }]] : []));
