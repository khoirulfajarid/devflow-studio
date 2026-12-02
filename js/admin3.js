/* admin3.js — v1.2 (dimuat bersama admin.js & admin2.js; hanya berisi fungsi yang dipanggil saat dipakai)
   1) Papan Kanban: kartu proyek bisa diseret antar 8 tahap (mouse, sentuh: tekan-tahan, atau tombol "Pindah ke…").
   2) Brief aplikasi dari halaman pendaftaran di laci detail klien (+ unduh lampiran, buat proyek dari brief).
   3) Panel logo & tanda tangan elektronik (QR) untuk template invoice. */

/* ================================ 1. PAPAN KANBAN ================================ */
var TAHAP_PAPAN = [['Onboarding', '#012114'], ['Pengerjaan v1', '#9ED736'], ['Revisi 1', '#8CC42C'], ['Revisi 2', '#5D911D'], ['Revisi 3', '#3F7A1C'],
  ['Meeting Review', '#34453F'], ['Finalisasi', '#B7C4BD'], ['Maintenance', '#022A18']];
var Papan = {
  seret: null, baruSeret: 0,
  pref: function (k, v) { try { if (v === undefined) return localStorage.getItem('df_papan_' + k); localStorage.setItem('df_papan_' + k, v); } catch (e) { return null; } },
  tanya: function () { return Papan.pref('tanya') !== '0'; },
  /** Lepas penahan penyegaran latar; susulkan render bila ada data baru yang tertahan selama menyeret. */
  lepasKotor: function (susul) { var c = Router.ctx; if (!c) return; c.kotor = false; if (susul !== false && c.tertunda) { c.tertunda = false; Router.segarkanDiam(); } else if (susul === false) c.tertunda = false; },
  beritahu: function () { return Papan.pref('beritahu') !== '0'; },
  kartu: function (p) {
    return '<article class="kartu-kb" tabindex="0" data-proyek-buka="' + esc(p.id) + '" data-kartu="' + esc(p.id) + '" data-tahap="' + esc(p.tahap) + '" aria-label="' + esc(p.nama + ' — ' + p.tahap) + '">' +
      '<div class="kb-atas"><span class="kb-pegang" aria-hidden="true">' + ic('grip-vertical', 'sm') + '</span>' + logoProyek(p.logo, 'kecil') + '<span class="badge b-gelap">' + esc(p.bisnis || p.klien) + '</span>' +
      '<button type="button" class="kb-pindah" data-pindah-kartu="' + esc(p.id) + '" title="Pindah ke tahap lain" aria-label="Pindahkan ' + esc(p.nama) + ' ke tahap lain">' + ic('arrow-right-left', 'sm') + '</button></div>' +
      '<h4>' + esc(p.nama) + '</h4>' +
      '<div class="flex antara" style="font-size:12.5px"><span class="muted" data-kb-tahap>' + esc(p.tahap) + '</span><b data-kb-persen>' + p.persen + '%</b></div>' + persen(p.persen) +
      '<div class="flex antara" style="font-size:12.5px"><span class="muted">' + ic('calendar', 'sm') + ' ' + (p.target ? tgl(p.target) : 'tanpa target') + '</span>' +
      (p.tagihanTerbuka ? '<span class="badge b-lime">' + p.tagihanTerbuka + ' tagihan</span>' : p.statusWa === 'TERVERIFIKASI' ? '<span class="hijau" style="font-size:11px">' + ic('circle-check', 'sm') + ' WA valid</span>' : '<span class="avatar" style="width:26px;height:26px;font-size:11px">' + esc(inisial(p.klien)) + '</span>') + '</div></article>';
  },
  html: function (rows) {
    var per = {}; TAHAP_PAPAN.forEach(function (t) { per[t[0]] = []; });
    rows.forEach(function (p) { (per[p.tahap] || per.Onboarding).push(p); });
    return '<div class="papan-alat"><div class="papan-nav" role="tablist" aria-label="Lompat ke tahap">' + TAHAP_PAPAN.map(function (t, i) { return '<button class="chip" data-ke-kolom="' + i + '"><i style="background:' + t[1] + '"></i>' + esc(t[0]) + ' <b data-jml-nav="' + esc(t[0]) + '">' + per[t[0]].length + '</b></button>'; }).join('') + '</div>' +
      '<label class="saklar-mini"><input type="checkbox" data-papan-tanya' + (Papan.tanya() ? ' checked' : '') + '><span></span>Tanya dulu sebelum memindah</label></div>' +
      '<p class="papan-petunjuk">' + ic('hand-grab', 'sm') + ' <span><b>Seret kartu</b> ke kolom tahap lain untuk memindahkan · di HP: <b>tekan-tahan kartu</b> lalu geser, atau ketuk ' + ic('arrow-right-left', 'sm') + '</span></p>' +
      '<div class="papan" data-papan>' + TAHAP_PAPAN.map(function (t) {
        return '<section class="kolom-kb" data-kolom="' + esc(t[0]) + '" style="--warna:' + t[1] + '"><div class="kp"><span class="kp-titik"></span>' + esc(t[0]) + '<span class="badge b-abu" style="margin-left:auto" data-jml>' + per[t[0]].length + '</span></div>' +
          '<div class="kb-isi">' + per[t[0]].map(Papan.kartu).join('') + '<p class="kb-kosong">Belum ada proyek · seret kartu ke sini</p></div></section>';
      }).join('') + '</div>';
  },
  hitung: function (papan) {
    $$('.kolom-kb', papan).forEach(function (k) {
      var n = $$('.kartu-kb', k).length; $('[data-jml]', k).textContent = n;
      var nav = $('[data-jml-nav="' + k.dataset.kolom + '"]'); if (nav) nav.textContent = n;
    });
  },
  /* ---------- seret dengan Pointer Events (mouse, pena, sentuh) ---------- */
  turun: function (e) {
    var kartu = e.target.closest && e.target.closest('.papan .kartu-kb');
    if (!kartu || Papan.seret || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button,a,input,select,textarea')) return;
    var s = Papan.seret = { kartu: kartu, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId, sentuh: e.pointerType !== 'mouse', aktif: false, timer: 0,
      kotorLama: Router.ctx ? Router.ctx.kotor : false };
    if (Router.ctx) Router.ctx.kotor = true;                                              // tahan penyegaran latar selama kartu ditekan
    if (s.sentuh) s.timer = setTimeout(function () { if (Papan.seret === s) Papan.aktifkan(); }, 260);   // sentuh: tekan-tahan agar tetap bisa menggeser layar
    document.addEventListener('pointermove', Papan.gerak); document.addEventListener('pointerup', Papan.lepas); document.addEventListener('pointercancel', Papan.batalSeret);
  },
  aktifkan: function () {
    var s = Papan.seret; if (!s.kartu.isConnected) { Papan.bersihkan(); return; }
    var r = s.kartu.getBoundingClientRect();
    s.aktif = true; s.dx = s.x0 - r.left; s.dy = s.y0 - r.top; s.asal = s.kartu.parentNode; s.sesudah = s.kartu.nextSibling;
    s.hantu = s.kartu.cloneNode(true); s.hantu.classList.add('kb-hantu'); s.hantu.removeAttribute('data-proyek-buka'); s.hantu.style.width = r.width + 'px';
    document.body.appendChild(s.hantu); s.kartu.classList.add('kb-asal'); document.body.classList.add('kb-menyeret');
    if (Router.ctx) Router.ctx.kotor = true;                                              // jangan disegarkan di latar saat menyeret
    if (s.sentuh && navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { } }
    Papan.taruh(s.x, s.y); Papan.gulirOtomatis();
  },
  gerak: function (e) {
    var s = Papan.seret; if (!s || e.pointerId !== s.id) return;
    s.x = e.clientX; s.y = e.clientY;
    var jarak = Math.abs(s.x - s.x0) + Math.abs(s.y - s.y0);
    if (!s.aktif) { if (s.sentuh) { if (jarak > 10) Papan.bersihkan(); } else if (jarak > 6) Papan.aktifkan(); return; }
    e.preventDefault(); Papan.taruh(s.x, s.y);
  },
  taruh: function (x, y) {
    var s = Papan.seret; s.hantu.style.transform = 'translate(' + (x - s.dx) + 'px,' + (y - s.dy) + 'px) rotate(2deg)';
    var el = document.elementFromPoint(x, y), kolom = el && el.closest('.papan .kolom-kb');
    if (kolom !== s.target) { if (s.target) s.target.classList.remove('kb-sasaran'); s.target = kolom; if (kolom) kolom.classList.add('kb-sasaran'); }
  },
  gulirOtomatis: function () {
    var s = Papan.seret; if (!s || !s.aktif) return;
    var papan = $('[data-papan]'), lebar = window.innerWidth, tinggi = window.innerHeight, tepi = 72;
    var laju = function (jarak) { return Math.round(3 + 15 * Math.max(0, Math.min(1, (tepi - jarak) / tepi))); };   // makin ke tepi makin cepat
    if (papan) {
      var r = papan.getBoundingClientRect(), kanan = Math.min(r.right, lebar) - s.x, kiri = s.x - Math.max(r.left, 0);
      if (kanan < tepi) papan.scrollLeft += laju(kanan); else if (kiri < tepi) papan.scrollLeft -= laju(kiri);
    }
    if (tinggi - s.y < tepi) window.scrollBy(0, laju(tinggi - s.y)); else if (s.y < tepi + 40) window.scrollBy(0, -laju(s.y - 40));
    Papan.taruh(s.x, s.y);
    requestAnimationFrame(Papan.gulirOtomatis);
  },
  lepas: function (e) {
    var s = Papan.seret; if (!s || (e && e.pointerId !== s.id)) return;
    var aktif = s.aktif, target = s.target, kartu = s.kartu;
    Papan.bersihkan();
    if (!aktif) return;
    Papan.baruSeret = Date.now();
    if (target && target.dataset.kolom !== kartu.dataset.tahap) Papan.pindah(kartu, target.dataset.kolom, { asal: s.asal, sesudah: s.sesudah });
    else Papan.lepasKotor();
  },
  batalSeret: function () { var s = Papan.seret; Papan.bersihkan(); if (s && s.aktif) Papan.lepasKotor(); },
  bersihkan: function () {
    var s = Papan.seret; if (!s) return;
    clearTimeout(s.timer); Papan.seret = null;
    document.removeEventListener('pointermove', Papan.gerak); document.removeEventListener('pointerup', Papan.lepas); document.removeEventListener('pointercancel', Papan.batalSeret);
    if (s.hantu) s.hantu.remove(); if (s.target) s.target.classList.remove('kb-sasaran');
    s.kartu.classList.remove('kb-asal'); document.body.classList.remove('kb-menyeret');
    if (!s.aktif) { if (s.kotorLama) { if (Router.ctx) Router.ctx.kotor = true; } else Papan.lepasKotor(); }
  },
  /* ---------- pindah tahap: optimis di layar, simpan ke server, kembalikan bila gagal/batal ---------- */
  pindah: function (kartu, tahap, posisi) {
    var papan = kartu.closest('[data-papan]'), kolom = $('[data-kolom="' + tahap + '"] .kb-isi', papan), lama = kartu.dataset.tahap;
    posisi = posisi || { asal: kartu.parentNode, sesudah: kartu.nextSibling };
    var kembalikan = function () { posisi.asal.insertBefore(kartu, posisi.sesudah && posisi.sesudah.parentNode === posisi.asal ? posisi.sesudah : $('.kb-kosong', posisi.asal)); kartu.classList.remove('kb-proses'); Papan.hitung(papan); Papan.lepasKotor(); };
    kolom.insertBefore(kartu, kolom.firstChild); kartu.classList.add('kb-proses'); Papan.hitung(papan);
    if (Router.ctx) Router.ctx.kotor = true;
    var nama = $('h4', kartu).textContent;
    var kirim = function (catatan, beritahu) {
      kartu.classList.add('kb-proses');
      T('proyek.tahap', { id: kartu.dataset.kartu, tahap: tahap, catatan: catatan || '', beritahu: beritahu }).then(function (r) {
        kartu.dataset.tahap = r.tahap; kartu.classList.remove('kb-proses'); kartu.classList.add('kb-baru');
        $('[data-kb-tahap]', kartu).textContent = r.tahap; $('[data-kb-persen]', kartu).textContent = r.persen + '%';
        var bar = $('.bar-progres i', kartu); if (bar) bar.style.width = r.persen + '%';
        kartu.setAttribute('aria-label', nama + ' — ' + r.tahap);
        setTimeout(function () { kartu.classList.remove('kb-baru'); }, 1400);
        UI.toast(nama + ' → ' + r.tahap + ' (' + r.persen + '%)' + (beritahu ? ' · klien diberi tahu' : ''));
        Papan.lepasKotor(false);                                                      // data baru datang lewat penyegaran sesudah tulis
      }).catch(function (er) { kembalikan(); UI.galat(er); });
    };
    if (!Papan.tanya()) { kirim('', Papan.beritahu()); return; }
    var oke = false, m = UI.modal({ judul: 'Pindahkan kartu proyek', kelas: 'sempit',
      isi: '<div class="pindah-ringkas"><b>' + esc(nama) + '</b><div class="flex wr mt8"><span class="badge b-abu">' + esc(lama) + '</span>' + ic('arrow-right', 'sm') + '<span class="badge b-lime">' + esc(tahap) + '</span></div></div>' +
        '<form class="stack mt16" data-form-pindah>' + UI.bidang({ k: 'catatan', label: 'Catatan untuk klien (opsional)', tipe: 'area', ph: 'Misal: Modul gudang selesai, lanjut revisi tampilan laporan.' }) +
        UI.bidang({ k: 'beritahu', label: 'Kirim notifikasi ke klien (WA/email)', tipe: 'cek' }, Papan.beritahu()) + UI.bidang({ k: 'jangan', label: 'Jangan tanya lagi (langsung pindah saat kartu dilepas)', tipe: 'cek' }, false) + '</form>',
      kaki: '<button class="btn btn-line btn-sm" data-tutup>Batal</button><button class="btn btn-lime btn-sm" data-ya-pindah>' + ic('check') + ' Pindahkan</button>',
      saatTutup: function () { if (!oke) kembalikan(); } });
    var jalan = function () { var d = UI.bacaForm($('[data-form-pindah]', m.el)); oke = true; Papan.pref('beritahu', d.beritahu ? '1' : '0'); if (d.jangan) { Papan.pref('tanya', '0'); var t = $('[data-papan-tanya]'); if (t) t.checked = false; } m.tutup(); kirim(d.catatan, d.beritahu); };
    $('[data-ya-pindah]', m.el).onclick = jalan;
    $('[data-form-pindah]', m.el).addEventListener('submit', function (e) { e.preventDefault(); jalan(); });
  },
  menu: function (id) {
    var kartu = $('.papan [data-kartu="' + id + '"]'); if (!kartu) return;
    var m = UI.modal({ judul: 'Pindah ke tahap…', kelas: 'sempit', isi: '<p class="muted" style="font-size:13px">' + esc($('h4', kartu).textContent) + '</p><div class="stack mt16 pilih-tahap">' + TAHAP_PAPAN.map(function (t) {
      var ini = t[0] === kartu.dataset.tahap; return '<button class="btn btn-line btn-blok" data-ke-tahap="' + esc(t[0]) + '"' + (ini ? ' disabled' : '') + '><i style="background:' + t[1] + '"></i>' + esc(t[0]) + (ini ? ' <span class="muted">(sekarang)</span>' : '') + '</button>'; }).join('') + '</div>' });
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-ke-tahap]'); if (!b) return; m.tutup(); Papan.pindah(kartu, b.dataset.keTahap); });
  }
};
document.addEventListener('pointerdown', Papan.turun);
document.addEventListener('touchmove', function (e) { if (Papan.seret && Papan.seret.aktif) e.preventDefault(); }, { passive: false });   // cegah layar ikut bergulir saat menyeret
document.addEventListener('contextmenu', function (e) { if (Papan.seret || e.target.closest('.papan .kartu-kb')) e.preventDefault(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && Papan.seret && Papan.seret.aktif) Papan.batalSeret(); });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-pindah-kartu]'); if (b) { e.preventDefault(); e.stopPropagation(); Papan.menu(b.dataset.pindahKartu); return; }
  var k = e.target.closest('[data-ke-kolom]'); if (k) { var p = $('[data-papan]'), kol = p && $$('.kolom-kb', p)[Number(k.dataset.keKolom)]; if (kol) p.scrollTo({ left: kol.offsetLeft - p.offsetLeft - 8, behavior: 'smooth' }); }
}, true);
document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-papan-tanya]')) { e.target.blur(); Papan.pref('tanya', e.target.checked ? '1' : '0'); UI.toast(e.target.checked ? 'Konfirmasi aktif saat memindah kartu.' : 'Kartu langsung dipindah saat dilepas.'); } });

/* ================================ 2. BRIEF APLIKASI (laci klien) ================================ */
function briefHtml(daftar, k) {
  if (!daftar || !daftar.length) return '';
  var qa = function (j, isi) { return isi ? '<div class="brief-qa"><span>' + j + '</span><p>' + esc(isi) + '</p></div>' : ''; };
  return '<h4 class="mt24 mb8">' + ic('clipboard-list', 'sm') + ' Brief aplikasi</h4>' + daftar.map(function (b) {
    return '<div class="brief-kartu" data-brief="' + esc(b.id) + '"><div class="flex antara wr"><div class="flex"><span class="brief-logo" data-brief-logo="' + (b.logo ? esc(b.id) : '') + '">' + ic(b.logo ? 'image' : 'clipboard-list') + '</span><div><b>' + esc(b.aplikasi || '(tanpa nama)') + '</b>' +
      '<div class="kecil">' + tglJam(b.tgl) + ' · ' + (b.sumber === 'PENDAFTARAN' ? 'halaman pendaftaran' : 'form daftar') + '</div></div></div>' +
      (b.idProyek ? '<button class="btn btn-teks btn-sm" data-proyek-buka="' + esc(b.idProyek) + '" data-tutup>' + ic('square-kanban', 'sm') + ' ' + esc(b.namaProyek || b.idProyek) + '</button>' : '<button class="btn btn-lime btn-xs" data-brief-proyek="' + esc(b.id) + '">' + ic('plus') + ' Buat proyek dari brief</button>') + '</div>' +
      qa('1. Masalah yang ingin diselesaikan', b.masalah) + qa('2. Siapa saja penggunanya', b.pengguna) + qa('Fitur / menu yang dibayangkan', b.fitur) + qa('Catatan lain', b.catatan) +
      '<div class="brief-lampiran">' + (b.logo ? '<button class="lampiran-it" data-brief-unduh="' + esc(b.id) + '" data-file="logo">' + ic('image') + '<span><b>Logo aplikasi</b><small>gambar</small></span>' + ic('download', 'sm') + '</button>' : '') +
      b.lampiran.map(function (x) { return '<button class="lampiran-it" data-brief-unduh="' + esc(b.id) + '" data-file="' + esc(x.id) + '">' + ic('file-spreadsheet') + '<span><b>' + esc(x.nama) + '</b><small>' + ukuranB(x.ukuran) + ' · contoh data</small></span>' + ic('download', 'sm') + '</button>'; }).join('') +
      (!b.logo && !b.lampiran.length ? '<p class="muted kecil">Tanpa lampiran.</p>' : '') + '</div></div>';
  }).join('');
}
/** Dipanggil bukaKlien setelah isi laci digambar: muat pratinjau logo & pasang aksi. */
function pasangBrief(m, d) {
  $$('[data-brief-logo]', m.el).forEach(function (el) {
    if (!el.dataset.briefLogo) return;
    T('brief.unduh', { id: el.dataset.briefLogo, file: 'logo' }, { diam: true }).then(function (f) { if (/^image\//.test(f.mime)) el.innerHTML = '<img src="data:' + esc(f.mime) + ';base64,' + f.b64 + '" alt="Logo aplikasi">'; }).catch(function () { });
  });
  m.el.addEventListener('click', function (e) {
    var u = e.target.closest('[data-brief-unduh]'); if (u) { UI.sibuk(u, T('brief.unduh', { id: u.dataset.briefUnduh, file: u.dataset.file }).then(function (f) { unduhB64(f.b64, f.nama, f.mime); }).catch(UI.galat)); return; }
    var p = e.target.closest('[data-brief-proyek]'); if (!p) return;
    var k = d.klien, b = d.brief.filter(function (x) { return x.id === p.dataset.briefProyek; })[0];
    if (k.status !== 'AKTIF') { UI.toast('Setujui akun klien ini dulu, lalu buat proyeknya.', 'warn'); return; }
    var desk = [['Masalah', b.masalah], ['Pengguna', b.pengguna], ['Fitur', b.fitur], ['Catatan', b.catatan]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ': ' + x[1]; }).join('\n').slice(0, 1500);
    var buka = function (logo) { m.tutup(); formProyek({ id_klien: k.id, nama: b.aplikasi, deskripsi: desk, logo: logo || '', id_brief: b.id }); };
    if (!b.logo) { buka(''); return; }
    UI.sibuk(p, T('brief.logoProyek', { id: b.id }).then(function (r) { buka(r.url); }).catch(function (er) { UI.galat(er); buka(''); }));
  });
}

/* ================================ 3. LOGO & TTD ELEKTRONIK INVOICE ================================ */
function panelTtd(t, tpl) {
  var logo = t.logo || urlAman(t.logoApp);
  var mock = '<div class="ttd-mock" data-ttd-mock><div class="ttd-kop"><span class="ttd-logo" data-mock-logo style="width:' + Math.round(t.logoLebar * 0.75) + 'px">' + (logo ? '<img src="' + esc(logo) + '" alt="" referrerpolicy="no-referrer">' : '<span class="muted kecil">Logo</span>') + '</span><span class="ttd-inv">INVOICE</span></div>' +
    '<div class="ttd-isi"><div class="ttd-baris"></div><div class="ttd-baris pendek"></div><div class="ttd-baris"></div></div>' +
    '<div class="ttd-blok"><span data-mock-tempat>' + esc((t.kota ? t.kota + ', ' : '') + tgl(hariIni())) + '</span><span>Hormat kami,</span><span class="ttd-gbr"><img data-mock-qr src="' + esc(t.qr) + '" alt="QR TTD" style="width:' + Math.round(t.qrLebar * 0.75) + 'px"' + (t.aktif ? '' : ' hidden') + '>' +
    (t.spesimen ? '<img class="ttd-spes" src="' + esc(t.spesimen) + '" alt="Spesimen">' : '') + '</span><b data-mock-nama>' + esc(t.nama || t.namaBawaan) + '</b><span data-mock-jabatan>' + esc(t.jabatan) + '</span>' +
    '<small data-mock-ket' + (t.aktif ? '' : ' hidden') + '>Ditandatangani secara elektronik · pindai QR untuk cek keaslian</small></div></div>';
  var peringatan = !tpl.ada ? '' : tpl.qr === true && tpl.logo === true ? '<div class="info-hijau">' + ic('circle-check') + '<span>Template aktif sudah memuat <code class="mono">{{LOGO}}</code> dan <code class="mono">{{QR_TTD}}</code>.</span></div>' :
    '<div class="panduan-ukuran peringatan">' + ic('triangle-alert', 'sm') + '<span>Template aktif ' + (tpl.qr === null ? 'dibuat sebelum v1.2' : 'belum memuat ' + [tpl.logo ? '' : '{{LOGO}}', tpl.qr ? '' : '{{QR_TTD}}'].filter(Boolean).join(' & ')) + '. Klik <b>Buat ulang template bawaan</b>, atau tambahkan placeholder itu ke template Anda lalu <b>Pindai placeholder</b>.</span><button class="btn btn-dark btn-xs" data-de-bawaan>' + ic('refresh-cw') + ' Buat ulang</button></div>';
  return '<section class="card stack" data-panel-ttd><h3>' + ic('signature') + ' Logo & tanda tangan elektronik</h3>' +
    '<p class="muted" style="font-size:13.5px">Logo perusahaan tampil di kop invoice. QR TTD dibuat otomatis per invoice dan mengarah ke halaman <b>Verifikasi Invoice</b>, sehingga penerima bisa memastikan invoice asli dan siapa penanda tangannya.</p>' +
    peringatan + '<div class="g-ttd">' + mock + '<form class="stack" data-form-ttd>' + saklarHtml('INVOICE_TTD_AKTIF', 'Bubuhkan <b>QR tanda tangan elektronik</b>', t.aktif) +
    '<div class="field"><label>Logo perusahaan di invoice</label><div class="flex wr"><label class="btn btn-line btn-sm">' + ic('upload') + ' ' + (t.logo ? 'Ganti logo' : 'Unggah logo') + '<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-aset-ttd="logo"></label>' +
    (t.logo ? '<button type="button" class="btn btn-teks btn-sm" data-hapus-aset="logo">Hapus (pakai logo aplikasi)</button>' : '<span class="muted kecil">' + (t.logoApp ? 'Sekarang memakai logo aplikasi.' : 'Belum ada logo.') + '</span>') + '</div>' +
    '<small>PNG latar transparan · lebar ±600–1000 px · maks 2 MB. Disimpan privat di Drive (folder Template).</small></div>' +
    rentangHtml('INVOICE_LOGO_LEBAR', 'Lebar logo di PDF', t.logoLebar, 40, 240, 'pt') +
    UI.bidang({ k: 'INVOICE_TTD_NAMA', label: 'Nama penanda tangan', ph: t.namaBawaan }, t.nama) +
    '<div class="g2">' + UI.bidang({ k: 'INVOICE_TTD_JABATAN', label: 'Jabatan', ph: 'Direktur' }, t.jabatan) + UI.bidang({ k: 'INVOICE_TTD_KOTA', label: 'Kota', ph: 'Bogor' }, t.kota) + '</div>' +
    rentangHtml('INVOICE_QR_LEBAR', 'Ukuran QR', t.qrLebar, 60, 160, 'pt') +
    '<div class="field"><label>Gambar tanda tangan / cap (opsional)</label><div class="flex wr"><label class="btn btn-line btn-sm">' + ic('pen-line') + ' ' + (t.spesimen ? 'Ganti gambar' : 'Unggah gambar') + '<input type="file" accept="image/png,image/jpeg" hidden data-aset-ttd="spesimen"></label>' +
    (t.spesimen ? '<button type="button" class="btn btn-teks btn-sm" data-hapus-aset="spesimen">Hapus</button>' : '') + '</div><small>Tanda tangan basah yang dipindai (PNG transparan ±600×200 px). Tampil di samping QR.</small></div>' +
    '<div class="flex wr"><button class="btn btn-lime btn-sm" type="submit">' + ic('check') + ' Simpan setelan TTD</button><button type="button" class="btn btn-line btn-sm" data-de-contoh>' + ic('eye') + ' Pratinjau PDF</button></div></form></div>' +
    '<p class="catatan-hukum">' + ic('info', 'sm') + ' QR verifikasi ini termasuk <b>tanda tangan elektronik tidak tersertifikasi</b> — sah sebagai alat bukti selama keasliannya dapat dicek (UU ITE & PP 71/2019). Untuk TTE tersertifikasi gunakan layanan PSrE resmi.</p></section>';
}
function mockTtd() {
  var f = $('[data-form-ttd]'); if (!f) return; var d = UI.bacaForm(f), aktif = d.INVOICE_TTD_AKTIF !== false;
  $('[data-mock-nama]').textContent = d.INVOICE_TTD_NAMA || $('[name=INVOICE_TTD_NAMA]', f).placeholder;
  $('[data-mock-jabatan]').textContent = d.INVOICE_TTD_JABATAN;
  $('[data-mock-tempat]').textContent = (d.INVOICE_TTD_KOTA ? d.INVOICE_TTD_KOTA + ', ' : '') + tgl(hariIni());
  $('[data-mock-qr]').style.width = Math.round(Number(d.INVOICE_QR_LEBAR || 84) * 0.75) + 'px'; $('[data-mock-qr]').hidden = !aktif; $('[data-mock-ket]').hidden = !aktif;
  $('[data-mock-logo]').style.width = Math.round(Number(d.INVOICE_LOGO_LEBAR || 120) * 0.75) + 'px';
}
document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('[data-panel-ttd]')) mockTtd(); });
document.addEventListener('change', function (e) {
  if (e.target.closest && e.target.closest('[data-panel-ttd]')) mockTtd();
  var a = e.target.closest && e.target.closest('[data-aset-ttd]'); if (!a) return;
  var file = a.files[0]; if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { UI.toast('Pilih gambar PNG atau JPG.', 'bad'); return; }
  UI.toast('Mengunggah ' + (a.dataset.asetTtd === 'logo' ? 'logo' : 'tanda tangan') + '…', 'warn');
  siapkanBerkas(file, 2 * 1024 * 1024, { paksaPng: file.type !== 'image/jpeg', lebar: a.dataset.asetTtd === 'logo' ? 1000 : 800 })
    .then(function (b) { return T('de.aset', { jenis: a.dataset.asetTtd, mime: b.mime, b64: b.b64 }); })
    .then(function () { UI.toast('Tersimpan. Invoice berikutnya memakai gambar baru.'); Router.muatUlang(); }).catch(UI.galat);
});
document.addEventListener('click', function (e) {
  var h = e.target.closest('[data-hapus-aset]'); if (!h) return;
  UI.konfirmasi('Hapus ' + (h.dataset.hapusAset === 'logo' ? 'logo invoice? Invoice akan memakai logo aplikasi.' : 'gambar tanda tangan?'), { ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('de.aset', { jenis: h.dataset.hapusAset, hapus: true }).then(function () { UI.toast('Dihapus.'); Router.muatUlang(); }).catch(UI.galat); });
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest && e.target.closest('[data-form-ttd]'); if (!f) return; e.preventDefault();
  var d = UI.bacaForm(f);
  var nilai = { INVOICE_TTD_NAMA: d.INVOICE_TTD_NAMA, INVOICE_TTD_JABATAN: d.INVOICE_TTD_JABATAN, INVOICE_TTD_KOTA: d.INVOICE_TTD_KOTA, INVOICE_LOGO_LEBAR: d.INVOICE_LOGO_LEBAR, INVOICE_QR_LEBAR: d.INVOICE_QR_LEBAR, INVOICE_TTD_AKTIF: d.INVOICE_TTD_AKTIF ? 'YA' : 'TIDAK' };
  UI.sibuk($('button[type=submit]', f), T('set.simpan', { nilai: nilai }).then(function () { UI.toast('Setelan logo & TTD disimpan. Berlaku untuk invoice berikutnya.'); if (Router.ctx) Router.ctx.kotor = false; }).catch(UI.galat));
});
