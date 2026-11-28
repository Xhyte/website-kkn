# KREASI - Portal Informasi Desa

Portal KKN KREASI untuk profil desa, direktori contoh UMKM, kesiapan peta risiko, dan tim lintas disiplin.

## Halaman
- Beranda (/)
- Profil desa (/profil)
- Direktori dan pencarian UMKM (/umkm), dengan detail (/umkm/:id)
- Peta risiko (/peta-risiko), kosong sampai data resmi ditinjau tim PWK
- Tentang KREASI (/tentang)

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
