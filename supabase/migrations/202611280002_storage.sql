-- Public media bucket is for non-sensitive assets intended for the published site.
-- Draft records must not expose their media URL publicly; only upload approved media here.
-- Abort on bucket IDs or policy names already present. Never update existing bucket settings.
begin;
do $$
begin
  if exists (select 1 from storage.buckets where id in ('village-media','public-documents')) then
    raise exception 'Storage migration stopped: CMS bucket ID already exists; inspect before proceeding.';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
  ) then
    raise exception 'Storage migration stopped: existing policies on storage.objects may affect access; inspect and reconcile them before proceeding.';
  end if;
end $$;

-- Buckets use plain inserts after guards: no upsert or overwrite.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('village-media', 'village-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']);

create policy public_read_village_media
on storage.objects for select to anon, authenticated
using (bucket_id = 'village-media');

create policy admin_upload_village_media
on storage.objects for insert to authenticated
with check (
  bucket_id = 'village-media'
  and (select public.is_cms_admin())
  and lower(storage.extension(name)) in ('jpg','jpeg','png','webp','avif')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy admin_update_village_media
on storage.objects for update to authenticated
using (
  bucket_id = 'village-media'
  and (select public.is_cms_admin())
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'village-media'
  and (select public.is_cms_admin())
  and lower(storage.extension(name)) in ('jpg','jpeg','png','webp','avif')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy admin_delete_village_media
on storage.objects for delete to authenticated
using (
  bucket_id = 'village-media'
  and (select public.is_cms_admin())
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Documents are private until the trusted publishing flow is configured.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('public-documents', 'public-documents', false, 20971520, array['application/pdf']);

create policy admin_read_documents
on storage.objects for select to authenticated
using (bucket_id = 'public-documents' and (select public.is_cms_admin()));
create policy admin_upload_documents
on storage.objects for insert to authenticated
with check (
  bucket_id = 'public-documents'
  and (select public.is_cms_admin())
  and lower(storage.extension(name)) = 'pdf'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy admin_update_documents
on storage.objects for update to authenticated
using (
  bucket_id = 'public-documents'
  and (select public.is_cms_admin())
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'public-documents'
  and (select public.is_cms_admin())
  and lower(storage.extension(name)) = 'pdf'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy admin_delete_documents
on storage.objects for delete to authenticated
using (
  bucket_id = 'public-documents'
  and (select public.is_cms_admin())
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Public reads only PDFs referenced by published database rows.
create policy published_documents_read
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'public-documents'
  and exists (
    select 1 from public.public_documents d
    where d.status = 'published' and d.file_url = name
  )
);

commit;
