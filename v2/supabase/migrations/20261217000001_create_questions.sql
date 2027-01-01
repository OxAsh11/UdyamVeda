create table if not exists public.questions (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,          -- matches profile column name: 'sector', 'stage', 'state', 'founder_type', 'employee_count', 'initial_capital', 'has_gst', 'has_udyam', 'looking_for'
  section     text not null,                 -- 'business', 'founder', 'finances', 'goals'
  question    text not null,
  input_type  text not null check (input_type in ('single_select', 'multi_select', 'text', 'boolean')),
  options     jsonb,                         -- [{"value":"...", "label":"..."}]
  is_required boolean not null default true,
  sort_order  int not null default 0,
  depends_on  jsonb                          -- {"key":"sector","value":"food"} for conditional questions
);

-- Sector vocabulary alignment (from public.schemes.category, 2026-12-17):
-- DB categories (count): business(454), agriculture(247), animal-husbandry(134), aids-appliances(70),
-- banking-and-money(55), apprenticeship(22), financial-assistance(4), education(3), others(1 each).
-- Question option -> DB category mapping for matching:
--   agriculture -> agriculture (direct)
--   manufacturing -> (no direct DB category; closest: business)
--   food_beverage -> (no direct DB category; closest: business/agriculture)
--   services -> (closest: business/banking-and-money)
--   technology -> (no direct DB category; closest: business)
--   retail -> (no direct DB category; closest: business)
--   healthcare -> (closest: aids-appliances)
--   fitness -> (no direct DB category; closest: business)
--   textile -> (no direct DB category; closest: business)
--   construction -> (no direct DB category; closest: business)
--   other -> fallback
-- NOTE: auto-populate in scheme_eligibility copies raw DB categories (e.g. 'business','animal-husbandry').
-- Matching layer should treat 'business' as compatible with general business-facing options,
-- and map 'animal-husbandry'/'aids-appliances'/'banking-and-money'/'apprenticeship' to relevant sectors.
-- TODO: add explicit sector-alias rows in scheme_eligibility once product confirms mapping.

insert into public.questions (key, section, question, input_type, options, is_required, sort_order) values
('sector', 'business', 'What sector is your business in?', 'single_select',
 '[{"value":"agriculture","label":"Agriculture & Farming"},{"value":"manufacturing","label":"Manufacturing"},{"value":"food_beverage","label":"Food & Beverage"},{"value":"services","label":"Services"},{"value":"technology","label":"Technology"},{"value":"retail","label":"Retail & Trade"},{"value":"healthcare","label":"Healthcare"},{"value":"fitness","label":"Fitness & Wellness"},{"value":"textile","label":"Textile & Apparel"},{"value":"construction","label":"Construction"},{"value":"other","label":"Other"}]'::jsonb,
 true, 1),
('stage', 'business', 'What stage is your business at?', 'single_select',
 '[{"value":"idea","label":"Just an idea"},{"value":"registered","label":"Registered but not yet operating"},{"value":"operating","label":"Operating (under 3 years)"},{"value":"scaling","label":"Growing & scaling"}]'::jsonb,
 true, 2),
('state', 'business', 'Which state are you based in?', 'single_select',
 '[{"value":"andhra_pradesh","label":"Andhra Pradesh"},{"value":"arunachal_pradesh","label":"Arunachal Pradesh"},{"value":"assam","label":"Assam"},{"value":"bihar","label":"Bihar"},{"value":"chhattisgarh","label":"Chhattisgarh"},{"value":"goa","label":"Goa"},{"value":"gujarat","label":"Gujarat"},{"value":"haryana","label":"Haryana"},{"value":"himachal_pradesh","label":"Himachal Pradesh"},{"value":"jharkhand","label":"Jharkhand"},{"value":"karnataka","label":"Karnataka"},{"value":"kerala","label":"Kerala"},{"value":"madhya_pradesh","label":"Madhya Pradesh"},{"value":"maharashtra","label":"Maharashtra"},{"value":"manipur","label":"Manipur"},{"value":"meghalaya","label":"Meghalaya"},{"value":"mizoram","label":"Mizoram"},{"value":"nagaland","label":"Nagaland"},{"value":"odisha","label":"Odisha"},{"value":"punjab","label":"Punjab"},{"value":"rajasthan","label":"Rajasthan"},{"value":"sikkim","label":"Sikkim"},{"value":"tamil_nadu","label":"Tamil Nadu"},{"value":"telangana","label":"Telangana"},{"value":"tripura","label":"Tripura"},{"value":"uttar_pradesh","label":"Uttar Pradesh"},{"value":"uttarakhand","label":"Uttarakhand"},{"value":"west_bengal","label":"West Bengal"},{"value":"delhi","label":"Delhi"},{"value":"jammu_and_kashmir","label":"Jammu & Kashmir"},{"value":"ladakh","label":"Ladakh"},{"value":"other","label":"Other"}]'::jsonb,
 true, 3),
('founder_type', 'founder', 'Which best describes you?', 'single_select',
 '[{"value":"general","label":"General"},{"value":"woman","label":"Woman entrepreneur"},{"value":"sc_st","label":"SC / ST founder"},{"value":"obc","label":"OBC founder"},{"value":"differently_abled","label":"Differently-abled"},{"value":"ex_serviceman","label":"Ex-serviceman / defence family"}]'::jsonb,
 true, 4),
('employee_count', 'founder', 'How many people work in your business?', 'single_select',
 '[{"value":"0","label":"Just me"},{"value":"1_5","label":"2–5"},{"value":"6_20","label":"6–20"},{"value":"21_plus","label":"More than 20"}]'::jsonb,
 true, 5),
('initial_capital', 'finances', 'What is your approximate capital or turnover?', 'single_select',
 '[{"value":"under_5l","label":"Under ₹5 lakh"},{"value":"5l_25l","label":"₹5–25 lakh"},{"value":"25l_1cr","label":"₹25 lakh–₹1 crore"},{"value":"above_1cr","label":"Above ₹1 crore"}]'::jsonb,
 false, 6),
('has_gst', 'finances', 'Are you GST registered?', 'single_select',
 '[{"value":"yes","label":"Yes"},{"value":"no","label":"No"},{"value":"in_progress","label":"In progress"}]'::jsonb,
 false, 7),
('has_udyam', 'finances', 'Do you have Udyam / MSME registration?', 'single_select',
 '[{"value":"yes","label":"Yes"},{"value":"no","label":"No"},{"value":"applied","label":"Applied"},{"value":"waiting","label":"Waiting"}]'::jsonb,
 false, 8),
('looking_for', 'goals', 'What are you looking for?', 'multi_select',
 '[{"value":"loan","label":"Loans & subsidies"},{"value":"grant","label":"Grants"},{"value":"equipment","label":"Equipment support"},{"value":"training","label":"Training & skill development"},{"value":"export","label":"Export help"},{"value":"compliance","label":"Compliance guidance"},{"value":"registration","label":"Registration help"}]'::jsonb,
 false, 9)
on conflict (key) do nothing;
