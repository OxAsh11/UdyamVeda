-- Safe eligibility derivation (idempotent). Source: public.schemes structured columns only.
-- Real data probes (run 2026-12-20, published schemes):
-- category (101, total=4771): education:832 | financial-assistance:669 | business:484 | agriculture:247 | pension:207 | loan:174 | skill:155 | culture:146 | fishing-and-hunting:135 | animal-husbandry:134 | health:109 | crisis-disaster-accident:82 | sports:79 | marriage:78 | social-welfare-empowerment:72 | aids-appliances:70 | banking-and-money:55 | land-and-water-resources:53 | research-development:53 | housing:51 | mechanization-solar-power-farming-system:48 | internship:45 | insurance:44 | resources-for-schools:37 | tourism-in-india:37 | pregnancy-care:35 | coaching:33 | employment-services-and-jobs:30 | disease-and-conditions:29 | travel-tourism:29 (top 30)
-- coverage (2, total=4771): state:4057 | central:714
-- status (2, total=4771): open:4727 | closed:44
-- authority: 239 distinct values (ministry/department names; not normalized to central/state beyond existing authority_type rule)
-- state (37 distinct non-null names): Gujarat:140 Uttarakhand:85 Goa:65 Haryana:61 Puducherry:58 Tamil Nadu:46 Madhya Pradesh:45 Rajasthan:37 Odisha:28 West Bengal:25 Maharashtra:23 Himachal Pradesh:21 Meghalaya:20 Bihar:19 Chhattisgarh:19 Assam:15 Kerala:14 Jharkhand:13 Delhi:12 Karnataka:12 Andhra Pradesh:11 Jammu and Kashmir:10 Uttar Pradesh:10 Dadra & Nagar Haveli and Daman & Diu:9 Arunachal Pradesh:8 Punjab:6 Nagaland:5 Sikkim:5 Telangana:5 Tripura:5 Andaman and Nicobar Islands:4 Mizoram:4 Chandigarh:3 Lakshadweep:3 Manipur:3 Ladakh:1 (+ 150 null)

-- SECTOR ALIASES (explicit, broad match). These do NOT claim the scheme is only for that sector;
-- they make a broad scheme-category discoverable to onboarding sector answers where the mapping is defensible.
-- business (broad match) -> services, retail, manufacturing, technology, food_beverage, textile, construction, fitness, other, business
-- agriculture -> agriculture
-- NOTE: animal-husbandry, aids-appliances, banking-and-money, apprenticeship, education, financial-assistance, etc.
-- are left as their own categories (no invented alias). Product decision needed for finer mapping.
insert into public.scheme_eligibility (scheme_slug, field, value)
select s.slug, 'sector', v.value
from public.schemes s
cross join (values ('services'),('retail'),('manufacturing'),('technology'),('food_beverage'),('textile'),('construction'),('fitness'),('other')) as v(value)
where lower(trim(s.category)) = 'business'
on conflict do nothing;

-- state rows from structured schemes.state only (no guessing from names/descriptions).
-- Normalized to questions-seed canonical values (lowercase, underscore).
insert into public.scheme_eligibility (scheme_slug, field, value)
select s.slug, 'state', m.canonical
from public.schemes s
join (
  values
    ('andhra pradesh','andhra_pradesh'),
    ('arunachal pradesh','arunachal_pradesh'),
    ('assam','assam'),
    ('bihar','bihar'),
    ('chhattisgarh','chhattisgarh'),
    ('goa','goa'),
    ('gujarat','gujarat'),
    ('haryana','haryana'),
    ('himachal pradesh','himachal_pradesh'),
    ('jharkhand','jharkhand'),
    ('karnataka','karnataka'),
    ('kerala','kerala'),
    ('madhya pradesh','madhya_pradesh'),
    ('maharashtra','maharashtra'),
    ('manipur','manipur'),
    ('meghalaya','meghalaya'),
    ('mizoram','mizoram'),
    ('nagaland','nagaland'),
    ('odisha','odisha'),
    ('punjab','punjab'),
    ('rajasthan','rajasthan'),
    ('sikkim','sikkim'),
    ('tamil nadu','tamil_nadu'),
    ('telangana','telangana'),
    ('tripura','tripura'),
    ('uttar pradesh','uttar_pradesh'),
    ('uttarakhand','uttarakhand'),
    ('west bengal','west_bengal'),
    ('delhi','delhi'),
    ('jammu and kashmir','jammu_and_kashmir'),
    ('ladakh','ladakh')
) as m(raw, canonical) on lower(trim(s.state)) = m.raw
where s.state is not null and trim(s.state) <> ''
on conflict do nothing;

-- States present in DB but NOT in questions seed canonical vocab (no row inserted; needs product decision/mapping):
-- puducherry, chandigarh, andaman and nicobar islands, lakshadweep, dadra & nagar haveli and daman & diu.
-- Central-coverage schemes already carry coverage rows; state-specific schemes get state rows above.
