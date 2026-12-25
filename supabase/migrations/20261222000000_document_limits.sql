-- Existing projects only need this migration. No files or policies are removed.
do $$
begin
  update storage.buckets
     set public=false,
         file_size_limit=20971520,
         allowed_mime_types=array[
           'application/pdf','image/jpeg','image/png','image/webp','image/gif',
           'image/heic','image/heif','image/avif','image/bmp','image/tiff',
           'image/jxl','image/jp2'
         ]
   where id='evidence';
  if not found then
    raise exception 'Private evidence bucket missing. Check the project and base migration.';
  end if;
end $$;
