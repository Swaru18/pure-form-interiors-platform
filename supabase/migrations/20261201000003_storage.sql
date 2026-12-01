insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('portfolio', 'portfolio', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('documents', 'documents', false, 8388608, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "portfolio staff read" on storage.objects for select to authenticated using (bucket_id = 'portfolio' and private.edits_portfolio());
create policy "portfolio staff insert" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and private.edits_portfolio());
create policy "portfolio staff delete" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and private.edits_portfolio());

-- Readable by whoever can write it, or whoever the owning record has been shared with.
create policy "documents read" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (private.can_read_document(name) or private.can_write_document(name)));
create policy "documents insert" on storage.objects for insert to authenticated with check (bucket_id = 'documents' and private.can_write_document(name));
create policy "documents delete" on storage.objects for delete to authenticated using (bucket_id = 'documents' and private.can_write_document(name));
