# WEBSITE-KKN progress

## UI dan website

- KREASI redesign dan responsif tetap dipertahankan; navigasi, profil, UMKM, peta risiko, dan keterangan sumber/demonstrasi tetap ada.
- Situs memakai CMS content Supabase bila dikonfigurasi; tanpa kredensial, konten demonstrasi dan placeholder dipakai secara aman.
- Rute publik CMS: profil, pemerintahan desa, UMKM/produk, wisata, berita/pengumuman/agenda/dokumen, serta data peta yang ditinjau.

## CMS Supabase yang disiapkan

- Admin email/password Supabase Auth, verifikasi allowlist admin database, CRUD daftar berpaginasi/filter, status draft/published/archived, dan upload media.
- `src/admin/cms-utils.js`: pembentukan payload diuji untuk slug, tipe JSON/array/angka/tanggal, waktu publikasi, setting singleton, serta prasyarat publikasi data peta.
- Kontak UMKM dipisahkan dari record publik dan dibaca/ditulis pada tabel privat hanya oleh CMS. Pengaturan situs menggunakan record singleton yang sama.
- PDF disimpan di bucket privat; signed URL hanya tersedia bagi dokumen yang dipublikasikan. Foto memakai bucket publik untuk aset yang memang boleh tampil.
- Migration memberi RLS/allowlist dan batas upload; publikasi layer bencana kini juga dibatasi constraint database pada sumber HTTP(S), peninjau dan tanggal tinjauan.
- README.md menjelaskan konfigurasi, penerapan migration, pembuatan akun operator dan batas kredensial.

## Perbaikan sesi ini

- Memperbaiki string newline yang membuat `src/admin/AdminApp.jsx` gagal diparse dan menghapus guard peta yang terduplikasi.
- Memperbaiki normalisasi form datetime-local dan array multiline; ekstrak payload helper yang punya test.
- Dokumen publik kini memakai control upload PDF, bukan input teks. Pencarian semua tabel tidak lagi mengirim filter kolom `ilike` tanpa titleField.
- Hook konten publik menangani network rejection dan mengatur kembali error saat berhasil.

## Verifikasi

- Semua pekerjaan dan perintah dijalankan dalam container `website-kkn-workspace-1`, pada `/workspace` saja.
- `npm test`: 18/18 lulus setelah guard migration ditambahkan.
- `npm run build`: lulus; Vite memberi peringatan chunk JS 531 kB setelah minifikasi.
- `git diff --check`: lulus setelah perubahan migration dan panduan.
- Project Supabase nyata tidak tersedia/diatur dalam sesi ini. Migration belum diterapkan ke remote; Auth, RLS, Storage, dan CRUD live belum bisa diverifikasi. Jangan nyatakan CMS live siap sebelum tahap itu dilakukan.

## Langkah berikut

1. Sediakan URL dan publishable key proyek Supabase lewat `.env.local` (jangan gunakan service-role key di browser).
2. Terapkan migration secara berurutan dan verifikasi `anon`, authenticated non-admin, serta admin terhadap RLS dan Storage.
3. Matikan public signup, buat operator lewat Dashboard dan masukkan UUID Auth ke allowlist melalui kanal tepercaya.
4. Uji alur login, CRUD, upload, PDF published/unpublished, publikasi layer, serta halaman CMS memakai proyek uji.
5. Jalankan ulang `npm test`, `npm run build`, dan `git diff --check` setelah pekerjaan berikutnya.

Tidak commit atau push. Jangan mengubah konfigurasi global Hermes, 9Router, atau Zed. `probe.tmp` tidak diubah.

## Update integrasi Supabase

- `.env.local` memuat kedua variabel non-placeholder; nilainya tidak ditampilkan. `.gitignore` mengabaikannya lewat `.env.*`; diverifikasi ignored dan tidak tracked.
- Supabase Auth health endpoint menjawab HTTP 200 menggunakan publishable key.
- Project URL kemudian dikoreksi ke bentuk canonical tanpa path ekstra; pemeriksaan URL lolos dan Auth health merespons HTTP 200. PostgREST membalas `PGRST205` untuk `village_profile`, jadi skema belum tersedia di project.
- Audit statis: 2 migration, 17 tabel public, 4 referensi FK. RLS/policies admin dan publik tersedia; publik hanya record `published`, produk mensyaratkan parent UMKM published. Tidak ditemukan `DROP`.

## Migration dan verifikasi live

- Migration sudah ditransaksikan dan ditambah guard fail-closed untuk nama tipe/tabel/function/bucket/policy. Storage membuat bucket dengan INSERT tanpa upsert sehingga tidak mengubah setting existing; policy SELECT dokumen published yang duplikat dihapus. Konflik menyebabkan rollback, bukan overwrite.
- Supabase CLI/psql dan kredensial migrasi tepercaya tidak tersedia. Publishable key tidak mengizinkan DDL. Tidak ada migration yang diterapkan dan tidak ada tabel/policy/bucket live yang diklaim berhasil dibuat.
- Auth admin, CRUD, RLS per-role, Storage, serta integrasi data publik belum diverifikasi live. Perlu URL canonical dan akses migrasi melalui CLI terautentikasi atau SQL Editor Dashboard, lalu akun operator dan UUID di allowlist melalui kanal tepercaya. Jangan kirim rahasia lewat chat.
- Disiapkan `supabase/SQL_EDITOR.md` dengan urutan tepat `202611280001_cms_schema.sql`, lalu `202611280002_storage.sql`; ada query read-only verifikasi tabel/RLS/policies/buckets dan instruksi operator terpisah. `README.md` menunjuk ke panduan itu.
- Project URL canonical lolos pemeriksaan bentuk; Auth health merespons HTTP 200. PostgREST membalas `PGRST205` untuk tabel `village_profile`, menunjukkan skema belum tersedia; tidak menjalankan migration remote.
- Tidak ada data remote dihapus/ditimpa, atau commit/push dilakukan.
