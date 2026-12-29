'use strict';
const app = document.getElementById('app');
let DATA = { settings: { whatsapp: '', heroPhoto: '', aboutPhoto: '' }, packages: [] };
const CATEGORIES = ['Open Trip', 'Private Trip', 'Custom Trip', 'Sewa Mobil + Driver', 'Antar-Jemput Bandara'];
const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const waLink = text => DATA.settings.whatsapp ? `https://wa.me/${DATA.settings.whatsapp}?text=${encodeURIComponent(text)}` : '';

function priceHtml(p) {
  return `<div class="price"><small>Mulai dari</small><strong>${rp(p.price)}</strong> <span>/ ${esc(p.unit)}</span></div>`;
}
function cardHtml(p) {
  return `<article class="card">
    <img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">
    <div class="card-body">
      <span class="badge">${esc(p.category)}</span>
      <h3>${esc(p.name)}</h3>
      <p class="route">${esc(p.route)}</p>
      <p class="route">⏱ ${esc(p.duration)}</p>
      ${priceHtml(p)}
      <div class="card-actions">
        <a class="btn btn-outline" href="#/paket/${p.id}">Lihat Detail</a>
        <a class="btn btn-emerald" href="#/pesan?paket=${p.id}">Pesan</a>
      </div>
    </div></article>`;
}
function setTitle(t) { document.title = t + ' — H2 Tour&Travel'; }

function pageHome() {
  setTitle('Wisata Bandung & Jawa Barat');
  const featured = DATA.packages.slice(0, 3);
  app.innerHTML = `
  <section class="hero">
    <img src="${esc(DATA.settings.heroPhoto)}" alt="Pemandangan alam Jawa Barat">
    <div class="wrap hero-inner">
      <p class="kicker" style="color:var(--gold)">Bandung &amp; Jawa Barat</p>
      <h1>Perjalanan rapi, harga jelas, tinggal berangkat.</h1>
      <p>Open trip, private trip, custom trip, sewa mobil + driver, sampai antar-jemput bandara. Pilih paketnya, isi form singkat, dan pemesanan Anda terkirim langsung ke WhatsApp kami.</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/paket">Lihat Paket Wisata</a>
        <a class="btn btn-ghost" href="#/layanan">Semua Layanan</a>
      </div>
    </div>
  </section>
  <section class="section wrap">
    <div class="section-head"><p class="kicker">Layanan</p><h2>Semua kebutuhan perjalanan, satu pintu</h2>
    <p>Dari liburan rombongan sampai jemputan bandara tengah malam.</p></div>
    <div class="feature-grid">${CATEGORIES.map(c => {
      const pkgs = DATA.packages.filter(p => p.category === c);
      const min = pkgs.length ? Math.min(...pkgs.map(p => p.price)) : null;
      return `<div class="feature"><h3>${esc(c)}</h3><p>${esc(serviceDesc(c))}</p>
        ${min ? `<p class="from">Mulai ${rp(min)}</p>` : ''}
        <p><a href="#/paket?kategori=${encodeURIComponent(c)}">Lihat paketnya →</a></p></div>`;
    }).join('')}</div>
  </section>
  <section class="section wrap" style="padding-top:0">
    <div class="section-head"><p class="kicker">Paket unggulan</p><h2>Paling sering dipilih pelanggan</h2></div>
    <div class="grid">${featured.map(cardHtml).join('')}</div>
    <p style="margin-top:1.6rem"><a class="btn btn-emerald" href="#/paket">Lihat Semua Paket</a></p>
  </section>
  <section class="wrap" style="padding-bottom:3.2rem"><div class="commit">
    <h2>Kenapa memilih H2 Tour&amp;Travel</h2>
    <ul>
      <li>Harga tampil jelas di setiap paket — tidak ada biaya siluman, ketentuan dikonfirmasi di awal via WhatsApp.</li>
      <li>Rute dan fasilitas tertulis rinci: yang termasuk dan yang belum termasuk sama-sama disebutkan.</li>
      <li>Driver berpengalaman di rute Bandung &amp; Jawa Barat, kendaraan bersih dan terawat.</li>
      <li>Custom trip: itinerary disusun mengikuti keinginan dan anggaran Anda.</li>
    </ul>
  </div></section>`;
}
function serviceDesc(c) {
  return {
    'Open Trip': 'Berangkat bareng rombongan kecil, biaya lebih hemat, jadwal akhir pekan.',
    'Private Trip': 'Perjalanan khusus rombongan Anda sendiri, rute dan tempo fleksibel.',
    'Custom Trip': 'Itinerary disusun dari daftar destinasi keinginan Anda.',
    'Sewa Mobil + Driver': 'Mobil bersih ber-AC dengan driver untuk dalam dan luar kota.',
    'Antar-Jemput Bandara': 'Antar-jemput Kertajati dan Soekarno-Hatta, tepat waktu mengikuti jadwal penerbangan.',
  }[c] || '';
}

function pagePackages(params) {
  setTitle('Paket Wisata');
  let kategori = params.get('kategori') || 'Semua';
  let q = '', sort = 'populer';
  app.innerHTML = `<section class="section wrap">
    <div class="section-head"><p class="kicker">Katalog</p><h2>Paket Wisata</h2>
    <p>Bandingkan harga, durasi, dan fasilitasnya. Ketuk paket untuk detail lengkap, atau langsung pesan.</p></div>
    <div class="filters" id="catFilters">${['Semua', ...CATEGORIES].map(c =>
      `<button class="chip${c === kategori ? ' active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="toolbar">
      <input id="search" type="search" placeholder="Cari destinasi atau paket…" aria-label="Cari paket">
      <select id="sort" aria-label="Urutkan">
        <option value="populer">Urutan: unggulan</option>
        <option value="murah">Harga terendah</option>
        <option value="mahal">Harga tertinggi</option>
      </select>
    </div>
    <div id="results"></div>
  </section>`;
  const render = () => {
    let list = DATA.packages.filter(p =>
      (kategori === 'Semua' || p.category === kategori) &&
      (p.name + ' ' + p.route + ' ' + p.category).toLowerCase().includes(q.toLowerCase()));
    if (sort === 'murah') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'mahal') list = [...list].sort((a, b) => b.price - a.price);
    document.getElementById('results').innerHTML = list.length
      ? `<div class="grid">${list.map(cardHtml).join('')}</div>`
      : `<div class="empty"><p>Tidak ada paket yang cocok.</p><button class="btn btn-emerald" id="resetFilter">Tampilkan semua paket</button></div>`;
    const reset = document.getElementById('resetFilter');
    if (reset) reset.onclick = () => { kategori = 'Semua'; q = ''; document.getElementById('search').value = ''; syncChips(); render(); };
  };
  const syncChips = () => document.querySelectorAll('#catFilters .chip').forEach(ch =>
    ch.classList.toggle('active', ch.dataset.cat === kategori));
  document.querySelectorAll('#catFilters .chip').forEach(ch =>
    ch.onclick = () => { kategori = ch.dataset.cat; syncChips(); render(); });
  document.getElementById('search').oninput = e => { q = e.target.value; render(); };
  document.getElementById('sort').onchange = e => { sort = e.target.value; render(); };
  render();
}

function pageDetail(id) {
  const p = DATA.packages.find(x => x.id === Number(id));
  if (!p) { app.innerHTML = `<section class="section wrap"><div class="empty"><p>Paket tidak ditemukan.</p><a class="btn btn-emerald" href="#/paket">Kembali ke Paket Wisata</a></div></section>`; return; }
  setTitle(p.name);
  const related = DATA.packages.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);
  app.innerHTML = `<section class="wrap" style="padding-bottom:3rem">
    <p class="breadcrumb"><a href="#/">Beranda</a> › <a href="#/paket">Paket Wisata</a> › ${esc(p.name)}</p>
    <div class="detail-hero"><img src="${esc(p.photo)}" alt="${esc(p.name)}"></div>
    <div class="detail-grid">
      <div>
        <span class="badge">${esc(p.category)}</span>
        <h1 style="margin-top:.6rem">${esc(p.name)}</h1>
        <div class="meta-row"><span>⏱ Durasi <b>${esc(p.duration)}</b></span><span>📍 Rute <b>${esc(p.route)}</b></span></div>
        <p>${esc(p.desc)}</p>
        <h3>Fasilitas termasuk</h3>
        <ul class="tick">${p.includes.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
        <h3>Belum termasuk</h3>
        <ul class="tick cross">${p.excludes.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
        <h3>Ketentuan</h3><p>${esc(p.terms)}</p>
      </div>
      <aside class="price-box">
        ${priceHtml(p)}
        <p style="color:var(--muted)">Harga final dan ketersediaan dikonfirmasi pengelola via WhatsApp.</p>
        <a class="btn btn-wa" href="#/pesan?paket=${p.id}">Pesan Paket Ini</a>
        <p style="text-align:center;margin:.8rem 0 0"><a href="#/paket?kategori=${encodeURIComponent(p.category)}">Paket ${esc(p.category)} lainnya</a></p>
      </aside>
    </div>
    ${related.length ? `<h2 style="margin-top:3rem">Paket terkait</h2><div class="grid">${related.map(cardHtml).join('')}</div>` : ''}
  </section>`;
}

function pageServices() {
  setTitle('Layanan');
  app.innerHTML = `<section class="section wrap">
    <div class="section-head"><p class="kicker">Layanan</p><h2>Semua layanan H2 Tour&amp;Travel</h2>
    <p>Lima jenis layanan untuk kebutuhan perjalanan yang berbeda.</p></div>
    <div class="feature-grid">${CATEGORIES.map(c => {
      const pkgs = DATA.packages.filter(p => p.category === c);
      const min = pkgs.length ? Math.min(...pkgs.map(p => p.price)) : null;
      return `<div class="feature"><h3>${esc(c)}</h3><p>${esc(serviceDesc(c))}</p>
        ${pkgs.map(p => `<p style="margin-top:.5rem"><a href="#/paket/${p.id}">${esc(p.name)}</a><br><small>${rp(p.price)} / ${esc(p.unit)}</small></p>`).join('')}
        ${min ? `<p class="from">Mulai ${rp(min)}</p>` : ''}</div>`;
    }).join('')}</div></section>`;
}

function pageGallery() {
  setTitle('Galeri');
  const photos = [{ src: DATA.settings.heroPhoto, cap: 'Alam Jawa Barat' },
    { src: DATA.settings.aboutPhoto, cap: 'Penginapan mitra perjalanan' },
    ...DATA.packages.map(p => ({ src: p.photo, cap: p.name }))];
  app.innerHTML = `<section class="section wrap">
    <div class="section-head"><p class="kicker">Galeri</p><h2>Suasana perjalanan</h2>
    <p>Ketuk foto untuk melihat lebih besar.</p></div>
    <div class="gallery">${photos.map((ph, i) =>
      `<button data-i="${i}" aria-label="Perbesar foto ${esc(ph.cap)}"><img src="${esc(ph.src)}" alt="${esc(ph.cap)}" loading="lazy"></button>`).join('')}</div>
  </section>`;
  app.querySelectorAll('.gallery button').forEach(btn => btn.onclick = () => openLightbox(photos, Number(btn.dataset.i)));
}
function openLightbox(photos, i) {
  const lb = document.createElement('figure');
  lb.className = 'lightbox';
  const draw = () => {
    lb.innerHTML = `<img src="${esc(photos[i].src)}" alt="${esc(photos[i].cap)}">
      <figcaption>${esc(photos[i].cap)}</figcaption>
      <div class="lb-btns"><button data-a="prev">← Sebelumnya</button><button data-a="close">Tutup</button><button data-a="next">Berikutnya →</button></div>`;
    lb.querySelector('[data-a=prev]').onclick = () => { i = (i - 1 + photos.length) % photos.length; draw(); };
    lb.querySelector('[data-a=next]').onclick = () => { i = (i + 1) % photos.length; draw(); };
    lb.querySelector('[data-a=close]').onclick = () => lb.remove();
  };
  lb.onclick = e => { if (e.target === lb) lb.remove(); };
  draw(); document.body.appendChild(lb);
}

function pageAbout() {
  setTitle('Tentang Kami');
  app.innerHTML = `<section class="section wrap"><div class="split">
    <img src="${esc(DATA.settings.aboutPhoto)}" alt="Suasana penginapan dan perjalanan H2 Tour&Travel">
    <div><p class="kicker">Tentang Kami</p><h2>H2 Tour&amp;Travel</h2>
    <p>H2 Tour&amp;Travel melayani perjalanan wisata di Bandung dan Jawa Barat: open trip akhir pekan, private trip keluarga, custom trip sesuai keinginan, sewa mobil + driver, dan antar-jemput bandara Kertajati serta Soekarno-Hatta.</p>
    <p>Cara kami bekerja sederhana: harga dan fasilitas setiap paket ditampilkan jelas di website ini, Anda memilih paket dan mengisi form pemesanan, lalu pengelola mengonfirmasi ketersediaan, titik jemput, dan ketentuan pembayaran langsung via WhatsApp. Tidak ada biaya yang muncul belakangan tanpa persetujuan Anda.</p>
    <p>Wilayah layanan utama: Bandung, Lembang, Ciwidey, Garut, Pangandaran, dan kota-kota lain di Jawa Barat.</p>
    <a class="btn btn-emerald" href="#/paket">Lihat Paket Wisata</a></div>
  </div></section>`;
}

function pageFaq() {
  setTitle('FAQ');
  const faqs = [
    ['Bagaimana cara memesan paket?', 'Pilih paket di halaman Paket Wisata, ketuk Pesan, isi form (tanggal, jumlah peserta, nama, nomor HP, titik jemput), lalu kirim. Form terkirim sebagai pesan WhatsApp ke pengelola, yang akan membalas konfirmasi ketersediaan dan harga final.'],
    ['Bagaimana pembayaran dan DP-nya?', 'Ketentuan DP dan pelunasan tertera di setiap paket dan dikonfirmasi pengelola via WhatsApp sebelum Anda membayar. Jangan transfer ke nomor/rekening selain yang dikonfirmasi pengelola.'],
    ['Bisakah rute diubah atau dibuat custom?', 'Bisa. Pilih Custom Trip atau sebutkan daftar destinasi keinginan Anda di form pemesanan; kami susunkan itinerary dan estimasi biayanya.'],
    ['Di mana titik jemput/kumpulnya?', 'Open trip berangkat dari titik kumpul di Bandung yang dikonfirmasi pengelola. Private trip, sewa mobil, dan antar-jemput bandara bisa jemput di alamat Anda — tulis di kolom titik jemput pada form.'],
    ['Bagaimana jika jadwal berubah atau batal?', 'Hubungi pengelola via WhatsApp secepatnya. Ketentuan perubahan jadwal dan pembatalan mengikuti kesepakatan saat konfirmasi pemesanan.'],
    ['Apakah harga bisa berubah?', 'Harga di website adalah harga mulai dari per orang/mobil/trip sesuai keterangan paket. Harga final bergantung tanggal, jumlah peserta, dan rute, dan selalu dikonfirmasi sebelum pemesanan dianggap sah.'],
  ];
  app.innerHTML = `<section class="section wrap">
    <div class="section-head"><p class="kicker">FAQ</p><h2>Pertanyaan yang sering ditanyakan</h2></div>
    ${faqs.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
  </section>`;
}

function pageContact() {
  setTitle('Kontak');
  const wa = DATA.settings.whatsapp;
  app.innerHTML = `<section class="section wrap">
    <div class="section-head"><p class="kicker">Kontak</p><h2>Hubungi H2 Tour&amp;Travel</h2>
    <p>Wilayah layanan: Bandung &amp; Jawa Barat. Cara tercepat: WhatsApp atau form pemesanan.</p></div>
    <div class="feature-grid">
      <div class="feature"><h3>WhatsApp</h3>
        ${wa ? `<p><a href="${waLink('Halo H2 Tour&Travel, saya ingin bertanya tentang paket wisata.')}">Chat via WhatsApp</a></p><p class="from">+${esc(wa)}</p>`
             : '<p>Nomor WhatsApp belum diatur pengelola.</p>'}</div>
      <div class="feature"><h3>Form Pemesanan</h3><p>Isi form singkat, terkirim rapi ke WhatsApp pengelola.</p>
        <p style="margin-top:.8rem"><a class="btn btn-emerald" href="#/pesan">Isi Form Pemesanan</a></p></div>
      <div class="feature"><h3>Wilayah Layanan</h3><p>Bandung, Lembang, Ciwidey, Garut, Pangandaran, Bogor, dan kota lain di Jawa Barat. Antar-jemput Bandara Kertajati &amp; Soekarno-Hatta.</p></div>
    </div></section>`;
}

function pageOrder(params) {
  setTitle('Pemesanan');
  const selected = Number(params.get('paket')) || (DATA.packages[0] && DATA.packages[0].id);
  app.innerHTML = `<section class="section wrap" style="max-width:820px">
    <div class="section-head"><p class="kicker">Pemesanan</p><h2>Form pemesanan</h2>
    <p>Isi form ini, lalu ketuk kirim — pesan Anda terkirim ke WhatsApp pengelola H2 Tour&amp;Travel.</p></div>
    ${DATA.settings.whatsapp ? '' : '<div class="notice">Nomor WhatsApp pengelola belum diatur. Form tetap bisa diisi dan pesan bisa disalin, tetapi tombol kirim WhatsApp aktif setelah pengelola mengatur nomornya.</div>'}
    <form id="orderForm">
      <div class="field"><label for="fPaket">Pilih paket</label>
        <select id="fPaket" required>${DATA.packages.map(p =>
          `<option value="${p.id}"${p.id === selected ? ' selected' : ''}>${esc(p.name)} — ${rp(p.price)}/${esc(p.unit)}</option>`).join('')}</select></div>
      <div class="form-grid">
        <div class="field"><label for="fTanggal">Tanggal berangkat</label><input id="fTanggal" type="date" required></div>
        <div class="field"><label for="fPeserta">Jumlah peserta / mobil</label><input id="fPeserta" type="number" min="1" value="2" required></div>
        <div class="field"><label for="fNama">Nama Anda</label><input id="fNama" type="text" placeholder="Nama lengkap" required></div>
        <div class="field"><label for="fHp">Nomor HP / WhatsApp Anda</label><input id="fHp" type="tel" placeholder="08…" required></div>
      </div>
      <div class="field"><label for="fJemput">Titik jemput / titik kumpul</label>
        <input id="fJemput" type="text" placeholder="Contoh: Hotel di Jalan Asia Afrika, Bandung"></div>
      <div class="field"><label for="fCatatan">Catatan tambahan</label>
        <textarea id="fCatatan" rows="3" placeholder="Permintaan khusus, daftar destinasi custom, nomor penerbangan, dll."></textarea></div>
      <div class="estimate" id="estimate"></div>
      <button class="btn btn-wa" type="submit">Kirim Pemesanan via WhatsApp</button>
      <p style="text-align:center"><button type="button" class="btn btn-outline" id="copyMsg">Salin Pesan Pemesanan</button></p>
    </form></section>`;
  const $ = id => document.getElementById(id);
  const current = () => DATA.packages.find(p => p.id === Number($('fPaket').value));
  const total = () => { const p = current(); return p ? p.price * Math.max(1, Number($('fPeserta').value) || 1) : 0; };
  const drawEstimate = () => {
    const p = current();
    $('estimate').innerHTML = p
      ? `Estimasi: <strong>${rp(total())}</strong> <small>(${rp(p.price)} × ${Math.max(1, Number($('fPeserta').value) || 1)} ${esc(p.unit)}). Harga final dikonfirmasi pengelola.</small>` : '';
  };
  const message = () => {
    const p = current();
    return ['Halo H2 Tour&Travel, saya ingin memesan:', '',
      `Paket: ${p ? p.name : '-'}`, `Tanggal: ${$('fTanggal').value || '-'}`,
      `Jumlah: ${$('fPeserta').value} ${p ? p.unit : ''}`, `Nama: ${$('fNama').value}`,
      `Nomor HP: ${$('fHp').value}`, `Titik jemput: ${$('fJemput').value || '-'}`,
      `Catatan: ${$('fCatatan').value || '-'}`, `Estimasi: ${rp(total())}`,
      '', 'Mohon konfirmasi ketersediaan dan harga finalnya. Terima kasih.'].join('\n');
  };
  $('fPaket').onchange = drawEstimate; $('fPeserta').oninput = drawEstimate; drawEstimate();
  $('copyMsg').onclick = async () => {
    try { await navigator.clipboard.writeText(message()); $('copyMsg').textContent = 'Pesan tersalin ✓'; }
    catch { alert(message()); }
  };
  $('orderForm').onsubmit = e => {
    e.preventDefault();
    if (!DATA.settings.whatsapp) { alert('Nomor WhatsApp pengelola belum diatur. Gunakan tombol Salin Pesan Pemesanan.'); return; }
    window.open(waLink(message()), '_blank');
  };
}

function renderFooter() {
  const wa = DATA.settings.whatsapp;
  document.getElementById('siteFooter').innerHTML = `<div class="wrap">
    <div class="footer-grid">
      <div>
        <div class="footer-brand">
          <svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 8v48h9V31h13L45 8h9L40 33l14 23h-10L32 36H19v20h-9z" fill="currentColor"/></svg>
          <span class="brand-text">H2 <em>Tour&amp;Travel</em></span>
        </div>
        <p>Open trip, private trip, custom trip, sewa mobil + driver, dan antar-jemput bandara di Bandung &amp; Jawa Barat.</p>
      </div>
      <div><h4>Halaman</h4>
        <a href="#/">Beranda</a><a href="#/paket">Paket Wisata</a><a href="#/layanan">Layanan</a>
        <a href="#/galeri">Galeri</a><a href="#/tentang">Tentang Kami</a><a href="#/faq">FAQ</a>
        <a href="#/kontak">Kontak</a><a href="#/pesan">Pemesanan</a></div>
      <div><h4>Kategori Paket</h4>
        ${CATEGORIES.map(c => `<a href="#/paket?kategori=${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</div>
      <div><h4>Kontak</h4>
        <p>Bandung &amp; Jawa Barat</p>
        ${wa ? `<a href="${waLink('Halo H2 Tour&Travel, saya ingin bertanya tentang paket wisata.')}">WhatsApp +${esc(wa)}</a>` : '<p>WhatsApp: hubungi via form pemesanan</p>'}
        <a href="#/pesan">Form Pemesanan</a></div>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} H2 Tour&amp;Travel. Harga dapat berubah; harga final dikonfirmasi pengelola via WhatsApp.</div>
  </div>`;
}

function router() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = hash.split('?');
  const params = new URLSearchParams(queryPart || '');
  const seg = pathPart.split('/').filter(Boolean);
  document.getElementById('mainNav').classList.remove('open');
  document.querySelectorAll('.main-nav a').forEach(a =>
    a.classList.toggle('active', a.getAttribute('href') === '#' + pathPart));
  if (seg.length === 0) pageHome();
  else if (seg[0] === 'paket' && seg[1]) pageDetail(seg[1]);
  else if (seg[0] === 'paket') pagePackages(params);
  else if (seg[0] === 'layanan') pageServices();
  else if (seg[0] === 'galeri') pageGallery();
  else if (seg[0] === 'tentang') pageAbout();
  else if (seg[0] === 'faq') pageFaq();
  else if (seg[0] === 'kontak') pageContact();
  else if (seg[0] === 'pesan') pageOrder(params);
  else pageHome();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

document.getElementById('menuBtn').onclick = () => {
  const nav = document.getElementById('mainNav');
  const open = nav.classList.toggle('open');
  document.getElementById('menuBtn').setAttribute('aria-expanded', open);
};

fetch('/api/catalog').then(r => { if (!r.ok) throw new Error('no api'); return r.json(); })
  .catch(() => fetch('data.example.json').then(r => r.json()))
  .then(data => {
    DATA = data; renderFooter(); router();
    window.addEventListener('hashchange', router);
  }).catch(() => { app.innerHTML = '<p class="loading">Gagal memuat data. Muat ulang halaman ini.</p>'; });
