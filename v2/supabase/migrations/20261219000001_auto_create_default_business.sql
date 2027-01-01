-- Auto-create a default business row when a new profile is inserted.
-- Ensures every user always has an active_business_id from signup onwards.

CREATE OR REPLACE FUNCTION public.create_default_business_for_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_business_id uuid;
BEGIN
  INSERT INTO public.businesses (user_id, is_default, onboarding_done)
  VALUES (new.id, true, false)
  RETURNING id INTO new_business_id;

  UPDATE public.profiles
  SET active_business_id = new_business_id
  WHERE id = new.id;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_default_business_for_profile();

-- Backfill: profiles with no business (safe to re-run, inserts nothing if already done)
WITH inserted AS (
  INSERT INTO public.businesses (user_id, is_default, onboarding_done)
  SELECT p.id, true, false
  FROM public.profiles p
  WHERE NOT EXISTS (
    SELECT 1 FROM public.businesses b WHERE b.user_id = p.id
  )
  RETURNING id, user_id
)
UPDATE public.profiles p
SET active_business_id = inserted.id
FROM inserted
WHERE p.id = inserted.user_id;
