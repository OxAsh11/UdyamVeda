-- The domain missionstartupkarnataka.org now redirects to a gambling spam site.
-- Clear the scheme link that points there until a verified official URL is added.
-- Source of the scheme data: myscheme.gov.in (the listing remains source-linked via source_name).
UPDATE public.schemes
SET official_url = NULL
WHERE slug = 'elevate-karnataka-2025'
  AND official_url ILIKE '%missionstartupkarnataka.org%';

UPDATE public.schemes
SET apply_url = NULL
WHERE slug = 'elevate-karnataka-2025'
  AND apply_url ILIKE '%missionstartupkarnataka.org%';
