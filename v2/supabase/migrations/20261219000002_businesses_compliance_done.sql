ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS compliance_done text[] NOT NULL DEFAULT '{}';
