const konser = [
  { id: 1, artis: 'Senja Elektrik', genre: 'Pop', kota: 'Jakarta', tgl: '2027-02-20', harga: 350000, warna: '#ff3d81' },
  { id: 2, artis: 'Baja Hitam', genre: 'Rock', kota: 'Bandung', tgl: '2027-03-13', harga: 275000, warna: '#c62828' },
  { id: 3, artis: 'Ombak Utara', genre: 'Indie', kota: 'Yogyakarta', tgl: '2027-04-03', harga: 200000, warna: '#00897b' },
  { id: 4, artis: 'Rima Kota', genre: 'Hip-hop', kota: 'Surabaya', tgl: '2027-04-24', harga: 250000, warna: '#ef6c00' },
  { id: 5, artis: 'Lentera Pagi', genre: 'Pop', kota: 'Medan', tgl: '2027-05-15', harga: 225000, warna: '#7b1fa2' },
  { id: 6, artis: 'Karang Api', genre: 'Rock', kota: 'Padang', tgl: '2027-06-05', harga: 180000, warna: '#1565c0' }
];
const kelas = { Festival: 1, Tribun: 1.5, VIP: 2.5 };

const $ = (id) => document.getElementById(id);
const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID');
const tanggal = (t) => new Date(t + 'T19:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

function ambil(kunci, awal) {
  try { return JSON.parse(localStorage.getItem(kunci)) ?? awal; } catch { return awal; }
}
function simpan(kunci, nilai) {
  try { localStorage.setItem(kunci, JSON.stringify(nilai)); } catch {}
}

let user = ambil('user', null);
let pesanan = ambil('pesanan', []);
let akun = ambil('akun', []);
let genre = 'Semua';
let dipilih = null;
let modeDaftar = false;

function tampilKonser() {
  const q = $('cari').value.toLowerCase();
  const hasil = konser.filter((k) =>
    (genre === 'Semua' || k.genre === genre) && (k.artis + ' ' + k.kota).toLowerCase().includes(q));
  $('daftar').innerHTML = hasil.map((k) => `
    <article class="kartu">
      <div class="poster" style="--warna:${k.warna}">${k.artis}</div>
      <div class="info">${tanggal(k.tgl)}<br>${k.kota}, ${k.genre}</div>
      <div class="sobek">
        <span>Mulai <b>${rupiah(k.harga)}</b></span>
        <button class="btn kecil" data-beli="${k.id}">Beli</button>
      </div>
    </article>`).join('') || '<p>Konser tidak ditemukan. Coba kata kunci atau genre lain.</p>';
}

function tampilFilter() {
  $('filter').innerHTML = ['Semua', ...new Set(konser.map((k) => k.genre))]
    .map((g) => `<button class="${g === genre ? 'aktif' : ''}" data-genre="${g}">${g}</button>`).join('');
}

function tampilAkun() {
  $('sapaan').textContent = user ? 'Halo, ' + user.nama : '';
  $('btnAkun').textContent = user ? 'Keluar' : 'Masuk';
  const milik = user ? pesanan.filter((p) => p.email === user.email) : [];
  $('pesanan').innerHTML = milik.map((p) => `
    <div class="pesanan"><b>${p.artis}</b>, ${p.kelas} x ${p.jumlah}<br>
    ${tanggal(p.tgl)} di ${p.kota}. Total ${rupiah(p.total)}<br>Kode tiket: <b>${p.kode}</b></div>`).join('')
    || `<p>${user ? 'Belum ada tiket. Pilih konser di atas.' : 'Masuk untuk melihat tiket kamu.'}</p>`;
}

function bukaLogin() {
  $('galat').textContent = '';
  $('dlgLogin').showModal();
}

function aturMode() {
  $('judulLogin').textContent = $('btnKirim').textContent = modeDaftar ? 'Daftar' : 'Masuk';
  $('labelNama').hidden = !modeDaftar;
  $('nama').required = modeDaftar;
  $('ganti').textContent = modeDaftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar';
  $('galat').textContent = '';
}

function hitungTotal() {
  return Math.round(dipilih.harga * kelas[$('kelas').value] * Number($('jumlah').value));
}
function tampilTotal() {
  $('total').textContent = 'Total ' + rupiah(hitungTotal());
}

function bukaBeli(id) {
  dipilih = konser.find((k) => k.id === id);
  if (!user) return bukaLogin();
  $('judulBeli').textContent = dipilih.artis;
  $('kelas').innerHTML = Object.entries(kelas)
    .map(([n, x]) => `<option value="${n}">${n}, ${rupiah(dipilih.harga * x)}</option>`).join('');
  $('jumlah').value = 1;
  tampilTotal();
  $('dlgBeli').showModal();
}

document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.beli) bukaBeli(Number(t.dataset.beli));
  if (t.dataset.genre) { genre = t.dataset.genre; tampilFilter(); tampilKonser(); }
  if ('tutup' in t.dataset) t.closest('dialog').close();
});

$('btnAkun').onclick = () => {
  if (!user) return bukaLogin();
  user = null;
  simpan('user', user);
  tampilAkun();
};
$('ganti').onclick = () => { modeDaftar = !modeDaftar; aturMode(); };
$('cari').oninput = tampilKonser;
$('kelas').onchange = $('jumlah').oninput = tampilTotal;

$('formLogin').onsubmit = (e) => {
  e.preventDefault();
  const email = $('email').value.trim().toLowerCase();
  const sandi = $('sandi').value;
  let cocok = akun.find((a) => a.email === email);
  if (modeDaftar) {
    if (cocok) return ($('galat').textContent = 'Email sudah terdaftar. Silakan masuk.');
    // Demo saja: di situs asli, kata sandi wajib diproses di server.
    cocok = { nama: $('nama').value.trim(), email, sandi };
    akun.push(cocok);
    simpan('akun', akun);
  } else if (!cocok || cocok.sandi !== sandi) {
    return ($('galat').textContent = 'Email atau kata sandi salah. Belum punya akun? Daftar dulu.');
  }
  user = { nama: cocok.nama, email };
  simpan('user', user);
  e.target.reset();
  $('dlgLogin').close();
  tampilAkun();
};

$('formBeli').onsubmit = (e) => {
  e.preventDefault();
  pesanan.unshift({
    email: user.email, artis: dipilih.artis, kota: dipilih.kota, tgl: dipilih.tgl,
    kelas: $('kelas').value, jumlah: Number($('jumlah').value), total: hitungTotal(),
    kode: 'GMR-' + Date.now().toString(36).toUpperCase()
  });
  simpan('pesanan', pesanan);
  $('dlgBeli').close();
  tampilAkun();
  $('tiket').scrollIntoView();
};

function hitungMundur() {
  const s = Math.max(0, Math.floor((new Date('2027-02-20T19:00+07:00') - Date.now()) / 1000));
  $('hitung').textContent = `${Math.floor(s / 86400)} hari ${Math.floor(s / 3600) % 24} jam ${Math.floor(s / 60) % 60} menit ${s % 60} detik lagi`;
}

tampilFilter();
tampilKonser();
tampilAkun();
hitungMundur();
setInterval(hitungMundur, 1000);
