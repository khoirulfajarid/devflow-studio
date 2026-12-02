/* =====================================================================
   admin2.js — Dashboard Admin (2/2): Lead & CRM Kontak, Blast & Notifikasi (WA Fonnte + Email, matriks event),
   Konten Landing, Laporan (grafik + tabel filter + unduh .xlsx/PDF), Pengaturan (umum, keamanan, template
   invoice/doc engine, penyedia AI, migrasi data, sistem).
   ===================================================================== */
aksiBaca('ai.list ai.katalog');
function tabsHtml(daftar, aktif, attr) { return '<div class="tabs mb16">' + daftar.map(function (t) { return '<button data-' + attr + '="' + t[0] + '" class="' + (aktif === t[0] ? 'on' : '') + '">' + ic(t[2], 'sm') + ' ' + t[1] + '</button>'; }).join('') + '</div>'; }

/* ================================ LEAD & CRM ================================ */
var CRM_BAWAAN = { tab: 'lead', cari: '', segmen: '', statusWA: '', masalah: '', halaman: 1 };
Router.daftar('admin/lead', {
  judul: 'Lead & CRM', kerangka: 'tabel',
  muat: function () { var h = hst('crm', CRM_BAWAAN); return h.tab === 'lead' ? [['lead.list', {}]] : [['crm.stats', {}], ['crm.list', { cari: h.cari, segmen: h.segmen, statusWA: h.statusWA, masalah: h.masalah, halaman: h.halaman }]]; },
  render: function (ctx) {
    var h = hst('crm', CRM_BAWAAN), dasar = kepalaAdmin('briefcase-business', 'Lead & CRM', h.tab === 'lead' ? 'Lead Masuk' : 'CRM Kontak', h.tab === 'crm' ? '<button class="btn btn-line btn-sm" data-crm-ekspor>' + ic('download') + ' Ekspor</button>' : '') + tabsHtml([['lead', 'Lead landing page', 'inbox'], ['crm', 'CRM kontak (Nama · Email · WA)', 'users']], h.tab, 'tab-crm');
    if (h.tab === 'lead') return Q('lead.list', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = dasar + '<div class="flex wr mb16">' + ['NEW', 'DIHUBUNGI', 'DEAL', 'BATAL'].map(function (s) { return '<span class="chip" style="cursor:default">' + s.toLowerCase() + ' <b>' + (d.facet[s] || 0) + '</b></span>'; }).join('') + '</div>' +
        UI.tabel([{ label: 'Lead', f: function (l) { return '<b>' + esc(l.nama) + '</b><div class="kecil">' + esc(l.kontak) + '</div>'; } }, { label: 'Kebutuhan', f: function (l) { return '<span style="font-size:13.5px">' + esc(l.kebutuhan) + '</span>'; } },
          { label: 'Masuk', f: function (l) { return '<span class="kecil">' + relatif(l.tgl) + '</span>'; } }, { label: 'Status', f: function (l) { return '<select class="in" style="min-height:34px;font-size:12.5px;width:auto" data-status-lead="' + esc(l.id_lead) + '">' + ['NEW', 'DIHUBUNGI', 'DEAL', 'BATAL'].map(function (s) { return '<option' + (s === l.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>'; } },
          { label: '', kelas: 'aksi', f: function (l) { var wa = String(l.no_hp || '').replace(/\D/g, ''); return (wa ? '<a class="btn btn-line btn-xs" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">' + ic('message-circle') + '</a> ' : '') + (l.status !== 'DEAL' ? '<button class="btn btn-lime btn-xs" data-konversi-lead="' + esc(l.id_lead) + '">Jadikan klien</button>' : ''); } }], d.rows, { kosong: 'Belum ada lead', kosongSub: 'Lead dari form landing page akan tampil di sini.', kunci: 'id_lead' });
    });
    var p = this.muat()[1][1];
    return Promise.all([Q('crm.stats', {}), Q('crm.list', p)]).then(function (x) {
      if (ctx.basi()) return;
      var s = x[0], d = x[1];
      ctx.el.innerHTML = dasar + '<div class="g6" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + [['Total kontak', s.total, '', 'users'], ['WA terverifikasi', s.waTerverifikasi, 'statusWA:TERVERIFIKASI', 'circle-check'], ['Email valid', s.emailValid, '', 'mail'], ['Belum dicek WA', s.belumDicek, 'statusWA:BELUM_DICEK', 'circle-help'], ['Opt-out', s.optOut, 'masalah:optout', 'circle-x'], ['Duplikat', s.duplikat, 'masalah:duplikat', 'copy']]
        .map(function (k) { return '<div class="kpi klik" data-crm-kpi="' + k[2] + '"><span class="eyebrow">' + k[0] + '</span><div class="angka">' + k[1] + '</div></div>'; }).join('') + '</div>' +
        '<div class="flex wr antara mt16 mb16"><div class="flex wr">' + [['', 'Semua'], ['klien', 'Klien ' + s.klien], ['lead', 'Lead ' + s.lead]].map(function (g) { return '<button class="chip' + (h.segmen === g[0] ? ' on' : '') + '" data-crm-segmen="' + g[0] + '">' + g[1] + '</button>'; }).join('') + (h.statusWA || h.masalah ? '<button class="chip on" data-crm-reset>' + esc(h.statusWA || h.masalah) + ' ✕</button>' : '') + '</div>' +
        '<div class="in-ikon" style="min-width:240px">' + ic('search') + '<input class="in" type="search" placeholder="Cari nama, email, nomor, tag…" value="' + esc(h.cari) + '" data-cari-crm></div></div>' +
        '<div class="flex wr mb8" data-aksi-massal hidden><b style="font-size:13px" data-jml-pilih></b><button class="btn btn-line btn-xs" data-massal="cekwa">' + ic('smartphone') + ' Deteksi WA</button><button class="btn btn-line btn-xs" data-massal="tag">' + ic('ticket') + ' Beri tag</button><button class="btn btn-line btn-xs" data-massal="optout">' + ic('circle-x') + ' Opt-out</button><button class="btn btn-line btn-xs" data-massal="optin">Opt-in</button><button class="btn btn-lime btn-xs" data-massal="blast">' + ic('megaphone') + ' Blast ke terpilih</button></div>' +
        UI.tabel([{ label: 'Kontak', f: function (r) { return '<div class="flex">' + avatar(r.nama) + '<div><b>' + esc(r.nama) + '</b> <span class="badge ' + (r.segmen === 'klien' ? 'b-mint' : 'b-abu') + '">' + r.segmen + '</span>' + (r.duplikat ? ' <span class="badge b-galat">duplikat</span>' : '') + '<div class="kecil">' + esc(r.nama_bisnis || '') + '</div></div></div>'; } },
          { label: 'Email', f: function (r) { return r.email ? esc(r.email) : '<span class="kecil">—</span>'; } }, { label: 'WhatsApp', f: function (r) { return r.no_hp ? '<span class="mono" style="font-size:13px">' + esc(r.no_hp) + '</span> ' + badge(r.status_wa) : '<span class="kecil">—</span>'; } },
          { label: 'Tag', f: function (r) { return (r.tag || '').split(',').filter(Boolean).map(function (t) { return '<span class="badge b-abu">' + esc(t.trim()) + '</span>'; }).join(' ') + (r.opt_out === 'YA' ? ' <span class="badge b-gelap">opt-out</span>' : ''); } },
          { label: 'Dihubungi', f: function (r) { return '<span class="kecil">' + (r.terakhir ? relatif(r.terakhir) + ' · ' + r.jumlahPesan + ' pesan' : 'belum') + '</span>'; } }, { label: '', kelas: 'aksi', f: function (r) { return '<button class="btn btn-line btn-xs" data-crm-detail="' + esc(r.ref) + '">Detail</button>'; } }], d.rows, { pilih: true, kunci: 'ref', kosong: 'Tidak ada kontak' }) + UI.halaman(d.total, d.halaman, d.per);
      ctx.el.rows = d.rows;
    });
  }
});
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-tab-crm]'); if (t) { var h = hst('crm'); h.tab = t.dataset.tabCrm; Router.renderUlang(true); return; }
  var sg = e.target.closest('[data-crm-segmen]'); if (sg) { var h2 = hst('crm'); h2.segmen = sg.dataset.crmSegmen; h2.halaman = 1; Router.renderUlang(true); return; }
  var kp = e.target.closest('[data-crm-kpi]'); if (kp) { var h3 = hst('crm'), v = kp.dataset.crmKpi.split(':'); h3.statusWA = v[0] === 'statusWA' ? v[1] : ''; h3.masalah = v[0] === 'masalah' ? v[1] : ''; h3.halaman = 1; Router.renderUlang(true); return; }
  if (e.target.closest('[data-crm-reset]')) { var h4 = hst('crm'); h4.statusWA = ''; h4.masalah = ''; Router.renderUlang(true); return; }
  var dt = e.target.closest('[data-crm-detail]'); if (dt) { bukaKontak(dt.dataset.crmDetail); return; }
  var kv = e.target.closest('[data-konversi-lead]'); if (kv) UI.konfirmasi('Jadikan lead ini klien AKTIF dan kirim undangan login? Pastikan email & nomor WA tersedia.', { ok: 'Jadikan klien' }).then(function (y) { if (y) T('lead.konversi', { id: kv.dataset.konversiLead }).then(function (r) { UI.toast('Lead dikonversi menjadi klien ' + r.id + '.'); Router.muatUlang(); }).catch(UI.galat); });
  var ps = e.target.closest('[data-pilih-semua]'); if (ps) { $$('[data-pilih]').forEach(function (c) { c.checked = ps.checked; }); perbaruiMassal(); }
  if (e.target.closest('[data-pilih]')) perbaruiMassal();
  var ms = e.target.closest('[data-massal]'); if (ms) aksiMassal(ms.dataset.massal, ms);
  if (e.target.closest('[data-crm-ekspor]')) UI.sibuk(e.target.closest('button'), T('lap.ekspor', { tabel: 'Klien', format: 'xlsx' }).then(function (f) { unduhB64(f.b64, f.nama, f.mime); }).catch(UI.galat));
});
document.addEventListener('change', function (e) { var s = e.target.closest('[data-status-lead]'); if (s) T('lead.simpan', { id: s.dataset.statusLead, status: s.value }).then(function () { UI.toast('Status lead: ' + s.value); }).catch(UI.galat); });
document.addEventListener('input', debounce(function (e) { var c = e.target.closest && e.target.closest('[data-cari-crm]'); if (!c) return; var h = hst('crm'); h.cari = c.value.trim(); h.halaman = 1; Router.renderUlang(true).then(function () { var i = $('[data-cari-crm]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 350));
function terpilih() { return $$('[data-pilih]:checked').map(function (c) { return c.dataset.pilih; }); }
function perbaruiMassal() { var n = terpilih().length, a = $('[data-aksi-massal]'); if (a) { a.hidden = !n; $('[data-jml-pilih]', a).textContent = n + ' dipilih'; } }
function aksiMassal(aksi, btn) {
  var refs = terpilih(); if (!refs.length) return;
  var rows = (Router.ctx.el.rows || []).filter(function (r) { return refs.indexOf(r.ref) > -1; });
  if (aksi === 'blast') { HST.blastPenerima = rows.map(function (r) { return { ref: r.ref, nama: r.nama, hp: r.no_hp, email: r.email, bisnis: r.nama_bisnis, statusWA: r.status_wa, valid: true }; }); location.hash = '#/admin/blast'; return; }
  if (aksi === 'cekwa') { var nomor = rows.map(function (r) { return r.no_hp; }).filter(Boolean); return UI.sibuk(btn, T('wa.cek', { nomor: nomor }).then(function (r) { UI.toast(Object.keys(r.hasil).length + ' nomor dicek.'); Router.muatUlang(); }).catch(UI.galat)); }
  var jalan = function (nilai) { UI.sibuk(btn, T('crm.bulk', { refs: refs, aksi: aksi, nilai: nilai }).then(function (r) { UI.toast(r.diubah + ' kontak diperbarui.'); Router.muatUlang(); }).catch(UI.galat)); };
  if (aksi === 'tag') UI.konfirmasi('Beri tag untuk ' + refs.length + ' kontak.', { ok: 'Beri tag', alasan: 'Nama tag (mis. vip, promo-des)' }).then(function (t) { if (t) jalan(t); }); else jalan('');
}
function bukaKontak(ref) {
  var m = UI.modal({ judul: 'Detail kontak', laci: true, isi: UI.skel() });
  var gambar = function () {
    Q('crm.detail', { ref: ref }, { paksa: true }).then(function (d) {
      var k = d.kontak, wa = String(k.no_hp || '').replace(/\D/g, '');
      m.isi.innerHTML = '<div class="flex">' + avatar(k.nama) + '<div class="grow"><h3>' + esc(k.nama) + '</h3><span class="badge ' + (k.segmen === 'klien' ? 'b-mint' : 'b-abu') + '">' + k.segmen + '</span> ' + badge(k.status) + '</div></div>' +
        '<div class="flex wr mt16">' + (wa ? '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">' + ic('message-circle') + ' WhatsApp</a><button class="btn btn-line btn-sm" data-salin="' + esc(k.no_hp) + '">' + ic('copy') + ' ' + esc(k.no_hp) + '</button>' : '') + (k.email ? '<a class="btn btn-line btn-sm" href="mailto:' + esc(k.email) + '">' + ic('mail') + ' Email</a>' : '') + '</div>' +
        '<form class="stack mt16" data-form-kontak>' + UI.bidang({ k: 'tag', label: 'Tag (pisahkan koma)' }, k.tag) + UI.bidang({ k: 'catatan', label: 'Catatan', tipe: 'area' }, k.catatan) + UI.bidang({ k: 'opt_out', label: 'Opt-out (tidak menerima blast; notifikasi transaksi tetap dikirim)', tipe: 'cek' }, k.opt_out === 'YA') + '<button class="btn btn-dark btn-sm" type="submit">Simpan</button></form>' +
        (d.proyek.length ? '<h4 class="mt24 mb8">Proyek</h4>' + d.proyek.map(function (p) { return '<div class="flex antara" style="font-size:13.5px;padding:6px 0;border-bottom:1px solid #EEF0EE"><b>' + esc(p.nama) + '</b><span class="muted">' + esc(p.tahap) + '</span></div>'; }).join('') : '') +
        '<h4 class="mt24 mb8">Catat interaksi</h4><form class="flex wr" data-form-interaksi><select class="in" name="kanal" style="width:auto">' + ['Telepon', 'WA Manual', 'Kunjungan', 'Catatan'].map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select><input class="in grow" name="ringkasan" placeholder="Ringkasan follow-up…" required><button class="btn btn-lime btn-sm" type="submit">Catat</button></form>' +
        '<h4 class="mt24 mb8">Timeline</h4><div class="garis-waktu">' + (d.timeline.length ? d.timeline.map(function (t) { return '<div class="gw"><span class="bul"></span><div><b style="font-size:13.5px">' + esc(t.kanal) + '</b> <span class="muted" style="font-size:12px">· ' + tglJam(t.tgl) + (t.oleh ? ' · ' + esc(t.oleh) : '') + '</span>' + (t.status ? ' ' + badge(t.status) : '') + '<p class="muted" style="font-size:13px">' + esc(t.ringkasan) + '</p></div></div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada interaksi.</p>') + '</div>';
    }).catch(function (er) { m.isi.innerHTML = UI.galatBlok(er, false); });
  };
  gambar();
  m.el.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, d = UI.bacaForm(f); d.ref = ref;
    if (f.matches('[data-form-kontak]')) UI.sibuk($('button', f), T('crm.simpan', d).then(function () { UI.toast('Kontak diperbarui.'); Router.segarkanDiam(); }).catch(UI.galat));
    if (f.matches('[data-form-interaksi]')) UI.sibuk($('button', f), T('crm.interaksi', d).then(function () { UI.toast('Interaksi dicatat.'); gambar(); }).catch(UI.galat));
  });
}
document.addEventListener('click', function (e) { var s = e.target.closest('[data-salin]'); if (s && typeof pidAktif === 'undefined') salin(s.dataset.salin); });

/* ================================ BLAST & NOTIFIKASI ================================ */
Router.daftar('admin/blast', {
  judul: 'Blast & Notifikasi', kerangka: 'tabel',
  muat: function () { var t = hst('blast', { tab: 'blast' }).tab; return t === 'blast' ? [['blast.list', {}]] : t === 'antrean' ? [['notif.antrean', {}]] : [['notif.config', {}]]; },
  render: function (ctx) {
    var h = hst('blast', { tab: 'blast', kanal: 'WA', segmen: 'semua', kriteria: '', ukuran: 20, jeda: '5', pesan: 'Halo {nama} 👋\nKami punya penawaran *maintenance & upgrade* untuk aplikasi Anda bulan ini. Balas pesan ini untuk konsultasi gratis.\n— {studio}', judul: 'Penawaran maintenance' });
    var dasar = kepalaAdmin('megaphone', 'WhatsApp & notifikasi', 'Blast & Notifikasi') + tabsHtml([['blast', 'Blast WhatsApp / Email', 'megaphone'], ['antrean', 'Antrean & riwayat', 'inbox']].concat(Sesi.me && Sesi.me.tim ? [] : [['config', 'Konfigurasi', 'settings']]), h.tab, 'tab-blast');
    if (h.tab === 'config' && Sesi.me && Sesi.me.tim) h.tab = 'blast';
    if (h.tab === 'antrean') return Q('notif.antrean', {}).then(function (d) {
      if (ctx.basi()) return; var r = d.ringkas;
      ctx.el.innerHTML = dasar + '<div class="g4">' + [['Menunggu', r.Antri + (r.Proses || 0)], ['Terkirim', r.Terkirim], ['Gagal', r.Gagal], ['Dibatalkan', r.Batal]].map(function (k) { return '<div class="kpi"><span class="eyebrow">' + k[0] + '</span><div class="angka">' + (k[1] || 0) + '</div></div>'; }).join('') + '</div>' +
        '<div class="flex wr mt16 mb16"><button class="btn btn-lime btn-sm" data-notif-proses>' + ic('send') + ' Proses sekarang</button><button class="btn btn-line btn-sm" data-notif-ulang>' + ic('refresh-cw') + ' Ulangi yang gagal</button></div>' +
        UI.tabel([{ label: 'Waktu', f: function (x) { return '<span class="kecil">' + tglJam(x.dibuat) + '</span>'; } }, { label: 'Kanal', f: function (x) { return '<span class="badge ' + (x.kanal === 'WA' ? 'b-mint' : 'b-abu') + '">' + x.kanal + '</span>'; } }, { label: 'Tujuan', f: function (x) { return '<b style="font-size:13px">' + esc(x.nama || '') + '</b><div class="kecil mono">' + esc(x.tujuan) + '</div>'; } },
          { label: 'Event', f: function (x) { return '<span class="kecil">' + esc(x.event) + '</span>'; } }, { label: 'Pesan', f: function (x) { return '<span style="font-size:12.5px">' + esc(x.pesan) + '</span>'; } }, { label: 'Status', f: function (x) { return badge(x.status) + (x.galat ? '<div class="kecil galat">' + esc(x.galat) + '</div>' : ''); } }], d.rows, { kosong: 'Antrean kosong' });
    });
    if (h.tab === 'config') return Q('notif.config', {}).then(function (c) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = dasar + '<div class="grid g-1-1" style="align-items:start"><section class="card stack"><div class="flex antara"><h3>' + ic('message-circle', 'hijau') + ' WhatsApp (Fonnte)</h3><label class="switch"><input type="checkbox" data-cfg="waAktif"' + (c.waAktif ? ' checked' : '') + '><span></span></label></div>' +
        '<div class="field"><label>Token Fonnte</label><input class="in" type="password" autocomplete="off" data-cfg="token" placeholder="' + esc(c.tokenAda ? c.token + ' (isi untuk ganti)' : 'Tempel token dari fonnte.com → Device') + '"><small>Disimpan di Script Properties, tampil tersamar. <a href="https://fonnte.com" target="_blank" rel="noopener">fonnte.com ↗</a></small></div>' +
        '<div class="flex wr"><button class="btn btn-line btn-sm" data-wa-perangkat>' + ic('smartphone') + ' Cek perangkat</button><button class="btn btn-line btn-sm" data-wa-tes>' + ic('send') + ' Kirim tes WA</button></div><div data-info-perangkat class="muted" style="font-size:13px"></div>' +
        '<div class="g2"><div class="field"><label>Ukuran batch blast</label><div class="seg" data-seg-batch>' + [10, 20, 50].map(function (n) { return '<button type="button" data-n="' + n + '" class="' + (c.batchDefault === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div></div>' + UI.bidang({ k: 'jeda', label: 'Jeda antarpesan (detik, boleh "3-8")' }, c.jeda) + '</div>' +
        '<div class="flex antara"><span class="lbl">Deteksi otomatis nomor terdaftar WA</span><label class="switch"><input type="checkbox" data-cfg="deteksiOtomatis" aria-label="Deteksi otomatis nomor terdaftar WA"' + (c.deteksiOtomatis ? ' checked' : '') + '><span></span></label></div></section>' +
        '<section class="card stack"><div class="flex antara"><h3>' + ic('mail', 'hijau') + ' Email (Gmail)</h3><label class="switch"><input type="checkbox" data-cfg="emailAktif"' + (c.emailAktif ? ' checked' : '') + '><span></span></label></div><p class="muted" style="font-size:13px">Sisa kuota hari ini: <b style="color:#0B1F14">' + c.kuotaEmail + '</b> email (Gmail ±100/hari, Workspace ±1.500/hari). OTP & invoice diprioritaskan di atas blast.</p>' +
        UI.bidang({ k: 'brand', label: 'Nama brand di WhatsApp & email (kosongkan = pakai Nama Studio "' + (c.namaStudio || '') + '")', ph: c.namaStudio }, c.brand) +
        '<small class="muted" style="margin-top:-6px">Dipakai untuk variabel <code class="mono">{studio}</code>, kop & subjek email, serta draf AI.</small>' +
        UI.bidang({ k: 'namaPengirim', label: 'Nama pengirim email (kosongkan = nama brand)' }, c.namaPengirim) + '<div class="field"><label>Mode pengiriman</label><select class="in" data-cfg="mode"><option value="FALLBACK"' + (c.mode === 'FALLBACK' ? ' selected' : '') + '>WA bila terverifikasi, selain itu email (PRD FR-3.3)</option><option value="KEDUANYA"' + (c.mode === 'KEDUANYA' ? ' selected' : '') + '>Kirim WA dan email</option></select></div>' +
        '<button class="btn btn-line btn-sm" data-email-tes>' + ic('send') + ' Kirim tes email ke saya</button><p class="muted" style="font-size:12.5px">Pemicu antrean: ' + (c.triggerAktif ? '<b class="hijau">aktif (tiap 1 menit)</b>' : '<b class="galat">belum aktif</b>') + ' · ' + c.antri + ' pesan menunggu</p></section></div>' +
        '<section class="card mt24"><h3>Matriks notifikasi otomatis</h3><p class="muted" style="font-size:13px">Pilih event yang dikirim per kanal. Klik ✎ untuk menyunting isi pesan. Variabel: {nama} {studio} {link} + variabel khusus event.</p><div class="tbl-wrap mt16" style="box-shadow:none;border:1px solid #EEF0EE"><table class="tbl"><thead><tr><th>Event</th><th>Untuk</th><th>WA</th><th>Email</th><th></th></tr></thead><tbody>' +
        Object.keys(c.matriks).map(function (k) { var m = c.matriks[k]; return '<tr data-ev="' + k + '"><td><b style="font-size:13.5px">' + esc(m.label) + '</b><div class="kecil mono">' + k + '</div></td><td><span class="badge b-abu">' + m.untuk + '</span></td><td><label class="switch"><input type="checkbox" data-mx="wa"' + (m.wa ? ' checked' : '') + (m.untuk === 'admin' ? ' disabled' : '') + '><span></span></label></td><td><label class="switch"><input type="checkbox" data-mx="email"' + (m.email ? ' checked' : '') + '><span></span></label></td><td class="aksi"><button class="btn btn-line btn-xs" data-ubah-ev="' + k + '">' + ic('pencil') + '</button></td></tr>' +
          '<tr data-ev-isi="' + k + '" hidden><td colspan="5"><div class="g2">' + UI.bidang({ k: 'subjek_' + k, label: 'Subjek email' }, m.subjek) + '<div></div>' + UI.bidang({ k: 'pesan_' + k, label: 'Isi pesan', tipe: 'area', lebar: 'penuh' }, m.pesan) + '</div><button class="btn btn-teks btn-sm" data-bawaan-ev="' + k + '">↺ Kembalikan bawaan</button></td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="flex mt16" style="justify-content:flex-end"><button class="btn btn-lime" data-simpan-notif>' + ic('check') + ' Simpan Konfigurasi</button></div></section>';
      ctx.el.cfg = c;
    });
    return Q('blast.list', {}).then(function (riwayat) {
      if (ctx.basi()) return;
      var aktif = riwayat.filter(function (b) { return b.status === 'Berjalan'; })[0], pen = HST.blastPenerima || [];
      var valid = pen.filter(function (p) { return p.valid && !p.ganda && !p.optOut && (h.kanal === 'EMAIL' || !h.hanyaWa || p.statusWA === 'TERVERIFIKASI'); });
      ctx.el.innerHTML = dasar + (aktif ? kartuBlastAktif(aktif) : '') + '<div class="grid g-1-1" style="align-items:start"><section class="card stack"><h3>1. Pilih sasaran</h3><div class="g2">' +
        UI.bidang({ k: 'kanal', label: 'Kanal', tipe: 'pilih', opsi: [['WA', 'WhatsApp'], ['EMAIL', 'Email']] }, h.kanal) + UI.bidang({ k: 'segmen', label: 'Segmen', tipe: 'pilih', opsi: [['semua', 'Semua kontak'], ['klien', 'Klien'], ['lead', 'Lead']] }, h.segmen) +
        UI.bidang({ k: 'kriteria', label: 'Kriteria', tipe: 'pilih', opsi: [['', 'Tanpa kriteria'], ['selesai', 'Proyek selesai / finalisasi'], ['maintenance', 'Maintenance jatuh tempo']] }, h.kriteria) + UI.bidang({ k: 'tag', label: 'Tag (opsional)' }, h.tag || '') + '</div>' +
        '<div class="flex wr"><button class="btn btn-dark btn-sm" data-muat-penerima>' + ic('users') + ' Muat penerima</button>' + (h.kanal === 'WA' ? '<button class="btn btn-line btn-sm" data-deteksi-wa>' + ic('smartphone') + ' Deteksi nomor WA</button>' : '') + '</div>' +
        (pen.length ? '<div class="flex wr" style="font-size:12.5px"><span class="chip">' + pen.length + ' total</span><span class="chip">' + valid.length + ' akan dikirimi</span><span class="chip">' + pen.filter(function (p) { return !p.valid; }).length + ' tidak valid</span><span class="chip">' + pen.filter(function (p) { return p.ganda; }).length + ' ganda</span><span class="chip">' + pen.filter(function (p) { return p.optOut; }).length + ' opt-out</span></div>' +
          (h.kanal === 'WA' ? UI.bidang({ k: 'hanyaWa', label: 'Kirim hanya ke nomor terdeteksi WhatsApp', tipe: 'cek' }, h.hanyaWa) : '') +
          '<div class="tbl-wrap" style="max-height:280px;overflow:auto;box-shadow:none;border:1px solid #EEF0EE"><table class="tbl" style="min-width:0"><tbody>' + pen.slice(0, 300).map(function (p) { return '<tr style="' + (!p.valid || p.ganda || p.optOut ? 'opacity:.45' : '') + '"><td><b style="font-size:13px">' + esc(p.nama) + '</b></td><td class="mono" style="font-size:12.5px">' + esc(h.kanal === 'WA' ? p.hp : p.email) + '</td><td>' + (h.kanal === 'WA' ? badge(p.statusWA || 'BELUM_DICEK') : '') + (p.optOut ? ' <span class="badge b-gelap">opt-out</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted" style="font-size:13px">Tekan <b>Muat penerima</b> untuk mengambil kontak dari CRM, atau pilih kontak di menu CRM lalu "Blast ke terpilih".</p>') + '</section>' +
        '<section class="card stack"><h3>2. Tulis pesan</h3>' + UI.bidang({ k: 'judul', label: 'Judul internal' }, h.judul) + (h.kanal === 'EMAIL' ? UI.bidang({ k: 'subjek', label: 'Subjek email' }, h.subjek || h.judul) : '') +
        '<div class="flex wr">' + ['{nama}', '{bisnis}', '{studio}', '{link}'].map(function (v) { return '<button class="chip" data-sisip="' + v + '">' + v + '</button>'; }).join('') + '<button class="btn btn-line btn-xs" data-ai-blast>' + ic('sparkles') + ' Tulis dengan AI</button></div>' +
        '<textarea class="in" rows="7" name="pesan" data-pesan-blast>' + esc(h.pesan) + '</textarea><div class="pratinjau-wa"><span class="eyebrow">Pratinjau</span><div class="gelembung mt8" data-pratinjau-blast>' + pratinjauBlast(h.pesan, valid[0]) + '</div></div>' +
        '<h3 class="mt8">3. Ukuran batch & jeda</h3><div class="flex wr"><div class="seg" data-seg-blast>' + [10, 20, 50].map(function (n) { return '<button type="button" data-n="' + n + '" class="' + (Number(h.ukuran) === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>' + '<input class="in" style="width:110px" name="jeda" value="' + esc(h.jeda) + '" title="Jeda detik, mis. 5 atau 3-8" data-jeda-blast></div>' +
        '<p class="muted" style="font-size:13px">' + valid.length + ' penerima → ' + Math.ceil(valid.length / h.ukuran) + ' batch · server mengirim 1 batch per menit walau halaman ditutup. Tips anti-banned: mulai batch 10, jeda acak ≥5 detik.</p>' +
        '<button class="btn btn-lime" data-mulai-blast' + (valid.length ? '' : ' disabled') + '>' + ic('rocket') + ' Mulai Blast (' + valid.length + ' ' + (h.kanal === 'WA' ? 'nomor' : 'email') + ')</button></section></div>' +
        '<h3 class="mt24 mb8">Riwayat blast</h3>' + UI.tabel([{ label: 'Judul', f: function (b) { return '<b>' + esc(b.judul) + '</b><div class="kecil">' + tglJam(b.tgl) + ' · ' + esc(b.kanal) + '</div>'; } }, { label: 'Batch · jeda', f: function (b) { return b.ukuran_batch + ' · ' + esc(b.jeda) + ' dtk'; } },
          { label: 'Progres', f: function (b) { return '<div style="min-width:120px">' + persen(b.persen) + '<span class="kecil">' + b.terkirim + ' terkirim · ' + b.gagal + ' gagal · ' + b.sisa + ' sisa</span></div>'; } }, { label: 'Status', f: function (b) { return badge(b.status); } },
          { label: '', kelas: 'aksi', f: function (b) { return b.status === 'Berjalan' ? '<button class="btn btn-lime btn-xs" data-blast-proses="' + esc(b.id_blast) + '">▶ Batch berikutnya</button> <button class="btn btn-line btn-xs" data-blast-stop="' + esc(b.id_blast) + '">⏹</button>' : ''; } }], riwayat, { kosong: 'Belum ada blast', kunci: 'id_blast' });
      ctx.el.penerimaValid = valid;
    });
  }
});
function pratinjauBlast(pesan, p) { var v = { nama: p ? p.nama : 'Budi', bisnis: p ? (p.bisnis || '') : 'PT Contoh', studio: (Sesi.boot || {}).studio || 'DevFlow Studio', link: (Sesi.boot || {}).appUrl || '' }; return esc(String(pesan || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? m : v[k]; })).replace(/\*([^*\n]+)\*/g, '<b>$1</b>'); }
function kartuBlastAktif(b) { return '<section class="card mb16" style="border:1px solid var(--lime-primary)"><div class="flex antara wr"><div><span class="eyebrow">Blast berjalan</span><h3 class="mt8">' + esc(b.judul) + '</h3></div><div class="flex wr"><button class="btn btn-lime btn-sm" data-blast-proses="' + esc(b.id_blast) + '">▶ Kirim batch berikutnya sekarang</button><label class="cek"><input type="checkbox" data-blast-otomatis="' + esc(b.id_blast) + '"' + (HST.blastOtomatis ? ' checked' : '') + '> Otomatis</label><button class="btn btn-line btn-sm" data-blast-stop="' + esc(b.id_blast) + '">⏹ Hentikan</button></div></div><div class="mt16">' + persen(b.persen) + '</div><p class="muted mt8" style="font-size:13px">' + b.terkirim + ' terkirim · ' + b.gagal + ' gagal · ' + b.sisa + ' sisa · server tetap mengirim 1 batch/menit walau halaman ditutup.</p></section>'; }
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-tab-blast]'); if (t) { hst('blast').tab = t.dataset.tabBlast; Router.renderUlang(true); return; }
  var h = hst('blast');
  if (e.target.closest('[data-muat-penerima]')) { bacaBlast(); var b = e.target.closest('button'); UI.sibuk(b, T('blast.audiens', { kanal: h.kanal, segmen: h.segmen, kriteria: h.kriteria, tag: h.tag }, { diam: true }).then(function (d) { HST.blastPenerima = d.rows; Router.renderUlang(true); }).catch(UI.galat)); return; }
  if (e.target.closest('[data-deteksi-wa]')) { var pen = HST.blastPenerima || [], nomor = pen.filter(function (p) { return p.valid && p.statusWA !== 'TERVERIFIKASI'; }).map(function (p) { return p.hp; }), btn = e.target.closest('button'), i = 0, peta = {};
    if (!nomor.length) { UI.toast('Muat penerima dulu / semua nomor sudah dicek.'); return; }
    var lanjut = function () { if (i >= nomor.length) { pen.forEach(function (p) { var s = peta[String(p.hp).replace(/\D/g, '')]; if (s) p.statusWA = s; }); UI.toast('Deteksi selesai: ' + Object.keys(peta).length + ' nomor.'); Router.renderUlang(true); return; } btn.innerHTML = ic('refresh-cw', 'putar') + ' Mengecek ' + Math.min(nomor.length, i + 50) + '/' + nomor.length; return T('wa.cek', { nomor: nomor.slice(i, i + 50) }, { diam: true }).then(function (r) { Object.assign(peta, r.hasil); i += 50; return lanjut(); }); };
    btn.disabled = true; lanjut().catch(UI.galat).then(function () { btn.disabled = false; }); return; }
  var s = e.target.closest('[data-sisip]'); if (s) { var ta = $('[data-pesan-blast]'); if (ta) { var p = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, p) + s.dataset.sisip + ta.value.slice(p); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } return; }
  var sb = e.target.closest('[data-seg-blast] [data-n]'); if (sb) { h.ukuran = Number(sb.dataset.n); bacaBlast(); Router.renderUlang(true); return; }
  if (e.target.closest('[data-ai-blast]')) { var ab = e.target.closest('button'); UI.sibuk(ab, T('ai.tulis', { jenis: 'blast', konteks: (h.judul || '') + '. ' + ($('[data-pesan-blast]') || {}).value }).then(function (r) { var ta2 = $('[data-pesan-blast]'); ta2.value = r.teks; ta2.dispatchEvent(new Event('input', { bubbles: true })); UI.toast('Draf AI dari ' + r.penyedia + '. Periksa sebelum mengirim.'); }).catch(UI.galat)); return; }
  if (e.target.closest('[data-mulai-blast]')) { bacaBlast(); var valid = Router.ctx.el.penerimaValid || [], mb = e.target.closest('button');
    UI.konfirmasi('Kirim blast <b>' + esc(h.judul) + '</b> ke <b>' + valid.length + '</b> penerima via ' + (h.kanal === 'WA' ? 'WhatsApp' : 'email') + ' dalam batch ' + h.ukuran + '?', { ok: 'Mulai blast' }).then(function (y) {
      if (y) UI.sibuk(mb, T('blast.buat', { judul: h.judul, subjek: h.subjek, pesan: h.pesan, kanal: h.kanal, ukuranBatch: h.ukuran, jeda: h.jeda, sasaran: h.segmen + (h.kriteria ? '/' + h.kriteria : ''), penerima: valid.map(function (p) { return { ref: p.ref, nama: p.nama, hp: p.hp, email: p.email, bisnis: p.bisnis }; }) }).then(function (r) { UI.toast(r.total + ' penerima dalam ' + r.batch + ' batch. Batch pertama dikirim…'); HST.blastPenerima = []; return T('blast.proses', { id_blast: r.id_blast }); }).then(function () { Router.muatUlang(); }).catch(UI.galat));
    }); return; }
  var bp = e.target.closest('[data-blast-proses]'); if (bp) { UI.sibuk(bp, T('blast.proses', { id_blast: bp.dataset.blastProses }).then(function (b) { UI.toast('Batch terkirim · ' + b.terkirim + '/' + b.total); Router.muatUlang(); }).catch(UI.galat)); return; }
  var bs = e.target.closest('[data-blast-stop]'); if (bs) { UI.konfirmasi('Hentikan blast ini? Pesan yang belum terkirim dibatalkan.', { ok: 'Hentikan', bahaya: true }).then(function (y) { if (y) T('blast.stop', { id_blast: bs.dataset.blastStop }).then(function (r) { UI.toast(r.dibatalkan + ' pesan dibatalkan.'); Router.muatUlang(); }).catch(UI.galat); }); return; }
  if (e.target.closest('[data-notif-proses]')) UI.sibuk(e.target.closest('button'), T('notif.prosesSekarang', {}).then(function (r) { UI.toast((r.terkirim || 0) + ' terkirim, ' + (r.sisa || 0) + ' sisa.'); Router.muatUlang(); }).catch(UI.galat));
  if (e.target.closest('[data-notif-ulang]')) T('notif.ulang', {}).then(function (r) { UI.toast(r.diulang + ' notifikasi diantrekan ulang.'); Router.muatUlang(); }).catch(UI.galat);
  var ue = e.target.closest('[data-ubah-ev]'); if (ue) { var row = $('[data-ev-isi="' + ue.dataset.ubahEv + '"]'); row.hidden = !row.hidden; return; }
  var be = e.target.closest('[data-bawaan-ev]'); if (be) { var k = be.dataset.bawaanEv, m = Router.ctx.el.cfg.matriks[k]; $('[name="subjek_' + k + '"]').value = m.subjekBawaan; $('[name="pesan_' + k + '"]').value = m.pesanBawaan; return; }
  var sg = e.target.closest('[data-seg-batch] [data-n]'); if (sg) { $$('[data-seg-batch] [data-n]').forEach(function (x) { x.classList.toggle('on', x === sg); }); return; }
  if (e.target.closest('[data-wa-perangkat]')) UI.sibuk(e.target.closest('button'), T('wa.perangkat', {}).then(function (d) { $('[data-info-perangkat]').innerHTML = 'Perangkat <b>' + esc(d.device || '-') + '</b> · status <b>' + esc(d.device_status || '-') + '</b> · paket ' + esc(d.package || '-') + ' · kuota ' + esc(d.quota || '-'); }).catch(UI.galat));
  if (e.target.closest('[data-wa-tes]')) UI.konfirmasi('Kirim pesan tes WhatsApp ke nomor:', { ok: 'Kirim tes', alasan: 'Nomor WhatsApp (mis. 0812…)' }).then(function (n) { if (n) T('wa.tes', { nomor: n }).then(function () { UI.toast('Pesan tes terkirim.'); }).catch(UI.galat); });
  if (e.target.closest('[data-email-tes]')) UI.sibuk(e.target.closest('button'), T('email.tes', {}).then(function (r) { UI.toast('Email tes terkirim. Sisa kuota ' + r.sisaKuota + '.'); }).catch(UI.galat));
  if (e.target.closest('[data-simpan-notif]')) {
    var c = Router.ctx.el.cfg, cfgEl = function (k) { return $('[data-cfg="' + k + '"]'); }, matriks = {};
    $$('[data-ev]').forEach(function (r) { var k = r.dataset.ev; matriks[k] = { wa: $('[data-mx="wa"]', r).checked, email: $('[data-mx="email"]', r).checked, subjek: $('[name="subjek_' + k + '"]').value, pesan: $('[name="pesan_' + k + '"]').value }; });
    var on = $('[data-seg-batch] .on');
    UI.sibuk(e.target.closest('button'), T('notif.configSimpan', { waAktif: cfgEl('waAktif').checked, emailAktif: cfgEl('emailAktif').checked, mode: cfgEl('mode').value, token: cfgEl('token').value.trim(), batchDefault: on ? Number(on.dataset.n) : c.batchDefault,
      jeda: $('[name=jeda]').value.trim(), deteksiOtomatis: cfgEl('deteksiOtomatis').checked, namaPengirim: $('[name=namaPengirim]').value.trim(), brand: $('[name=brand]').value.trim(), matriks: matriks }).then(function () { UI.toast('Konfigurasi notifikasi disimpan.'); Router.muatUlang(); }).catch(UI.galat));
  }
});
document.addEventListener('input', function (e) { var ta = e.target.closest('[data-pesan-blast]'); if (ta) { hst('blast').pesan = ta.value; var p = $('[data-pratinjau-blast]'); if (p) p.innerHTML = pratinjauBlast(ta.value, (Router.ctx.el.penerimaValid || [])[0]); } });
document.addEventListener('change', function (e) {
  if (e.target.closest && e.target.closest('[name=kanal],[name=segmen],[name=kriteria],[name=hanyaWa]') && Router.ctx && Router.ctx.id === 'admin/blast') { var lama = hst('blast').kanal; bacaBlast(); if (hst('blast').kanal !== lama) HST.blastPenerima = []; Router.renderUlang(true); }
  var o = e.target.closest('[data-blast-otomatis]'); if (o) { HST.blastOtomatis = o.checked; jalankanOtomatis(o.dataset.blastOtomatis); }
});
function bacaBlast() { var h = hst('blast'), w = Shell.wadah(); ['kanal', 'segmen', 'kriteria', 'tag', 'judul', 'subjek', 'jeda'].forEach(function (k) { var i = $('[name="' + k + '"]', w); if (i) h[k] = i.value; }); var hw = $('[name=hanyaWa]', w); if (hw) h.hanyaWa = hw.checked; var ta = $('[data-pesan-blast]', w); if (ta) h.pesan = ta.value; }
var _otomatis = null;
function jalankanOtomatis(id) {
  clearTimeout(_otomatis); if (!HST.blastOtomatis) return;
  var h = hst('blast'), jeda = String(h.jeda).split('-').map(Number), rata = jeda.length > 1 ? (jeda[0] + jeda[1]) / 2 : jeda[0] || 5, tunggu = Math.max(30, h.ukuran * rata) * 1000;
  _otomatis = setTimeout(function () { if (!HST.blastOtomatis || location.hash.indexOf('admin/blast') < 0) return; T('blast.proses', { id_blast: id }, { diam: true }).then(function (b) { Router.renderUlang(true); if (b.status === 'Berjalan') jalankanOtomatis(id); else { HST.blastOtomatis = false; UI.toast('Blast selesai.'); } }).catch(function () { }); }, tunggu);
  UI.toast('Mode otomatis: batch berikutnya dalam ' + Math.round(tunggu / 1000) + ' detik.');
}

/* ================================ KONTEN LANDING ================================ */
var KONTEN_FORM = {
  Layanan: [{ k: 'judul', label: 'Judul layanan', wajib: true }, { k: 'ikon', label: 'Ikon', tipe: 'pilih', opsi: ['code', 'layout-dashboard', 'monitor', 'users', 'message-circle', 'shield-check', 'database', 'smartphone', 'workflow', 'receipt', 'bot', 'globe'] }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'area', lebar: 'penuh' }, { k: 'jumlah_proyek', label: 'Jumlah proyek', tipe: 'angka' }, { k: 'urutan', label: 'Urutan', tipe: 'angka' }, { k: 'tayang', label: 'Tayang', tipe: 'cek' }],
  Portofolio: [{ k: 'judul', label: 'Judul', wajib: true }, { k: 'kategori', label: 'Kategori' }, { k: 'badge', label: 'Badge' }, { k: 'teknologi', label: 'Teknologi (pisahkan koma)' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'area', lebar: 'penuh' }, { k: 'gambar', label: 'URL gambar (beberapa dipisah koma = slideshow)', lebar: 'penuh' }, { k: 'link_demo', label: 'Link demo', tipe: 'url' }, { k: 'urutan', label: 'Urutan', tipe: 'angka' }, { k: 'tayang', label: 'Tayang', tipe: 'cek' }],
  Testimoni: [{ k: 'nama', label: 'Nama', wajib: true }, { k: 'jabatan', label: 'Jabatan' }, { k: 'perusahaan', label: 'Perusahaan' }, { k: 'rating', label: 'Rating (1–5)', tipe: 'angka' }, { k: 'isi', label: 'Isi testimoni', tipe: 'area', lebar: 'penuh' }, { k: 'urutan', label: 'Urutan', tipe: 'angka' }, { k: 'tayang', label: 'Tayang', tipe: 'cek' }],
  Logo_Klien: [{ k: 'nama', label: 'Nama klien / perusahaan', wajib: true }, { k: 'tautan', label: 'Tautan website (opsional)', tipe: 'url', ph: 'https://…' }, { k: 'logo', label: 'URL logo (terisi otomatis setelah unggah)', lebar: 'penuh' }, { k: 'urutan', label: 'Urutan', tipe: 'angka' }, { k: 'tayang', label: 'Tayang', tipe: 'cek' }]
};
/** v1.1 — kunci pengaturan yang punya tab sendiri (tidak tampil di "Teks & statistik"). */
function kunciTabKhusus(k) { return /^(HERO_|LOGO_|MUSIK_)/.test(k) || k === 'NAMA_STUDIO'; }
var TAB_KONTEN = [['Layanan', 'Layanan', 'layers'], ['Portofolio', 'Portofolio', 'layout-grid'], ['Testimoni', 'Testimoni', 'quote'], ['Logo_Klien', 'Logo Klien', 'handshake'],
  ['hero', 'Hero & Latar', 'image'], ['brand', 'Logo & Brand', 'palette'], ['musik', 'Musik Latar', 'music'], ['teks', 'Teks & statistik', 'pencil']];
Router.daftar('admin/konten', {
  judul: 'Konten Landing', kerangka: 'tabel',
  muat: function () { var t = hst('konten', { tab: 'Layanan' }).tab; return /^(teks|hero|brand|musik)$/.test(t) ? [['set.list', {}]] : t === 'Logo_Klien' ? [['konten.list', { tabel: t }], ['set.list', {}]] : [['konten.list', { tabel: t }]]; },
  render: function (ctx) {
    var h = hst('konten', { tab: 'Layanan' });
    if (h.tab !== 'musik' && Musik.pratinjauAktif) { Musik.pratinjauAktif = false; Musik.henti(true); }
    var dasar = kepalaAdmin('monitor', 'Konten landing', 'Konten Landing Page', '<a class="btn btn-line btn-sm" href="#/" target="_blank">' + ic('external-link') + ' Lihat landing</a>') + tabsHtml(TAB_KONTEN, h.tab, 'tab-konten');
    if (/^(teks|hero|brand|musik)$/.test(h.tab)) return Q('set.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var nilai = d.pengaturan.reduce(function (o, s) { o[s.kunci] = s.nilai; return o; }, {});
      ctx.el.nilai = nilai;
      if (h.tab === 'teks') { ctx.el.innerHTML = dasar + '<section class="card"><form data-form-set>' + UI.form(d.pengaturan.filter(function (s) { return s.publik && !kunciTabKhusus(s.kunci); }).map(function (s) { return { k: s.kunci, label: s.keterangan, tipe: /DESKRIPSI/.test(s.kunci) ? 'area' : 'teks', lebar: /DESKRIPSI|TAGLINE/.test(s.kunci) ? 'penuh' : '' }; }), nilai) + '<button class="btn btn-lime mt16" type="submit">' + ic('check') + ' Simpan teks landing</button></form></section>'; return; }
      ctx.el.innerHTML = dasar + (h.tab === 'hero' ? panelHero(nilai) : h.tab === 'brand' ? panelBrand(nilai) : panelMusik(nilai));
      ctx.nanti.push(h.tab === 'hero' ? pratinjauHero : h.tab === 'brand' ? pratinjauBrand : sesuaikanMusik);
    });
    var muat = h.tab === 'Logo_Klien' ? Promise.all([Q('konten.list', { tabel: h.tab }), Q('set.list', {})]) : Q('konten.list', { tabel: h.tab }).then(function (r) { return [r]; });
    return muat.then(function (x) {
      if (ctx.basi()) return;
      var rows = x[0], logo = h.tab === 'Logo_Klien';
      var setLogo = logo ? x[1].pengaturan.reduce(function (o, s) { o[s.kunci] = s.nilai; return o; }, {}) : null;
      ctx.el.innerHTML = dasar + (logo ? panelLogoKlien(setLogo, rows) : '') + '<div class="flex antara mb16 wr"><span class="muted" style="font-size:13px">' + rows.length + ' item · urutan kecil tampil lebih dulu</span><button class="btn btn-lime btn-sm" data-konten-baru>' + ic('plus') + ' Tambah ' + (logo ? 'Logo Klien' : h.tab) + '</button></div>' +
        UI.tabel([{ label: 'Item', f: function (r) { return '<div class="flex">' + (logo ? (urlAman(r.logo) ? '<img src="' + esc(urlAman(r.logo)) + '" alt="" style="height:36px;max-width:110px;object-fit:contain" referrerpolicy="no-referrer">' : '<span class="ikon-bulat">' + ic('image') + '</span>') : '') + '<div><b>' + esc(r.judul || r.nama) + '</b><div class="kecil">' + esc(potong(r.deskripsi || r.isi || r.jabatan || r.tautan || '', 90)) + '</div></div></div>'; } }, { label: 'Urutan', k: 'urutan' }, { label: 'Tayang', f: function (r) { return r.tayang === 'TIDAK' ? '<span class="badge b-abu">disembunyikan</span>' : '<span class="badge b-hijau">tayang</span>'; } },
          { label: '', kelas: 'aksi', f: function (r) { return '<button class="btn btn-line btn-xs" data-konten-ubah="' + esc(r.id) + '">' + ic('pencil') + '</button> <button class="btn btn-line btn-xs" data-konten-hapus="' + esc(r.id) + '">' + ic('trash-2') + '</button>'; } }], rows, { kosong: logo ? 'Belum ada logo klien' : 'Belum ada konten', kosongSub: logo ? 'Section "Dipercaya oleh" tampil di landing setelah minimal satu logo ditambahkan.' : '' });
      ctx.el.rows = rows;
      if (logo) ctx.nanti.push(pratinjauLogoKlien);
    });
  }
});
function potong(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function segHtml(nama, opsi, nilai) { return '<div class="seg" data-seg-set="' + nama + '">' + opsi.map(function (o) { return '<button type="button" data-v="' + esc(o[0]) + '" class="' + (String(nilai) === String(o[0]) ? 'on' : '') + '">' + (o[2] ? ic(o[2], 'sm') + ' ' : '') + esc(o[1]) + '</button>'; }).join('') + '</div><input type="hidden" name="' + nama + '" value="' + esc(nilai) + '">'; }
function rentangHtml(nama, label, nilai, min, max, satuan) { return '<div class="field"><label>' + esc(label) + '</label><div class="rentang"><input type="range" name="' + nama + '" min="' + min + '" max="' + max + '" value="' + esc(nilai) + '"><output>' + esc(nilai) + (satuan || '') + '</output></div></div>'; }
function saklarHtml(nama, label, aktif) { return '<div class="flex antara" style="gap:16px"><span class="lbl">' + label + '</span><label class="switch"><input type="checkbox" name="' + nama + '" aria-label="' + esc(label.replace(/<[^>]+>/g, '')) + '"' + (aktif ? ' checked' : '') + '><span></span></label></div>'; }
function bacaSet(f) { var d = UI.bacaForm(f), o = {}; Object.keys(d).forEach(function (k) { o[k] = typeof d[k] === 'boolean' ? (d[k] ? 'YA' : 'TIDAK') : d[k]; }); return o; }
function simpanSet(btn, nilai, pesan) {
  return UI.sibuk(btn, T('set.simpan', { nilai: nilai }).then(function () {
    UI.toast(pesan || 'Pengaturan disimpan. Landing page diperbarui.'); try { localStorage.removeItem('df_landing_v1'); } catch (er) { }
    var L = Landing.data(); Object.assign(L.setelan, nilai); Landing.simpan(L);
    if (nilai.LOGO_APP !== undefined || nilai.NAMA_STUDIO !== undefined || nilai.LOGO_APP_NAMA !== undefined) { if (Sesi.boot) { if (nilai.LOGO_APP !== undefined) Sesi.boot.logo = nilai.LOGO_APP; if (nilai.NAMA_STUDIO) Sesi.boot.studio = nilai.NAMA_STUDIO; if (nilai.LOGO_APP_NAMA) Sesi.boot.logoNama = nilai.LOGO_APP_NAMA !== 'TIDAK'; Sesi.terapkanBoot(Sesi.boot); } Shell.segarkanBrand(); }
    Router.muatUlang();
  }).catch(UI.galat));
}

/* ---------- Logo klien: pengaturan section + pratinjau ---------- */
function panelLogoKlien(n, rows) {
  return '<section class="card mb16"><form class="stack" data-form-logo-klien><div class="flex antara wr"><div><h3>Section "Dipercaya oleh"</h3><p class="muted" style="font-size:13px">Logo klien tampil di bawah hero, bergerak (marquee) atau grid diam. Disorot = berhenti; aksesibel untuk pengguna yang mematikan animasi.</p></div>' + saklarHtml('LOGO_KLIEN_AKTIF', 'Tampilkan', n.LOGO_KLIEN_AKTIF !== 'TIDAK') + '</div>' +
    '<div class="g2">' + UI.bidang({ k: 'LOGO_KLIEN_JUDUL', label: 'Judul section' }, n.LOGO_KLIEN_JUDUL) + '<div class="field"><label>Gaya tampilan</label>' + segHtml('LOGO_KLIEN_MODE', [['BERJALAN', 'Berjalan (marquee)', 'arrow-right'], ['GRID', 'Grid diam', 'layout-grid']], n.LOGO_KLIEN_MODE || 'BERJALAN') + '</div>' +
    rentangHtml('LOGO_KLIEN_TINGGI', 'Tinggi logo', n.LOGO_KLIEN_TINGGI || 48, 24, 120, ' px') + rentangHtml('LOGO_KLIEN_DURASI', 'Kecepatan: durasi satu putaran (kecil = cepat)', n.LOGO_KLIEN_DURASI || 30, 5, 120, ' dtk') + '</div>' +
    saklarHtml('LOGO_KLIEN_ABU', 'Logo abu-abu, berwarna saat disorot', n.LOGO_KLIEN_ABU !== 'TIDAK') +
    '<div class="field"><label>Pratinjau</label><div data-pratinjau-logo style="border:1px solid #EEF0EE;border-radius:14px;overflow:hidden"></div></div>' + panduanUkuran('logoKlien') +
    '<div><button class="btn btn-dark btn-sm" type="submit">' + ic('check') + ' Simpan pengaturan section</button></div></form></section>';
}
function pratinjauLogoKlien() {
  var f = $('[data-form-logo-klien]'), box = $('[data-pratinjau-logo]'); if (!f || !box) return;
  var s = bacaSet(f), rows = (Router.ctx.el.rows || []).filter(function (r) { return r.tayang !== 'TIDAK'; }).map(function (r) { return { nama: r.nama, logo: r.logo, tautan: '' }; });
  box.innerHTML = rows.some(function (r) { return urlAman(r.logo); }) ? logoKlienHtml({ setelan: Object.assign({}, s, { LOGO_KLIEN_AKTIF: 'YA' }), klien: rows }) : '<p class="muted" style="padding:18px;font-size:13px">Tambahkan logo klien di bawah untuk melihat pratinjau.</p>';
}

/* ---------- Hero & latar ---------- */
function panelHero(n) {
  var gambar = String(n.HERO_GAMBAR || '').split(/[\n,]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  return '<div class="grid g-1-1" style="align-items:start"><section class="card stack"><form class="stack" data-form-hero><h3>Latar hero</h3>' +
    '<div class="field"><label>Mode latar</label>' + segHtml('HERO_MODE', [['BAWAAN', 'Bawaan', 'sparkles'], ['GAMBAR', 'Satu foto', 'image'], ['SLIDE', 'Slideshow', 'images'], ['VIDEO', 'Video YouTube', 'square-play']], n.HERO_MODE || 'BAWAAN') + '</div>' +
    '<div class="field" data-hero-blok="gambar"><label>Foto hero (maks 8 · urutan = urutan slide)</label><input type="hidden" name="HERO_GAMBAR" value="' + esc(gambar.join('\n')) + '"><div class="daftar-gambar" data-daftar-hero>' + daftarGambarHero(gambar) + '</div>' +
    '<div class="flex wr"><label class="btn btn-line btn-sm">' + ic('upload') + ' Unggah foto<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-unggah-hero></label><button type="button" class="btn btn-teks btn-sm" data-url-hero>' + ic('link') + ' Tambah dari URL</button></div>' + panduanUkuran('hero') + '</div>' +
    '<div data-hero-blok="slide">' + rentangHtml('HERO_INTERVAL', 'Durasi tiap foto (slideshow)', n.HERO_INTERVAL || 6, 3, 30, ' dtk') + '</div>' +
    '<div class="stack" data-hero-blok="video">' + UI.bidang({ k: 'HERO_VIDEO', label: 'URL video company profile (YouTube)', tipe: 'url', ph: 'https://youtu.be/…' }, n.HERO_VIDEO) +
    saklarHtml('HERO_VIDEO_LATAR', 'Putar senyap sebagai latar (laptop)', n.HERO_VIDEO_LATAR !== 'TIDAK') + panduanUkuran('video') + '<p class="muted" style="font-size:12.5px">Tombol "Video Profil" (dengan suara) muncul di hero setiap kali URL video diisi — di mode apa pun.</p></div>' +
    '<h3 class="mt8">Overlay gradasi</h3><div class="g2"><div class="field"><label>Warna awal</label><div class="warna-in"><input type="color" name="HERO_WARNA_1" value="' + esc(warnaAman(n.HERO_WARNA_1, '#00150C')) + '"><code class="mono" data-kode-warna="HERO_WARNA_1">' + esc(warnaAman(n.HERO_WARNA_1, '#00150C')) + '</code></div></div>' +
    '<div class="field"><label>Warna akhir</label><div class="warna-in"><input type="color" name="HERO_WARNA_2" value="' + esc(warnaAman(n.HERO_WARNA_2, '#012114')) + '"><code class="mono" data-kode-warna="HERO_WARNA_2">' + esc(warnaAman(n.HERO_WARNA_2, '#012114')) + '</code></div></div>' +
    rentangHtml('HERO_ARAH', 'Arah gradasi', n.HERO_ARAH || 135, 0, 360, '°') + rentangHtml('HERO_OPACITY', 'Kepekatan overlay (0 = foto jelas, 100 = gelap penuh)', n.HERO_OPACITY || 78, 0, 100, '%') + '</div>' +
    '<div class="flex wr"><button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan hero</button><button class="btn btn-line btn-sm" type="button" data-hero-bawaan>↺ Warna bawaan</button></div></form></section>' +
    '<section class="card stack" style="position:sticky;top:88px"><div class="flex antara"><h3>Pratinjau</h3><a class="btn btn-teks btn-sm" href="#/" target="_blank">' + ic('external-link') + ' Buka landing</a></div><div class="pratinjau-hero" data-pratinjau-hero></div>' +
    '<p class="muted" style="font-size:12.5px">Pratinjau memakai foto pertama. Teks hero diubah di tab <b>Teks & statistik</b>. Teks selalu terbaca: naikkan kepekatan bila foto terang.</p></section></div>';
}
function daftarGambarHero(g) { return g.length ? g.map(function (u, i) { return '<figure><img src="' + esc(urlAman(u)) + '" alt="" referrerpolicy="no-referrer"><span class="no">' + (i + 1) + '</span><figcaption><button type="button" data-geser-hero="' + i + ':-1" aria-label="Geser ke kiri">' + ic('arrow-left', 'sm') + '</button><button type="button" data-geser-hero="' + i + ':1" aria-label="Geser ke kanan">' + ic('arrow-right', 'sm') + '</button><button type="button" data-hapus-hero="' + i + '" aria-label="Hapus">' + ic('trash-2', 'sm') + '</button></figcaption></figure>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada foto.</p>'; }
function gambarHero() { var i = $('[name=HERO_GAMBAR]'); return i ? i.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : []; }
function aturGambarHero(g) { $('[name=HERO_GAMBAR]').value = g.join('\n'); $('[data-daftar-hero]').innerHTML = daftarGambarHero(g); pratinjauHero(); }
function pratinjauHero() {
  var f = $('[data-form-hero]'), box = $('[data-pratinjau-hero]'); if (!f || !box) return;
  var s = bacaSet(f), mode = s.HERO_MODE;
  $$('[data-hero-blok]', f).forEach(function (b) { var k = b.dataset.heroBlok; b.hidden = !(k === 'gambar' ? mode === 'GAMBAR' || mode === 'SLIDE' : k === 'slide' ? mode === 'SLIDE' : true); });
  var h = Hero.atur(s), judul = (Landing.data().setelan.TAGLINE || '').split(',')[0];
  if (h.mode === 'SLIDE') h.gambar = h.gambar.slice(0, 1);
  box.innerHTML = (h.mode === 'BAWAAN' ? '<div class="hero-latar"><div class="hero-ov" style="background:var(--grad-hero)"></div></div>' : Hero.latar(h).replace(/<div class="hero-titik"[\s\S]*$/, '')) + '<div class="teks"><b>' + esc(judul) + '</b><span>' + (h.mode === 'BAWAAN' ? 'Latar gradasi bawaan + ilustrasi dasbor' : h.mode === 'VIDEO' ? 'Video ' + (h.latarVideo ? 'diputar senyap sebagai latar' : 'hanya lewat tombol') : h.mode === 'SLIDE' ? gambarHero().length + ' foto · ganti tiap ' + h.interval + ' dtk' : 'Satu foto') + '</span></div>';
}

/* ---------- Logo & brand ---------- */
function panelBrand(n) {
  return '<div class="grid g-1-1" style="align-items:start"><section class="card"><form class="stack" data-form-brand><h3>Logo & nama aplikasi</h3>' +
    UI.bidang({ k: 'NAMA_STUDIO', label: 'Nama studio / brand (tampil di landing, portal, invoice)', wajib: true }, n.NAMA_STUDIO) +
    '<div class="field"><label>Logo aplikasi</label><input type="hidden" name="LOGO_APP" value="' + esc(urlAman(n.LOGO_APP)) + '"><div class="flex wr"><label class="btn btn-line btn-sm">' + ic('upload') + ' Unggah logo<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-unggah-logo-app></label><button type="button" class="btn btn-teks btn-sm" data-hapus-logo-app>Pakai monogram bawaan</button></div></div>' +
    saklarHtml('LOGO_APP_NAMA', 'Tampilkan nama di samping logo', n.LOGO_APP_NAMA !== 'TIDAK') + panduanUkuran('logoApp') +
    '<div><button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan logo & nama</button></div></form></section>' +
    '<section class="card stack"><h3>Pratinjau</h3><div class="logo-pratinjau" data-pratinjau-brand></div><p class="muted" style="font-size:12.5px">Logo dipakai di navigasi landing, footer, halaman masuk & pendaftaran, sidebar dashboard, kop email notifikasi, dan ikon tab browser.</p>' +
    '<div class="panduan-ukuran">' + ic('smartphone', 'sm') + '<span><b>Ikon aplikasi di HP (PWA)</b> memakai berkas <code class="mono">img/icon-192.png</code> & <code class="mono">icon-512.png</code> di repositori frontend. Ganti kedua berkas itu dengan logo Anda (192 × 192 & 512 × 512 px, PNG) lalu push ulang.</span></div>' +
    (Sesi.me && !Sesi.me.tim ? '<div class="panduan-ukuran">' + ic('message-circle', 'sm') + '<span>Nama brand di <b>WhatsApp & email</b> diatur di <a href="#/admin/blast">Blast & Notifikasi → Konfigurasi</a>.</span></div>' : '') + '</section></div>';
}
function pratinjauBrand() {
  var f = $('[data-form-brand]'), box = $('[data-pratinjau-brand]'); if (!f || !box) return;
  var s = bacaSet(f), u = urlAman(s.LOGO_APP), nama = s.NAMA_STUDIO || 'DevFlow Studio';
  var tanda = u ? '<img class="logo-img" src="' + esc(u) + '" alt="" referrerpolicy="no-referrer">' : '<span class="logo-m">' + esc(nama.charAt(0).toUpperCase()) + '</span>', teks = u && s.LOGO_APP_NAMA === 'TIDAK' ? '' : ' <span class="logo-teks">' + esc(nama) + '</span>';
  box.innerHTML = '<div class="gelap"><span class="logo">' + tanda + teks + '</span></div><div class="terang"><span class="logo">' + tanda + teks + '</span></div>';
}

/* ---------- Musik latar ---------- */
var NADA_INFO = { TENANG: ['Tenang', 'Pad ambient lembut berganti akor — cocok untuk agensi & jasa profesional.'], CERIA: ['Ceria', 'Arpeggio ringan bertempo sedang — kesan ramah & energik.'], FOKUS: ['Fokus', 'Drone hangat dengan detak pelan — kesan premium & tenang.'] };
function panelMusik(n) {
  var nada = n.MUSIK_NADA || 'TENANG';
  return '<div class="grid g-1-1" style="align-items:start"><section class="card"><form class="stack" data-form-musik><div class="flex antara wr"><div><h3>Musik latar landing page</h3><p class="muted" style="font-size:13px">Tombol ♪ muncul di pojok kiri bawah landing & halaman pendaftaran. Pengunjung selalu bisa mematikannya; pilihannya diingat.</p></div>' + saklarHtml('MUSIK_AKTIF', 'Aktif', n.MUSIK_AKTIF === 'YA') + '</div>' +
    '<div class="field"><label>Sumber musik</label>' + segHtml('MUSIK_SUMBER', [['NADA', 'Nada bawaan (0 KB)', 'sparkles'], ['BERKAS', 'Musik sendiri (MP3)', 'music']], n.MUSIK_SUMBER || 'NADA') + '</div>' +
    '<div class="stack" data-musik-blok="NADA"><input type="hidden" name="MUSIK_NADA" value="' + esc(nada) + '">' + Object.keys(NADA_INFO).map(function (k) { return '<div class="cl-item' + (k === nada ? ' on' : '') + '" data-pilih-nada="' + k + '" style="cursor:pointer;' + (k === nada ? 'border-color:var(--lime-primary)' : '') + '"><span class="ikon-bulat">' + ic('music') + '</span><div class="grow"><b>' + NADA_INFO[k][0] + '</b><div class="muted" style="font-size:12.5px">' + NADA_INFO[k][1] + '</div></div><button type="button" class="btn btn-line btn-xs" data-dengar-nada="' + k + '">' + ic('play', 'sm') + ' Dengar</button></div>'; }).join('') +
    '<p class="muted" style="font-size:12.5px">Nada bawaan dibangkitkan langsung oleh browser (Web Audio) — tidak ada berkas yang diunduh, jadi landing tetap ringan.</p></div>' +
    '<div class="stack" data-musik-blok="BERKAS">' + UI.bidang({ k: 'MUSIK_URL', label: 'URL berkas musik (MP3 / M4A / OGG, https)', tipe: 'url', ph: 'https://…/musik.mp3' }, n.MUSIK_URL) +
    '<div class="flex wr"><label class="btn btn-line btn-sm">' + ic('upload') + ' Unggah MP3 ke Drive<input type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,.mp3,.m4a,.ogg" hidden data-unggah-musik></label><button type="button" class="btn btn-line btn-sm" data-dengar-berkas>' + ic('play', 'sm') + ' Dengar</button></div>' + panduanUkuran('musik') +
    '<p class="muted" style="font-size:12.5px">Paling cepat: taruh berkas di repositori frontend (mis. <code class="mono">audio/musik.mp3</code>) lalu isi URL GitHub Pages-nya. Pastikan Anda punya hak memakai musik tersebut.</p></div>' +
    rentangHtml('MUSIK_VOLUME', 'Volume', n.MUSIK_VOLUME || 30, 0, 100, '%') +
    saklarHtml('MUSIK_OTOMATIS', 'Mulai otomatis saat pengunjung pertama kali menyentuh/klik halaman', n.MUSIK_OTOMATIS !== 'TIDAK') +
    '<p class="muted" style="font-size:12.5px">Browser melarang suara diputar sebelum pengunjung berinteraksi, jadi musik baru mulai setelah sentuhan/klik pertama (atau tombol ♪).</p>' +
    '<div class="flex wr"><button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan musik</button><button class="btn btn-line btn-sm" type="button" data-henti-pratinjau>' + ic('pause', 'sm') + ' Hentikan pratinjau</button></div></form></section>' +
    '<section class="card stack"><h3>Tips agar tetap ringan</h3><ul class="stack muted" style="font-size:13.5px;padding-left:18px"><li>Nada bawaan = 0 KB unduhan dan hemat baterai.</li><li>MP3 baru diunduh setelah pengunjung memutar musik, tidak memperlambat pembukaan halaman.</li><li>Volume 20–35% terasa nyaman sebagai latar.</li><li>Musik otomatis berhenti saat pengunjung masuk portal/dashboard atau menutup tab.</li></ul></section></div>';
}
function sesuaikanMusik() {
  var f = $('[data-form-musik]'); if (!f) return;
  var sumber = $('[name=MUSIK_SUMBER]', f).value;
  $$('[data-musik-blok]', f).forEach(function (b) { b.hidden = b.dataset.musikBlok !== sumber; });
}
function pratinjauMusik(o) {
  var f = $('[data-form-musik]'); if (!f) return;
  var s = Object.assign(bacaSet(f), { MUSIK_AKTIF: 'YA' }, o || {});
  if (s.MUSIK_SUMBER === 'BERKAS' && !urlAman(s.MUSIK_URL)) { UI.toast('Isi URL https berkas musik atau unggah MP3 dulu.', 'warn'); return; }
  Musik.pratinjauAktif = true; Musik.mulai(s); UI.toast('Memutar pratinjau ' + (s.MUSIK_SUMBER === 'BERKAS' ? 'berkas musik' : 'nada ' + NADA_INFO[s.MUSIK_NADA][0]) + '…');
}

document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-tab-konten]'); if (t) { hst('konten').tab = t.dataset.tabKonten; Router.renderUlang(true); return; }
  var sg = e.target.closest('[data-seg-set] [data-v]'); if (sg) {
    var wadah = sg.closest('[data-seg-set]'), inp = wadah.nextElementSibling; $$('[data-v]', wadah).forEach(function (x) { x.classList.toggle('on', x === sg); }); inp.value = sg.dataset.v;
    if (wadah.closest('[data-form-hero]')) pratinjauHero(); if (wadah.closest('[data-form-logo-klien]')) pratinjauLogoKlien(); if (wadah.closest('[data-form-musik]')) sesuaikanMusik(); return;
  }
  var gs = e.target.closest('[data-geser-hero]'); if (gs) { var p = gs.dataset.geserHero.split(':').map(Number), g = gambarHero(), j = p[0] + p[1]; if (j >= 0 && j < g.length) { var tmp = g[p[0]]; g[p[0]] = g[j]; g[j] = tmp; aturGambarHero(g); } return; }
  var hh = e.target.closest('[data-hapus-hero]'); if (hh) { var g2 = gambarHero(); g2.splice(Number(hh.dataset.hapusHero), 1); aturGambarHero(g2); return; }
  if (e.target.closest('[data-url-hero]')) { UI.konfirmasi('Tempel URL foto (https) — mis. tautan gambar dari Drive/website Anda:', { ok: 'Tambah', alasan: 'https://…' }).then(function (u) { if (!u) return; if (!urlAman(u)) { UI.toast('URL harus diawali https:// dan tanpa spasi.', 'bad'); return; } var g3 = gambarHero(); if (g3.length >= 8) { UI.toast('Maksimal 8 foto.', 'bad'); return; } g3.push(u.trim()); aturGambarHero(g3); }); return; }
  if (e.target.closest('[data-hero-bawaan]')) { var f = $('[data-form-hero]'); $('[name=HERO_WARNA_1]', f).value = '#00150C'; $('[name=HERO_WARNA_2]', f).value = '#012114'; $$('input[type=range]', f).forEach(function (r) { if (r.name === 'HERO_ARAH') r.value = 135; if (r.name === 'HERO_OPACITY') r.value = 78; r.dispatchEvent(new Event('input', { bubbles: true })); }); $$('[data-kode-warna]', f).forEach(function (c) { c.textContent = $('[name=' + c.dataset.kodeWarna + ']', f).value; }); pratinjauHero(); return; }
  if (e.target.closest('[data-hapus-logo-app]')) { $('[name=LOGO_APP]').value = ''; pratinjauBrand(); return; }
  var pn = e.target.closest('[data-pilih-nada]'); if (pn && !e.target.closest('[data-dengar-nada]')) { $('[name=MUSIK_NADA]').value = pn.dataset.pilihNada; $$('[data-pilih-nada]').forEach(function (x) { var on = x === pn; x.classList.toggle('on', on); x.style.borderColor = on ? 'var(--lime-primary)' : ''; }); return; }
  var dn = e.target.closest('[data-dengar-nada]'); if (dn) { pratinjauMusik({ MUSIK_SUMBER: 'NADA', MUSIK_NADA: dn.dataset.dengarNada }); return; }
  if (e.target.closest('[data-dengar-berkas]')) { pratinjauMusik({ MUSIK_SUMBER: 'BERKAS' }); return; }
  if (e.target.closest('[data-henti-pratinjau]')) { Musik.pratinjauAktif = false; Musik.henti(); return; }
  var b = e.target.closest('[data-konten-baru]'), u = e.target.closest('[data-konten-ubah]'), x = e.target.closest('[data-konten-hapus]'), tab = hst('konten').tab;
  if (x) UI.konfirmasi('Hapus item ini dari landing page?', { ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('konten.hapus', { tabel: tab, id: x.dataset.kontenHapus }).then(function () { UI.toast('Dihapus.'); try { localStorage.removeItem('df_landing_v1'); } catch (er) { } Router.muatUlang(); }).catch(UI.galat); });
  if (!b && !u) return;
  var r = u ? (Router.ctx.el.rows || []).filter(function (z) { return z.id === u.dataset.kontenUbah; })[0] : { tayang: 'YA', rating: 5 };
  var unggahLabel = tab === 'Portofolio' ? 'Unggah gambar ke Drive' : 'Unggah logo (PNG transparan)';
  var m = UI.modal({ judul: (u ? 'Ubah ' : 'Tambah ') + (tab === 'Logo_Klien' ? 'logo klien' : tab), isi: '<form>' + UI.form(KONTEN_FORM[tab], Object.assign({}, r, { tayang: r.tayang !== 'TIDAK' })) + (tab === 'Portofolio' || tab === 'Logo_Klien' ? '<div class="flex wr mt16"><label class="btn btn-line btn-sm">' + ic('upload') + ' ' + unggahLabel + '<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-unggah-gambar></label>' + (tab === 'Logo_Klien' ? '<span data-pratinjau-logo-kl>' + (urlAman(r.logo) ? '<img src="' + esc(urlAman(r.logo)) + '" alt="" style="height:40px;max-width:160px;object-fit:contain" referrerpolicy="no-referrer">' : '') + '</span>' : '') + '</div><div class="mt16">' + panduanUkuran(tab === 'Portofolio' ? 'porto' : 'logoKlien') + '</div>' : '') + '</form>',
    kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>Simpan</button>' });
  var g = $('[data-unggah-gambar]', m.el); if (g) g.onchange = function (ev) {
    var fl = ev.target.files[0]; if (!fl) return; UI.toast('Mengunggah…', 'warn');
    unggahGambar(fl, tab === 'Portofolio' ? 'porto' : 'logoKlien').then(function (url) {
      if (tab === 'Portofolio') { var i = $('[name=gambar]', m.el); i.value = (i.value ? i.value + ',' : '') + url; }
      else { $('[name=logo]', m.el).value = url; $('[data-pratinjau-logo-kl]', m.el).innerHTML = '<img src="' + esc(url) + '" alt="" style="height:40px;max-width:160px;object-fit:contain" referrerpolicy="no-referrer">'; }
      UI.toast('Gambar diunggah.');
    }).catch(UI.galat);
  };
  $('[data-simpan]', m.el).onclick = function (ev) { var d = UI.bacaForm($('form', m.el)); UI.sibuk(ev.currentTarget, T('konten.simpan', { tabel: tab, id: u ? r.id : '', data: d }).then(function () { m.tutup(); UI.toast('Konten disimpan. Landing diperbarui.'); try { localStorage.removeItem('df_landing_v1'); } catch (er) { } Router.muatUlang(); }).catch(UI.galat)); };
});
document.addEventListener('input', function (e) {
  var r = e.target.closest && e.target.closest('.rentang input[type=range]'); if (r) { var o = r.nextElementSibling; o.textContent = r.value + (o.textContent.replace(/^[\d.]+/, '') || ''); }
  var c = e.target.closest && e.target.closest('input[type=color]'); if (c) { var k = $('[data-kode-warna="' + c.name + '"]'); if (k) k.textContent = c.value; }
  if (e.target.closest && e.target.closest('[data-form-hero]')) pratinjauHero();
  if (e.target.closest && e.target.closest('[data-form-logo-klien]')) pratinjauLogoKlien();
  if (e.target.closest && e.target.closest('[data-form-brand]')) pratinjauBrand();
  if (e.target.name === 'MUSIK_VOLUME' && Musik.pratinjauAktif) Musik.setVolume(Number(e.target.value) / 100);
});
document.addEventListener('change', function (e) {
  var uh = e.target.closest('[data-unggah-hero]');
  if (uh) {
    var files = Array.prototype.slice.call(uh.files || []), g = gambarHero(); if (!files.length) return;
    if (g.length + files.length > 8) { UI.toast('Maksimal 8 foto hero.', 'bad'); return; }
    var lbl = uh.closest('label'); lbl.classList.add('sibuk');
    files.reduce(function (p, f, i) { return p.then(function () { UI.toast('Mengunggah foto ' + (i + 1) + '/' + files.length + '…', 'warn'); return unggahGambar(f, 'hero').then(function (u) { g.push(u); aturGambarHero(g); }); }); }, Promise.resolve())
      .then(function () { UI.toast(files.length + ' foto diunggah. Klik Simpan hero.'); }).catch(UI.galat).then(function () { lbl.classList.remove('sibuk'); });
    return;
  }
  var ul = e.target.closest('[data-unggah-logo-app]'); if (ul && ul.files[0]) { UI.toast('Mengunggah logo…', 'warn'); unggahGambar(ul.files[0], 'logoApp').then(function (u) { $('[name=LOGO_APP]').value = u; pratinjauBrand(); UI.toast('Logo siap — klik Simpan logo & nama.'); }).catch(UI.galat); return; }
  var um = e.target.closest('[data-unggah-musik]'); if (um && um.files[0]) {
    var fm = um.files[0]; if (fm.size > 8 * 1024 * 1024) { UI.toast('Musik maksimal 8 MB. Kompres ke MP3 128 kbps dulu.', 'bad'); return; }
    UI.toast('Mengunggah ' + fm.name + ' (' + ukuranB(fm.size) + ')…', 'warn');
    bacaB64(fm).then(function (b64) { return T('konten.audio', { b64: b64, mime: fm.type || 'audio/mpeg', nama: fm.name.replace(/\.\w+$/, '') }); }).then(function (r) { $('[name=MUSIK_URL]').value = r.url; UI.toast('Musik diunggah. Klik Simpan musik.'); }).catch(UI.galat);
    return;
  }
  if (e.target.closest('[data-form-logo-klien], [data-form-hero], [data-form-brand]') && e.target.type === 'checkbox') { pratinjauLogoKlien(); pratinjauHero(); pratinjauBrand(); }
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form-set]'); if (f) { e.preventDefault(); UI.sibuk($('button[type=submit]', f), T('set.simpan', { nilai: UI.bacaForm(f) }).then(function () { UI.toast('Pengaturan disimpan.'); try { localStorage.removeItem('df_landing_v1'); } catch (er) { } Router.muatUlang(); }).catch(UI.galat)); return; }
  var fs = e.target.closest('[data-form-hero], [data-form-logo-klien], [data-form-brand], [data-form-musik]'); if (!fs) return; e.preventDefault();
  var nilai = bacaSet(fs);
  if (fs.matches('[data-form-hero]') && (nilai.HERO_MODE === 'GAMBAR' || nilai.HERO_MODE === 'SLIDE') && !gambarHero().length) { UI.toast('Unggah minimal satu foto untuk mode ' + (nilai.HERO_MODE === 'GAMBAR' ? 'Satu foto' : 'Slideshow') + '.', 'bad'); return; }
  if (fs.matches('[data-form-hero]') && nilai.HERO_MODE === 'VIDEO' && !ytId(nilai.HERO_VIDEO)) { UI.toast('Isi URL YouTube yang valid untuk mode Video.', 'bad'); return; }
  if (fs.matches('[data-form-musik]') && nilai.MUSIK_SUMBER === 'BERKAS' && !urlAman(nilai.MUSIK_URL)) { UI.toast('Isi URL https berkas musik atau unggah MP3.', 'bad'); return; }
  simpanSet($('button[type=submit]', fs), nilai);
});

/* ================================ LAPORAN ================================ */
var LAP_TAB = [['Invoice', 'Invoice'], ['Proyek', 'Proyek'], ['Klien', 'Klien'], ['Lead', 'Lead'], ['Rilis', 'Rilis'], ['Log_Notifikasi', 'Log notifikasi'], ['Blast_Log', 'Log blast']];
Router.daftar('admin/laporan', {
  judul: 'Laporan & Keuangan', kerangka: 'kartu',
  muat: function () { var h = hst('lap', { tabel: 'Invoice', cari: '', filter: {}, urut: {}, halaman: 1 }); return [['lap.ringkasan', { bulan: 12 }], ['lap.tabel', { tabel: h.tabel, cari: h.cari, filter: h.filter, urut: h.urut, halaman: h.halaman, per: 25 }]]; },
  render: function (ctx) {
    var q = this.muat(), h = hst('lap');
    return Promise.all([Q(q[0][0], q[0][1]), Q(q[1][0], q[1][1])]).then(function (x) {
      if (ctx.basi()) return;
      var d = x[0], t = x[1], f = h.filter || {};
      var kartu = function (judul, isi, tabel) { return '<section class="card"><div class="flex antara"><h3>' + judul + '</h3><button class="btn btn-teks btn-sm" data-toggle-tabel>Lihat tabel</button></div><div class="mt16">' + isi + '</div>' + tabel + '</section>'; };
      ctx.el.innerHTML = kepalaAdmin('chart-column', 'Laporan', 'Laporan & Keuangan') +
        '<div class="grid g-2-1">' + kartu('Pendapatan per bulan (PAID vs UNPAID)', Grafik.tumpuk(d.pendapatan.map(function (b) { return { label: blnLabel(b.bulan), nilai: b }; }), SERI_UANG, function (v, l) { return l ? rp(v) : (v >= 1e6 ? (v / 1e6) + 'jt' : v); }), Grafik.tabel(['Bulan', 'PAID', 'UNPAID'], d.pendapatan.map(function (b) { return [b.bulan, rp(b.paid), rp(b.unpaid)]; }))) +
        kartu('Status proyek per tahap', Grafik.donat(grupTahap(d.tahap)), Grafik.tabel(['Tahap', 'Jumlah'], d.tahap.map(function (s) { return [s.tahap, s.n]; }))) + '</div>' +
        '<div class="g3 mt16">' + kartu('Funnel lead → klien → proyek selesai', Grafik.horizontal(d.funnel, '#5D911D'), Grafik.tabel(['Tahap', 'Jumlah'], d.funnel.map(function (s) { return [s.label, s.n]; }))) +
        kartu('Umur piutang', Grafik.horizontal(d.aging.map(function (a) { return { label: a.label, n: a.nominal, sub: a.n + ' invoice' }; }), '#012114', rpRingkas), Grafik.tabel(['Umur', 'Invoice', 'Nominal'], d.aging.map(function (a) { return [a.label, a.n, rp(a.nominal)]; }))) +
        kartu('Klien baru per bulan & sumber', Grafik.garis(d.klienBaru.map(function (b) { return { label: blnLabel(b.bulan), mandiri: b.mandiri, admin: b.admin }; }), [{ k: 'mandiri', label: 'Daftar mandiri', warna: '#8CC42C' }, { k: 'admin', label: 'Ditambah admin', warna: '#012114' }]), Grafik.tabel(['Bulan', 'Mandiri', 'Admin'], d.klienBaru.map(function (b) { return [b.bulan, b.mandiri, b.admin]; }))) + '</div>' +
        '<section class="card mt24"><div class="flex antara wr"><h3>Tabel data</h3><div class="flex wr"><button class="btn btn-line btn-sm" data-ekspor="xlsx">' + ic('download') + ' Unduh Excel (.xlsx)</button><button class="btn btn-line btn-sm" data-ekspor="pdf">' + ic('file-text') + ' Unduh PDF</button></div></div>' +
        '<div class="flex wr mt16">' + LAP_TAB.map(function (z) { return '<button class="chip' + (h.tabel === z[0] ? ' on' : '') + '" data-lap-tabel="' + z[0] + '">' + z[1] + '</button>'; }).join('') + '</div>' +
        '<form class="flex wr mt16" data-form-lap><div class="in-ikon" style="min-width:200px;flex:1">' + ic('search') + '<input class="in" name="cari" type="search" placeholder="Cari teks…" value="' + esc(h.cari) + '"></div><input class="in" style="width:auto" name="status" placeholder="Status" value="' + esc(f.status || '') + '">' +
        (h.tabel === 'Invoice' ? '<select class="in" name="termin" style="width:auto"><option value="">Semua termin</option>' + ['DP', 'PELUNASAN', 'LAINNYA'].map(function (s) { return '<option' + (f.termin === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' : '') + (h.tabel === 'Proyek' ? '<select class="in" name="metode" style="width:auto"><option value="">Semua metode</option><option' + (f.metode === 'MANDIRI' ? ' selected' : '') + '>MANDIRI</option><option' + (f.metode === 'DIBANTU' ? ' selected' : '') + '>DIBANTU</option></select>' : '') +
        '<input class="in" type="date" name="dari" style="width:auto" value="' + esc(f.dari || '') + '" title="Dari tanggal"><input class="in" type="date" name="sampai" style="width:auto" value="' + esc(f.sampai || '') + '" title="Sampai tanggal"><button class="btn btn-dark btn-sm" type="submit">' + ic('filter') + ' Terapkan</button></form>' +
        '<div class="mt16"><div class="tbl-wrap"><table class="tbl"><thead><tr>' + t.kolom.map(function (k) { return '<th><button data-urut="' + k.k + '">' + esc(k.label) + (h.urut.kol === k.k ? (h.urut.arah === 'asc' ? ' ↑' : ' ↓') : '') + '</button></th>'; }).join('') + '</tr></thead><tbody>' +
        (t.rows.length ? t.rows.map(function (r) { return '<tr>' + t.kolom.map(function (k) { var v = r[k.k]; return '<td>' + (k.tipe === 'uang' ? rp(v) : k.tipe === 'tgl' ? (v ? tgl(v) : '-') : /status/.test(k.k) ? badge(v) : esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + t.kolom.length + '">' + UI.kosong('Tidak ada data untuk filter ini') + '</td></tr>') + '</tbody></table></div>' + UI.halaman(t.total, t.halaman, t.per) + '</div></section>';
    });
  }
});
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-lap-tabel]'); if (t) { var h = hst('lap'); h.tabel = t.dataset.lapTabel; h.filter = {}; h.urut = {}; h.halaman = 1; Router.renderUlang(true); return; }
  var u = e.target.closest('[data-urut]'); if (u && Router.ctx && Router.ctx.id === 'admin/laporan') { var h2 = hst('lap'); h2.urut = { kol: u.dataset.urut, arah: h2.urut.kol === u.dataset.urut && h2.urut.arah === 'desc' ? 'asc' : 'desc' }; Router.renderUlang(true); return; }
  var x = e.target.closest('[data-ekspor]'); if (x) { var h3 = hst('lap'); UI.sibuk(x, T('lap.ekspor', { tabel: h3.tabel, cari: h3.cari, filter: h3.filter, urut: h3.urut, format: x.dataset.ekspor }).then(function (f) { unduhB64(f.b64, f.nama, f.mime); UI.toast(f.baris + ' baris diekspor.'); }).catch(UI.galat)); }
});
document.addEventListener('submit', function (e) { var f = e.target.closest('[data-form-lap]'); if (!f) return; e.preventDefault(); var d = UI.bacaForm(f), h = hst('lap'); h.cari = d.cari; delete d.cari; Object.keys(d).forEach(function (k) { if (!d[k]) delete d[k]; }); h.filter = d; h.halaman = 1; Router.renderUlang(true); });

/* ================================ PENGATURAN ================================ */
Router.daftar('admin/pengaturan', {
  judul: 'Pengaturan', kerangka: 'tabel',
  muat: function () { var t = hst('set', { tab: 'umum' }).tab; return t === 'template' ? [['de.list', {}], ['de.ttd', {}]] : t === 'sistem' ? [['sistem.status', {}]] : t === 'ai' ? [['ai.list', {}], ['ai.katalog', {}]] : t === 'migrasi' ? [] : [['set.list', {}]]; },
  render: function (ctx) {
    var h = hst('set', { tab: 'umum' }); if (ctx.q.tab && !ctx.segar) h.tab = ctx.q.tab;
    var dasar = kepalaAdmin('settings', 'Pengaturan', 'Pengaturan Sistem') + tabsHtml([['umum', 'Umum & invoice', 'building-2'], ['keamanan', 'Keamanan & admin', 'shield-check'], ['template', 'Template invoice', 'file-text'], ['ai', 'Penyedia AI', 'sparkles'], ['migrasi', 'Migrasi data', 'database'], ['sistem', 'Sistem', 'server']], h.tab, 'tab-set');
    if (h.tab === 'ai') { ctx.el.innerHTML = dasar + '<div id="panelAi"></div>'; ctx.nanti.push(function () { Modul.butuh('ai-setup').then(function () { AiSetup.pasang($('#panelAi'), { api: function (a, d) { var gagal = function (er) { return { success: false, message: er.message }; };
      if (a === 'ai.list' || a === 'ai.katalog') return Q(a, d || {}, { tunggu: true }).then(function (x) { return { success: true, data: x }; }, gagal);   // tampil seketika dari cache; wajib segar setelah simpan
      return API.panggil(a, d, { lengkap: true }).catch(gagal); }, toast: function (p, j) { UI.toast(p, j === 'bad' ? 'bad' : j === 'warn' ? 'warn' : ''); }, konfirmasi: function (html, o) { return UI.konfirmasi(html, { ok: (o && o.ok) || 'Ya', bahaya: o && o.bahaya }); }, ikon: function (n) { return ic({ naik: 'arrow-up', turun: 'arrow-down', uji: 'zap', ubah: 'pencil', hapus: 'trash-2', tambah: 'plus', muat: 'refresh-cw', tautan: 'external-link', info: 'info' }[n], 'sm'); } }); }).catch(UI.galat); }); return; }
    if (h.tab === 'migrasi') { ctx.el.innerHTML = dasar + halamanMigrasi(); return; }
    if (h.tab === 'template') return Promise.all([Q('de.list', {}), Q('de.ttd', {})]).then(function (hasil) {
      var rows = hasil[0], ttd = hasil[1];
      if (ctx.basi()) return; var t = rows.filter(function (r) { return r.kode === 'INVOICE'; })[0] || { bidang: [] };
      ctx.el.innerHTML = dasar + panelTtd(ttd, ttd.template) + '<div class="grid g-1-1 mt24" style="align-items:start"><section class="card stack"><h3>Template invoice (Google Docs)</h3><p class="muted" style="font-size:13.5px">Desain sendiri invoice di Google Docs memakai placeholder <code class="mono">{{KUNCI}}</code>. Master tidak pernah diubah: sistem menyalin → mengisi → mengekspor PDF.</p>' +
        (t.url ? '<a class="btn btn-line btn-sm" href="' + esc(t.url) + '" target="_blank" rel="noopener">' + ic('external-link') + ' Buka template aktif (v' + t.versi + ')</a>' : '<span class="galat">Template belum dipasang.</span>') +
        '<form class="flex wr" data-form-pindai><input class="in grow" name="url" placeholder="URL Google Docs template baru (kosongkan = pindai ulang template aktif)"><button class="btn btn-dark btn-sm" type="submit">' + ic('search') + ' Pindai placeholder</button></form>' +
        '<div class="flex wr"><button class="btn btn-lime btn-sm" data-de-contoh>' + ic('eye') + ' Pratinjau PDF</button><button class="btn btn-line btn-sm" data-de-bawaan>' + ic('refresh-cw') + ' Buat ulang template bawaan</button></div>' +
        '<h4 class="mt8">Kolom isian kustom (tampil di form Buat Invoice)</h4>' + (t.bidang.length ? '<div class="stack" data-bidang-de>' + t.bidang.map(function (b) { return '<div class="g2" data-kunci="' + esc(b.kunci) + '" style="border:1px solid #EEF0EE;border-radius:12px;padding:12px"><b class="mono" style="grid-column:1/-1;font-size:12.5px">{{' + esc(b.kunci) + '}}</b>' + UI.bidang({ k: 'label', label: 'Label' }, b.label) + UI.bidang({ k: 'tipe', label: 'Tipe', tipe: 'pilih', opsi: ['teks', 'area', 'angka', 'tanggal', 'pilihan'] }, b.tipe) + UI.bidang({ k: 'bantu', label: 'Teks bantu' }, b.bantu) + UI.bidang({ k: 'opsi', label: 'Opsi (untuk pilihan, pisah koma)' }, (b.opsi || []).join(', ')) + UI.bidang({ k: 'wajib', label: 'Wajib diisi', tipe: 'cek' }, b.wajib) + '</div>'; }).join('') + '<button class="btn btn-dark btn-sm" data-simpan-bidang>Simpan setelan kolom</button></div>' : '<p class="muted" style="font-size:13px">Template hanya memakai kolom otomatis. Tambahkan placeholder baru (mis. <code class="mono">{{NO_PO}}</code>) lalu pindai ulang.</p>') + '</section>' +
        '<section class="card"><h3>Kolom otomatis (diisi server)</h3><div class="flex wr mt16">' + ['NO_INVOICE', 'TANGGAL', 'JATUH_TEMPO|tanggal', 'TERMIN', 'STATUS', 'NOMINAL|rupiah', 'NOMINAL|terbilang:rupiah', 'DESKRIPSI', 'CATATAN|bawaan:-', 'NAMA_KLIEN', 'JABATAN_KLIEN', 'NAMA_BISNIS', 'EMAIL_KLIEN', 'HP_KLIEN', 'NAMA_PROYEK', 'PAKET', 'NILAI_KONTRAK|rupiah', 'REKENING', 'INSTITUSI_NAMA', 'INSTITUSI_ALAMAT', 'INSTITUSI_EMAIL', 'INSTITUSI_WA', 'KODE_VERIFIKASI', 'URL_VERIFIKASI', '#ITEM', 'ITEM.NO', 'ITEM.URAIAN', 'ITEM.JUMLAH|rupiah', 'TTD_NAMA', 'TTD_JABATAN', 'TTD_KOTA', 'TTD_TANGGAL', 'TTD_TEMPAT_TANGGAL', 'TTD_KETERANGAN'].map(function (k) { return '<code class="badge b-abu mono" style="text-transform:none">{{' + k + '}}</code>'; }).join('') + '</div>' +
        '<h4 class="mt24">Gambar (v1.2)</h4><div class="flex wr mt8">' + ['LOGO', 'QR_TTD', 'TTD_SPESIMEN', 'LOGO|lebar:150', 'QR_TTD|lebar:90'].map(function (k) { return '<code class="badge b-lime mono" style="text-transform:none">{{' + k + '}}</code>'; }).join('') + '</div>' +
        '<p class="muted mt8" style="font-size:12.5px">Penanda gambar diganti logo, QR tanda tangan elektronik, dan gambar tanda tangan. Satuan lebar/tinggi: pt. Taruh di paragraf sendiri agar rapi.</p>' +
        '<h4 class="mt24">Pengubah</h4><p class="muted" style="font-size:13px"><code class="mono">kapital · judul · kecil · rupiah · ribuan · terbilang[:rupiah] · tanggal[:dd/MM/yyyy] · bawaan:teks</code>. Baris tabel berisi <code class="mono">{{#ITEM}}</code> digandakan per item. Gaya teks (huruf, tebal, warna) mengikuti placeholder di template.</p></section></div>';
    });
    if (h.tab === 'sistem') return Promise.all([Q('sistem.status', {}), Q('sistem.log', {})]).then(function (x) {
      if (ctx.basi()) return; var s = x[0];
      ctx.el.innerHTML = dasar + '<div class="g4">' + [['Versi backend', s.versi, 'server'], ['Kuota email sisa', s.kuotaEmail, 'mail'], ['Pemicu aktif', s.pemicu.length, 'timer'], ['Versi frontend', VERSI, 'monitor']].map(function (k) { return '<div class="kpi"><span class="eyebrow">' + k[0] + '</span><div class="angka">' + esc(k[1]) + '</div><span class="ikon-bulat">' + ic(k[2]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="grid g-1-1 mt24" style="align-items:start"><section class="card stack"><h3>Tindakan sistem</h3><div class="flex wr"><button class="btn btn-line btn-sm" data-sistem="sistem.bersihkanCache">' + ic('refresh-cw') + ' Bersihkan cache</button><button class="btn btn-line btn-sm" data-sistem="sistem.pasangTrigger">' + ic('timer') + ' Pasang ulang pemicu</button><button class="btn btn-line btn-sm" data-sistem="sistem.cadangan">' + ic('archive') + ' Cadangkan sekarang</button></div>' +
        '<p class="muted" style="font-size:13px">Pemicu: ' + (s.pemicu.join(', ') || '<span class="galat">belum ada</span>') + '. Edit langsung di Google Sheets terlihat di aplikasi setelah ≤ 1 jam atau setelah "Bersihkan cache".</p><div class="flex wr"><a class="btn btn-line btn-sm" href="' + esc(s.spreadsheet) + '" target="_blank" rel="noopener">' + ic('database') + ' Spreadsheet</a><a class="btn btn-line btn-sm" href="' + esc(s.folder) + '" target="_blank" rel="noopener">' + ic('folder') + ' Folder Drive</a></div>' +
        '<h4 class="mt8">Jumlah baris per tab</h4><div class="g2" style="font-size:13px">' + s.tab.map(function (t) { return '<span class="flex antara"><span class="muted">' + esc(t.tab) + '</span><b>' + t.baris + '</b></span>'; }).join('') + '</div></section>' +
        '<section class="card"><h3>Log aktivitas</h3><div class="stack mt16" style="max-height:520px;overflow:auto">' + x[1].map(function (l) { return '<div style="font-size:12.5px;border-bottom:1px solid #EEF0EE;padding-bottom:6px"><b>' + esc(l.aksi) + '</b> <span class="muted">· ' + tglJam(l.waktu) + ' · ' + esc(l.oleh) + '</span><div class="muted">' + esc(l.objek) + (l.detail ? ' — ' + esc(potong(l.detail, 140)) : '') + '</div></div>'; }).join('') + '</div></section></div>';
    });
    return Q('set.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var nilai = d.pengaturan.reduce(function (o, s) { o[s.kunci] = s.nilai; return o; }, {});
      if (h.tab === 'keamanan') {
        var cid = d.rahasia.filter(function (r) { return r.kunci === 'GOOGLE_CLIENT_ID'; })[0] || {};
        ctx.el.innerHTML = dasar + (Sesi.me && Sesi.me.darurat ? '<div class="card mb16" style="border:1px solid var(--lime-primary)">' + ic('triangle-alert', 'hijau') + ' Anda masuk dengan <b>akses darurat</b>. Segera ganti sandi darurat dan pastikan email admin benar.</div>' : '') +
          '<div class="grid g-1-1" style="align-items:start"><section class="card stack"><h3>Email admin (whitelist)</h3><p class="muted" style="font-size:13px">Hanya email ini yang bisa masuk sebagai Super Admin (Google Sign-In atau kode email). Disimpan di Script Properties.</p><textarea class="in mono" rows="4" data-admin-emails>' + esc(d.admin.join('\n')) + '</textarea><button class="btn btn-dark btn-sm" data-simpan-admin>Simpan daftar admin</button></section>' +
          '<section class="card stack"><h3>Login Google untuk admin</h3><p class="muted" style="font-size:13px">Buat OAuth Client ID (Web application) di Google Cloud Console, tambahkan alamat frontend Anda di <b>Authorized JavaScript origins</b>, lalu tempel di sini.</p><input class="in mono" data-cid placeholder="1234567890-abc.apps.googleusercontent.com" value="' + esc(cid.samar || '') + '"><div class="flex wr"><button class="btn btn-dark btn-sm" data-simpan-cid>Simpan Client ID</button>' + (cid.ada ? '<button class="btn btn-line btn-sm" data-hapus-cid>Hapus</button>' : '') + '</div><p class="muted" style="font-size:12.5px">Origin saat ini: <code class="mono">' + esc(location.origin) + '</code></p></section>' +
          '<section class="card stack"><h3>Sandi akses darurat</h3><p class="muted" style="font-size:13px">Dipakai bila login email/Google bermasalah (halaman <code class="mono">#/darurat</code>, tidak ditautkan publik). Minimal 12 karakter, huruf + angka.</p><input class="in" type="password" autocomplete="new-password" data-sandi-baru placeholder="Sandi darurat baru"><button class="btn btn-dark btn-sm" data-ganti-darurat>Ganti sandi darurat</button></section>' +
          '<section class="card stack"><h3>Kebijakan sesi</h3><div class="stack" style="font-size:13.5px">' + [['Batas sesi', '12 jam (lalu login ulang)'], ['Idle', '30 menit tanpa aktivitas, peringatan 5 menit sebelumnya'], ['Token', '256-bit acak, hanya hash SHA-256 disimpan'], ['OTP', '6 digit · 10 menit · 5× salah · 3 permintaan/15 menit'], ['Magic link', '15 menit, sekali pakai']].map(function (x) { return '<span class="flex antara"><span class="muted">' + x[0] + '</span><b>' + x[1] + '</b></span>'; }).join('') + '</div><button class="btn btn-line btn-sm" data-aksi="akhiri-lain">' + ic('log-out') + ' Akhiri sesi saya di perangkat lain</button></section></div>';
        return;
      }
      var grup = [['Studio & kontak', ['NAMA_STUDIO', 'EMAIL_KONTAK', 'WA_KONTAK', 'ALAMAT', 'APP_URL']], ['Invoice & pembayaran', ['REKENING', 'INVOICE_PREFIX', 'INVOICE_PENGINGAT_HARI']], ['Pengingat & retensi', ['MAINTENANCE_PENGINGAT_HARI', 'EMAIL_CADANGAN_KUOTA', 'CADANGAN_SIMPAN']]];
      var ket = {}; d.pengaturan.forEach(function (s) { ket[s.kunci] = s.keterangan; });
      ctx.el.innerHTML = dasar + '<form data-form-set>' + grup.map(function (g) { return '<section class="card mb16"><h3 class="mb16">' + g[0] + '</h3>' + UI.form(g[1].map(function (k) { return { k: k, label: ket[k] || k, tipe: /HARI|KUOTA|SIMPAN/.test(k) ? 'angka' : 'teks', lebar: k === 'REKENING' ? 'penuh' : '' }; }), nilai) + '</section>'; }).join('') + '<button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan Pengaturan</button></form>';
    });
  }
});
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-tab-set]'); if (t) { hst('set').tab = t.dataset.tabSet; history.replaceState(null, '', '#/admin/pengaturan'); Router.renderUlang(true); return; }
  var b;
  if ((b = e.target.closest('[data-simpan-admin]'))) UI.sibuk(b, T('admin.simpan', { emails: $('[data-admin-emails]').value.split(/[\s,;]+/).filter(Boolean) }).then(function (l) { UI.toast('Daftar admin disimpan (' + l.length + ').'); }).catch(UI.galat));
  if ((b = e.target.closest('[data-simpan-cid]'))) UI.sibuk(b, T('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: $('[data-cid]').value.trim() }).then(function () { UI.toast('Client ID tersimpan. Tombol Google tampil di halaman masuk.'); try { localStorage.removeItem('df_landing_v1'); } catch (er) { } }).catch(UI.galat));
  if ((b = e.target.closest('[data-hapus-cid]'))) T('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: '__HAPUS__' }).then(function () { UI.toast('Client ID dihapus.'); Router.muatUlang(); }).catch(UI.galat);
  if ((b = e.target.closest('[data-ganti-darurat]'))) UI.sibuk(b, T('darurat.ganti', { sandiBaru: $('[data-sandi-baru]').value }).then(function () { $('[data-sandi-baru]').value = ''; UI.toast('Sandi darurat diganti. Simpan di tempat aman.'); }).catch(UI.galat));
  if ((b = e.target.closest('[data-sistem]'))) UI.sibuk(b, T(b.dataset.sistem, {}).then(function (r) { UI.toast(b.dataset.sistem === 'sistem.cadangan' ? 'Cadangan spreadsheet dibuat.' : 'Selesai.'); if (b.dataset.sistem === 'sistem.bersihkanCache') Data.hapusSemua(); Router.muatUlang(); }).catch(UI.galat));
  if ((b = e.target.closest('[data-de-contoh]'))) UI.sibuk(b, T('de.contoh', { kode: 'INVOICE' }).then(function (f) { unduhB64(f.b64, f.nama, f.mime); }).catch(UI.galat));
  if ((b = e.target.closest('[data-de-bawaan]'))) UI.konfirmasi('Buat ulang template invoice bawaan? Template lama tetap ada di Drive, namun tidak dipakai lagi.', { ok: 'Buat ulang' }).then(function (y) { if (y) T('de.bawaan', {}).then(function () { UI.toast('Template bawaan dibuat ulang.'); Router.muatUlang(); }).catch(UI.galat); });
  if ((b = e.target.closest('[data-simpan-bidang]'))) { var bidang = $$('[data-bidang-de] [data-kunci]').map(function (r) { var d = UI.bacaForm(r); d.kunci = r.dataset.kunci; d.opsi = String(d.opsi || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); return d; }); UI.sibuk(b, T('de.bidang', { kode: 'INVOICE', bidang: bidang }).then(function () { UI.toast('Setelan kolom disimpan.'); }).catch(UI.galat)); }
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest('[data-form-pindai]'); if (f) { e.preventDefault(); UI.sibuk($('button', f), T('de.pindai', { kode: 'INVOICE', url: UI.bacaForm(f).url }, { lengkap: true }).then(function (r) { UI.toast(r.message); Router.muatUlang(); }).catch(UI.galat)); }
  var m = e.target.closest('[data-form-migrasi]'); if (m) { e.preventDefault(); jalankanMigrasi(m, e.submitter && e.submitter.dataset.nyata === '1'); }
});
function halamanMigrasi() {
  return '<section class="card"><h3>Migrasi data dari app lama</h3><p class="muted" style="font-size:13.5px">Spreadsheet app lama hanya <b>dibaca</b>. Data dicocokkan per nama kolom dan kunci alami (email klien, ID proyek, nomor invoice) sehingga aman dijalankan berulang (delta sync). Gunakan akun Google yang sama agar berkas Drive lama tetap terbaca.</p>' +
    '<form class="stack mt16" data-form-migrasi>' + UI.bidang({ k: 'sumber', label: 'URL / ID spreadsheet app lama', wajib: true, ph: 'https://docs.google.com/spreadsheets/d/…' }) + '<div class="field"><label>Data yang diimpor</label><div class="flex wr">' +
    ['Klien', 'Proyek', 'Riwayat_Tahap', 'Revisi', 'Tiket_Upgrade', 'Invoice', 'Rilis', 'Instalasi', 'Modul_Tutorial', 'Lead', 'Portofolio', 'Testimoni', 'Layanan', 'Pengaturan'].map(function (t) { return '<label class="cek"><input type="checkbox" name="t_' + t + '"' + (['Klien', 'Proyek', 'Invoice', 'Rilis', 'Lead'].indexOf(t) > -1 ? ' checked' : '') + '> ' + t.replace(/_/g, ' ') + '</label>'; }).join('') + '</div></div>' +
    UI.bidang({ k: 'timpa', label: 'Timpa data yang sudah ada (default: hanya tambah data baru)', tipe: 'cek' }) +
    '<div class="flex wr"><button class="btn btn-line" type="submit" data-nyata="0">' + ic('search') + ' Pindai (dry-run)</button><button class="btn btn-lime" type="submit" data-nyata="1">' + ic('database') + ' Jalankan impor</button></div></form><div data-hasil-migrasi class="mt16"></div></section>';
}
function jalankanMigrasi(f, nyata) {
  var d = UI.bacaForm(f), tabel = Object.keys(d).filter(function (k) { return k.indexOf('t_') === 0 && d[k]; }).map(function (k) { return k.slice(2); });
  var jalan = function () {
    UI.sibuk($('[data-nyata="' + (nyata ? 1 : 0) + '"]', f), T(nyata ? 'migrasi.jalankan' : 'migrasi.pindai', { sumber: d.sumber, tabel: tabel, timpa: d.timpa }).then(function (r) {
      $('[data-hasil-migrasi]').innerHTML = '<b>' + (r.dryRun ? 'Hasil pindai (belum ada yang ditulis)' : 'Impor selesai') + ' · sumber: ' + esc(r.sumber.nama) + '</b>' + UI.tabel([{ label: 'Data', k: 't' }, { label: 'Di app lama', f: function (x) { return x.ada ? x.sumber : 'tab tidak ada'; } }, { label: 'Ditambah', k: 'ditambah' }, { label: 'Diperbarui', k: 'diperbarui' }, { label: 'Dilewati', k: 'dilewati' }],
        Object.keys(r.laporan).map(function (k) { return Object.assign({ t: k }, r.laporan[k]); })) + (r.peringatan.length ? '<div class="stack mt16">' + r.peringatan.map(function (p) { return '<span class="muted" style="font-size:13px">' + ic('info', 'sm') + ' ' + esc(p) + '</span>'; }).join('') + '</div>' : '');
      if (!r.dryRun) { Data.hapusSemua(); UI.toast('Impor selesai. Jalankan sekali lagi tepat sebelum pindah (delta sync).'); }
    }).catch(UI.galat));
  };
  if (nyata) UI.konfirmasi('Jalankan impor sungguhan? Data baru akan ditulis ke database app ini (app lama tidak diubah).', { ok: 'Jalankan impor' }).then(function (y) { if (y) jalan(); }); else jalan();
}

/* ================================ PENGGUNA & TIM (v1.1, khusus Super Admin) ================================ */
Router.daftar('admin/pengguna', {
  judul: 'Pengguna & Tim', kerangka: 'tabel',
  muat: function () { return [['pengguna.list', {}]]; },
  render: function (ctx) {
    return Q('pengguna.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var aktif = d.tim.filter(function (t) { return t.status === 'AKTIF'; }).length;
      ctx.el.innerHTML = kepalaAdmin('user-cog', 'Pengguna', 'Pengguna & Tim', '<button class="btn btn-lime btn-sm" data-tim-baru>' + ic('user-plus') + ' Tambah Anggota Tim</button>') +
        '<div class="grid g-2-1" style="align-items:start"><div>' +
        '<div class="g3 mb16">' + [['Anggota tim', d.tim.length, 'users-round'], ['Aktif', aktif, 'user-check'], ['Super Admin', d.superAdmin.length, 'shield-check']].map(function (k) { return '<div class="kpi"><span class="eyebrow">' + k[0] + '</span><div class="angka">' + k[1] + '</div><span class="ikon-bulat">' + ic(k[2]) + '</span></div>'; }).join('') + '</div>' +
        UI.tabel([{ label: 'Anggota', f: function (t) { return '<div class="flex">' + avatar(t.nama) + '<div><b>' + esc(t.nama) + '</b><div class="kecil" style="overflow-wrap:anywhere">' + esc(t.email) + (t.no_hp ? ' · ' + esc(t.no_hp) : '') + '</div></div></div>'; } },
          { label: 'Peran', f: function () { return '<span class="badge b-mint">tim</span>'; } },
          { label: 'Status', f: function (t) { return t.status === 'AKTIF' ? '<span class="badge b-hijau">aktif</span>' : '<span class="badge b-abu">nonaktif</span>'; } },
          { label: 'Terakhir masuk', f: function (t) { return '<span class="kecil">' + (t.terakhir ? relatif(t.terakhir) : 'belum pernah') + (t.sesi ? ' · ' + t.sesi + ' sesi aktif' : '') + '</span>'; } },
          { label: '', kelas: 'aksi', f: function (t) { return '<button class="btn btn-line btn-xs" data-tim-ubah="' + esc(t.id) + '" title="Ubah">' + ic('pencil') + '</button> <button class="btn btn-line btn-xs" data-tim-status="' + esc(t.id) + '" data-ke="' + (t.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF') + '" title="' + (t.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan') + '">' + ic(t.status === 'AKTIF' ? 'user-x' : 'user-check') + '</button> <button class="btn btn-line btn-xs" data-tim-hapus="' + esc(t.id) + '" title="Hapus">' + ic('trash-2') + '</button>'; } }],
          d.tim, { kosong: 'Belum ada anggota tim', kosongSub: 'Tambahkan staf yang membantu mengelola klien, proyek, dan tagihan.', kunci: 'id' }) + '</div>' +
        '<aside class="stack"><section class="card"><h3>Hak akses Tim</h3><ul class="stack mt16" style="list-style:none;padding:0;font-size:13.5px">' +
        [['circle-check', 'Ringkasan, Klien, Proyek & Kanban, Invoice & verifikasi bukti, Release Vault, Instalasi', 1], ['circle-check', 'Lead & CRM, Blast (kirim), Konten Landing, Laporan & unduh', 1],
          ['circle-x', 'Pengaturan (umum, rekening, template invoice, AI, migrasi, sistem)', 0], ['circle-x', 'Keamanan: email admin, Client ID Google, sandi darurat, token WhatsApp', 0], ['circle-x', 'Menu Pengguna & Tim', 0]]
          .map(function (x) { return '<li class="flex atas">' + ic(x[0], x[2] ? 'hijau' : 'galat') + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
        '<p class="muted mt16" style="font-size:12.5px">Batasan diperiksa di server, bukan hanya disembunyikan dari menu. Tim masuk lewat <b>Masuk Portal</b> dengan email masing-masing (kode 6 digit / Google), tanpa kata sandi.</p></section>' +
        '<section class="card"><h3>Super Admin</h3><div class="stack mt16">' + d.superAdmin.map(function (e) { return '<div class="flex" style="font-size:13.5px">' + ic('shield-check', 'hijau') + '<span style="overflow-wrap:anywhere">' + esc(e) + '</span></div>'; }).join('') + '</div><a class="btn btn-teks btn-sm mt16" href="#/admin/pengaturan?tab=keamanan">Atur di Keamanan ' + ic('arrow-right') + '</a></section></aside></div>';
      ctx.el.tim = d.tim;
    });
  }
});
function formTim(t) {
  t = t || {};
  var m = UI.modal({ judul: t.id ? 'Ubah anggota tim' : 'Tambah anggota tim', isi: '<form class="stack">' + UI.bidang({ k: 'nama', label: 'Nama lengkap', wajib: true }, t.nama) + UI.bidang({ k: 'email', label: 'Email (untuk masuk)', tipe: 'email', wajib: true, ph: 'nama@studio.id' }, t.email) +
    UI.bidang({ k: 'no_hp', label: 'Nomor WhatsApp (opsional)', tipe: 'hp' }, String(t.no_hp || '').replace(/^\+62/, '0')) + UI.bidang({ k: 'catatan', label: 'Catatan (mis. bagian keuangan)' }, t.catatan) +
    (t.id ? '' : UI.bidang({ k: 'undang', label: 'Kirim email undangan berisi tautan masuk', tipe: 'cek' }, true)) + '</form>',
    kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>' + ic('check') + ' Simpan</button>' });
  $('[data-simpan]', m.el).onclick = function (e) { var f = $('form', m.el), d = UI.bacaForm(f); if (t.id) d.id = t.id; UI.tandaiGalat(f); UI.sibuk(e.currentTarget, T('pengguna.simpan', d).then(function (r) { m.tutup(); UI.toast(r && r.undangan ? 'Anggota tim ditambahkan & undangan terkirim.' : 'Tersimpan.'); Router.muatUlang(); }).catch(function (er) { UI.tandaiGalat(f, er); UI.galat(er); })); };
}
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-tim-baru]')) { formTim(); return; }
  var u = e.target.closest('[data-tim-ubah]'); if (u) { formTim((Router.ctx.el.tim || []).filter(function (t) { return t.id === u.dataset.timUbah; })[0]); return; }
  var s = e.target.closest('[data-tim-status]'); if (s) { var non = s.dataset.ke === 'NONAKTIF'; UI.konfirmasi(non ? 'Nonaktifkan akun ini? Semua sesinya langsung diakhiri dan ia tidak bisa masuk sampai diaktifkan lagi.' : 'Aktifkan kembali akun ini?', { ok: non ? 'Nonaktifkan' : 'Aktifkan', bahaya: non }).then(function (y) { if (y) T('pengguna.status', { id: s.dataset.timStatus, status: s.dataset.ke }).then(function (r) { UI.toast(r && r.sesiDicabut ? 'Dinonaktifkan · ' + r.sesiDicabut + ' sesi diakhiri.' : 'Status diperbarui.'); Router.muatUlang(); }).catch(UI.galat); }); return; }
  var h = e.target.closest('[data-tim-hapus]'); if (h) UI.konfirmasi('Hapus akun tim ini secara permanen? Riwayat aktivitasnya di log tetap tersimpan.', { ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('pengguna.hapus', { id: h.dataset.timHapus }).then(function () { UI.toast('Akun tim dihapus.'); Router.muatUlang(); }).catch(UI.galat); });
});
