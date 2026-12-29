// Penyimpanan di HP: antrean, cache berkas, dan screenshot yang dibagikan
const buka = new Promise((ok, no) => {
  const r = indexedDB.open('qiroat', 1);
  r.onupgradeneeded = () => ['antre','berkas','bagi'].forEach(n => r.result.createObjectStore(n));
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function idb(toko, aksi, ...arg) {
  const db = await buka;
  return new Promise((ok, no) => {
    const t = db.transaction(toko, 'readwrite'), r = t.objectStore(toko)[aksi](...arg);
    t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error);
  });
}
