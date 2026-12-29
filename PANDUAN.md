# Memasang Qiro'at

## A. Supabase
1. Buat proyek (atau pakai yang ada).
2. **Authentication > Users > Add user > Create new user**. Email: `qiroat@example.com`. Password: **kode rahasia Anda** (minimal 12 karakter). Centang **Auto Confirm User**.
3. Di **Authentication**, cari pengaturan sign in, matikan **Allow new users to sign up**.
4. **SQL Editor**: tempel seluruh isi `setup.sql`, lalu **Run**.
5. Salin **Project URL** dan **anon public key** ke `config.js`.
   Jangan pernah memakai `service_role` / secret key.

## B. GitHub
1. Buat repository baru, misalnya `qiroat`.
2. **Add file > Upload files**: unggah semua isi folder ini (bukan file zip-nya).
3. **Settings > Pages > Deploy from a branch > main / (root) > Save**.
4. Tunggu beberapa menit, buka alamat yang muncul.

## C. Di HP
1. Buka alamatnya, masukkan kode rahasia (cukup sekali).
2. Android (Chrome): menu ⋮ > **Instal aplikasi**. Setelah terpasang, Qiro'at muncul di menu Bagikan saat Anda membagikan screenshot.
3. iPhone (Safari): Bagikan > **Tambah ke Layar Utama**.

## Uji coba sebelum dipakai
Kirim tulisan, foto, dan PDF. Coba mode pesawat (pesan bertanda "menunggu"), lalu nyalakan sinyal. Coba hapus satu pesan.

## Catatan
- Pesan tertunda terkirim saat aplikasi terbuka dan ada sinyal.
- Foto yang belum pernah dibuka di HP itu butuh sinyal untuk tampil.
- Jangan hapus data browser saat masih ada pesan "menunggu".
