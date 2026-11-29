# KREASI - Portal Informasi Desa

Portal KKN KREASI untuk profil desa, direktori contoh UMKM, kesiapan peta risiko, dan tim lintas disiplin.

## Halaman

- Beranda (/)
- Profil desa (/profil)
- Pemerintahan desa (/pemerintahan)
- Direktori UMKM (/umkm), dengan detail (/umkm/:id)
- Wisata desa (/wisata)
- Berita, pengumuman, agenda, dan dokumen (/informasi)
- Peta risiko (/peta-risiko), kosong sampai data resmi ditinjau tim PWK
- Tentang KREASI (/tentang)

## Admin CMS dan Supabase

1. Buat proyek Supabase dan salin `.env.example` ke `.env.local`. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable/anon key saja). Jangan taruh service-role/secret key di frontend.
2. Ikuti [`supabase/SQL_EDITOR.md`](supabase/SQL_EDITOR.md) untuk menjalankan file SQL Editor satu per satu dalam urutan migration yang benar. Jika guard menemukan resource bernama sama, hentikan dan periksa; jangan menghapus resource existing.
3. Matikan pendaftaran publik di Supabase Auth. Buat akun operator lewat Dashboard, lalu tambahkan UUID Auth pengguna itu ke `public.admin_users` melalui kanal tepercaya. Jangan menaruh UUID allowlist atau kredensial operator di frontend.
4. Buka `/admin`. CMS menyediakan CRUD untuk konten desa, UMKM/produk, wisata, informasi publik, data peta, dan pengaturan. Kontak pemilik UMKM tersimpan terpisah di tabel privat; konten peta harus punya sumber resmi dan metadata peninjau untuk dapat dipublikasikan.
5. Bucket foto bersifat publik untuk aset yang memang aman dipublikasikan. Dokumen PDF tetap privat dan hanya dapat diberi signed URL ketika direferensikan oleh dokumen berstatus published.

Tanpa konfigurasi proyek, aplikasi tetap aman dalam keadaan CMS nonaktif. Perubahan ini menyiapkan migration lokal; penerapan, RLS, Storage, dan alur Auth belum diverifikasi terhadap proyek Supabase nyata.

Nama/wilayah desa adalah placeholder. Profil usaha, produk, dan foto direktori merupakan demonstrasi; foto hanya ilustrasi, bukan dokumentasi desa/usaha lokal. Verifikasi sumber berwenang sebelum publikasi.

## Teknologi

React, React DOM, React Router, Vite, lucide-react, Node.js 22+.

## Installasi dan menjalankan

    npm ci
    npm run dev

Buka http://localhost:5173/website-kkn/ untuk menguji base path GitHub Pages.

## Pengujian dan build

    npm test
    npm run build
    npm run preview

Hasil build ada di dist/. Preview: http://localhost:4173/website-kkn/.

## GitHub Pages

Workflow .github/workflows/deploy.yml menguji, build, dan deploy pada push ke main. Artifact Pages dibuat dari dist/ dan menyertakan fallback 404.html untuk rute React.

Repository target website-kkn; URL https://USERNAME.github.io/website-kkn/ (ganti USERNAME). Setelah source diunggah pemilik, pilih Settings > Pages > Build and deployment > Source: GitHub Actions. Tidak ada push/unggahan yang dilakukan oleh persiapan ini.
