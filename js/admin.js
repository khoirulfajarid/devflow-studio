/* =====================================================================
   admin.js — Dashboard Admin (1/2): ringkasan + grafik, klien (tambah manual, impor CSV, persetujuan,
   akhiri sesi), pipeline kanban + laci detail proyek, invoice (buat, approve/tolak, bukti), release vault
   (unggah resumable langsung ke Drive), instalasi & modul tutorial. Grafik SVG tanpa pustaka.
   ===================================================================== */
function kepalaAdmin(ikon, remah, judul, aksi) { return '<div class="kepala-hal"><span class="ikon-kotak">' + ic(ikon) + '</span><div><div class="remah">Sistem agensi › <b>' + esc(remah) + '</b></div><h1>' + esc(judul) + '</h1></div>' + (aksi ? '<div class="aksi">' + aksi + '</div>' : '') + '</div>'; }
/** State per halaman (filter, tab, halaman). Nilai bawaan selalu dilengkapi, apa pun urutan pemanggilannya. */
function hst(id, def) { var h = HST[id] = HST[id] || {}; if (def) Object.keys(def).forEach(function (k) { if (h[k] === undefined) h[k] = def[k]; }); return h; }
var TAHAP_GRUP = [['Onboarding', ['Onboarding'], '#012114'], ['Pengerjaan v1', ['Pengerjaan v1'], '#9ED736'], ['Revisi & Testing', ['Revisi 1', 'Revisi 2', 'Revisi 3', 'Meeting Review'], '#5D911D'], ['Finalisasi & Serah Terima', ['Finalisasi'], '#B7C4BD'], ['Maintenance', ['Maintenance'], '#34453F']];

/* ================================ GRAFIK (SVG) ================================ */
var Grafik = {
  /* Batang bertumpuk: data [{label, nilai:{k:n}}], seri [{k,label,warna}] — celah 2px antarsegmen, ujung membulat 4px. */
  tumpuk: function (data, seri, fmt) {
    var W = 560, H = 230, kiri = 52, bawah = 26, atas = 10, maks = Math.max.apply(null, data.map(function (d) { return seri.reduce(function (s, x) { return s + (d.nilai[x.k] || 0); }, 0); }).concat([1]));
    var skala = Grafik.skala(maks), lebar = (W - kiri) / data.length, bw = Math.min(34, lebar * .5), h = H - bawah - atas, out = '';
    skala.forEach(function (v) { var y = atas + h - v / skala[skala.length - 1] * h; out += '<line x1="' + kiri + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#EEF0EE"/><text x="' + (kiri - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + (fmt ? fmt(v) : v) + '</text>'; });
    data.forEach(function (d, i) {
      var x = kiri + i * lebar + (lebar - bw) / 2, y = atas + h, tip = esc(d.label) + ' — ' + seri.map(function (s) { return s.label + ': ' + (fmt ? fmt(d.nilai[s.k] || 0, true) : d.nilai[s.k] || 0); }).join(' · ');
      seri.forEach(function (s, j) {
        var v = d.nilai[s.k] || 0; if (!v) return; var bh = Math.max(2, v / skala[skala.length - 1] * h) - (j ? 2 : 0);
        y -= bh + (j ? 2 : 0); var r = j === seri.length - 1 || !seri.slice(j + 1).some(function (z) { return d.nilai[z.k]; }) ? 4 : 0;
        out += '<path d="' + Grafik.batang(x, y, bw, bh, r) + '" fill="' + s.warna + '" data-tip="' + tip + '"/>';
      });
      out += '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(d.label) + '</text>';
      out += '<rect x="' + (kiri + i * lebar) + '" y="' + atas + '" width="' + lebar + '" height="' + h + '" fill="transparent" data-tip="' + tip + '"/>';
    });
    return '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik batang bertumpuk">' + out + '</svg></div><div class="legend mt8">' + seri.map(function (s) { return '<span><i style="background:' + s.warna + '"></i>' + esc(s.label) + '</span>'; }).join('') + '</div>';
  },
  batang: function (x, y, w, h, r) { r = Math.min(r, h, w / 2); return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z'; },
  skala: function (maks) { var p = Math.pow(10, Math.floor(Math.log10(maks))), langkah = [1, 2, 2.5, 5, 10].map(function (m) { return m * p; }).filter(function (s) { return maks / s <= 5; })[0] || p * 10, out = []; for (var v = 0; v <= maks + langkah * .001; v += langkah) out.push(v); if (out[out.length - 1] < maks) out.push(out[out.length - 1] + langkah); return out; },
  donat: function (items, tengah, sub) {
    var total = items.reduce(function (s, x) { return s + x.n; }, 0), R = 70, r = 46, cx = 90, cy = 90, a = -Math.PI / 2, out = '';
    if (!total) out = '<circle cx="90" cy="90" r="' + ((R + r) / 2) + '" fill="none" stroke="#EEF0EE" stroke-width="' + (R - r) + '"/>';
    items.forEach(function (x) {
      if (!x.n) return; var sudut = x.n / total * Math.PI * 2, celah = items.filter(function (z) { return z.n; }).length > 1 ? .025 : 0, a1 = a + celah, a2 = a + sudut - celah, besar = a2 - a1 > Math.PI ? 1 : 0;
      var p = function (rad, t) { return (cx + rad * Math.cos(t)).toFixed(2) + ',' + (cy + rad * Math.sin(t)).toFixed(2); };
      out += x.n === total ? '<circle cx="90" cy="90" r="' + ((R + r) / 2) + '" fill="none" stroke="' + x.warna + '" stroke-width="' + (R - r) + '" data-tip="' + esc(x.label + ': ' + x.n) + '"/>' : '<path d="M' + p(R, a1) + 'A' + R + ',' + R + ' 0 ' + besar + ' 1 ' + p(R, a2) + 'L' + p(r, a2) + 'A' + r + ',' + r + ' 0 ' + besar + ' 0 ' + p(r, a1) + 'Z" fill="' + x.warna + '" data-tip="' + esc(x.label + ': ' + x.n + ' (' + Math.round(x.n / total * 100) + '%)') + '"/>';
      a += sudut;
    });
    return '<div class="grafik" style="max-width:200px;margin:auto"><svg viewBox="0 0 180 180" role="img" aria-label="Grafik donat">' + out + '<text x="90" y="92" text-anchor="middle" style="font-size:30px;font-weight:800;fill:#0B1F14">' + esc(tengah == null ? total : tengah) + '</text><text x="90" y="112" text-anchor="middle" style="font-size:9px;letter-spacing:.08em">' + esc(sub || 'TOTAL') + '</text></svg></div>' +
      '<div class="legend mt16" style="justify-content:center">' + items.map(function (x) { return '<span><i style="background:' + x.warna + '"></i>' + esc(x.label) + ' <b style="color:#0B1F14">(' + x.n + ')</b></span>'; }).join('') + '</div>';
  },
  horizontal: function (items, warna, fmt) {
    var maks = Math.max.apply(null, items.map(function (x) { return x.n; }).concat([1]));
    return '<div class="stack">' + items.map(function (x) { return '<div data-tip="' + esc(x.label + ': ' + (fmt ? fmt(x.n) : x.n)) + '"><div class="flex antara" style="font-size:13px"><span>' + esc(x.label) + '</span><b>' + (fmt ? fmt(x.n) : x.n) + (x.sub ? ' <span class="muted" style="font-weight:500">· ' + esc(x.sub) + '</span>' : '') + '</b></div><div style="height:12px;background:#EEF0EE;border-radius:6px;margin-top:6px"><div style="height:100%;width:' + Math.max(x.n ? 2 : 0, x.n / maks * 100) + '%;background:' + (x.warna || warna) + ';border-radius:6px"></div></div></div>'; }).join('') + '</div>';
  },
  garis: function (data, seri) {
    var W = 560, H = 200, kiri = 36, bawah = 26, atas = 12, maks = Math.max.apply(null, data.map(function (d) { return Math.max.apply(null, seri.map(function (s) { return d[s.k] || 0; })); }).concat([1]));
    var skala = Grafik.skala(maks), top = skala[skala.length - 1], h = H - bawah - atas, lx = function (i) { return kiri + (data.length < 2 ? 0 : i * (W - kiri - 12) / (data.length - 1)); }, ly = function (v) { return atas + h - v / top * h; }, out = '';
    skala.forEach(function (v) { out += '<line x1="' + kiri + '" x2="' + W + '" y1="' + ly(v) + '" y2="' + ly(v) + '" stroke="#EEF0EE"/><text x="' + (kiri - 8) + '" y="' + (ly(v) + 4) + '" text-anchor="end">' + v + '</text>'; });
    seri.forEach(function (s) { out += '<path d="' + data.map(function (d, i) { return (i ? 'L' : 'M') + lx(i) + ',' + ly(d[s.k] || 0); }).join('') + '" fill="none" stroke="' + s.warna + '" stroke-width="2" stroke-linejoin="round"/>'; data.forEach(function (d, i) { out += '<circle cx="' + lx(i) + '" cy="' + ly(d[s.k] || 0) + '" r="4.5" fill="' + s.warna + '" stroke="#fff" stroke-width="2"/>'; }); });
    data.forEach(function (d, i) { out += '<text x="' + lx(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(d.label) + '</text><rect x="' + (lx(i) - 14) + '" y="' + atas + '" width="28" height="' + h + '" fill="transparent" data-tip="' + esc(d.label + ' — ' + seri.map(function (s) { return s.label + ': ' + (d[s.k] || 0); }).join(' · ')) + '"/>'; });
    return '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik garis">' + out + '</svg></div><div class="legend mt8">' + seri.map(function (s) { return '<span><i style="background:' + s.warna + '"></i>' + esc(s.label) + '</span>'; }).join('') + '</div>';
  },
  tabel: function (kepala, baris) { return '<div class="tbl-wrap mt16" data-tabel-grafik hidden><table class="tbl" style="min-width:0"><thead><tr>' + kepala.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + baris.map(function (b) { return '<tr>' + b.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
};
function blnLabel(ym) { var p = String(ym).split('-'); return BLN[Number(p[1]) - 1] + (p[1] === '01' ? ' ' + p[0].slice(2) : ''); }
(function () {
  var tip = null;
  document.addEventListener('mousemove', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { if (tip) tip.hidden = true; return; }
    if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip); }
    tip.textContent = t.getAttribute('data-tip'); tip.hidden = false;
    var x = Math.min(window.innerWidth - tip.offsetWidth - 8, e.clientX + 14); tip.style.left = Math.max(8, x) + 'px'; tip.style.top = (e.clientY - 36) + 'px';
  });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-toggle-tabel]'); if (!b) return; var k = b.closest('.card'), t = $('[data-tabel-grafik]', k); if (t) { t.hidden = !t.hidden; b.textContent = t.hidden ? 'Lihat tabel' : 'Sembunyikan tabel'; } });
})();
var SERI_UANG = [{ k: 'paid', label: 'PAID (lunas)', warna: '#9ED736' }, { k: 'unpaid', label: 'UNPAID (tertunda)', warna: '#012114' }];
function grupTahap(tahap) { return TAHAP_GRUP.map(function (g) { return { label: g[0], n: tahap.filter(function (t) { return g[1].indexOf(t.tahap) > -1; }).reduce(function (s, t) { return s + t.n; }, 0), warna: g[2] }; }); }

/* ================================ RINGKASAN ================================ */
Router.daftar('admin/ringkasan', {
  judul: 'Ringkasan Agensi', kerangka: 'kartu',
  muat: function () { return [['lap.ringkasan', {}]]; },
  render: function (ctx) {
    return Q('lap.ringkasan', {}).then(function (d) {
      if (ctx.basi()) return;
      var k = d.kpi;
      ctx.el.innerHTML = kepalaAdmin('terminal', 'Operasional super admin', 'Konsol Master DevFlow Studio',
        '<button class="btn btn-dark btn-sm" data-aksi="impor-csv">' + ic('upload') + ' Impor CSV Klien</button><button class="btn btn-dark btn-sm" data-aksi="unggah-rilis">' + ic('file-archive') + ' Buat Rilis Vault (.zip)</button><button class="btn btn-lime btn-sm" data-aksi="tambah-klien">' + ic('plus') + ' Tambah Klien Manual</button>') +
        '<div class="g4">' +
        '<div class="kpi klik" data-buka="#/admin/laporan"><span class="eyebrow">Pendapatan bulan ini</span><div class="angka">' + rpRingkas(k.pendapatanBulanIni) + '</div><span class="' + (k.tren == null || k.tren >= 0 ? 'hijau' : 'galat') + '" style="font-size:13px;font-weight:600">' + (k.tren == null ? 'Belum ada pembanding' : (k.tren >= 0 ? '↑ +' : '↓ ') + k.tren + '% vs bulan lalu') + '</span><span class="ikon-bulat">' + ic('wallet') + '</span></div>' +
        '<div class="kpi klik" data-buka="#/admin/proyek"><span class="eyebrow">Proyek aktif berjalan</span><div class="angka">' + k.proyekAktif + ' <small>proyek</small></div><div class="flex wr"><span class="badge b-hijau">' + k.onTrack + ' on-track</span><span class="badge b-gelap">' + k.review + ' review klien</span></div><span class="ikon-bulat">' + ic('rocket') + '</span></div>' +
        '<div class="kpi klik" data-buka="#/admin/invoice"><span class="eyebrow">Invoice pending verifikasi</span><div class="angka">' + k.invoicePending + ' <small>tagihan</small></div><div class="flex antara"><span style="font-size:13px">Total <b>' + rpRingkas(k.nominalPending) + '</b></span>' + (k.invoicePending ? '<span class="badge b-galat">butuh approval</span>' : '') + '</div><span class="ikon-bulat lime">' + ic('receipt') + '</span></div>' +
        '<div class="kpi klik" data-buka="#/admin/lead"><span class="eyebrow">Klien baru & lead</span><div class="angka">' + k.leadBaru + ' <small>lead masuk</small></div><span style="font-size:13px">' + k.klienPending + ' klien menunggu persetujuan · <a href="#/admin/klien?status=PENDING">tinjau</a></span><span class="ikon-bulat">' + ic('user-plus') + '</span></div></div>' +
        '<div class="grid g-2-1 mt24"><section class="card"><div class="flex antara atas wr"><div><span class="eyebrow">Statistik keuangan</span><h3 class="mt8">Arus kas masuk & realisasi invoice (6 bulan)</h3></div><button class="btn btn-teks btn-sm" data-toggle-tabel>Lihat tabel</button></div><div class="mt16">' +
        Grafik.tumpuk(d.pendapatan.map(function (b) { return { label: blnLabel(b.bulan), nilai: b }; }), SERI_UANG, function (v, lengkap) { return lengkap ? rp(v) : (v >= 1e6 ? (v / 1e6) + 'jt' : v); }) + '</div>' +
        Grafik.tabel(['Bulan', 'PAID', 'UNPAID'], d.pendapatan.map(function (b) { return [blnLabel(b.bulan), rp(b.paid), rp(b.unpaid)]; })) +
        '<div class="flex antara wr mt16" style="font-size:13px"><span class="muted">Rasio pelunasan tepat waktu: <b style="color:#0B1F14">' + (k.rasioTepat == null ? '-' : k.rasioTepat + '%') + '</b></span><a href="#/admin/laporan">Unduh laporan finansial ' + ic('arrow-right', 'sm') + '</a></div></section>' +
        '<section class="card"><span class="eyebrow">Distribusi kapasitas</span><h3 class="mt8">Status ' + (k.proyekAktif) + ' proyek aktif</h3><div class="mt16">' + Grafik.donat(grupTahap(d.tahap).slice(0, 4), d.tahap.reduce(function (s, t) { return s + (t.tahap === 'Maintenance' ? 0 : t.n); }, 0), 'PROYEK AKTIF') + '</div></section></div>' +
        '<div class="flex antara wr mt24 mb8"><div><span class="eyebrow">Keuangan & gateway</span><h3 class="mt8" style="font-size:20px">Antrean Verifikasi Tagihan</h3></div>' + (d.antrean.length ? '<span class="badge b-gelap">' + d.antrean.length + ' pembayaran perlu tindakan</span>' : '') + '</div>' +
        tabelVerifikasi(d.antrean) + '<p class="muted mt8" style="font-size:12.5px">' + ic('shield-check', 'sm hijau') + ' Verifikasi PELUNASAN otomatis membuka unduhan rilis final klien di Release Vault.</p>';
    });
  }
});
document.addEventListener('click', function (e) { var b = e.target.closest('[data-buka]'); if (b && !e.target.closest('a')) location.hash = b.dataset.buka; });
function tabelVerifikasi(rows) {
  return UI.tabel([{ label: 'No invoice', f: function (i) { return '<b class="mono">' + esc(i.no) + '</b>'; } }, { label: 'Klien', f: function (i) { return '<b>' + esc(i.bisnis || i.klien) + '</b><div class="kecil">' + esc(i.proyek) + '</div>'; } },
    { label: 'Termin', f: function (i) { return '<span class="badge b-abu">' + esc(i.termin) + '</span>'; } }, { label: 'Nominal', f: function (i) { return '<b>' + rp(i.nominal) + '</b>'; } },
    { label: 'Bukti transfer', f: function (i) { return i.adaBukti ? '<button class="btn btn-line btn-xs" data-bukti="' + esc(i.no) + '">' + ic('eye') + ' Lihat bukti</button>' : '<span class="kecil">—</span>'; } }, { label: 'Status', f: function (i) { return badge(i.status); } },
    { label: 'Aksi', kelas: 'aksi', f: function (i) { return i.status === 'PENDING' || i.status === 'UNPAID' ? '<button class="btn btn-lime btn-xs" data-setujui="' + esc(i.no) + '">' + ic('check') + ' Setujui (PAID)</button> <button class="btn btn-line btn-xs" data-tolak="' + esc(i.no) + '">Tolak</button>' : ''; } }], rows, { kosong: 'Tidak ada pembayaran yang menunggu verifikasi', kunci: 'no' });
}
document.addEventListener('click', function (e) {
  var s = e.target.closest('[data-setujui]'), t = e.target.closest('[data-tolak]'), b = e.target.closest('[data-bukti]');
  if (s) UI.konfirmasi('Setujui pembayaran <b>' + esc(s.dataset.setujui) + '</b>? Status menjadi <b>PAID</b> dan klien diberi tahu.', { ok: 'Setujui (PAID)' }).then(function (y) { if (y) UI.sibuk(s, T('invoice.verifikasi', { no: s.dataset.setujui, aksi: 'setuju' }).then(function (r) { UI.toast('Pembayaran disetujui (PAID).'); Router.muatUlang(); }).catch(UI.galat)); });
  if (t) UI.konfirmasi('Tolak bukti pembayaran <b>' + esc(t.dataset.tolak) + '</b>? Klien diminta mengunggah ulang.', { ok: 'Tolak', bahaya: true, alasan: 'Alasan penolakan (dikirim ke klien)' }).then(function (alasan) { if (alasan === false) return; if (!alasan) { UI.toast('Alasan wajib diisi.', 'bad'); return; } T('invoice.verifikasi', { no: t.dataset.tolak, aksi: 'tolak', catatan: alasan }).then(function () { UI.toast('Bukti ditolak, klien diberi tahu.'); Router.muatUlang(); }).catch(UI.galat); });
  if (b) UI.sibuk(b, T('invoice.lihatBukti', { no: b.dataset.bukti }).then(function (f) {
    var url = URL.createObjectURL(new Blob([Uint8Array.from(atob(f.b64), function (c) { return c.charCodeAt(0); })], { type: f.mime }));
    if (/pdf/.test(f.mime)) { window.open(url, '_blank', 'noopener'); return; }
    UI.modal({ judul: 'Bukti transfer ' + b.dataset.bukti, isi: '<img src="' + url + '" alt="Bukti transfer" style="width:100%;border-radius:12px">', kaki: '<a class="btn btn-line btn-sm" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + ic('external-link') + ' Buka di Drive</a><button class="btn btn-lime btn-sm" data-tutup data-setujui="' + esc(b.dataset.bukti) + '">' + ic('check') + ' Setujui</button>' });
  }).catch(UI.galat));
});

/* ================================ KLIEN ================================ */
Router.daftar('admin/klien', {
  judul: 'Manajemen Klien', kerangka: 'tabel',
  muat: function (q) { var h = hst('klien', { status: '', cari: '', halaman: 1 }); if (q && q.status !== undefined) h.status = q.status; return [['klien.list', { status: h.status, cari: h.cari, halaman: h.halaman }]]; },
  render: function (ctx) {
    var h = hst('klien'); if (ctx.q.status !== undefined && !ctx.segar) { h.status = ctx.q.status; h.halaman = 1; }
    var p = this.muat()[0][1];
    return Q('klien.list', p).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepalaAdmin('users', 'Klien', 'Manajemen Klien', '<button class="btn btn-line btn-sm" data-aksi="link-daftar">' + ic('link') + ' Link Pendaftaran</button><button class="btn btn-line btn-sm" data-aksi="impor-csv">' + ic('upload') + ' Impor CSV</button><button class="btn btn-lime btn-sm" data-aksi="tambah-klien">' + ic('user-plus') + ' Tambah Klien Manual</button>') +
        '<div class="flex wr antara mb16"><div class="flex wr">' + [['', 'Semua'], ['PENDING', 'Menunggu'], ['AKTIF', 'Aktif'], ['NONAKTIF', 'Nonaktif'], ['ARSIP', 'Arsip']].map(function (s) { return '<button class="chip' + (h.status === s[0] ? ' on' : '') + '" data-filter-klien="' + s[0] + '">' + s[1] + (s[0] ? ' <b>' + (d.facet[s[0]] || 0) + '</b>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="in-ikon" style="min-width:240px">' + ic('search') + '<input class="in" type="search" placeholder="Cari nama, email, WA, bisnis…" value="' + esc(h.cari) + '" data-cari-klien></div></div>' +
        (h.status === 'PENDING' && d.rows.length ? '<div class="card flex antara wr mb16" style="background:#F4F9EC"><span>' + ic('info', 'hijau') + ' ' + d.total + ' akun menunggu persetujuan. Periksa data lalu setujui.</span><button class="btn btn-lime btn-sm" data-setuju-semua="' + esc(d.rows.map(function (r) { return r.id; }).join(',')) + '">' + ic('check') + ' Setujui semua di halaman ini</button></div>' : '') +
        UI.tabel([{ label: 'Klien', f: function (k) { return '<div class="flex">' + avatar(k.nama) + '<div><b>' + esc(k.nama) + '</b>' + (k.brief ? ' <span class="badge b-lime" title="Ada brief aplikasi & lampiran">' + ic('clipboard-list', 'sm') + ' Brief</span>' : '') + '<div class="kecil">' + esc(k.jabatan) + (k.bisnis ? ' · ' + esc(k.bisnis) : '') + '</div></div></div>'; } },
          { label: 'Kontak', f: function (k) { return '<div style="font-size:13.5px">' + (k.email ? esc(k.email) : '<span class="kecil">— tanpa email</span>') + '</div><div class="kecil mono">' + esc(k.hp) + ' ' + badge(k.statusWa) + '</div>'; } },
          { label: 'Sumber', f: function (k) { return '<span class="badge b-abu">' + esc(k.sumber) + '</span>'; } }, { label: 'Proyek', f: function (k) { return k.proyek; } },
          { label: 'Status', f: function (k) { return badge(k.status); } }, { label: 'Login terakhir', f: function (k) { return '<span class="kecil">' + (k.login ? relatif(k.login) : 'belum pernah') + '</span>'; } },
          { label: '', kelas: 'aksi', f: function (k) { return (k.status === 'PENDING' ? '<button class="btn btn-lime btn-xs" data-setuju-semua="' + esc(k.id) + '">Setujui</button> ' : '') + '<button class="btn btn-line btn-xs" data-klien="' + esc(k.id) + '">Detail</button>'; } }], d.rows, { kosong: 'Belum ada klien', kosongSub: 'Tambahkan klien manual atau tunggu pendaftaran mandiri.' }) +
        UI.halaman(d.total, d.halaman, d.per);
    });
  }
});
document.addEventListener('click', function (e) {
  var f = e.target.closest('[data-filter-klien]'); if (f) { var h = hst('klien'); h.status = f.dataset.filterKlien; h.halaman = 1; Router.renderUlang(true); return; }
  var hl = e.target.closest('[data-hal]'); if (hl && Router.ctx && /admin\/(klien|crm|lead|laporan)/.test(Router.ctx.id)) { var key = { 'admin/klien': 'klien', 'admin/lead': 'crm', 'admin/laporan': 'lap' }[Router.ctx.id]; hst(key).halaman = Number(hl.dataset.hal); Router.renderUlang(true); return; }
  var s = e.target.closest('[data-setuju-semua]'); if (s) { var ids = s.dataset.setujuSemua.split(','); UI.sibuk(s, T('klien.setuju', { ids: ids }).then(function (r) { UI.toast(r.disetujui + ' akun disetujui & diberi tahu.'); Sesi.muatBoot().then(Shell.badge); Router.muatUlang(); }).catch(UI.galat)); return; }
  var k = e.target.closest('[data-klien]'); if (k) bukaKlien(k.dataset.klien);
  if (e.target.closest('[data-aksi="tambah-klien"]')) formKlien();
  if (e.target.closest('[data-aksi="impor-csv"]')) imporCsv();
});
document.addEventListener('input', debounce(function (e) { var c = e.target.closest && e.target.closest('[data-cari-klien]'); if (!c) return; var h = hst('klien'); h.cari = c.value.trim(); h.halaman = 1; Router.renderUlang(true).then(function () { var i = $('[data-cari-klien]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 350));
function formKlien(k) {
  k = k || {};
  var m = UI.modal({ judul: k.id ? 'Ubah data klien' : 'Tambah Klien Manual', isi: '<form data-form="klien">' + UI.form([{ k: 'nama', label: 'Nama lengkap', wajib: true }, { k: 'jabatan', label: 'Jabatan', wajib: true }, { k: 'nama_bisnis', label: 'Nama bisnis' }, { k: 'email', label: 'Email (opsional)', tipe: 'email', bantu: 'Boleh kosong. Klien baru bisa masuk portal setelah email diisi — undangan login terkirim otomatis saat email ditambahkan.' },
    { k: 'no_hp', label: 'Nomor WhatsApp', tipe: 'hp', wajib: true, kode: k.kode_negara || '+62' }, { k: 'catatan', label: 'Catatan kebutuhan', tipe: 'area', lebar: 'penuh' }], { nama: k.nama, jabatan: k.jabatan, nama_bisnis: k.bisnis, email: k.email, no_hp: k.hp ? String(k.hp).replace(k.kode_negara || '+62', '0') : '', catatan: k.catatan }) +
    (k.id ? '' : '<div class="mt16">' + UI.bidang({ k: 'kirimUndangan', label: 'Kirim undangan login ke email/WA klien', tipe: 'cek' }, true) + '</div><div class="info-hijau mt16">' + ic('info') + '<span>Klien yang ditambahkan admin langsung berstatus <b>AKTIF</b> (sumber: ADMIN).</span></div>') + '</form>',
    kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>' + ic('check') + ' Simpan Klien</button>' });
  $('[data-simpan]', m.el).onclick = function (e) { var f = $('form', m.el), d = UI.bacaForm(f); if (k.id) d.id = k.id; UI.tandaiGalat(f);
    UI.sibuk(e.currentTarget, T('klien.simpan', d).then(function (r) { m.tutup(); UI.toast(r.baru ? (r.tanpaEmail ? 'Klien ditambahkan tanpa email — tambahkan email nanti agar bisa masuk portal.' : r.undangan ? 'Klien ditambahkan & undangan dikirim.' : 'Klien ditambahkan.') : (r.undangan ? 'Data diperbarui & undangan login dikirim ke email baru.' : 'Data klien diperbarui.'), r.tanpaEmail ? 'warn' : ''); Router.muatUlang(); }).catch(function (er) { UI.tandaiGalat(f, er); UI.galat(er); })); };
}
function bukaKlien(id) {
  var m = UI.modal({ judul: 'Detail klien', laci: true, isi: UI.skel() });
  Q('klien.detail', { id: id }, { paksa: true }).then(function (d) {
    var k = d.klien;
    m.isi.innerHTML = '<div class="flex">' + avatar(k.nama) + '<div class="grow"><h3>' + esc(k.nama) + '</h3><span class="muted" style="font-size:13px">' + esc(k.jabatan) + (k.bisnis ? ' · ' + esc(k.bisnis) : '') + ' · ' + esc(k.id) + '</span></div>' + badge(k.status) + '</div>' +
      '<div class="stack mt16" style="font-size:14px">' + [['Email', k.email ? esc(k.email) : '<span class="muted">Belum ada</span> <button class="btn btn-teks btn-xs" data-ubah-klien>' + ic('plus', 'sm') + ' Tambah email</button>'], ['WhatsApp', '<span class="mono">' + esc(k.hp) + '</span> ' + badge(k.statusWa) + ' <a target="_blank" rel="noopener" href="https://wa.me/' + esc(String(k.hp).replace(/\D/g, '')) + '">' + ic('external-link', 'sm') + '</a>'], ['Sumber', esc(k.sumber) + (k.dibuatOleh ? ' · ' + esc(k.dibuatOleh) : '')], ['Terdaftar', tglJam(k.tgl)], ['Login terakhir', k.login ? tglJam(k.login) : '-']]
        .map(function (x) { return '<div class="flex antara" style="border-bottom:1px solid #EEF0EE;padding-bottom:8px"><span class="muted">' + x[0] + '</span><span>' + x[1] + '</span></div>'; }).join('') + '</div>' +
      (k.catatan ? '<p class="mt16" style="font-size:13.5px"><b>Catatan:</b> ' + esc(k.catatan) + '</p>' : '') +
      '<div class="flex wr mt16">' + (k.status === 'PENDING' ? '<button class="btn btn-lime btn-sm" data-setuju-semua="' + esc(k.id) + '" data-tutup>' + ic('check') + ' Setujui</button>' : '') + '<button class="btn btn-line btn-sm" data-ubah-klien>' + ic('pencil') + ' Ubah</button>' +
      (k.status === 'AKTIF' ? '<button class="btn btn-line btn-sm" data-status-klien="NONAKTIF">' + ic('lock') + ' Nonaktifkan</button>' : k.status !== 'PENDING' ? '<button class="btn btn-line btn-sm" data-status-klien="AKTIF">' + ic('lock-open') + ' Aktifkan</button>' : '') +
      '<button class="btn btn-line btn-sm" data-akhiri-sesi>' + ic('log-out') + ' Akhiri semua sesi</button>' + (k.status !== 'ARSIP' ? '<button class="btn btn-line btn-sm" data-status-klien="ARSIP">' + ic('archive') + ' Arsipkan</button>' : '') + '</div>' +
      (k.email ? '' : '<div class="panduan-ukuran peringatan mt16">' + ic('triangle-alert', 'sm') + '<span>Klien ini belum punya email, jadi belum bisa masuk Portal Klien. Notifikasi tetap terkirim lewat WhatsApp bila nomornya terverifikasi.</span></div>') +
      briefHtml(d.brief, k) +                                                                    // v1.2: brief aplikasi + lampiran dari halaman pendaftaran
      '<h4 class="mt24 mb8">Proyek</h4>' + (d.proyek.length ? d.proyek.map(function (p) { return '<div class="cl-item mb8" style="cursor:pointer" data-proyek-buka="' + esc(p.id) + '" data-tutup><div class="grow"><b>' + esc(p.nama) + '</b><div class="muted" style="font-size:12.5px">' + esc(p.tahap) + '</div>' + persen(p.persen) + '</div><span class="mono" style="font-size:12px">' + p.persen + '%</span></div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada proyek. <a href="#/admin/proyek" data-proyek-baru="' + esc(k.id) + '" data-tutup>Buat proyek</a></p>') +
      '<h4 class="mt24 mb8">Invoice</h4>' + (d.invoice.length ? d.invoice.map(function (i) { return '<div class="flex antara" style="font-size:13.5px;padding:6px 0;border-bottom:1px solid #EEF0EE"><span class="mono">' + esc(i.no) + '</span><span>' + rp(i.nominal) + '</span>' + badge(i.status) + '</div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada invoice.</p>') +
      '<h4 class="mt24 mb8">Sesi terakhir</h4>' + (d.sesi.length ? d.sesi.map(function (s) { return '<div class="flex antara" style="font-size:12.5px;padding:6px 0;border-bottom:1px solid #EEF0EE"><span>' + esc(s.perangkat || '-') + '</span><span class="muted">' + relatif(s.aktivitas) + '</span>' + badge(s.status) + '</div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum pernah login.</p>');
    pasangBrief(m, d);
    m.el.addEventListener('click', function (e) {
      if (e.target.closest('[data-ubah-klien]')) { m.tutup(); formKlien(k); }
      var st = e.target.closest('[data-status-klien]'); if (st) UI.konfirmasi('Ubah status <b>' + esc(k.nama) + '</b> menjadi <b>' + st.dataset.statusKlien + '</b>?' + (st.dataset.statusKlien !== 'AKTIF' ? ' Semua sesi aktif klien akan diakhiri.' : ''), { ok: 'Ubah status' }).then(function (y) { if (y) T('klien.status', { id: k.id, status: st.dataset.statusKlien }).then(function (r) { UI.toast('Status klien diperbarui.'); m.tutup(); Router.muatUlang(); }).catch(UI.galat); });
      if (e.target.closest('[data-akhiri-sesi]')) T('klien.akhiriSesi', { id: k.id }).then(function (r) { UI.toast(r.dicabut + ' sesi klien diakhiri.'); }).catch(UI.galat);
    });
  }).catch(function (er) { m.isi.innerHTML = UI.galatBlok(er, false); });
}
/* CSV: kolom nama,jabatan,nama_bisnis,email,kode_negara,no_hp (header wajib). */
function uraiCsv(t) {
  var baris = [], sel = '', row = [], kutip = false;
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (kutip) { if (c === '"' && t[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') kutip = false; else sel += c; }
    else if (c === '"') kutip = true; else if (c === ',' || c === ';') { row.push(sel); sel = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(sel); baris.push(row); row = []; sel = ''; } else sel += c;
  }
  if (sel || row.length) { row.push(sel); baris.push(row); }
  baris = baris.filter(function (r) { return r.join('').trim(); });
  if (!baris.length) return [];
  var h = baris[0].map(function (x) { return x.trim().toLowerCase().replace(/\s+/g, '_'); });
  return baris.slice(1).map(function (r) { var o = {}; h.forEach(function (k, j) { o[k] = (r[j] || '').trim(); }); return o; });
}
function imporCsv() {
  var rows = [];
  var m = UI.modal({ judul: 'Impor Klien dari CSV', kelas: 'lebar', isi: '<p class="muted" style="font-size:13.5px">Header wajib: <code class="mono">nama, jabatan, no_hp</code> · opsional: <code class="mono">email, nama_bisnis, kode_negara</code>. Baris tanpa email tetap diimpor (undangan login dikirim setelah email diisi). Pemisah koma atau titik koma.</p>' +
    '<div class="flex wr mt16"><label class="btn btn-line btn-sm">' + ic('upload') + ' Pilih berkas .csv<input type="file" accept=".csv,text/csv" hidden data-csv></label><button class="btn btn-teks btn-sm" data-templat>' + ic('download') + ' Unduh templat</button></div>' +
    '<textarea class="in mt16 mono" rows="6" placeholder="nama,jabatan,nama_bisnis,email,no_hp&#10;Budi,Direktur,PT Maju,budi@maju.id,08123456789" data-teks-csv></textarea><div data-hasil class="mt16"></div>',
    kaki: '<button class="btn btn-line btn-sm" data-periksa>' + ic('search') + ' Periksa (dry-run)</button><button class="btn btn-lime btn-sm" data-impor disabled>' + ic('upload') + ' Impor Klien</button>' });
  var ta = $('[data-teks-csv]', m.el), hasil = $('[data-hasil]', m.el);
  $('[data-csv]', m.el).onchange = function (e) { var f = e.target.files[0]; if (f) f.text().then(function (t) { ta.value = t; }); };
  $('[data-templat]', m.el).onclick = function () { unduhB64(btoa('nama,jabatan,nama_bisnis,email,kode_negara,no_hp\nBudi Santoso,Direktur,PT Contoh,budi@contoh.id,+62,081234567890\n'), 'templat-impor-klien.csv', 'text/csv'); };
  $('[data-periksa]', m.el).onclick = function (e) {
    rows = uraiCsv(ta.value); if (!rows.length) { UI.toast('CSV kosong atau header tidak ditemukan.', 'bad'); return; }
    UI.sibuk(e.currentTarget, T('klien.impor', { rows: rows, dryRun: true }).then(function (r) {
      hasil.innerHTML = '<div class="flex wr"><span class="badge b-hijau">' + r.valid + ' siap diimpor</span><span class="badge b-galat">' + r.gagal.length + ' bermasalah</span></div>' + (r.gagal.length ? UI.tabel([{ label: 'Baris', k: 'baris' }, { label: 'Nama', k: 'nama' }, { label: 'Masalah', f: function (g) { return '<span class="galat">' + esc(g.galat) + '</span>'; } }], r.gagal.slice(0, 50)) : '');
      $('[data-impor]', m.el).disabled = !r.valid;
    }).catch(UI.galat));
  };
  $('[data-impor]', m.el).onclick = function (e) { UI.sibuk(e.currentTarget, T('klien.impor', { rows: rows }).then(function (r) { m.tutup(); UI.toast(r.diimpor + ' klien diimpor; undangan login dikirim.'); Router.muatUlang(); }).catch(UI.galat)); };
}

/* ================= v1.1: unggah gambar + panduan ukuran piksel (dipakai admin.js & admin2.js) ================= */
var UKURAN = {
  hero: { lebar: 1920, kualitas: 0.8, teks: '<b>Foto hero: 1920 × 1080 px (16:9)</b>, JPG/WEBP, idealnya ≤ 400 KB. Letakkan objek penting di tengah (±1200 × 700 px) — di HP sisi kiri-kanan terpotong. Slideshow: 2–5 foto berukuran sama.' },
  logoApp: { lebar: 600, png: true, teks: '<b>Logo aplikasi: PNG transparan</b> persegi 512 × 512 px (ikon) atau horizontal 480 × 120 px (logo + tulisan). Tampil setinggi ±36 px — hindari tulisan kecil.' },
  logoKlien: { lebar: 600, png: true, teks: '<b>Logo klien: PNG transparan ±300 × 120 px</b> (rasio 5:2), versi berwarna/gelap karena tampil di latar putih. Tinggi tampil mengikuti pengaturan "Tinggi logo".' },
  logoProyek: { lebar: 400, png: true, teks: '<b>Logo proyek: persegi 256 × 256 px</b>, PNG transparan atau JPG. Tampil di kanban, detail proyek & portal klien.' },
  porto: { lebar: 1600, teks: '<b>Gambar portofolio: 1200 × 800 px (3:2)</b>, JPG/WEBP ≤ 300 KB. Beberapa URL dipisah koma = slideshow di modal.' },
  musik: { teks: '<b>Musik: MP3 128 kbps, 2–4 menit, ≤ 4 MB</b> (maks 8 MB). Potong agar akhir & awal menyambung mulus (loop). Hanya diunduh saat pengunjung memutarnya.' },
  video: { teks: '<b>Video YouTube 16:9</b> (publik/unlisted). Sebagai latar ideal 30–90 detik tanpa teks penting. Di laptop diputar senyap sebagai latar; di HP tampil gambar sampul + tombol "Video Profil" (dengan suara).' }
};
function panduanUkuran(jenis) { return '<div class="panduan-ukuran">' + ic('info', 'sm') + '<span>' + UKURAN[jenis].teks + '</span></div>'; }
function unggahGambar(file, jenis) {
  var u = UKURAN[jenis] || {};
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.reject(new Error('Gambar harus JPG, PNG, atau WEBP.'));
  return siapkanBerkas(file, 3 * 1024 * 1024, u).then(function (b) { return T('konten.gambar', { b64: b.b64, mime: b.mime, nama: b.nama, lebar: u.lebar || 1200 }); }).then(function (r) { return r.url; });
}

/* ================================ PROYEK (KANBAN) ================================ */
Router.daftar('admin/proyek', {
  judul: 'Pipeline & Kanban', kerangka: 'kartu',
  muat: function () { return [['proyek.list', {}]]; },
  render: function (ctx) {
    return Q('proyek.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      var h = hst('proyek', { cari: '' }), q = h.cari.toLowerCase(), f = rows.filter(function (p) { return !q || (p.nama + ' ' + p.klien + ' ' + p.bisnis).toLowerCase().indexOf(q) > -1; });
      ctx.el.innerHTML = kepalaAdmin('square-kanban', 'Pipeline delivery proyek', 'Kanban Operasional Tahapan Proyek', '<div class="in-ikon" style="min-width:220px">' + ic('search') + '<input class="in" type="search" placeholder="Cari proyek / klien…" value="' + esc(h.cari) + '" data-cari-proyek></div><button class="btn btn-lime btn-sm" data-proyek-baru>' + ic('plus') + ' Proyek Baru</button>') +
        '<div class="flex antara mb8"><span class="muted" style="font-size:13px">' + f.length + ' proyek · klik kartu untuk detail (invoice, rilis, instalasi)</span><span class="muted" style="font-size:12.5px">Auto-sync dengan portal klien <span class="lime">●</span></span></div>' +
        Papan.html(f);                                                                          // v1.2: papan/mading — kartu bisa diseret antar tahap
    });
  }
});
document.addEventListener('input', debounce(function (e) { var c = e.target.closest && e.target.closest('[data-cari-proyek]'); if (!c) return; hst('proyek').cari = c.value.trim(); Router.renderUlang(true).then(function () { var i = $('[data-cari-proyek]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 250));
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-proyek-buka]'); if (b) { e.preventDefault(); if (window.Papan && Date.now() - Papan.baruSeret < 400) return; bukaProyek(b.dataset.proyekBuka); return; }
  var n = e.target.closest('[data-proyek-baru]'); if (n) { e.preventDefault(); formProyek({ id_klien: n.dataset.proyekBaru || '' }); }
});
function formProyek(p) {
  p = p || {};
  Q('klien.list', { status: 'AKTIF', cari: '', halaman: 1 }, { tunggu: true }).then(function (d) {
    var opsi = [['', '— pilih klien aktif —']].concat(d.rows.map(function (k) { return [k.id, k.nama + (k.bisnis ? ' · ' + k.bisnis : '')]; }));
    var m = UI.modal({ judul: p.id ? 'Ubah proyek' : 'Proyek baru', isi: '<form>' + UI.form([{ k: 'id_klien', label: 'Klien', tipe: 'pilih', opsi: opsi, wajib: true }, { k: 'nama_proyek', label: 'Nama proyek', wajib: true }, { k: 'paket', label: 'Paket', ph: 'Enterprise Web App (GAS + Tailwind)' },
      { k: 'nilai_kontrak', label: 'Nilai kontrak (Rp)', tipe: 'uang' }, { k: 'tgl_mulai', label: 'Tanggal mulai', tipe: 'tanggal' }, { k: 'tgl_target', label: 'Target rilis', tipe: 'tanggal' },
      { k: 'metode_instalasi', label: 'Metode instalasi', tipe: 'pilih', opsi: [['MANDIRI', 'Jalur A — Mandiri oleh klien'], ['DIBANTU', 'Jalur B — Dibantu tim']] }, { k: 'tgl_maintenance_berikutnya', label: 'Jadwal maintenance berikutnya', tipe: 'tanggal' },
      { k: 'deskripsi', label: 'Deskripsi / ruang lingkup', tipe: 'area', lebar: 'penuh' }], { id_klien: p.idKlien || p.id_klien, nama_proyek: p.nama, paket: p.paket, nilai_kontrak: p.nilai, tgl_mulai: p.mulai || hariIni(), tgl_target: p.target, metode_instalasi: p.metode, tgl_maintenance_berikutnya: p.maintBerikut, deskripsi: p.deskripsi }) +
      '<div class="mt16">' + UI.bidang({ k: 'kunci_final', label: 'Kunci unduhan rilis final sampai invoice PELUNASAN berstatus PAID', tipe: 'cek' }, p.kunciFinal !== false) + '</div>' +
      (p.id_brief ? '<input type="hidden" name="id_brief" value="' + esc(p.id_brief) + '"><div class="info-hijau mt16">' + ic('clipboard-list') + '<span>Diisi dari brief pendaftaran klien. Periksa lalu lengkapi paket, nilai kontrak & target.</span></div>' : '') +
      '<div class="field mt16"><label>Logo proyek (opsional)</label><input type="hidden" name="logo" value="' + esc(urlAman(p.logo)) + '"><div class="flex wr" data-logo-proyek>' + (urlAman(p.logo) ? logoProyek(p.logo, 'besar') : '<span class="ikon-bulat">' + ic('image') + '</span>') +
      '<label class="btn btn-line btn-sm">' + ic('upload') + ' Unggah logo<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-unggah-logo-proyek></label><button type="button" class="btn btn-teks btn-sm" data-hapus-logo-proyek' + (urlAman(p.logo) ? '' : ' hidden') + '>Hapus logo</button></div>' + panduanUkuran('logoProyek') + '</div></form>' + (p.id ? '' : '<div class="info-hijau mt16">' + ic('folder') + '<span>Folder Drive <code class="mono">Proyek/[Klien]/[Proyek]/{Invoice, Bukti_Transfer, Rilis}</code> dibuat otomatis.</span></div>'),
      kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>' + ic('check') + ' Simpan Proyek</button>' });
    var kotakLogo = $('[data-logo-proyek]', m.el), inLogo = $('[name=logo]', m.el), tampilLogo = function (u) { inLogo.value = u; kotakLogo.firstChild.outerHTML = u ? logoProyek(u, 'besar') : '<span class="ikon-bulat">' + ic('image') + '</span>'; $('[data-hapus-logo-proyek]', m.el).hidden = !u; };
    $('[data-unggah-logo-proyek]', m.el).onchange = function (ev) { var f = ev.target.files[0]; if (!f) return; UI.toast('Mengunggah logo…', 'warn'); unggahGambar(f, 'logoProyek').then(function (u) { tampilLogo(u); UI.toast('Logo siap — klik Simpan Proyek.'); }).catch(UI.galat); };
    $('[data-hapus-logo-proyek]', m.el).onclick = function () { tampilLogo(''); };
    $('[data-simpan]', m.el).onclick = function (e) { var d2 = UI.bacaForm($('form', m.el)); if (p.id) d2.id = p.id; UI.sibuk(e.currentTarget, T('proyek.simpan', d2).then(function (r) { m.tutup(); UI.toast(p.id ? 'Proyek diperbarui.' : 'Proyek dibuat beserta folder Drive.'); Router.muatUlang(); if (!p.id) bukaProyek(r.id); }).catch(UI.galat)); };
  }).catch(UI.galat);
}
function bukaProyek(id, tab) {
  var m = UI.modal({ judul: 'Detail proyek', laci: true, isi: UI.skel() }), aktif = tab || 'ringkas';
  var gambar = function () {
    return Q('proyek.detail', { id: id }, { paksa: true }).then(function (d) {
      var p = d.proyek, tabs = [['ringkas', 'Tahap', 'gauge'], ['revisi', 'Revisi & Tiket', 'pencil'], ['invoice', 'Invoice', 'receipt'], ['rilis', 'Rilis', 'file-archive'], ['instalasi', 'Instalasi', 'book-open']];
      $('.modal-k h3', m.el).textContent = p.nama;
      var isi = '<div class="flex wr">' + logoProyek(p.logo) + '<span class="badge b-gelap">' + esc(p.bisnis || p.klien) + '</span><span class="muted mono" style="font-size:12px">' + esc(p.id) + '</span><button class="btn btn-teks btn-sm" style="margin-left:auto" data-ubah-proyek>' + ic('pencil') + ' Ubah</button></div>' +
        '<div class="flex antara mt8"><b>' + esc(p.tahap) + '</b><b>' + p.persen + '%</b></div><div class="bar-progres mt8"><i style="width:' + p.persen + '%"></i></div>' +
        '<div class="tabs mt16">' + tabs.map(function (t) { return '<button data-tab-proyek="' + t[0] + '" class="' + (aktif === t[0] ? 'on' : '') + '">' + ic(t[2], 'sm') + ' ' + t[1] + '</button>'; }).join('') + '</div><div class="mt16">';
      if (aktif === 'ringkas') isi += '<form class="stack" data-form-tahap>' + UI.bidang({ k: 'tahap', label: 'Pindahkan ke tahap', tipe: 'pilih', opsi: d.tahapDaftar }, p.tahap) + UI.bidang({ k: 'persen', label: 'Persen progres (kosongkan = otomatis)', tipe: 'angka' }, '') +
        UI.bidang({ k: 'catatan', label: 'Catatan untuk klien', tipe: 'area', ph: 'Ringkas apa yang selesai & langkah berikutnya' }) + '<div class="flex wr"><button type="button" class="btn btn-line btn-sm" data-ai-catatan>' + ic('sparkles') + ' Tulis dengan AI</button>' + UI.bidang({ k: 'beritahu', label: 'Kirim notifikasi ke klien (WA/email)', tipe: 'cek' }, true) + '</div>' +
        '<button class="btn btn-lime" type="submit">' + ic('check') + ' Simpan Tahap</button></form><h4 class="mt24 mb8">Riwayat tahap</h4><div class="garis-waktu">' + d.riwayat.map(function (r) { return '<div class="gw"><span class="bul"></span><div><b>' + esc(r.tahap_baru) + '</b> <span class="muted" style="font-size:12px">· ' + tglJam(r.waktu) + ' · ' + esc(r.oleh) + '</span>' + (r.catatan ? '<p class="muted" style="font-size:13px">' + esc(r.catatan) + '</p>' : '') + '</div></div>'; }).join('') + '</div>';
      if (aktif === 'revisi') isi += '<h4 class="mb8">Revisi</h4>' + (d.revisi.length ? d.revisi.map(function (r) { return '<div class="cl-item mb8"><span class="ikon-bulat" style="width:28px;height:28px;font-size:12px">#' + r.nomor_revisi + '</span><div class="grow"><b style="font-size:14px">' + esc(r.modul || 'Revisi') + '</b><p class="muted" style="font-size:13px">' + esc(r.deskripsi) + '</p><span class="muted" style="font-size:12px">' + tglJam(r.tgl) + '</span></div><select class="in" style="width:auto;min-height:34px;font-size:12.5px" data-status-revisi="' + esc(r.id_revisi) + '">' + ['DIAJUKAN', 'DIKERJAKAN', 'SELESAI'].map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada revisi.</p>') +
        '<h4 class="mt24 mb8">Tiket upgrade</h4>' + (d.tiket.length ? d.tiket.map(function (t) { return '<div class="card mb8" style="padding:14px;border:1px solid #EEF0EE"><div class="flex antara"><b>' + esc(t.judul) + '</b>' + badge(t.status) + '</div><p class="muted" style="font-size:13px">' + esc(t.deskripsi) + '</p><form class="g2 mt8" data-form-tiket="' + esc(t.id_tiket) + '">' + UI.bidang({ k: 'status', label: 'Status', tipe: 'pilih', opsi: ['BARU', 'DIREVIEW', 'DISETUJUI', 'DITOLAK'] }, t.status) + UI.bidang({ k: 'estimasi_biaya', label: 'Estimasi biaya', tipe: 'uang' }, t.estimasi_biaya) + UI.bidang({ k: 'catatan_admin', label: 'Catatan untuk klien', lebar: 'penuh' }, t.catatan_admin) + '<button class="btn btn-dark btn-sm" type="submit">Simpan tiket</button></form></div>'; }).join('') : '<p class="muted" style="font-size:13px">Belum ada tiket upgrade.</p>');
      if (aktif === 'invoice') isi += '<div class="flex antara mb8"><b>' + d.invoice.length + ' invoice</b><button class="btn btn-lime btn-sm" data-buat-invoice="' + esc(p.id) + '">' + ic('plus') + ' Buat Invoice</button></div>' + d.invoice.map(function (i) { return '<div class="cl-item mb8"><div class="grow"><b class="mono">' + esc(i.no) + '</b> ' + badge(i.status) + '<div class="muted" style="font-size:12.5px">' + esc(i.termin) + ' · jatuh tempo ' + tgl(i.jatuhTempo) + '</div></div><b>' + rp(i.nominal) + '</b><button class="btn btn-line btn-xs" data-unduh-inv="' + esc(i.no) + '">' + ic('download') + '</button></div>'; }).join('') +
        '<p class="muted mt8" style="font-size:12.5px">Nilai kontrak: <b>' + rp(p.nilai) + '</b> · rilis final ' + (d.unduhFinal ? '<b class="hijau">terbuka</b>' : '<b>terkunci sampai pelunasan PAID</b>') + '</p>';
      if (aktif === 'rilis') isi += '<div class="flex antara mb8"><b>' + d.rilis.length + ' rilis</b><button class="btn btn-lime btn-sm" data-aksi="unggah-rilis" data-proyek="' + esc(p.id) + '">' + ic('cloud-upload') + ' Unggah Rilis</button></div>' + d.rilis.map(function (r) { return '<div class="cl-item mb8"><span class="ikon-bulat" style="width:32px;height:32px">' + ic('file-archive', 'sm') + '</span><div class="grow"><b class="mono">' + esc(r.versi) + '</b> ' + (r.final ? '<span class="badge b-gelap">final</span>' : '') + '<div class="muted" style="font-size:12.5px">' + ukuranB(r.ukuran) + ' · ' + tglJam(r.tgl) + ' · ' + esc(r.isi.join(', ')) + '</div></div><button class="btn btn-line btn-xs" data-unduh-rilis="' + esc(r.id) + '">' + ic('download') + '</button></div>'; }).join('');
      if (aktif === 'instalasi') { var ins = d.instalasi; isi += '<div class="flex antara"><b>Jalur ' + (ins.metode === 'DIBANTU' ? 'B — Dibantu tim' : 'A — Mandiri') + '</b><span class="muted" style="font-size:13px">' + ins.selesai + '/' + ins.langkah.length + ' langkah</span></div><div class="stack mt8">' + ins.langkah.map(function (l, i) { return '<label class="cl-item' + (l.ok ? ' ok' : '') + '"><input type="checkbox" data-centang-admin="' + esc(l.k) + '"' + (l.ok ? ' checked' : '') + '><span class="grow"><span class="t" style="font-size:13.5px;font-weight:600">' + (i + 1) + '. ' + esc(l.t) + '</span>' + (l.ok ? '<span class="muted" style="display:block;font-size:12px">' + esc(l.oleh) + ' · ' + relatif(l.tgl) + '</span>' : '') + '</span></label>'; }).join('') + '</div>' +
        (ins.metode === 'DIBANTU' ? '<div class="g2 mt16"><div class="field"><label>Undangan GitHub</label><select class="in" data-undangan-admin="github">' + ['BELUM', 'TERKIRIM', 'DITERIMA'].map(function (s) { return '<option' + (s === ins.undanganGithub ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div><div class="field"><label>Undangan Vercel</label><select class="in" data-undangan-admin="vercel">' + ['BELUM', 'TERKIRIM', 'DITERIMA'].map(function (s) { return '<option' + (s === ins.undanganVercel ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' : '') +
        '<form class="g2 mt16" data-form-serah>' + UI.bidang({ k: 'tgl', label: 'Tanggal serah terima', tipe: 'tanggal' }, ins.serahTerima || '') + '<div class="field" style="align-self:end">' + UI.bidang({ k: 'akses_dicabut', label: 'Akses tim sudah dicabut / ownership ditransfer', tipe: 'cek' }, ins.aksesDicabut) + '</div><button class="btn btn-dark btn-sm" type="submit">Catat serah terima</button></form>'; }
      m.isi.innerHTML = isi + '</div>';
      m.proyek = p; m.detail = d;
    }).catch(function (er) { m.isi.innerHTML = UI.galatBlok(er, false); });
  };
  gambar();
  m.el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab-proyek]'); if (t) { aktif = t.dataset.tabProyek; gambar(); return; }
    if (e.target.closest('[data-ubah-proyek]')) { m.tutup(); formProyek(m.proyek); return; }
    var bi = e.target.closest('[data-buat-invoice]'); if (bi) { formInvoice(bi.dataset.buatInvoice, function () { gambar(); }); return; }
    var ai = e.target.closest('[data-ai-catatan]'); if (ai) { var f = $('[data-form-tahap]', m.el), d = UI.bacaForm(f); UI.sibuk(ai, T('ai.tulis', { jenis: 'progres', konteks: 'Proyek ' + m.proyek.nama + ', tahap ' + d.tahap + '. ' + (d.catatan || '') }).then(function (r) { $('[name=catatan]', f).value = r.teks; UI.toast('Draf AI dari ' + r.penyedia + '. Periksa sebelum menyimpan.'); }).catch(UI.galat)); }
  });
  m.el.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, d = UI.bacaForm(f), btn = $('button[type=submit]', f);
    if (f.matches('[data-form-tahap]')) { d.id = id; UI.sibuk(btn, T('proyek.tahap', d).then(function (r) { UI.toast(r.tahap ? 'Tahap diperbarui: ' + r.tahap + ' (' + r.persen + '%)' : 'Tersimpan'); gambar(); Router.segarkanDiam(); }).catch(UI.galat)); }
    if (f.matches('[data-form-tiket]')) { d.id = f.dataset.formTiket; UI.sibuk(btn, T('tiket.status', d).then(function () { UI.toast('Tiket diperbarui & klien diberi tahu.'); gambar(); }).catch(UI.galat)); }
    if (f.matches('[data-form-serah]')) { d.id_proyek = id; UI.sibuk(btn, T('inst.serahTerima', d).then(function () { UI.toast('Serah terima dicatat.'); gambar(); }).catch(UI.galat)); }
  });
  m.el.addEventListener('change', function (e) {
    var r = e.target.closest('[data-status-revisi]'); if (r) T('revisi.status', { id: r.dataset.statusRevisi, status: r.value }).then(function () { UI.toast('Status revisi: ' + r.value); }).catch(UI.galat);
    var c = e.target.closest('[data-centang-admin]'); if (c) T('inst.centang', { id_proyek: id, langkah: c.dataset.centangAdmin, nilai: c.checked }).then(function () { gambar(); }).catch(UI.galat);
    var u = e.target.closest('[data-undangan-admin]'); if (u) { var p = { id_proyek: id }; p[u.dataset.undanganAdmin] = u.value; T('inst.undangan', p).then(function () { UI.toast('Status undangan diperbarui.'); }).catch(UI.galat); }
  });
}

/* ================================ INVOICE ================================ */
Router.daftar('admin/invoice', {
  judul: 'Tagihan & Invoice', kerangka: 'tabel',
  muat: function () { return [['invoice.list', {}]]; },
  render: function (ctx) {
    return Q('invoice.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var h = hst('invoice', { status: 'PENDING', cari: '' }), q = h.cari.toLowerCase(), r = d.ringkas;
      var rows = d.rows.filter(function (i) { return (!h.status || i.status === h.status) && (!q || (i.no + ' ' + i.klien + ' ' + i.bisnis + ' ' + i.proyek).toLowerCase().indexOf(q) > -1); });
      ctx.el.innerHTML = kepalaAdmin('receipt', 'Keuangan', 'Tagihan & Invoice', '<button class="btn btn-lime btn-sm" data-buat-invoice="">' + ic('plus') + ' Buat Invoice</button>') +
        '<div class="flex wr antara mb16"><div class="flex wr">' + [['PENDING', 'Menunggu verifikasi'], ['UNPAID', 'Belum dibayar'], ['PAID', 'Lunas'], ['BATAL', 'Batal'], ['', 'Semua']].map(function (s) { return '<button class="chip' + (h.status === s[0] ? ' on' : '') + '" data-filter-inv="' + s[0] + '">' + s[1] + (s[0] ? ' <b>' + (r[s[0]] || 0) + '</b>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="in-ikon" style="min-width:240px">' + ic('search') + '<input class="in" type="search" placeholder="Cari no invoice / klien…" value="' + esc(h.cari) + '" data-cari-inv></div></div>' +
        UI.tabel([{ label: 'No invoice', f: function (i) { return '<b class="mono">' + esc(i.no) + '</b><div class="kecil">' + tgl(i.dibuat) + '</div>'; } }, { label: 'Klien & proyek', f: function (i) { return '<b>' + esc(i.bisnis || i.klien) + '</b><div class="kecil">' + esc(i.proyek) + '</div>'; } },
          { label: 'Termin', f: function (i) { return '<span class="badge b-abu">' + esc(i.termin) + '</span>'; } }, { label: 'Nominal', f: function (i) { return '<b>' + rp(i.nominal) + '</b>'; } },
          { label: 'Jatuh tempo', f: function (i) { return '<span' + (i.terlambat ? ' class="galat"' : '') + '>' + tgl(i.jatuhTempo) + '</span>'; } }, { label: 'Bukti', f: function (i) { return i.adaBukti ? '<button class="btn btn-line btn-xs" data-bukti="' + esc(i.no) + '">' + ic('eye') + ' Lihat</button>' : '<span class="kecil">—</span>'; } },
          { label: 'Status', f: function (i) { return badge(i.status) + (i.oleh ? '<div class="kecil">' + esc(i.oleh) + '</div>' : ''); } },
          { label: '', kelas: 'aksi', f: function (i) { return (i.status === 'PENDING' || i.status === 'UNPAID' ? '<button class="btn btn-lime btn-xs" data-setujui="' + esc(i.no) + '">' + ic('check') + ' PAID</button> ' + (i.status === 'PENDING' ? '<button class="btn btn-line btn-xs" data-tolak="' + esc(i.no) + '">Tolak</button> ' : '<button class="btn btn-line btn-xs" data-batal-inv="' + esc(i.no) + '">Batal</button> ') : '') + '<button class="btn btn-line btn-xs" data-unduh-inv="' + esc(i.no) + '" title="Unduh PDF">' + ic('download') + '</button>' +
            (i.status !== 'BATAL' ? ' <button class="btn btn-line btn-xs" data-ulang-pdf="' + esc(i.no) + '" title="Cetak ulang PDF dengan logo & TTD terbaru">' + ic('refresh-cw') + '</button>' : ''); } }],
          rows, { kosong: h.status === 'PENDING' ? 'Tidak ada pembayaran menunggu verifikasi' : 'Belum ada invoice', kunci: 'no' });
    });
  }
});
document.addEventListener('click', function (e) {
  var f = e.target.closest('[data-filter-inv]'); if (f) { hst('invoice').status = f.dataset.filterInv; Router.renderUlang(true); return; }
  var b = e.target.closest('[data-buat-invoice]'); if (b && !b.closest('.lapis')) { formInvoice(b.dataset.buatInvoice); return; }
  var x = e.target.closest('[data-batal-inv]'); if (x) UI.konfirmasi('Batalkan invoice <b>' + esc(x.dataset.batalInv) + '</b>?', { ok: 'Batalkan', bahaya: true, alasan: 'Alasan pembatalan' }).then(function (a) { if (a === false) return; T('invoice.batal', { no: x.dataset.batalInv, catatan: a || 'Dibatalkan' }).then(function () { UI.toast('Invoice dibatalkan.'); Router.muatUlang(); }).catch(UI.galat); });
  var ul = e.target.closest('[data-ulang-pdf]');                                               // v1.2: cetak ulang PDF lama → ikut logo & TTD elektronik
  if (ul) { UI.konfirmasi('Cetak ulang PDF invoice <b>' + esc(ul.dataset.ulangPdf) + '</b> dengan logo & tanda tangan elektronik terbaru? Berkas PDF lama diganti.', { ok: 'Cetak ulang' }).then(function (y) { if (y) UI.sibuk(ul, T('invoice.pdf', { no: ul.dataset.ulangPdf, ulang: true }).then(function (fl) { UI.toast('PDF baru dibuat.'); unduhB64(fl.b64, fl.nama, fl.mime); }).catch(UI.galat)); }); return; }
  var u = e.target.closest('[data-unduh-inv]'); if (u && !document.querySelector('script[src*="portal.js"]')) { UI.sibuk(u, T('invoice.pdf', { no: u.dataset.unduhInv }).then(function (fl) { unduhB64(fl.b64, fl.nama, fl.mime); }).catch(UI.galat)); }
  var r = e.target.closest('[data-unduh-rilis]'); if (r && !document.querySelector('script[src*="portal.js"]')) { UI.sibuk(r, T('rilis.unduh', { id: r.dataset.unduhRilis }).then(function (fl) { window.open(fl.lihat, '_blank', 'noopener'); }).catch(UI.galat)); }
});
document.addEventListener('input', debounce(function (e) { var c = e.target.closest && e.target.closest('[data-cari-inv]'); if (!c) return; hst('invoice').cari = c.value.trim(); Router.renderUlang(true).then(function () { var i = $('[data-cari-inv]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 250));
function formInvoice(idProyek, selesai) {
  Q('proyek.list', {}, { tunggu: true }).then(function (ps) {
    var m = UI.modal({ judul: 'Buat Invoice', isi: '<form class="stack" data-form-inv>' + UI.bidang({ k: 'id_proyek', label: 'Proyek', tipe: 'pilih', wajib: true, opsi: [['', '— pilih proyek —']].concat(ps.map(function (p) { return [p.id, p.nama + ' · ' + (p.bisnis || p.klien)]; })) }, idProyek) +
      '<div data-info-kontrak class="muted" style="font-size:13px"></div><div class="g2">' + UI.bidang({ k: 'termin', label: 'Termin', tipe: 'pilih', opsi: [['DP', 'DP (uang muka)'], ['PELUNASAN', 'Pelunasan'], ['LAINNYA', 'Lainnya']] }) +
      '<div class="field"><label>Hitung dari</label><div class="seg" data-mode><button type="button" class="on" data-m="persen">% nilai kontrak</button><button type="button" data-m="nominal">Nominal</button></div></div></div><div class="g2">' +
      UI.bidang({ k: 'nilai', label: 'Persen (%)', tipe: 'angka', wajib: true }, 50) + UI.bidang({ k: 'jatuh_tempo', label: 'Jatuh tempo', tipe: 'tanggal', wajib: true }, tambahHari(7)) + '</div>' +
      '<div data-pratinjau-nominal style="font-size:22px;font-weight:800"></div>' + UI.bidang({ k: 'deskripsi', label: 'Deskripsi (opsional)', ph: 'Otomatis: Termin DP 50% — Nama Proyek' }) + UI.bidang({ k: 'catatan', label: 'Catatan di invoice', tipe: 'area' }) +
      '<div data-bidang-kustom></div>' + UI.bidang({ k: 'kirim', label: 'Kirim invoice (PDF) ke klien via email/WA', tipe: 'cek' }, true) + '</form>',
      kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>' + ic('receipt') + ' Terbitkan Invoice</button>' });
    var mode = 'persen', info = { nilaiKontrak: 0, bidang: [] }, f = $('[data-form-inv]', m.el);
    var hitung = function () { var v = Number($('[name=nilai]', f).value) || 0, n = mode === 'persen' ? Math.round(info.nilaiKontrak * v / 100) : v; $('[data-pratinjau-nominal]', f).innerHTML = n ? rp(n) + ' <span class="muted" style="font-size:13px;font-weight:500">akan ditagihkan</span>' : ''; };
    var muatInfo = function () {
      var pid = $('[name=id_proyek]', f).value; if (!pid) return;
      T('invoice.form', { id_proyek: pid }, { diam: true }).then(function (x) {
        info = x; $('[data-info-kontrak]', f).innerHTML = 'Nilai kontrak <b>' + rp(x.nilaiKontrak) + '</b> · sudah ditagih <b>' + rp(x.sudahDitagih) + '</b> · sisa <b>' + rp(Math.max(0, x.nilaiKontrak - x.sudahDitagih)) + '</b>' + (x.templateAda ? '' : ' · <span class="galat">template invoice belum dipasang</span>');
        $('[data-bidang-kustom]', f).innerHTML = x.bidang.length ? '<b class="lbl">Kolom tambahan dari template</b><div class="g2 mt8">' + x.bidang.map(function (b) { return UI.bidang({ k: 'isi_' + b.kunci, label: b.label, tipe: { area: 'area', angka: 'angka', tanggal: 'tanggal', pilihan: 'pilih' }[b.tipe] || 'teks', opsi: b.opsi, bantu: b.bantu, wajib: b.wajib }); }).join('') + '</div>' : '';
        hitung();
      }).catch(function () { });
    };
    f.addEventListener('change', function (e) { if (e.target.name === 'id_proyek') muatInfo(); }); f.addEventListener('input', hitung);
    $('[data-mode]', f).addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('[data-m]', f).forEach(function (x) { x.classList.toggle('on', x === b); }); $('label[for^="f_nilai"]', f).textContent = mode === 'persen' ? 'Persen (%)' : 'Nominal (Rp)'; hitung(); });
    muatInfo();
    $('[data-simpan]', m.el).onclick = function (e) {
      var d = UI.bacaForm(f), isian = {}; Object.keys(d).forEach(function (k) { if (k.indexOf('isi_') === 0) { isian[k.slice(4)] = d[k]; delete d[k]; } });
      d.mode = mode; d.isian = isian;
      if (!d.id_proyek) { UI.toast('Pilih proyek.', 'bad'); return; }
      UI.sibuk(e.currentTarget, T('invoice.buat', d).then(function (r) { m.tutup(); UI.toast('Invoice ' + r.no + ' terbit' + (r.pdf ? ' (PDF siap).' : '.')); if (selesai) selesai(); else { var hi = hst('invoice'); hi.status = 'UNPAID'; hi.cari = ''; Router.muatUlang(); } }).catch(UI.galat));
    };
  }).catch(UI.galat);
}

/* ================================ RELEASE VAULT ================================ */
Router.daftar('admin/rilis', {
  judul: 'Release Vault', kerangka: 'tabel',
  muat: function () { return [['rilis.list', {}]]; },
  render: function (ctx) {
    return Q('rilis.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepalaAdmin('file-archive', 'Release vault', 'Arsip Rilis per Versi', '<button class="btn btn-lime btn-sm" data-aksi="unggah-rilis">' + ic('cloud-upload') + ' Unggah Rilis (.zip)</button>') +
        '<p class="muted mb16" style="font-size:13.5px">Satu paket ZIP per versi (PRD + UI/UX + GAS + Frontend) tersimpan di <code class="mono">Proyek/…/Rilis/</code>. Unggahan langsung ke Google Drive lewat sesi resumable — tidak melalui payload Apps Script.</p>' +
        UI.tabel([{ label: 'Versi', f: function (r) { return '<b class="mono">' + esc(r.versi) + '</b> ' + (r.final ? '<span class="badge b-gelap">final</span>' : ''); } }, { label: 'Proyek', f: function (r) { return esc(r.proyek); } }, { label: 'Isi paket', f: function (r) { return '<span class="kecil">' + esc(r.isi.join(', ') || '-') + '</span>'; } },
          { label: 'Ukuran', f: function (r) { return ukuranB(r.ukuran); } }, { label: 'Tanggal', f: function (r) { return tglJam(r.tgl); } }, { label: 'Akses klien', f: function (r) { return r.terkunci ? '<span class="badge b-gelap">' + ic('lock', 'sm') + ' terkunci</span>' : '<span class="badge b-hijau">terbuka</span>'; } },
          { label: '', kelas: 'aksi', f: function (r) { return '<button class="btn btn-line btn-xs" data-unduh-rilis="' + esc(r.id) + '">' + ic('external-link') + '</button> <button class="btn btn-line btn-xs" data-hapus-rilis="' + esc(r.id) + '">' + ic('trash-2') + '</button>'; } }], rows, { kosong: 'Belum ada rilis', kosongSub: 'Unggah paket ZIP pertama untuk proyek klien.' });
    });
  }
});
document.addEventListener('click', function (e) {
  var u = e.target.closest('[data-aksi="unggah-rilis"]'); if (u) { formRilis(u.dataset.proyek || ''); return; }
  var h = e.target.closest('[data-hapus-rilis]'); if (h) UI.konfirmasi('Hapus rilis ini dari vault? Berkas di Drive ikut dipindahkan ke Sampah.', { ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('rilis.hapus', { id: h.dataset.hapusRilis, hapusFile: true }).then(function () { UI.toast('Rilis dihapus.'); Router.muatUlang(); }).catch(UI.galat); });
});
function formRilis(idProyek) {
  Q('proyek.list', {}, { tunggu: true }).then(function (ps) {
    var m = UI.modal({ judul: 'Unggah Rilis ke Vault', isi: '<form class="stack" data-form-rilis>' + UI.bidang({ k: 'id_proyek', label: 'Proyek', tipe: 'pilih', wajib: true, opsi: [['', '— pilih proyek —']].concat(ps.map(function (p) { return [p.id, p.nama + ' · ' + (p.bisnis || p.klien)]; })) }, idProyek) +
      UI.bidang({ k: 'tag_versi', label: 'Tag versi', wajib: true, ph: 'v1.0-alpha · v1.1-rev1 · v2.0-final' }) + '<div class="field"><label>Isi paket</label><div class="flex wr">' + ['PRD', 'UIUX', 'GAS', 'Frontend'].map(function (x) { return '<label class="cek"><input type="checkbox" name="isi_' + x + '" checked> ' + x + '</label>'; }).join('') + '</div></div>' +
      UI.bidang({ k: 'final', label: 'Ini rilis FINAL (terkunci sampai pelunasan PAID)', tipe: 'cek' }) + UI.bidang({ k: 'catatan', label: 'Catatan rilis', tipe: 'area' }) +
      '<label class="unggah" data-zona-zip><input type="file" accept=".zip,application/zip,application/x-zip-compressed" data-zip>' + ic('cloud-upload', 'lg') + '<div class="mt8"><b data-nama-zip>Pilih berkas .zip</b></div><small class="muted">Diunggah langsung ke Google Drive (resumable)</small></label><div class="bar-progres" data-bar hidden><i style="width:0"></i></div>' +
      '<details><summary class="muted" style="cursor:pointer;font-size:13px">Unggahan gagal? Tempel tautan Google Drive</summary><input class="in mt8" name="link" placeholder="https://drive.google.com/file/d/…/view"></details>' + UI.bidang({ k: 'beritahu', label: 'Beri tahu klien', tipe: 'cek' }, true) + '</form>',
      kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>' + ic('cloud-upload') + ' Unggah & Simpan</button>' });
    var f = $('[data-form-rilis]', m.el), berkas = null;
    $('[data-zip]', f).onchange = function (e) { berkas = e.target.files[0]; $('[data-nama-zip]', f).textContent = berkas ? berkas.name + ' · ' + ukuranB(berkas.size) : 'Pilih berkas .zip'; };
    $('[data-simpan]', m.el).onclick = function (e) {
      var d = UI.bacaForm(f), btn = e.currentTarget; d.isi_paket = ['PRD', 'UIUX', 'GAS', 'Frontend'].filter(function (x) { return d['isi_' + x]; });
      if (!d.id_proyek || !d.tag_versi) { UI.toast('Pilih proyek dan isi tag versi.', 'bad'); return; }
      if (!berkas && !d.link) { UI.toast('Pilih berkas .zip atau tempel tautan Drive.', 'bad'); return; }
      var bar = $('[data-bar]', f), set = function (p) { bar.hidden = false; $('i', bar).style.width = Math.round(p * 100) + '%'; };
      var jalan = berkas ? unggahResumable(berkas, d.id_proyek, set) : Promise.resolve(null);
      UI.sibuk(btn, jalan.then(function (idFile) { if (idFile) d.id_file = idFile; return T('rilis.simpan', d); }).then(function () { m.tutup(); UI.toast('Rilis ' + d.tag_versi + ' tersimpan di Release Vault.'); Router.muatUlang(); }).catch(function (er) { UI.galat(er); }));
    };
  }).catch(UI.galat);
}
/** Unggah langsung ke Drive (sesi resumable dari server). Bila diblokir CORS → potongan 4 MB lewat server. */
function unggahResumable(file, idProyek, progres) {
  return T('rilis.sesi', { id_proyek: idProyek, nama: file.name, ukuran: file.size, mime: file.type || 'application/zip', asal: location.origin }).then(function (s) {
    return new Promise(function (ok, gagal) {
      var xhr = new XMLHttpRequest(); xhr.open('PUT', s.uri); xhr.setRequestHeader('Content-Type', file.type || 'application/zip');
      xhr.upload.onprogress = function (ev) { if (ev.lengthComputable) progres(ev.loaded / ev.total); };
      xhr.onload = function () { if (xhr.status === 200 || xhr.status === 201) { try { ok(JSON.parse(xhr.responseText).id); } catch (e) { gagal(e); } } else gagal(new Error('HTTP ' + xhr.status)); };
      xhr.onerror = function () { gagal(new Error('CORS')); };
      xhr.send(file);
    }).catch(function () {
      UI.toast('Unggahan langsung diblokir browser — beralih ke unggahan bertahap lewat server…', 'warn');
      var POT = s.potong || 4 * 1024 * 1024, mulai = 0;
      var kirim = function () {
        var bagian = file.slice(mulai, Math.min(file.size, mulai + POT));
        return bacaB64(bagian).then(function (b64) { return T('rilis.potong', { uri: s.uri, mulai: mulai, total: file.size, b64: b64 }, { diam: true }); }).then(function (r) {
          if (r.selesai) { progres(1); return r.id; }
          mulai = r.diterima; progres(mulai / file.size); return kirim();
        });
      };
      return kirim();
    });
  });
}

/* ================================ INSTALASI & MODUL ================================ */
Router.daftar('admin/instalasi', {
  judul: 'Panduan Instalasi', kerangka: 'tabel',
  muat: function () { return [['proyek.list', {}], ['modul.list', {}]]; },
  render: function (ctx) {
    return Promise.all([Q('proyek.list', {}), Q('modul.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var ps = h[0], mods = h[1], grup = {};
      mods.forEach(function (e) { var k = e.jalur + '|' + e.id_modul; (grup[k] = grup[k] || { jalur: e.jalur, id: e.id_modul, judul: e.judul, eps: [] }).eps.push(e); });
      ctx.el.innerHTML = kepalaAdmin('book-open', 'Instalasi', 'Instalasi & Modul Tutorial', '<button class="btn btn-lime btn-sm" data-episode-baru>' + ic('plus') + ' Episode Baru</button>') +
        '<div class="grid g-1-1" style="align-items:start"><section class="card"><h3>Proyek & jalur instalasi</h3><div class="stack mt16">' + (ps.length ? ps.map(function (p) { return '<div class="cl-item" style="cursor:pointer" data-proyek-buka="' + esc(p.id) + '"><span class="ikon-bulat" style="width:32px;height:32px">' + ic(p.metode === 'DIBANTU' ? 'users' : 'user', 'sm') + '</span><div class="grow"><b style="font-size:14px">' + esc(p.nama) + '</b><div class="muted" style="font-size:12.5px">' + esc(p.bisnis || p.klien) + ' · jalur ' + (p.metode === 'DIBANTU' ? 'B dibantu' : 'A mandiri') + '</div></div><span class="badge b-abu">' + esc(p.tahap) + '</span></div>'; }).join('') : UI.kosong('Belum ada proyek')) + '</div></section>' +
        '<section class="card"><h3>Modul tutorial berepisode</h3><p class="muted" style="font-size:13px">Modul standar dipakai ulang oleh banyak klien sesuai jalur instalasi proyeknya.</p>' + Object.keys(grup).map(function (k) { var g = grup[k]; return '<div class="mt16"><div class="flex antara"><b>' + esc(g.judul) + '</b><span class="badge ' + (g.jalur === 'DIBANTU' ? 'b-gelap' : 'b-mint') + '">jalur ' + (g.jalur === 'DIBANTU' ? 'b' : 'a') + '</span></div><div class="stack mt8">' + g.eps.map(function (e) { return '<div class="cl-item"><span class="ikon-bulat" style="width:28px;height:28px;font-size:12px">' + e.urutan_episode + '</span><div class="grow"><b style="font-size:13.5px">' + esc(e.judul_episode) + '</b><div class="muted" style="font-size:12px">' + esc(e.durasi || '') + ' · ' + (e.link_video ? 'video terpasang' : '<span class="galat">belum ada video</span>') + (e.aktif === 'TIDAK' ? ' · nonaktif' : '') + '</div></div><button class="btn btn-line btn-xs" data-episode-ubah="' + esc(e.id) + '">' + ic('pencil') + '</button></div>'; }).join('') + '</div></div>'; }).join('') + '</section></div>';
      ctx.el.modul = mods;
    });
  }
});
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-episode-baru]'), u = e.target.closest('[data-episode-ubah]'); if (!b && !u) return;
  var mods = (Router.ctx && Router.ctx.el.modul) || [], ep = u ? mods.filter(function (x) { return x.id === u.dataset.episodeUbah; })[0] : {};
  var m = UI.modal({ judul: u ? 'Ubah episode' : 'Episode baru', isi: '<form>' + UI.form([{ k: 'id_modul', label: 'ID modul', wajib: true, ph: 'MOD-MANDIRI' }, { k: 'judul', label: 'Judul modul', wajib: true }, { k: 'jalur', label: 'Jalur', tipe: 'pilih', opsi: [['MANDIRI', 'A — Mandiri'], ['DIBANTU', 'B — Dibantu']] }, { k: 'urutan_episode', label: 'Urutan episode', tipe: 'angka' },
    { k: 'judul_episode', label: 'Judul episode', wajib: true, lebar: 'penuh' }, { k: 'link_video', label: 'Link video (YouTube / Google Drive)', tipe: 'url', lebar: 'penuh' }, { k: 'durasi', label: 'Durasi', ph: '05:30' }, { k: 'aktif', label: 'Aktif', tipe: 'cek' }], Object.assign({ aktif: true, urutan_episode: 1 }, ep, { aktif: ep && ep.aktif !== 'TIDAK' })) + '</form>',
    kaki: (u ? '<button class="btn btn-line btn-sm" data-hapus-ep style="margin-right:auto">' + ic('trash-2') + ' Hapus</button>' : '') + '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-simpan>Simpan</button>' });
  $('[data-simpan]', m.el).onclick = function (ev) { var d = UI.bacaForm($('form', m.el)); if (u) d.id = ep.id; UI.sibuk(ev.currentTarget, T('modul.simpan', d).then(function () { m.tutup(); UI.toast('Episode disimpan.'); Router.muatUlang(); }).catch(UI.galat)); };
  var h = $('[data-hapus-ep]', m.el); if (h) h.onclick = function () { T('modul.hapus', { id: ep.id }).then(function () { m.tutup(); UI.toast('Episode dihapus.'); Router.muatUlang(); }).catch(UI.galat); };
});

/* ================================ MENU HP ================================ */
Router.daftar('admin/menu', { judul: 'Menu', render: function (ctx) { ctx.el.innerHTML = kepalaAdmin('menu', 'Navigasi', 'Semua Menu') + '<div class="g2">' + menuUntuk('admin').map(function (m) { return '<a class="card flex naik" href="#/admin/' + m[0] + '" style="color:inherit;text-decoration:none"><span class="ikon-bulat">' + ic(m[2]) + '</span><b>' + m[1] + '</b>' + ic('chevron-right', 'muted') + '</a>'; }).join('') + '</div><button class="btn btn-dark btn-blok mt24" data-aksi="keluar">' + ic('log-out') + ' Keluar</button>'; } });

/* Pencarian global topbar: klien, proyek, invoice dari cache data */
document.addEventListener('input', debounce(function (e) {
  var c = e.target.closest && e.target.closest('[data-cari-global]'); if (!c) return;
  var q = c.value.trim().toLowerCase(), wadah = $('[data-hasil-global]');
  if (!wadah) { wadah = document.createElement('div'); wadah.setAttribute('data-hasil-global', ''); wadah.className = 'card'; wadah.style.cssText = 'position:absolute;top:46px;left:0;right:0;z-index:50;max-height:60vh;overflow:auto;padding:8px'; c.parentNode.style.position = 'relative'; c.parentNode.appendChild(wadah); }
  if (q.length < 2) { wadah.hidden = true; return; }
  Promise.all([Q('klien.list', { status: '', cari: '', halaman: 1 }), Q('proyek.list', {}), Q('invoice.list', {})]).then(function (h) {
    var hasil = h[0].rows.filter(function (k) { return (k.nama + k.email + k.hp + k.bisnis).toLowerCase().indexOf(q) > -1; }).slice(0, 5).map(function (k) { return ['user', k.nama, k.email, 'data-klien="' + esc(k.id) + '"']; })
      .concat(h[1].filter(function (p) { return (p.nama + p.klien + p.bisnis).toLowerCase().indexOf(q) > -1; }).slice(0, 5).map(function (p) { return ['square-kanban', p.nama, p.tahap, 'data-proyek-buka="' + esc(p.id) + '"']; }))
      .concat(h[2].rows.filter(function (i) { return (i.no + i.klien).toLowerCase().indexOf(q) > -1; }).slice(0, 5).map(function (i) { return ['receipt', i.no, rp(i.nominal) + ' · ' + i.status, 'data-unduh-inv="' + esc(i.no) + '"']; }));
    wadah.hidden = false;
    wadah.innerHTML = hasil.length ? hasil.map(function (x) { return '<button class="cl-item" style="width:100%;border:0;text-align:left;cursor:pointer;color:#0B1F14" ' + x[3] + '>' + ic(x[0], 'hijau') + '<span class="grow"><b style="font-size:13.5px">' + esc(x[1]) + '</b><span class="muted" style="display:block;font-size:12px">' + esc(x[2]) + '</span></span></button>'; }).join('') : '<p class="muted" style="padding:10px;font-size:13px">Tidak ada hasil.</p>';
  }).catch(function () { });
}, 250));
document.addEventListener('click', function (e) { var w = $('[data-hasil-global]'); if (w && !e.target.closest('.cari-tb')) w.hidden = true; });

/* prefetch saat idle */
Data.prefetch([['lap.ringkasan', {}], ['proyek.list', {}], ['invoice.list', {}], ['klien.list', { status: '', cari: '', halaman: 1 }], ['rilis.list', {}], ['modul.list', {}],
  ['lead.list', {}], ['blast.list', {}], ['konten.list', { tabel: 'Layanan' }], ['set.list', {}]]);   // 1 batch (10 aksi) → semua menu utama siap seketika

/* ================= v1.1: link formulir pendaftaran klien (bagikan ke calon klien) ================= */
function urlPendaftaran() { var dasar = ((Sesi.boot || {}).appUrl || (location.origin + location.pathname)).replace(/[#?].*$/, '').replace(/\/+$/, ''); return dasar + '/#/pendaftaran'; }
function bukaLinkDaftar() {
  var u = urlPendaftaran(), studio = (Sesi.boot || {}).studio || 'kami';
  var pesan = 'Halo! Untuk memulai proyek bersama ' + studio + ', silakan isi formulir pendaftaran & brief aplikasi berikut (±3–5 menit). Bila ada, siapkan logo aplikasi dan contoh data Excel yang biasa dipakai agar aplikasinya bisa kami rancang lebih tepat:\n' + u + '\n\nSetelah disetujui, Anda bisa memantau progres, tagihan, dan rilis aplikasi di portal klien. Contoh portofolio kami juga ada di halaman tersebut.';
  var m = UI.modal({ judul: 'Link Pendaftaran Klien', isi: '<p class="muted" style="font-size:14px">Bagikan tautan ini ke calon klien. Mereka mengisi data diri, <b>brief aplikasi</b> (nama aplikasi, masalah yang ingin diselesaikan, siapa penggunanya), serta melampirkan <b>logo</b> & <b>contoh data Excel</b>. Pendaftaran masuk ke <b>Manajemen Klien</b> dengan status <i>menunggu verifikasi</i>.</p>' +
    '<div class="tautan-daftar mt16">' + ic('link', 'hijau') + '<span class="grow">' + esc(u) + '</span></div>' +
    '<div class="flex wr mt16"><button class="btn btn-lime btn-sm" data-salin-teks="' + esc(u) + '">' + ic('copy') + ' Salin link</button><a class="btn btn-line btn-sm" href="https://wa.me/?text=' + encodeURIComponent(pesan) + '" target="_blank" rel="noopener">' + ic('message-circle') + ' Bagikan via WhatsApp</a><a class="btn btn-line btn-sm" href="#/pendaftaran" target="_blank" rel="noopener">' + ic('external-link') + ' Buka halaman</a></div>' +
    '<div class="field mt24"><label>Contoh pesan (bisa disunting)</label><textarea class="in" rows="6" data-pesan-daftar>' + esc(pesan) + '</textarea></div><button class="btn btn-line btn-sm" data-salin-pesan-daftar>' + ic('copy') + ' Salin pesan</button>' +
    ((Sesi.boot || {}).appUrl ? '' : '<div class="panduan-ukuran mt16">' + ic('info', 'sm') + '<span>Alamat aplikasi belum tercatat di server — link memakai alamat browser ini. Masuk sekali lewat alamat resmi (GitHub Pages) agar tercatat otomatis.</span></div>') });
  m.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-salin-teks]'); if (b) salin(b.dataset.salinTeks);
    if (e.target.closest('[data-salin-pesan-daftar]')) salin($('[data-pesan-daftar]', m.el).value);
  });
}
document.addEventListener('click', function (e) { if (e.target.closest('[data-aksi="link-daftar"]')) bukaLinkDaftar(); });
