const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
let pesan = JSON.parse(localStorage.getItem('pesan') || '[]');
let antre = [], draf = null, balas = null, galeri = false, sibuk = false;
const url = {};

const el = (tag, isi, kelas) => { const e = document.createElement(tag); if (isi) e.textContent = isi; if (kelas) e.className = kelas; return e; };
const tombol = (t, f) => { const b = el('button', t); b.type = 'button'; b.onclick = f; return b; };
const waktu = d => new Date(d).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'});
const gambar = m => (m.tipe || '').startsWith('image/');
const semua = () => [...pesan, ...antre.filter(a => !pesan.some(p => p.id === a.id))].sort((a,b) => new Date(a.dibuat) - new Date(b.dibuat));

async function blobDari(m) {
  if (m.blob) return m.blob;
  let b = await idb('berkas', 'get', m.berkas);
  if (!b) {
    const {data, error} = await sb.storage.from('qiroat').download(m.berkas);
    if (error) throw error;
    await idb('berkas', 'put', b = data, m.berkas);
  }
  return b;
}
const alamat = async m => url[m.id] ||= URL.createObjectURL(await blobDari(m));
function img(m) {
  const i = el('img'); i.alt = m.nama || 'Foto';
  alamat(m).then(u => i.src = u).catch(() => i.alt = 'Foto belum bisa dimuat');
  i.onclick = async () => { $('penuh').querySelector('img').src = await alamat(m); $('penuh').hidden = false; };
  return i;
}

function tampil(keBawah) {
  const list = semua(), q = $('cari').value.toLowerCase(), d = $('daftar');
  const foto = list.filter(gambar).pop();
  $('pin').hidden = !foto;
  if (foto) {
    $('pin').replaceChildren(img(foto), el('span', `Posisi terakhir, ${waktu(foto.dibuat)}. ${foto.teks || ''}`));
    $('pin').querySelector('img').onclick = null;
    $('pin').onclick = async () => { $('penuh').querySelector('img').src = await alamat(foto); $('penuh').hidden = false; };
  }
  const posisi = d.scrollTop;
  d.className = galeri ? 'galeri' : '';
  if (galeri) d.replaceChildren(...list.filter(gambar).reverse().map(img));
  else d.replaceChildren(...list.filter(m => `${m.teks || ''} ${m.nama || ''}`.toLowerCase().includes(q)).map(kartu));
  if (!d.children.length) d.append(el('p', q ? 'Tidak ada catatan yang cocok.' : 'Foto halaman terakhir Anda, lalu kirim.'));
  d.scrollTop = keBawah ? d.scrollHeight : posisi;
}

function kartu(m) {
  const k = el('article', '', 'p');
  if (m.balas) { const a = semua().find(x => x.id === m.balas); k.append(el('div', a ? (a.teks || a.nama || 'Foto').slice(0, 80) : 'Pesan sudah dihapus', 'kutip')); if (a && gambar(a)) { const i = img(a); i.style.width = '90px'; k.append(i); } }
  if (gambar(m)) k.append(img(m));
  else if (m.tipe) k.append(tombol('📄 ' + m.nama, async () => { const a = el('a'); a.href = await alamat(m); a.download = m.nama; a.click(); }));
  if (m.teks) k.append(el('div', m.teks));
  const b = el('div', '', 'bawah');
  b.append(el('span', waktu(m.dibuat) + (antre.some(a => a.id === m.id) ? ' (menunggu)' : '')),
    tombol('Balas', () => { balas = m; tampilDraf(); $('teks').focus(); }),
    tombol('Bagikan', () => bagikan(m)), tombol('Hapus', () => hapus(m)));
  k.append(b); return k;
}

async function bagikan(m) {
  try {
    const data = {text: m.teks || ''};
    const asal = m.tipe ? m : semua().find(x => x.id === m.balas && x.tipe);
    if (asal) data.files = [new File([await blobDari(asal)], asal.nama, {type: asal.tipe})];
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.text); alert('Teks disalin.'); }
  } catch (e) { if (e.name !== 'AbortError') alert('Belum bisa dibagikan.'); }
}

async function kecilkan(f) {
  if (!f.type.startsWith('image/')) return f;
  const bm = await createImageBitmap(f), s = Math.min(1, 1800 / Math.max(bm.width, bm.height));
  const c = el('canvas'); c.width = bm.width * s; c.height = bm.height * s;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.82));
}
async function pilih(f) {
  if (!f) return;
  if (!f.type.startsWith('image/') && f.type !== 'application/pdf') return alert('Hanya gambar atau PDF.');
  try {
    const blob = await kecilkan(f);
    draf = {blob, tipe: blob.type, nama: f.type.startsWith('image/') ? f.name.replace(/\.\w+$/, '') + '.jpg' : f.name};
    tampilDraf();
  } catch { alert('Gambar tidak bisa dibaca. Coba format JPG.'); }
}
function tampilDraf() {
  const d = $('draf'); d.hidden = !draf && !balas; d.replaceChildren();
  if (draf && gambar(draf)) { const i = el('img'); i.src = URL.createObjectURL(draf.blob); d.append(i); }
  d.append(el('span', [draf && draf.nama, balas && 'Membalas: ' + (balas.teks || balas.nama || 'Foto').slice(0, 50)].filter(Boolean).join(' | ')),
    tombol('Batal', () => { draf = balas = null; tampilDraf(); }));
}

async function kirim() {
  const teks = $('teks').value.trim();
  if (!teks && !draf) return;
  const id = crypto.randomUUID();
  const m = {id, dibuat: new Date().toISOString(), teks: teks || null, balas: balas?.id || null,
    berkas: null, nama: null, tipe: null, ...draf};
  if (draf) m.berkas = id + (draf.tipe === 'application/pdf' ? '.pdf' : '.jpg');
  await idb('antre', 'put', m, id);
  antre.push(m); $('teks').value = ''; draf = balas = null; tampilDraf(); tampil(true);
  sinkron();
}

async function sinkron() {
  if (sibuk || !navigator.onLine) return;
  sibuk = true;
  try {
    for (const m of [...antre]) {
      const {blob, ...baris} = m;
      if (blob) {
        const {error} = await sb.storage.from('qiroat').upload(m.berkas, blob, {contentType: m.tipe, upsert: true});
        if (error) throw error;
        await idb('berkas', 'put', blob, m.berkas);
      }
      const {error} = await sb.from('pesan').upsert(baris);
      if (error) throw error;
      await idb('antre', 'delete', m.id);
      antre = antre.filter(a => a.id !== m.id); pesan.push(baris);
    }
    let hasil = [];
    for (let i = 0; ; i += 1000) {
      const {data, error} = await sb.from('pesan').select().order('dibuat').range(i, i + 999);
      if (error) throw error;
      hasil.push(...data); if (data.length < 1000) break;
    }
    pesan = hasil;
    localStorage.setItem('pesan', JSON.stringify(pesan));
  } catch (e) { console.warn(e); }
  sibuk = false;
  const d = $('daftar'); tampil(d.scrollHeight - d.scrollTop - d.clientHeight < 80);
}

async function buang(list) {
  const berkas = list.map(m => m.berkas).filter(Boolean);
  for (let i = 0; i < berkas.length; i += 100) {
    const {error} = await sb.storage.from('qiroat').remove(berkas.slice(i, i + 100));
    if (error) throw error;
  }
  for (let i = 0; i < list.length; i += 100) {
    const {error} = await sb.from('pesan').delete().in('id', list.slice(i, i + 100).map(m => m.id));
    if (error) throw error;
  }
  for (const m of list) { await idb('antre', 'delete', m.id); if (m.berkas) await idb('berkas', 'delete', m.berkas); }
  const ids = new Set(list.map(m => m.id));
  pesan = pesan.filter(m => !ids.has(m.id)); antre = antre.filter(m => !ids.has(m.id));
  localStorage.setItem('pesan', JSON.stringify(pesan)); tampil();
}
async function hapus(m) {
  if (sibuk) return alert('Sedang menyinkronkan, coba sebentar lagi.');
  if (!confirm('Hapus pesan ini?')) return;
  try {
    if (antre.some(a => a.id === m.id) && !navigator.onLine) { await idb('antre', 'delete', m.id); antre = antre.filter(a => a.id !== m.id); tampil(); }
    else await buang([m]);
  } catch { alert('Gagal menghapus. Periksa sinyal.'); }
}

$('bHapus').onclick = async () => {
  if (!navigator.onLine || sibuk) return alert('Perlu sinyal dan sinkron selesai. Coba lagi.');
  if (prompt('Semua catatan dan foto hilang permanen. Ketik HAPUS untuk melanjutkan.') !== 'HAPUS') return;
  await sinkron();
  try { await buang(semua()); } catch { alert('Belum semua terhapus. Coba lagi.'); }
};
$('bCari').onclick = () => { $('cari').hidden = !$('cari').hidden; $('cari').value = ''; galeri = false; $('bGaleri').textContent = 'Galeri'; tampil(); $('cari').focus(); };
$('cari').oninput = () => { galeri = false; tampil(); };
$('bGaleri').onclick = () => { galeri = !galeri; $('bGaleri').textContent = galeri ? 'Obrolan' : 'Galeri'; tampil(!galeri); };
$('bKamera').onclick = () => $('kamera').click();
$('bLampir').onclick = () => $('lampir').click();
for (const id of ['kamera','lampir']) $(id).onchange = e => { pilih(e.target.files[0]); e.target.value = ''; };
$('kirim').onclick = kirim;
$('tutup').onclick = () => $('penuh').hidden = true;
$('penuh').querySelector('img').onclick = e => e.target.classList.toggle('besar');

async function mulai() {
  $('masuk').hidden = true; $('app').hidden = false;
  antre = await idb('antre', 'getAll'); tampil(true);
  const f = await idb('bagi', 'get', 'masuk');
  if (f) { await idb('bagi', 'delete', 'masuk'); pilih(f); }
  sinkron();
}
$('masuk').onsubmit = async e => {
  e.preventDefault();
  const {error} = await sb.auth.signInWithPassword({email: EMAIL, password: $('kode').value});
  if (error) return $('salah').textContent = 'Tidak bisa masuk. Periksa kode dan sinyal.';
  localStorage.setItem('masuk', '1'); mulai();
};
window.addEventListener('online', sinkron);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) sinkron(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
if (localStorage.getItem('masuk')) mulai(); else $('masuk').hidden = false;
