# Panduan menjalankan migration melalui Supabase SQL Editor

Kedua berkas migration bersifat transaksional dan fail-closed. Jika nama resource CMS sudah ada, SQL akan memunculkan exception dan perubahan pada file tersebut di-rollback. Jangan drop, rename, atau overwrite resource existing untuk melewati guard.

## Sebelum menjalankan

1. Pastikan Dashboard Supabase mengarah ke project yang benar.
2. Periksa tabel/type/function `public`, bucket Storage, dan nama policy yang disebut dalam guard. Jika ada konflik, hentikan dan audit resource itu sebelum tindakan lain.
3. Nonaktifkan public sign-up Auth. Migration ini tidak membuat akun operator atau mengubah allowlist admin.
4. Jangan menaruh service-role key di aplikasi. SQL Editor berjalan dengan sesi database Dashboard.

## Urutan wajib

1. Buka `supabase/migrations/202611280001_cms_schema.sql`. Salin seluruh isi file ke query baru SQL Editor dan jalankan. Ini membuat skema CMS, foreign key, index, helper, grant, serta RLS/policy. Jika exception muncul, berhenti; jangan lanjut ke migration kedua.
2. Hanya setelah migration pertama sukses, buka `supabase/migrations/202611280002_storage.sql`. Jalankan seluruh isi file tersebut sebagai query baru. File ini membuat bucket dan policy Storage. ID bucket/policy existing akan menyebabkan rollback; setelan bucket tidak pernah di-update oleh migration ini.

Jalankan setiap file utuh, bukan statement satu per satu. Tiap file memiliki `begin`/`commit` tersendiri. Menjalankan ulang file bukan repair idempotent: guard akan menghentikan karena resource sudah ada.

## Verifikasi baca-saja

Setelah kedua migration sukses, jalankan query berikut untuk memeriksa tabel/RLS, policies, dan bucket:

```sql
select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
  'admin_users','village_profile','village_government','village_officials','umkm',
  'umkm_private_contacts','products','tourism','tourism_private_contacts','news',
  'announcements','events','village_potential','public_documents','galleries',
  'disaster_data','website_settings'
)
order by c.relname;

select schemaname, tablename, policyname, roles, cmd
from pg_policies
where (schemaname='public' and tablename in (
  'admin_users','village_profile','village_government','village_officials','umkm',
  'umkm_private_contacts','products','tourism','tourism_private_contacts','news',
  'announcements','events','village_potential','public_documents','galleries',
  'disaster_data','website_settings'
)) or (schemaname='storage' and tablename='objects' and policyname in (
  'public_read_village_media','admin_upload_village_media','admin_update_village_media',
  'admin_delete_village_media','admin_read_documents','admin_upload_documents',
  'admin_update_documents','admin_delete_documents','published_documents_read'
))
order by schemaname, tablename, policyname;

select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets where id in ('village-media','public-documents') order by id;
```

Harapannya 17 tabel public, semuanya `rls_enabled = true`; bucket `village-media` public, maksimum 5 MiB dengan image MIME allowlist; bucket `public-documents` private, maksimum 20 MiB dan hanya PDF. Tinjau hasil policy satu per satu: 70 policy pada 14 tabel konten (masing-masing lima), 3 policy tabel privat/allowlist, dan 9 policy Storage; total 82.

## Operator admin (aksi terpisah)

Buat operator melalui Supabase Auth Dashboard. Setelah itu, masukkan Auth UUID dan email operator ke `public.admin_users` melalui aksi SQL tepercaya. Jangan aktifkan pendaftaran mandiri. Uji anon read, authenticated non-admin denial, serta CRUD/Storage admin ber-allowlist secara terpisah. Sukses SQL Editor saja tidak membuktikan perilaku Auth client atau RLS per role.
