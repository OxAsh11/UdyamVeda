-- saved_schemes.business_id already exists in some environments; this makes fresh ones match.
ALTER TABLE public.saved_schemes
  ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL;
