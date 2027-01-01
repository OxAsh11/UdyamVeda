alter table public.profiles
  add column if not exists has_gst   text,
  add column if not exists has_udyam text;
