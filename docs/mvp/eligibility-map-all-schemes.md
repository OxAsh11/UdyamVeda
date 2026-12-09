# Eligibility Map — All Table 3 Schemes vs Stage 1–8 Facts

Generated 2026-12-09 by `scripts/mvp-eligibility-map.ts`. Source: live catalog (PostgREST).
Regenerate after any rules/facts change: `npx tsx scripts/mvp-eligibility-map.ts`. Do not hand-edit the tables.

## How to read this

- **Stage 1–8**: the fact is asked in core onboarding (person/family, place, project, money, premises, entity/readiness).
- **Stage 9**: the fact is a sector/unit detail asked only when a live scheme waits on it.
- **Never asked**: a canonical fact exists in the dictionary but no question collects it, so any rule reading it can only ever answer “needs information”.
- **Bank check**: the criterion is decided by the bank/department (reviewer check), never by onboarding.
- **Unmapped**: the rule field has no mapping row and no dictionary fact — currently unevaluable; needs a derivation, a fact, or conversion to a reviewer check.

## Catalog totals

- Schemes: **272** — by status: active 234, paused 18, closed 12, pending_renewal 8.
- Freshness at generation: fresh ≤30d **165**, amber 31–60d **44**, stale >60d **63**, never checked **0**.
- Machine criteria (distinct scheme×field): **1040**. Decidable from Stage 1–8 facts alone: **447 (43%)**.
- Schemes fully decidable from Stage 1–8 with no bank/unmapped/never criteria: **50**.
- Schemes with at least one unmapped criterion: **0**. Schemes reading a never-asked fact: **0**.

### Findings

- Most central-scheme criteria are **bank/department checks (572 of 1040)**, not onboarding facts: project-category, institution-eligibility and similar fields were deliberately left to the bank/department during normalization. The engine therefore hides bank-only untagged records unless entity type and project size were actually tested. Converting the highest-frequency bank fields below into derivations from Stage 1–8 facts is the highest-leverage backlog item — ahead of any new questions.
- Only **21** criteria need a Stage 9 detail. Stage 9 is a short, gated list by design; do not grow it for criteria a bank will decide anyway.
- **63 schemes are stale (>60 days).** A scheme shown to a founder must carry its last-checked date wherever it appears (detail page), and stale flagships should be re-verified before their rules are deepened.

### Most frequent bank-check fields (conversion candidates)

| Field | Schemes |
|---|---:|
| `land_record_verified` | 16 |
| `viable_business_plan` | 4 |
| `matching_share_plan_verified` | 4 |
| `current_smdi_call_confirmed` | 4 |
| `charmakar_community_verified` | 4 |
| `applicant_role` | 3 |
| `driving_license_verified` | 3 |
| `applicant_or_entity_form_eligible` | 2 |
| `postal_division_route_available` | 2 |
| `serving_postal_employee_family_same_division` | 2 |
| `participating_r_abi_current_route_verified` | 2 |
| `current_cohort_window_verified` | 2 |
| `greenfield_project_confirmed` | 2 |
| `biotech_or_life_science_fit_verified` | 2 |
| `indian_citizen_shareholding_percent` | 2 |
| `is_registered_indian_manufacturer` | 2 |
| `entity_form_eligible` | 2 |
| `technology_innovation_identified` | 2 |
| `applicable_indian_standard_verified` | 2 |
| `eligible_birac_company_or_llp` | 2 |

## Top unmapped rule fields (need derivation/fact/reviewer-check)

| Field | Schemes |
|---|---:|

## Never-asked facts that rules already read

None.

## Re-verification queue (stale first)

| Scheme | Authority | Status | Last checked | Official source |
|---|---|---|---|---|
| Indian Railways Procurement Access for DPIIT-Recognized Startups (`railways-dpiit-startup-procurement-access`) | Ministry of Railways - Railway Board Procurement | active | 2026-09-08 | [source](https://www.ireps.gov.in/) |
| Credit Enhancement Guarantee Scheme for Scheduled Castes (`credit-enhancement-guarantee-sc`) | Credit Enhancement Guarantee Scheme for Scheduled Castes (SCs) | active | 2026-09-08 | [source](https://socialjustice.gov.in/schemes/32) |
| NMDFC Virasat Credit Scheme for Craftpersons (`nmdfc-virasat-artisan-credit`) | National Minorities Development and Finance Corporation - Virasat Scheme | active | 2026-09-09 | [source](https://www.nmdfc.org/nmdfcschemes) |
| NSTFDC Assistance for TRIFED-empanelled Tribal Artisans (`nstfdc-trifed-empanelled-artisan-credit`) | National Scheduled Tribes Finance and Development Corporation - TRIFED Empanelled Artisan Assistance | active | 2026-09-09 | [source](https://trifed.tribal.gov.in/en/node/950) |
| IITF 2026 under Procurement and Marketing Support Scheme (`iitf-2026-pms-domestic-trade-fair`) | Office of the Development Commissioner (MSME) - PMS | closed | 2026-09-09 | [source](https://pms.dcmsme.gov.in/view-all-event) |
| DSIR PRISM Innovation Support for Individuals, Start-ups and MSMEs (`dsir-prism-innovation-support`) | Department of Scientific and Industrial Research | closed | 2026-09-09 | [source](https://www.dsir.gov.in/promoting-innovations-individuals-start-ups-and-msmes-prism) |
| CPCB E-Waste Extended Producer Responsibility Registration (`cpcb-e-waste-epr-producer-registration`) | Central Pollution Control Board - E-Waste EPR | active | 2026-09-09 | [source](https://cpcb.nic.in/rules-7/) |
| MoEFCC Environmental Clearance through PARIVESH (`moefcc-parivesh-environmental-clearance`) | Ministry of Environment, Forest and Climate Change - Environmental Impact Assessment | active | 2026-09-09 | [source](https://parivesh.nic.in/) |
| GeM Startup Runway (`gem-startup-runway-public-procurement`) | Government e-Marketplace (GeM) | active | 2026-09-09 | [source](https://www.startupindia.gov.in/content/sih/en/public_procurement.html) |
| National Handicrafts Development Programme - Skill Development in Handicraft Sector (`nhdp-skill-development-handicraft-sector`) | Office of Development Commissioner (Handicrafts) - NHDP | active | 2026-09-09 | [source](https://handicrafts.nic.in/schemes.aspx) |
| PAN and TAN Allocation Readiness (`pan-tan-allocation-readiness`) | Income Tax Department and Ministry of Corporate Affairs | active | 2026-09-09 | [source](https://www.incometax.gov.in/iec/foportal/) |
| Company Incorporation through SPICe+ (`company-incorporation-spice-plus`) | Ministry of Corporate Affairs (MCA) | active | 2026-09-09 | [source](https://www.mca.gov.in/) |
| MeitY TIDE 2.0 Incubation Centres (`meity-tide-2-incubation-centres`) | Ministry of Electronics and Information Technology - TIDE 2.0 | active | 2026-09-09 | [source](https://www.startupindia.gov.in/content/sih/en/incubator-schemes.html) |
| Startup Accelerator of MeitY for Product Innovation, Development and Growth (SAMRIDH) (`startup-accelerator-meity-samridh`) | MeitY Startup Hub - SAMRIDH | active | 2026-09-09 | [source](https://msh.meity.gov.in/schemes/samridh) |
| IN-SPACe Seed Fund Scheme (`in-space-seed-fund`) | Indian National Space Promotion and Authorisation Centre (IN-SPACe) | active | 2026-09-09 | [source](https://www.inspace.gov.in/) |
| Startup India Investor Connect (`startup-india-investor-connect`) | Department for Promotion of Industry and Internal Trade - Startup India | active | 2026-09-09 | [source](https://www.startupindia.gov.in/content/sih/en/about-startup-india-initiative.html) |
| Legal Metrology Model Approval for Weights and Measures (Section 22) (`legal-metrology-model-approval-weights-measures-section-22`) | Department of Consumer Affairs - Legal Metrology | active | 2026-09-09 | [source](https://lm.doca.gov.in/model/) |
| Startup India MAARG Mentorship (`startup-india-maarg-mentorship`) | Department for Promotion of Industry and Internal Trade - Startup India | active | 2026-09-09 | [source](https://maarg.startupindia.gov.in/) |
| Micro and Small Enterprises Cluster Development Programme (MSE-CDP) (`micro-and-small-enterprises-cluster-development-programme`) | Ministry of Micro, Small and Medium Enterprises - Development Commissioner | active | 2026-09-09 | [source](https://www.my.msme.gov.in/MyMsme/Reg/COM_ClusterForm.aspx) |
| NSIC Consortia & Tender Marketing Scheme (`nsic-consortia-and-tender-marketing-scheme`) | National Small Industries Corporation - Ministry of Micro, Small and Medium Enterprises | active | 2026-09-09 | [source](https://www.msme.gov.in/offerings) |
| GEN-NEXT Support for Innovative Startups (GENESIS) (`meity-genesis-gen-next-support-for-innovative-startups`) | Ministry of Electronics and Information Technology - GENESIS | active | 2026-09-09 | [source](https://msh.meity.gov.in/schemes/genesis) |
| Integrated Cold Chain and Value Addition Infrastructure (PMKSY) (`mofpi-integrated-cold-chain-value-addition-pmksy`) | Ministry of Food Processing Industries - PMKSY | paused | 2026-09-09 | [source](https://mofpi.gov.in/en/Schemes/cold-chain/pattern-assistance-0) |
| Creation/Expansion of Food Processing and Preservation Capacities (CEFPPC) (`mofpi-cefppc-food-processing-preservation-capacities-pmksy`) | Ministry of Food Processing Industries - PMKSY | active | 2026-09-09 | [source](https://mofpi.gov.in/en/Schemes/creation-expansion-food-processing-preservation-capacities-unit-scheme) |
| Creation of Infrastructure for Agro Processing Clusters (APC) (`mofpi-agro-processing-cluster-pmksy`) | Ministry of Food Processing Industries - PMKSY | active | 2026-09-09 | [source](https://www.mofpi.gov.in/en/announcements/operational-guidelines-scheme-creation-infrastructure-agro-processing-clusters-apc) |
| Financial Assistance to CBG Producers for Biomass Aggregation Machinery (BAM) (`mopng-cbg-biomass-aggregation-machinery`) | Ministry of Petroleum and Natural Gas - CBG/BAM | paused | 2026-09-09 | [source](https://mopng.gov.in/files/natural-gas/policies-and-guidelines/Revised-scheme-guideline.pdf) |
| Promotion of MSMEs in North Eastern Region and Sikkim (`msme-promotion-north-eastern-region-sikkim-infrastructure`) | Ministry of Micro, Small and Medium Enterprises - Promotion of MSMEs in NER and Sikkim | active | 2026-09-09 | [source](https://ner-promotion.msme.gov.in/NERegion/NERLoginNew.aspx) |
| MSME Technology Centres, Tool Rooms and Extension Centres (`msme-technology-centres-tool-rooms-extension-centres`) | Ministry of Micro, Small and Medium Enterprises - Development Commissioner | active | 2026-09-09 | [source](https://dcmsme.gov.in/CLCS_TUS_Scheme/Tool_Room_Tech_Institutions/Scheme_Guidelines.aspx) |
| Nandini Sahakar - Women Cooperative Enterprise and Credit Support (`nandini-sahakar-women-cooperative-enterprise-support`) | National Cooperative Development Corporation - Nandini Sahakar | active | 2026-09-09 | [source](https://ncdc.in/documents/other/Nandini-Sahakar-Scheme-Eng-01.11.2021.pdf) |
| PRIP Component A - NIPER Centres of Excellence (`prip-component-a-niper-centres-of-excellence`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-promotion-research-and-innovation-pharma-medtech-sector-prip) |
| SMDI - Medical Device Clinical Studies Support Scheme (`smdi-medical-device-clinical-studies-support`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-strengthening-medical-device-industry) |
| SMDI - Marginal Investment Scheme for Reducing Import Dependence (`smdi-marginal-investment-reducing-import-dependence`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-strengthening-medical-device-industry) |
| SMDI - Capacity Building and Skill Development for Medical Devices (`smdi-capacity-building-skill-development-medical-devices`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-strengthening-medical-device-industry) |
| SMDI - Common Facilities for Medical Device Clusters (`smdi-common-facilities-medical-device-clusters`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-strengthening-medical-device-industry) |
| SMDI - Medical Device Promotion Scheme (`smdi-medical-device-promotion-scheme`) | Department of Pharmaceuticals | active | 2026-09-09 | [source](https://pharma-dept.gov.in/schemes/scheme-strengthening-medical-device-industry) |
| Production Linked Incentive Scheme 2.0 for IT Hardware (`production-linked-incentive-2-it-hardware`) | Ministry of Electronics and Information Technology - IPHW Division | active | 2026-09-09 | [source](https://www.pliwg.dpiit.gov.in/) |
| Pradhan Mantri Viksit Bharat Rozgar Yojana - Part A First-Time Employees (`pm-viksit-bharat-rozgar-yojana-part-a-first-timers`) | Ministry of Labour and Employment | active | 2026-09-09 | [source](https://pmvbry.epfindia.gov.in/) |
| Pradhan Mantri Viksit Bharat Rozgar Yojana - Part B Employer Incentive (`pm-viksit-bharat-rozgar-yojana-part-b-employer-incentive`) | Ministry of Labour and Employment | active | 2026-09-09 | [source](https://pmvbry.epfindia.gov.in/) |
| Performance and Credit Rating Scheme for Micro and Small Enterprises (`performance-and-credit-rating-scheme-for-micro-and-small-enterprises`) | National Small Industries Corporation - Ministry of Micro, Small and Medium Enterprises | active | 2026-09-09 | [source](https://my.msme.gov.in/MyMsmeMob/MsmeScheme/Pages/1_2_0.html) |
| Public Procurement Policy for Micro and Small Enterprises (MSEs) (`public-procurement-policy-for-micro-and-small-enterprises`) | Ministry of Micro, Small and Medium Enterprises | active | 2026-09-09 | [source](https://my.msme.gov.in/MyMsme/Reg/PPP_Home.aspx) |
| MSME Trade Enablement and Marketing (TEAM) Initiative (`msme-trade-enablement-and-marketing-team-initiative`) | Ministry of Micro, Small and Medium Enterprises - RAMP | active | 2026-09-09 | [source](https://ramp.msme.gov.in/ramp/RAMP-initiative/msme-team-initiative/msme-team-initiative) |

…and 23 more stale schemes (see the full table below).

## Web spot-checks (2026-12-09)

- **PMEGP** — KVIC portal (checked 28 Oct 2026): fresh applications paused pending approval of revised guidelines. Table 3 `pending_renewal` is correct; no change.
- **Stand-Up India** — Union Cabinet approved continuation on 11 Nov 2026 to 31 Mar 2031 (PIB release 2334978; Rs 4,111 crore guarantee corpus), but Table 3 still said `closed` (last checked 2026-09-09). Correction generated: `supabase/migrations/20261209150000_freshness_corrections.sql` from `supabase/seed/mvp/freshness-corrections.json` — apply in the SQL Editor.
- **PMFME** — approved period ended 30 Sep 2026; 2026–31 continuation proposed (Aug–Nov 2026 reports), not approved. Table 3 `pending_renewal` note is correct; re-check before deepening its rules.
- **PM-KUSUM** — implementation extended to 31 Mar 2027 (MNRE OM 28 Sep 2026; Lok Sabha answer 29 Jul 2026), financial closure for Components A/C by 31 Dec 2026. Correction in `freshness-corrections.json` (status + window note); apply `20261209150000_freshness_corrections.sql`.
- **SFURTI / ASPIRE** — assessed 2026-12-09: both are institution/cluster-led routes (host institutes, nodal agencies, identified clusters) with no founder-level criteria to convert; rules left as institution checks.

## Every scheme

| Scheme | Authority | Cov. | Status | Freshness | Criteria total / Stage1–8 / Stage9 / Bank / Unmapped | Stage 9 facts needed |
|---|---|---|---|---|---|---|
| Aamar Dukan On Wheels, Assam (`aamar-dukan-on-wheels-assam`) | Food, Civil Supplies and Consumer Affairs Department, Government of Assam | state (assam) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| AASRA Scheme, Jammu and Kashmir (`aasra-jammu-kashmir`) | Social Welfare Department, Government of Jammu and Kashmir | state (jammu_kashmir) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Additional Subsidy for Tourism Projects in Distant/New Ulterior Areas, Madhya Pradesh (`additional-tourism-subsidy-distant-areas-mp`) | Tourism Department, Government of Madhya Pradesh | state (madhya_pradesh) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| AGR-2 Farm Mechanization Scheme, Gujarat (non-SC/ST) (`agr-2-farm-mechanization-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| AGR-50 Tractor Assistance Scheme, Gujarat (`agr-50-tractor-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Agri-Clinics and Agri-Business Centres Scheme (`agri-clinics-agri-business-centres`) | Department of Agriculture and Farmers Welfare, Government of India | central (India) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Agriculture Infrastructure Fund (AIF) (`agriculture-infrastructure-fund`) | Department of Agriculture and Farmers Welfare - Agriculture Infrastructure Fund | central (India) | active | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| AgriSURE - Agri Fund for Start-ups & Rural Enterprises (`agrisure-agri-fund-startups-rural-enterprises`) | NABVENTURES Limited / NABARD - AgriSURE Fund | central (India) | active | amber (52d) | 7 / 0 / 0 / 7 / 0 | — |
| Amma Two Wheeler Scheme for Working Women, Tamil Nadu (`amma-two-wheeler-scheme-tamil-nadu`) | Social Welfare and Women Empowerment Department, Government of Tamil Nadu | state (tamil_nadu) | active | fresh (0d) | 7 / 6 / 0 / 1 / 0 | — |
| Animal Husbandry Infrastructure Development Fund (AHIDF) (`animal-husbandry-infrastructure-development-fund-ahidf`) | Department of Animal Husbandry and Dairying - AHIDF | central (India) | pending_renewal | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| Antariksh Venture Capital Fund (AVCF) (`antariksh-venture-capital-fund`) | Indian National Space Promotion and Authorisation Centre (IN-SPACe) | central (India) | active | amber (52d) | 5 / 1 / 0 / 4 / 0 | — |
| APEDA BHARATI Export Enablement Acceleration (`apeda-bharati-export-enablement-acceleration`) | Agricultural and Processed Food Products Export Development Authority (APEDA) | central (India) | active | fresh (0d) | 7 / 0 / 0 / 7 / 0 | — |
| Artificial Limbs / Assistive Equipments Scheme, Uttar Pradesh (`artificial-limbs-assistive-equipments-up`) | Empowerment of Persons with Disabilities Department, Government of Uttar Pradesh | state (uttar_pradesh) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Ambedkar Social Innovation and Incubation Mission (ASIIM) (`asiim-ambedkar-social-innovation-incubation-mission`) | Department of Social Justice and Empowerment (VCF-SC / IFCI Venture Capital Funds) | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| A Scheme for Promoting Innovation, Rural Industry and Entrepreneurship (ASPIRE) (`aspire-innovation-rural-industry-entrepreneurship`) | Ministry of Micro, Small and Medium Enterprises - ASPIRE | central (India) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| Assistance to Training Institutions (ATI) (`assistance-to-training-institutions-ati`) | Ministry of Micro, Small and Medium Enterprises - ATI | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| Atal Incubation Centres (AIC) (`atal-incubation-centres`) | Atal Innovation Mission - NITI Aayog | central (India) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| AYUSH Super-Speciality Hospital and Day-Care Centre Infrastructure Support (`ayush-super-speciality-hospital-day-care-infrastructure`) | Ministry of AYUSH | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Ayushman Sahakar - Cooperative Healthcare and Health-Education Support (`ayushman-sahakar-cooperative-healthcare-support`) | National Cooperative Development Corporation - Ayushman Sahakar | central (India) | active | fresh (0d) | 5 / 2 / 0 / 3 / 0 | — |
| Bakri Palan Yojana (Goat Rearing), Uttarakhand (`bakri-palan-yojana-uttarakhand`) | Animal Husbandry Department, Government of Uttarakhand | state (uttarakhand) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Beej Masaale Ki Yojana, Bihar (`beej-masaale-ki-yojana`) | Horticulture Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Bharat Startup Grand Challenge (`bharat-startup-grand-challenge`) | DPIIT - Startup India | central (India) | active | STALE (91d) | 2 / 1 / 0 / 1 / 0 | — |
| Bhausaheb Fundkar Falbag Lagvad Yojana, Maharashtra (`bhausaheb-fundkar-falbag-lagvad-yojana`) | Agriculture Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| Bhed Palan Yojana (Sheep Rearing), Uttarakhand (`bhed-palan-yojana-uttarakhand`) | Animal Husbandry Department, Government of Uttarakhand | state (uttarakhand) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Bihar Laghu Udyami Yojana (`bihar-laghu-udyami-yojana`) | Industries Department, Government of Bihar | state (bihar) | paused | fresh (0d) | 5 / 5 / 0 / 0 / 0 | — |
| Bihar Rajya Fasal Sahayata Yojna (`bihar-rajya-fasal-sahayata-yojana`) | Co-operative Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Biotechnology Ignition Grant (BIG) (`biotechnology-ignition-grant-big`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| BIRAC AcE Fund (Accelerating Entrepreneurs) (`birac-ace-fund-biotech-fund-of-funds`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (46d) | 4 / 0 / 0 / 4 / 0 | — |
| BIRAC BioNEST Incubation Support (`birac-bionest-incubation-support`) | Biotechnology Industry Research Assistance Council - BioNEST | central (India) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| BIRAC Biotechnology Industry Partnership Programme (BIPP) (`birac-bipp-biotechnology-industry-partnership-programme`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| E-YUVA - Empowering Youth for Undertaking Value Added Innovative Translational Research (`birac-eyuva-student-research-innovation`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| LEAP Fund - Launching Entrepreneurial Driven Affordable Products Fund (`birac-leap-fund-biotech-startup-equity`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (52d) | 5 / 0 / 0 / 5 / 0 | — |
| PACE - Promoting Academic Research Conversion to Enterprise (`birac-pace-academic-research-conversion-to-enterprise`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| BIRAC Small Business Innovation Research Initiative (SBIRI) (`birac-sbiri-small-business-innovation-research-initiative`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | active | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| SEED Fund - Sustainable Entrepreneurship and Enterprise Development Fund (`birac-seed-fund-biotech-startup-equity`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| SITARE — Students Innovations for Translation and Advancement of Research Explorations (`birac-sitare-student-innovation`) | Biotechnology Industry Research Assistance Council (BIRAC) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| BIS Compulsory Registration Scheme (CRS) for Electronics and IT Products (`bis-crs-electronics-it-registration`) | Bureau of Indian Standards - Compulsory Registration Scheme | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| BIS Foreign Manufacturers Certification Scheme (FMCS) (`bis-fmcs-foreign-manufacturer-licence`) | Bureau of Indian Standards - Foreign Manufacturers Certification Scheme | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| BIS Registration of Jewellers for Sale of Hallmarked Gold and Silver Articles (`bis-hallmarking-jeweller-registration`) | Bureau of Indian Standards - Hallmarking | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Buffalo Entrepreneurship Development Scheme, Odisha (`buffalo-entrepreneurship-development-odisha`) | Fisheries and Animal Resources Development Department, Government of Odisha | state (odisha) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Assistance for Cattleshed, Gaman, Water Tank and Bucket (SC), Gujarat (`cattleshed-assistance-sc-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Charmashilpa Scheme (LIDKAR), Karnataka (`charmashilpa-scheme-karnataka`) | Karnataka Leather Industries Development Corporation (LIDKAR), Government of Karnataka | state (karnataka) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Chemicals Promotion and Development Scheme (`chemicals-promotion-development-scheme`) | Department of Chemicals and Petrochemicals | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Chief Minister Divyangjan Empowerment Scheme (Sambal), Bihar (`chief-minister-divyangjan-empowerment-scheme-sambal`) | Social Welfare Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Chips to Startup (C2S) Programme (`chips-to-startup-c2s`) | Ministry of Electronics and Information Technology (MeitY) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Mukhyamantri Yuva Udyami Vikas Abhiyan (CM-YUVA), Uttar Pradesh (`cm-yuva-uttar-pradesh`) | Department of MSME and Export Promotion, Government of Uttar Pradesh | state (uttar_pradesh) | active | fresh (0d) | 7 / 7 / 0 / 0 / 0 | — |
| Chief Minister Employment Generation Programme (CMEGP), Maharashtra (`cmegp-maharashtra`) | Directorate of Industries, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 9 / 9 / 0 / 0 / 0 | — |
| Coir Udyami Yojana (`coir-udyami-yojana`) | Coir Board, Ministry of Micro, Small and Medium Enterprises | central (India) | active | fresh (0d) | 7 / 7 / 0 / 0 / 0 | — |
| Coir Vikas Yojana (CVY) (`coir-vikas-yojana`) | Coir Board - Ministry of Micro, Small and Medium Enterprises | central (India) | active | STALE (91d) | 2 / 1 / 0 / 1 / 0 | — |
| Special Economic Zone Unit Approval and Authorized-Operations Benefits (`commerce-special-economic-zone-unit-approval-and-authorized-operations`) | Department of Commerce - Special Economic Zones | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| Company Incorporation through SPICe+ (`company-incorporation-spice-plus`) | Ministry of Corporate Affairs (MCA) | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| CPCB E-Waste Extended Producer Responsibility Registration (`cpcb-e-waste-epr-producer-registration`) | Central Pollution Control Board - E-Waste EPR | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| CPCB Plastic Packaging Extended Producer Responsibility Registration (`cpcb-plastic-packaging-epr-registration`) | Central Pollution Control Board - Plastic Packaging EPR | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Craftsman Training Scheme, Maharashtra (ITI stipend) (`craftsman-training-scheme-maharashtra`) | Skill Development and Entrepreneurship Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Credit Enhancement Guarantee Scheme for Scheduled Castes (`credit-enhancement-guarantee-sc`) | Credit Enhancement Guarantee Scheme for Scheduled Castes (SCs) | central (India) | active | STALE (91d) | 5 / 1 / 0 / 4 / 0 | — |
| Credit Guarantee Scheme for Micro and Small Enterprises (`credit-guarantee-scheme-cgtmse`) | Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE) | central (India) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Credit Guarantee Scheme for Startups (`credit-guarantee-scheme-for-startups`) | Department for Promotion of Industry and Internal Trade - Startup India | central (India) | active | STALE (91d) | 4 / 2 / 0 / 2 / 0 | — |
| Cultural Function and Production Grant (CFPG) (`cultural-function-and-production-grant-cfpg`) | Ministry of Culture - Cultural Function and Production Grant | central (India) | active | fresh (0d) | 5 / 1 / 0 / 4 / 0 | — |
| Cycle Sahayata Yojana, Jharkhand (JBOCWW) (`cycle-sahayata-yojana-jharkhand`) | Jharkhand Building and Other Construction Workers Welfare Board | state (jharkhand) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Dairy Farming Scheme (HSFDC), Haryana (`dairy-farming-scheme-hsfdc-haryana`) | Haryana Scheduled Castes Finance and Development Corporation, Government of Haryana | state (haryana) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Dairy Sahakar - Cooperative Dairy Business and Infrastructure Support (`dairy-sahakar-cooperative-dairy-business-support`) | National Cooperative Development Corporation - Dairy Sahakar | central (India) | active | fresh (0d) | 5 / 1 / 0 / 4 / 0 | — |
| Design Linked Incentive (DLI) Scheme (`design-linked-incentive-semiconductor-design`) | Ministry of Electronics and Information Technology (MeitY) | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Export Promotion Capital Goods (EPCG) Scheme (`dgft-export-promotion-capital-goods-epcg`) | Directorate General of Foreign Trade - EPCG | central (India) | active | fresh (0d) | 5 / 0 / 0 / 5 / 0 | — |
| Digital Communication Innovation Square (DCIS) (`digital-communication-innovation-square-dcis`) | Department of Telecommunications | central (India) | closed | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| Direct Loan Scheme (LIDKAR), Karnataka (`direct-loan-scheme-lidkar-karnataka`) | Karnataka Leather Industries Development Corporation (LIDKAR), Government of Karnataka | state (karnataka) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Reimbursement of Testing and Certification Charges for Telecom Start-ups and MSEs (`dot-telecom-testing-certification-reimbursement-startups-mses`) | Department of Telecommunications - Telecom Engineering Centre | central (India) | active | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| DPIIT Startup Recognition (`dpiit-startup-recognition`) | Department for Promotion of Industry and Internal Trade (DPIIT) | central (India) | active | STALE (91d) | 6 / 2 / 1 / 3 / 0 | Date of incorporation; Running since |
| Assistance for Cultivation of Lotus Fruit (Dragon Fruit), Gujarat (`dragon-fruit-cultivation-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| DRDO Technology Development Fund (TDF) for Startups and MSMEs (`drdo-technology-development-fund-startup-msme`) | Defence Research and Development Organisation - Technology Development Fund | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| DSIR PRISM Innovation Support for Individuals, Start-ups and MSMEs (`dsir-prism-innovation-support`) | Department of Scientific and Industrial Research | central (India) | closed | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| NIDHI Centres of Excellence (NIDHI-CoE) (`dst-nidhi-centres-of-excellence`) | Department of Science and Technology - NIDHI | central (India) | active | fresh (0d) | 3 / 0 / 1 / 2 / 0 | What you will do; Builds a new or improved product or process |
| NIDHI Entrepreneur-in-Residence (EIR) Fellowship (`dst-nidhi-entrepreneur-in-residence-fellowship`) | Department of Science and Technology (DST) | central (India) | active | amber (52d) | 5 / 0 / 0 / 5 / 0 | — |
| NIDHI Seed Support Program (NIDHI-SSP) (`dst-nidhi-seed-support-program`) | Department of Science and Technology - NIDHI | central (India) | active | fresh (0d) | 3 / 0 / 1 / 2 / 0 | What you will do; Builds a new or improved product or process |
| DST Technology Business Incubator (TBI) (`dst-technology-business-incubator`) | Department of Science and Technology - Technology Business Incubator | central (India) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| E-Rickshaw Sahayata Yojana, Chhattisgarh (`e-rickshaw-sahayata-chhattisgarh`) | Chhattisgarh Unorganized Workers State Social Security Board (Labour Department), Government of Chhattisgarh | state (chhattisgarh) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Entrepreneurship and Skill Development Programme (ESDP) (`entrepreneurship-and-skill-development-programme-esdp`) | Ministry of Micro, Small and Medium Enterprises - Development Commissioner | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| EPFO Establishment Registration and Employer Compliance (`epfo-establishment-registration`) | Employees' Provident Fund Organisation (EPFO) | central (India) | active | STALE (91d) | 2 / 1 / 0 / 1 / 0 | — |
| ESIC Employer Registration (`esic-employer-registration`) | Employees' State Insurance Corporation (ESIC) | central (India) | active | STALE (91d) | 2 / 1 / 0 / 1 / 0 | — |
| Export Promotion Mission (Niryat Protsahan and Niryat Disha) (`export-promotion-mission-niryat-protsahan-niryat-disha`) | Department of Commerce - Export Promotion Mission | central (India) | active | fresh (0d) | 3 / 0 / 1 / 2 / 0 | Will sell outside India |
| Financial Assistance for Allied Cultural Activities (`financial-assistance-allied-cultural-activities`) | Ministry of Culture - Allied Cultural Activities | central (India) | active | fresh (0d) | 6 / 1 / 0 / 5 / 0 | — |
| Financial Assistance for Building Grants including Studio Theatres (`financial-assistance-building-grants-studio-theatres`) | Ministry of Culture - Building Grants including Studio Theatres | central (India) | active | fresh (0d) | 6 / 1 / 0 / 5 / 0 | — |
| Financial Assistance to Cultural Organizations with National Presence (`financial-assistance-cultural-organizations-national-presence`) | Ministry of Culture - Cultural Organizations with National Presence | central (India) | active | fresh (0d) | 6 / 0 / 0 / 6 / 0 | — |
| Financial Assistance to Disabled Persons for Self-Employment, Maharashtra (`financial-assistance-disabled-self-employment-maharashtra`) | Social Justice and Special Assistance Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 5 / 5 / 0 / 0 / 0 | — |
| Financial Assistance for Tagore Cultural Complexes (TCC) (`financial-assistance-tagore-cultural-complexes`) | Ministry of Culture - Tagore Cultural Complexes | central (India) | active | fresh (0d) | 7 / 0 / 0 / 7 / 0 | — |
| Financial Assistance to Trained Disabled Persons for Self-Employment, Maharashtra (`financial-assistance-trained-disabled-self-employment-maharashtra`) | Social Justice and Special Assistance Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Input Assistance for Fish Farming in Farm Ponds (MMKY), Odisha (`fish-farming-farm-ponds-input-assistance-odisha`) | Fisheries and Animal Resources Development Department, Government of Odisha | state (odisha) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Assistance Program for Planting in Floriculture, Gujarat (`floriculture-planting-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Free Motorized Tricycle Scheme for Persons with Disabilities, Uttar Pradesh (`free-motorized-tricycle-pwd-up`) | Empowerment of Persons with Disabilities Department, Government of Uttar Pradesh | state (uttar_pradesh) | active | fresh (0d) | 5 / 5 / 0 / 0 / 0 | — |
| Assistance Program for Expansion of Fruit Crop Cultivation, Gujarat (`fruit-crop-expansion-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| FSSAI Food Business Registration or Licence (`fssai-food-business-registration-licensing`) | Food Safety and Standards Authority of India (FSSAI) | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Gadiya Lohar Raw Material Purchase Grant, Rajasthan (`gadiya-lohar-raw-material-grant-rajasthan`) | Social Justice and Empowerment Department, Government of Rajasthan | state (rajasthan) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| GeM Startup Runway (`gem-startup-runway-public-procurement`) | Government e-Marketplace (GeM) | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| 25% Subsidy for Self-Employed, Goa (`goa-25-percent-subsidy-self-employed`) | Commercial Taxes Department, Government of Goa | state (goa) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Goa Tribal Employment Generation Programme (GTEGP) (`goa-tribal-employment-generation-programme`) | Goa State Scheduled Tribe Finance and Development Corporation, Government of Goa | state (goa) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Grant for Purchase of Tools (BBOCWWB), Bihar (`grant-for-purchase-of-tools-bbocwwb`) | Bihar Building and Other Construction Workers Welfare Board | state (bihar) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| GREAT - Grant for Research and Entrepreneurship across Aspiring Innovators in Technical Textiles (`great-technical-textiles-startup-grant`) | Ministry of Textiles (MoT) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Green Business Scheme (NSKDC) (`green-business-scheme`) | National Safai Karamcharis Finance and Development Corporation (NSKDC) | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| GST Registration (`gst-registration`) | Goods and Services Tax Network (GSTN) | central (India) | active | STALE (91d) | 2 / 1 / 0 / 1 / 0 | — |
| Marketing Incentive under Handloom Marketing Assistance (NHDP) (`handloom-marketing-assistance`) | Office of the Development Commissioner (Handlooms) | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Improved Cultivation and Advanced Retting Exercise (I-CARE), Jute (`icare-jute-cultivation-scheme`) | National Jute Board | central (west_bengal, bihar, assam) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| iDEX ADITI Critical and Strategic Defence Technologies (`idex-aditi-critical-technologies`) | Defence Innovation Organisation - ADITI | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| iDEX Open Challenge 2026 (`idex-open-challenge-2026`) | Defence Innovation Organisation - iDEX | central (India) | active | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| IITF 2026 under Procurement and Marketing Support Scheme (`iitf-2026-pms-domestic-trade-fair`) | Office of the Development Commissioner (MSME) - PMS | central (India) | closed | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| Importer Exporter Code (IEC) (`importer-exporter-code-iec`) | Directorate General of Foreign Trade (DGFT) | central (India) | active | fresh (0d) | 2 / 1 / 1 / 0 / 0 | Will sell outside India |
| IN-SPACe Seed Fund Scheme (`in-space-seed-fund`) | Indian National Space Promotion and Authorisation Centre (IN-SPACe) | central (India) | active | STALE (91d) | 6 / 1 / 0 / 5 / 0 | — |
| Incentive Scheme for Production of Foreign Films in India and Official Co-productions (`incentive-scheme-foreign-films-official-coproduction-india`) | India Cine Hub - Foreign Film Incentive | central (India) | active | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Incredible India Bed & Breakfast / Homestay Classification (`incredible-india-bed-breakfast-homestay-classification`) | Ministry of Tourism - NIDHI+ | central (India) | active | STALE (91d) | 5 / 1 / 1 / 3 / 0 | Rooms for guests |
| India Post Franchise Outlet (`india-post-franchise-outlet`) | Department of Posts - India Post Franchise Scheme | central (India) | active | fresh (0d) | 6 / 1 / 0 / 5 / 0 | — |
| India Post Postal Agent (`india-post-postal-agent`) | Department of Posts - India Post Franchise Scheme | central (India) | active | fresh (0d) | 5 / 1 / 0 / 4 / 0 | — |
| Jharkhand State Migrant Labourers Survey and Rehabilitation Scheme (`jharkhand-migrant-labourers-rehabilitation-scheme`) | Labour, Employment, Training and Skill Development Department, Government of Jharkhand | state (jharkhand) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Jharkhand Mukhyamantri Gram Gadi Yojana (`jharkhand-mukhyamantri-gram-gadi-yojana`) | Transport Department, Government of Jharkhand | state (jharkhand) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Jharkhand Rajya Fasal Rahat Yojana (`jharkhand-rajya-fasal-rahat-yojana`) | Agriculture, Animal Husbandry and Co-operative Department, Government of Jharkhand | state (jharkhand) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Jute Design Resource Centre Scheme (`jute-design-resource-centre-scheme`) | National Jute Board | central (India) | active | fresh (0d) | 1 / 1 / 0 / 0 / 0 | — |
| Jute Diversification Scheme (`jute-diversification-scheme`) | National Jute Board | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Khadi Gramodyog Vikas Yojana (KGVY) (`khadi-gramodyog-vikas-yojana`) | Ministry of Micro, Small and Medium Enterprises - Khadi and Village Industries Commission | central (India) | active | fresh (0d) | 5 / 2 / 0 / 3 / 0 | — |
| Kisan Credit Card (crop and general) (`kisan-credit-card`) | National Bank for Agriculture and Rural Development (NABARD) | central (India) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Kisan Credit Card for animal husbandry and fisheries (`kisan-credit-card-animal-husbandry-fisheries`) | Department of Financial Services | central (India) | active | fresh (0d) | 2 / 2 / 0 / 0 / 0 | — |
| Kisan Samriddhi Yojana, Jharkhand (`kisan-samriddhi-yojana-jharkhand`) | Department of Agriculture, Animal Husbandry and Co-operative, Government of Jharkhand | state (jharkhand) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Kufri Chipsona-1 Potato Seed Assistance, Bihar (`kufri-chipsona-potato-seed-assistance-bihar`) | Horticulture Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Legal Metrology Importer Registration for Weights and Measures (Section 19) (`legal-metrology-importer-registration-weights-measures-section-19`) | Department of Consumer Affairs - Legal Metrology | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Legal Metrology Model Approval for Weights and Measures (Section 22) (`legal-metrology-model-approval-weights-measures-section-22`) | Department of Consumer Affairs - Legal Metrology | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Legal Metrology Packaged Commodities Registration (Rule 27) (`legal-metrology-packaged-commodities-registration-rule-27`) | Department of Consumer Affairs - Legal Metrology | central (India) | active | fresh (0d) | 3 / 0 / 1 / 2 / 0 | Will sell packed and labelled goods |
| LIDCOM Gattai Stall Scheme, Maharashtra (`lidcom-gattai-stall-scheme`) | Leather Industries Development Corporation (LIDCOM), Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Mahila Kisan Yojana, Maharashtra (LIDCOM) (`mahila-kisan-yojana-maharashtra`) | Leather Industries Development Corporation (LIDCOM), Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Mahila Samriddhi Yojana (NBCFDC) (`mahila-samriddhi-yojana`) | National Backward Classes Finance and Development Corporation (NBCFDC) | central (India) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Mahila Samriddhi Yojana, Maharashtra (LIDCOM) (`mahila-samriddhi-yojana-maharashtra`) | Leather Industries Development Corporation (LIDCOM), Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Mission on Advanced and High-Impact Research (MAHIR) (`mahir-advanced-high-impact-research-power-startup-support`) | Ministry of Power | central (India) | closed | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Makhana Beej Vitaran Yojana, Bihar (`makhana-beej-vitaran-bihar`) | Horticulture Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Market Access Initiative (MAI) (`market-access-initiative-mai`) | Department of Commerce - Market Access Initiative | central (India) | closed | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Assistance for Cultivation of Medicinal/Aromatic Crops, Gujarat (`medicinal-aromatic-crops-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| GEN-NEXT Support for Innovative Startups (GENESIS) (`meity-genesis-gen-next-support-for-innovative-startups`) | Ministry of Electronics and Information Technology - GENESIS | central (India) | active | STALE (91d) | 3 / 0 / 1 / 2 / 0 | What you will do; Builds a new or improved product or process |
| MeitY TIDE 2.0 Incubation Centres (`meity-tide-2-incubation-centres`) | Ministry of Electronics and Information Technology - TIDE 2.0 | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| PM E-DRIVE: EV Public Charging Station deployment support (`mhi-pm-e-drive-ev-public-charging-stations`) | Ministry of Heavy Industries (MoHI) | central (India) | active | amber (52d) | 5 / 0 / 0 / 5 / 0 | — |
| Micro and Small Enterprises Cluster Development Programme (MSE-CDP) (`micro-and-small-enterprises-cluster-development-programme`) | Ministry of Micro, Small and Medium Enterprises - Development Commissioner | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| Micro Credit Finance Scheme, Maharashtra (LIDCOM) (`micro-credit-finance-lidcom-maharashtra`) | Leather Industries Development Corporation (LIDCOM), Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Micro Credit Finance Scheme (NSFDC) (`micro-credit-finance-nsfdc`) | National Scheduled Castes Finance and Development Corporation (NSFDC) | central (India) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Scheme for Promotion of Surface Coal/Lignite Gasification Projects (2026 RFP) (`ministry-of-coal-surface-coal-lignite-gasification`) | Ministry of Coal - Surface Coal/Lignite Gasification | central (India) | active | fresh (0d) | 6 / 1 / 0 / 5 / 0 | — |
| Production Linked Incentive Scheme for Drones and Drone Components (Closed) (`moca-production-linked-incentive-drones-components-closed`) | Ministry of Civil Aviation - Drone PLI | central (India) | closed | fresh (0d) | 4 / 0 / 0 / 4 / 0 | — |
| MoEFCC Environmental Clearance through PARIVESH (`moefcc-parivesh-environmental-clearance`) | Ministry of Environment, Forest and Climate Change - Environmental Impact Assessment | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Creation of Infrastructure for Agro Processing Clusters (APC) (`mofpi-agro-processing-cluster-pmksy`) | Ministry of Food Processing Industries - PMKSY | central (India) | active | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| Creation/Expansion of Food Processing and Preservation Capacities (CEFPPC) (`mofpi-cefppc-food-processing-preservation-capacities-pmksy`) | Ministry of Food Processing Industries - PMKSY | central (India) | active | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| Integrated Cold Chain and Value Addition Infrastructure (PMKSY) (`mofpi-integrated-cold-chain-value-addition-pmksy`) | Ministry of Food Processing Industries - PMKSY | central (India) | paused | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| PM-eBus Sewa: PPP Urban Electric Bus and Mobility Procurement Access (`mohua-pm-ebus-sewa-ppp-urban-transport-access`) | Ministry of Housing and Urban Affairs (MoHUA) | central (India) | active | amber (52d) | 5 / 0 / 0 / 5 / 0 | — |
| ADEETIE - Assistance for Deployment of Energy Efficient Technologies in MSMEs (`mop-adeetie-energy-efficiency-msme`) | Ministry of Power - Bureau of Energy Efficiency (ADEETIE) | central (India) | active | amber (52d) | 7 / 1 / 0 / 6 / 0 | — |
| Financial Assistance to CBG Producers for Biomass Aggregation Machinery (BAM) (`mopng-cbg-biomass-aggregation-machinery`) | Ministry of Petroleum and Natural Gas - CBG/BAM | central (India) | paused | STALE (91d) | 6 / 0 / 0 / 6 / 0 | — |
| Pradhan Mantri National Apprenticeship Promotion Scheme (PM-NAPS / NAPS-2) (`msde-national-apprenticeship-promotion-scheme-2`) | Ministry of Skill Development and Entrepreneurship - PM-NAPS | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Pradhan Mantri Kaushal Vikas Yojana 4.0 (PMKVY 4.0) (`msde-pradhan-mantri-kaushal-vikas-yojana-4`) | Ministry of Skill Development and Entrepreneurship - PMKVY | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| MSE Green Investment and Financing for Transformation (MSE GIFT) (`mse-green-investment-and-financing-for-transformation`) | Ministry of Micro, Small and Medium Enterprises - RAMP | central (India) | active | STALE (91d) | 4 / 2 / 0 / 2 / 0 | — |
| MSE Scheme on Online Dispute Resolution (MSE-ODR) (`mse-online-dispute-resolution-scheme`) | Ministry of Micro, Small and Medium Enterprises - RAMP | central (India) | active | STALE (91d) | 3 / 2 / 0 / 1 / 0 | — |
| MSE Scheme for Promotion and Investment in Circular Economy (MSE SPICE) (`mse-scheme-for-promotion-and-investment-in-circular-economy`) | Ministry of Micro, Small and Medium Enterprises - RAMP | central (India) | active | STALE (91d) | 4 / 2 / 0 / 2 / 0 | — |
| MSME Competitive (LEAN) Scheme (`msme-competitive-lean-scheme`) | Ministry of Micro, Small and Medium Enterprises - MSME Competitive LEAN | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| MSME Innovative (Incubation, Design and IPR) (`msme-innovative-incubation-design-ipr`) | Office of the Development Commissioner (MSME) - Innovative | central (India) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| International Cooperation (IC) Scheme (`msme-international-cooperation-scheme`) | Ministry of Micro, Small and Medium Enterprises - International Cooperation | central (India, international) | active | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| Promotion of MSMEs in North Eastern Region and Sikkim (`msme-promotion-north-eastern-region-sikkim-infrastructure`) | Ministry of Micro, Small and Medium Enterprises - Promotion of MSMEs in NER and Sikkim | central (India, North Eastern Region, Sikkim) | active | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| MSME Samadhaan - Delayed Payment Assistance (`msme-samadhaan-delayed-payment-assistance`) | Ministry of Micro, Small and Medium Enterprises - MSME Samadhaan | central (India) | active | amber (52d) | 3 / 2 / 0 / 1 / 0 | — |
| MSME Sustainable (ZED) Certification (`msme-sustainable-zed-certification`) | Office of the Development Commissioner (MSME) - ZED | central (India) | pending_renewal | fresh (0d) | 2 / 2 / 0 / 0 / 0 | — |
| MSME Technology Centres, Tool Rooms and Extension Centres (`msme-technology-centres-tool-rooms-extension-centres`) | Ministry of Micro, Small and Medium Enterprises - Development Commissioner | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| MSME Tool Rooms and Technology Centres (`msme-tool-rooms-and-technology-centres`) | Ministry of Micro, Small and Medium Enterprises - Tool Rooms and Technology Centres | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| MSME Trade Enablement and Marketing (TEAM) Initiative (`msme-trade-enablement-and-marketing-team-initiative`) | Ministry of Micro, Small and Medium Enterprises - RAMP | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| Mukhyamantri Gram Parivahan Yojana, Bihar (`mukhyamantri-gram-parivahan-yojana`) | Transport Department, Government of Bihar | state (bihar) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Mukhyamantri Jan-Van Scheme, Jharkhand (`mukhyamantri-jan-van-scheme-jharkhand`) | Department of Forest, Environment and Climate Change, Government of Jharkhand | state (jharkhand) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Mukhyamantri Nijee Nalkup Yojana, Bihar (`mukhyamantri-nijee-nalkup-yojana-bihar`) | Minor Water Resources Department, Government of Bihar | state (bihar) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Mukhyamantri Prakhand Parivahan Yojana, Bihar (`mukhyamantri-prakhand-parivahan-yojana`) | Transport Department, Government of Bihar | state (bihar) | active | fresh (0d) | 5 / 4 / 0 / 1 / 0 | — |
| Mukhyamantri Rojgar Srijan Yojana, Jharkhand (`mukhyamantri-rojgar-srijan-yojana-jharkhand`) | Jharkhand State Tribal Cooperative Development Corporation | state (jharkhand) | active | fresh (0d) | 10 / 10 / 0 / 0 / 0 | — |
| Mukhyamantri Svadeshi Gau Samvardhan Yojana, Uttar Pradesh (`mukhyamantri-svadeshi-gau-samvardhan-yojana`) | Dairy Development Department, Government of Uttar Pradesh | state (uttar_pradesh) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Mukhyamantri Udyami Yojana, Bihar (`mukhyamantri-udyami-yojana-bihar`) | Industries Department, Government of Bihar | state (bihar) | paused | fresh (0d) | 7 / 7 / 0 / 0 / 0 | — |
| Advanced Animal Breeding Scheme — Murrah Bull on Subsidy, Madhya Pradesh (`murrah-bull-subsidy-madhya-pradesh`) | Animal Husbandry Department, Government of Madhya Pradesh | state (madhya_pradesh) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Mushroom Kit Vitaran Yojana, Bihar (`mushroom-kit-vitaran-bihar`) | Horticulture Department, Government of Bihar | state (bihar) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Namo Shetkari Mahasanman Nidhi Yojana, Maharashtra (`namo-shetkari-mahasanman-nidhi-yojana`) | Agriculture Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Nanaji Deshmukh Krishi Sanjivani Prakalp (POCRA), Maharashtra (`nanaji-deshmukh-krishi-sanjivani-pocra`) | Agriculture Department, Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Nandini Sahakar - Women Cooperative Enterprise and Credit Support (`nandini-sahakar-women-cooperative-enterprise-support`) | National Cooperative Development Corporation - Nandini Sahakar | central (India) | active | STALE (91d) | 5 / 0 / 0 / 5 / 0 | — |
| National Agriculture Market (e-NAM) (`national-agriculture-market-enam`) | Department of Agriculture and Cooperation, Government of India | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| National Livestock Mission (NLM) - Entrepreneurship Development (`national-livestock-mission-entrepreneurship-development`) | Department of Animal Husbandry and Dairying - National Livestock Mission | central (India) | active | fresh (0d) | 9 / 1 / 6 / 2 / 0 | Type of poultry unit; Number of birds; Breeding female goats or sheep; Breeding male goats or sheep; Breeding sows; Breeding boars |
| National Quantum Mission Startup Support (`national-quantum-mission-startup-support`) | Department of Science and Technology - National Quantum Mission | central (India) | active | amber (52d) | 5 / 1 / 0 / 4 / 0 | — |
| National Scheduled Caste and Scheduled Tribe Hub (NSSH) (`national-scheduled-caste-scheduled-tribe-hub`) | Ministry of Micro, Small and Medium Enterprises - National SC-ST Hub | central (India) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| National Startup Awards (`national-startup-awards`) | DPIIT - Startup India | central (India) | paused | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| General Term Loan Scheme (NBCFDC) (`nbcfdc-general-loan-scheme`) | National Backward Classes Finance and Development Corporation (NBCFDC) | central (India) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| New Swarnima Scheme for Women (NBCFDC) (`new-swarnima-scheme-for-women`) | National Backward Classes Finance and Development Corporation (NBCFDC) | central (India) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| National Handicrafts Development Programme - Marketing Support and Services (`nhdp-marketing-support-services-handicrafts`) | Office of Development Commissioner (Handicrafts) - NHDP | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| National Handicrafts Development Programme - Skill Development in Handicraft Sector (`nhdp-skill-development-handicraft-sector`) | Office of Development Commissioner (Handicrafts) - NHDP | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| NIDHI PRAYAS 2.0 (`nidhi-prayas-2-0`) | Department of Science and Technology - NIDHI PRAYAS | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| NMDFC Micro-Finance Scheme for Minority SHGs (`nmdfc-micro-finance-shg`) | National Minorities Development and Finance Corporation - Micro-Finance Scheme | central (India) | active | amber (52d) | 4 / 2 / 0 / 2 / 0 | — |
| NMDFC Term Loan Scheme for Employment-Generating Ventures (`nmdfc-term-loan-employment-venture`) | National Minorities Development and Finance Corporation - Term Loan Scheme | central (India) | active | amber (52d) | 4 / 2 / 0 / 2 / 0 | — |
| NMDFC Virasat Credit Scheme for Craftpersons (`nmdfc-virasat-artisan-credit`) | National Minorities Development and Finance Corporation - Virasat Scheme | central (India) | active | STALE (91d) | 4 / 3 / 0 / 1 / 0 | — |
| NSFDC Income-Generating Credit Schemes (`nsfdc-income-generating-credit`) | National Scheduled Castes Finance and Development Corporation | central (India) | active | amber (52d) | 4 / 1 / 0 / 3 / 0 | — |
| NSIC Consortia & Tender Marketing Scheme (`nsic-consortia-and-tender-marketing-scheme`) | National Small Industries Corporation - Ministry of Micro, Small and Medium Enterprises | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| NSTFDC Term Loan Scheme for Scheduled Tribe Entrepreneurs (`nstfdc-term-loan-st-entrepreneurs`) | National Scheduled Tribes Finance and Development Corporation - Term Loan Scheme | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| NSTFDC Assistance for TRIFED-empanelled Tribal Artisans (`nstfdc-trifed-empanelled-artisan-credit`) | National Scheduled Tribes Finance and Development Corporation - TRIFED Empanelled Artisan Assistance | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| ODOP Financial Assistance (Margin Money) Scheme, Uttar Pradesh (`odop-margin-money-uttar-pradesh`) | Department of MSME and Export Promotion, Government of Uttar Pradesh | state (uttar_pradesh) | active | fresh (0d) | 2 / 1 / 1 / 0 / 0 | Product is the district's ODOP product |
| On-Farm Storage for Sorting-Grading Assistance, Gujarat (`on-farm-storage-sorting-grading-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| PAN and TAN Allocation Readiness (`pan-tan-allocation-readiness`) | Income Tax Department and Ministry of Corporate Affairs | central (India) | active | STALE (91d) | 1 / 0 / 0 / 1 / 0 | — |
| Performance and Credit Rating Scheme for Micro and Small Enterprises (`performance-and-credit-rating-scheme-for-micro-and-small-enterprises`) | National Small Industries Corporation - Ministry of Micro, Small and Medium Enterprises | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| 90% Assistance for Planting Material of Horticultural Fruit Crops, Gujarat (`planting-material-assistance-horticulture-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Pradhan Mantri Dakshta Aur Kushalta Sampann Hitgrahi (PM-DAKSH) (`pm-daksh`) | Department of Social Justice and Empowerment | central (India) | pending_renewal | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Pradhan Mantri Formalisation of Micro Food Processing Enterprises (PMFME) (`pm-formalisation-micro-food-processing-enterprises`) | Ministry of Food Processing Industries - PMFME | central (India) | pending_renewal | fresh (0d) | 9 / 8 / 1 / 0 / 0 | Product is the district's ODOP product |
| Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) (`pm-kisan`) | Department of Agriculture and Farmers Welfare | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| RKVY-RAFTAAR NAVODAYA Agripreneurship Orientation (`pm-rkvy-raftaar-navodaya-agripreneurship-orientation`) | Department of Agricultural Research and Education (DARE) | central (India) | paused | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| RKVY-RAFTAAR SAMRIDDHI Startup Agribusiness Incubation (`pm-rkvy-raftaar-samriddhi-startup-incubation`) | Department of Agricultural Research and Education (DARE) | central (India) | paused | STALE (91d) | 5 / 0 / 0 / 5 / 0 | — |
| Prime Minister Street Vendors AtmaNirbhar Nidhi (PM SVANidhi) (`pm-street-vendors-atmanirbhar-nidhi-pm-svanidhi`) | Ministry of Housing and Urban Affairs - PM SVANidhi | central (India) | active | fresh (0d) | 5 / 3 / 0 / 2 / 0 | — |
| Pradhan Mantri Viksit Bharat Rozgar Yojana - Part A First-Time Employees (`pm-viksit-bharat-rozgar-yojana-part-a-first-timers`) | Ministry of Labour and Employment | central (India) | active | STALE (91d) | 5 / 0 / 0 / 5 / 0 | — |
| Pradhan Mantri Viksit Bharat Rozgar Yojana - Part B Employer Incentive (`pm-viksit-bharat-rozgar-yojana-part-b-employer-incentive`) | Ministry of Labour and Employment | central (India) | active | STALE (91d) | 5 / 0 / 0 / 5 / 0 | — |
| PM Vishwakarma (`pm-vishwakarma`) | Ministry of Micro, Small and Medium Enterprises - PM Vishwakarma | central (India) | active | fresh (0d) | 6 / 4 / 2 / 0 / 0 | Your traditional trade |
| Pradhan Mantri Fasal Bima Yojana (PMFBY) (`pmfby`) | Department of Agriculture and Farmers Welfare | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Pradhan Mantri Janjatiya Vikas Mission (PMJVM) (`pmjvm-tribal-value-chain`) | Ministry of Tribal Affairs - PMJVM | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Pradhan Mantri Matsya Sampada Yojana (PMMSY): beneficiary-oriented projects (`pmmsy-beneficiary-oriented-subsidy`) | Department of Fisheries - PMMSY | central (India) | pending_renewal | fresh (0d) | 2 / 2 / 0 / 0 / 0 | — |
| Power Driven Chaff Cutter Assistance, Gujarat (`power-driven-chaff-cutter-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP) (`pradhan-mantri-bhartiya-janaushadhi-pariyojana`) | Pharmaceuticals and Medical Devices Bureau of India (PMBI) | central (India) | pending_renewal | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyaan (PM-KUSUM) (`pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum`) | Ministry of New and Renewable Energy - PM-KUSUM | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Pradhan Mantri Matsya Kisan Samridhi Sah-Yojana (PM-MKSSY) (`pradhan-mantri-matsya-kisan-samridhi-sah-yojana`) | Department of Fisheries - PM-MKSSY | central (India) | active | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| Pradhan Mantri MUDRA Yojana (`pradhan-mantri-mudra-yojana`) | Department of Financial Services | central (India) | active | fresh (0d) | 3 / 2 / 0 / 1 / 0 | — |
| Prime Minister's Employment Generation Programme (`prime-ministers-employment-generation-programme`) | Khadi and Village Industries Commission (KVIC) | central (India) | pending_renewal | fresh (0d) | 6 / 6 / 0 / 0 / 0 | — |
| PRIP Component A - NIPER Centres of Excellence (`prip-component-a-niper-centres-of-excellence`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| PRIP Component B - Industry, Startup and MSME Pharma-MedTech R&D Projects (`prip-component-b-industry-startup-rd-projects`) | Department of Pharmaceuticals | central (India) | active | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Procurement and Marketing Support (PMS) Scheme (`procurement-and-marketing-support-pms`) | Office of the Development Commissioner (MSME) - PMS | central (India) | active | fresh (0d) | 2 / 1 / 0 / 1 / 0 | — |
| Production Linked Incentive Scheme 2.0 for IT Hardware (`production-linked-incentive-2-it-hardware`) | Ministry of Electronics and Information Technology - IPHW Division | central (India) | active | STALE (91d) | 5 / 2 / 0 / 3 / 0 | — |
| Production Linked Incentive Scheme for Automobile and Auto Component Industry (`production-linked-incentive-automobile-auto-components`) | Ministry of Heavy Industries | central (India) | closed | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Production Linked Incentive Scheme for Bulk Drugs (KSMs, DIs and APIs) (`production-linked-incentive-bulk-drugs-ksm-di-api`) | Department of Pharmaceuticals | central (India) | active | fresh (0d) | 5 / 0 / 0 / 5 / 0 | — |
| Production Linked Incentive Scheme for Promoting Domestic Manufacturing of Medical Devices (`production-linked-incentive-medical-devices`) | Department of Pharmaceuticals | central (India) | active | fresh (0d) | 4 / 1 / 0 / 3 / 0 | — |
| Production Linked Incentive Scheme for Pharmaceuticals (`production-linked-incentive-pharmaceuticals`) | Department of Pharmaceuticals | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Production Linked Incentive Scheme for Specialty Steel (`production-linked-incentive-specialty-steel`) | Ministry of Steel | central (India) | closed | fresh (0d) | 5 / 0 / 0 / 5 / 0 | — |
| Production Linked Incentive Scheme for Telecom and Networking Products (`production-linked-incentive-telecom-networking-products`) | Department of Telecommunications | central (India) | closed | fresh (0d) | 3 / 1 / 0 / 2 / 0 | — |
| Production Linked Incentive (PLI) Scheme for Textiles - Existing Participant Added-Product Track (`production-linked-incentive-textiles-existing-participants-added-products`) | Ministry of Textiles - PLI Textiles | central (India) | active | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Production Linked Incentive (PLI) Scheme for Textiles - New Applicant Track (`production-linked-incentive-textiles-new-applicants`) | Ministry of Textiles - PLI Textiles | central (India) | active | fresh (0d) | 5 / 0 / 0 / 5 / 0 | — |
| Promotion of Medical Device Parks (`promotion-of-medical-device-parks`) | Department of Pharmaceuticals | central (India) | closed | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Assistance for Protected Cultivation, Gujarat (`protected-cultivation-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Public Procurement Policy for Micro and Small Enterprises (MSEs) (`public-procurement-policy-for-micro-and-small-enterprises`) | Ministry of Micro, Small and Medium Enterprises | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| Indian Railways Procurement Access for DPIIT-Recognized Startups (`railways-dpiit-startup-procurement-access`) | Ministry of Railways - Railway Board Procurement | central (India) | active | STALE (91d) | 6 / 2 / 1 / 3 / 0 | Date of incorporation; Running since |
| Remission of Duties and Taxes on Exported Products (RoDTEP) (`remission-of-duties-and-taxes-on-exported-products-rodtep`) | Department of Commerce - RoDTEP | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Revamped Pharmaceutical Technology Upgradation Assistance Scheme (RPTUAS) (`revamped-pharmaceutical-technology-upgradation-assistance-scheme`) | Department of Pharmaceuticals - RPTUAS | central (India) | paused | amber (52d) | 5 / 1 / 0 / 4 / 0 | — |
| Saksham Jharkhand Kaushal Vikas Yojana (`saksham-jharkhand-kaushal-vikas-yojana`) | Jharkhand Skill Development Mission Society | state (jharkhand) | active | fresh (0d) | 6 / 6 / 0 / 0 / 0 | — |
| Scheme of Fund for Regeneration of Traditional Industries (SFURTI) (`scheme-for-fund-for-regeneration-of-traditional-industries-sfurti`) | Ministry of Micro, Small and Medium Enterprises - SFURTI | central (India) | pending_renewal | fresh (0d) | 2 / 0 / 0 / 2 / 0 | — |
| Scheme for Promotion of MSMEs in Defence (`scheme-for-promotion-of-msmes-in-defence`) | Department of Defence Production (DDP) | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Self-Employment Loan Scheme for Minority Widows, Divorcees / Abandoned Women (Kerala) (`self-employment-loan-minority-widows-kerala`) | Kerala State Minorities Development Finance Corporation (KSMDFC) | state (kerala) | active | fresh (0d) | 6 / 5 / 0 / 1 / 0 | — |
| Self-Reliant India (SRI) Fund (`self-reliant-india-sri-fund-msme-growth-capital`) | Ministry of Micro, Small and Medium Enterprises - SRI Fund / NVCFL | central (India) | active | STALE (91d) | 3 / 1 / 0 / 2 / 0 | — |
| 100% State Government Divyangjan Term Loan Yojana, Gujarat (`sgdtly-divyangjan-term-loan-gujarat`) | Social Justice and Empowerment Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Shipbuilding Development Scheme - Brownfield Capacity Expansion (`shipbuilding-development-scheme-brownfield-capacity-expansion`) | Ministry of Ports, Shipping and Waterways - National Shipbuilding Mission | central (India) | active | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| Shipbuilding Development Scheme - Greenfield Shipbuilding Cluster Development (`shipbuilding-development-scheme-greenfield-cluster`) | Ministry of Ports, Shipping and Waterways - National Shipbuilding Mission | central (India) | active | STALE (91d) | 4 / 0 / 0 / 4 / 0 | — |
| Shipbuilding Development Scheme - Shipbuilding Risk Coverage (`shipbuilding-development-scheme-risk-coverage`) | Ministry of Ports, Shipping and Waterways - National Shipbuilding Mission | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Shipbuilding Financial Assistance Scheme (SBFAS) (`shipbuilding-financial-assistance-scheme-sbfas`) | Ministry of Ports, Shipping and Waterways | central (India) | active | STALE (91d) | 5 / 0 / 0 / 5 / 0 | — |
| Shop and Establishment registration, Bihar (`shop-establishment-bihar`) | Labour Resources Department, Government of Bihar | state (bihar) | active | amber (45d) | 1 / 1 / 0 / 0 / 0 | — |
| Shop and Establishment registration, Delhi (`shop-establishment-delhi`) | Labour Department, Government of NCT of Delhi | state (delhi) | active | amber (45d) | 1 / 1 / 0 / 0 / 0 | — |
| Shop and Establishment registration, Jharkhand (`shop-establishment-jharkhand`) | Labour, Employment, Training and Skill Development Department, Government of Jharkhand | state (jharkhand) | active | amber (45d) | 1 / 1 / 0 / 0 / 0 | — |
| Shop and Establishment registration, Maharashtra (`shop-establishment-maharashtra`) | Labour Department, Government of Maharashtra | state (maharashtra) | active | amber (45d) | 1 / 1 / 0 / 0 / 0 | — |
| Shop and Establishment registration, Uttar Pradesh (`shop-establishment-uttar-pradesh`) | Labour Department, Government of Uttar Pradesh | state (uttar_pradesh) | active | amber (45d) | 1 / 1 / 0 / 0 / 0 | — |
| SMDI - Capacity Building and Skill Development for Medical Devices (`smdi-capacity-building-skill-development-medical-devices`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| SMDI - Common Facilities for Medical Device Clusters (`smdi-common-facilities-medical-device-clusters`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| SMDI - Marginal Investment Scheme for Reducing Import Dependence (`smdi-marginal-investment-reducing-import-dependence`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| SMDI - Medical Device Clinical Studies Support Scheme (`smdi-medical-device-clinical-studies-support`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| SMDI - Medical Device Promotion Scheme (`smdi-medical-device-promotion-scheme`) | Department of Pharmaceuticals | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Special Credit Linked Capital Subsidy Scheme (SCLCSS) (`special-credit-linked-capital-subsidy-scheme-sclcss`) | National SC-ST Hub - SCLCSS | central (India) | active | fresh (0d) | 4 / 2 / 0 / 2 / 0 | — |
| Assistance for Area Expansion of Spice Crops, Gujarat (`spice-crop-area-expansion-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Stand Up India Scheme (`stand-up-india-scheme`) | Department of Financial Services - Stand Up India | central (India) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Startup Accelerator of MeitY for Product Innovation, Development and Growth (SAMRIDH) (`startup-accelerator-meity-samridh`) | MeitY Startup Hub - SAMRIDH | central (India) | active | STALE (91d) | 2 / 0 / 1 / 1 / 0 | What you will do; Builds a new or improved product or process |
| Startup India Fund of Funds 2.0 (`startup-india-fund-of-funds-2`) | Department for Promotion of Industry and Internal Trade - Startup India | central (India) | active | STALE (91d) | 5 / 1 / 0 / 4 / 0 | — |
| Startup India Investor Connect (`startup-india-investor-connect`) | Department for Promotion of Industry and Internal Trade - Startup India | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Startup India MAARG Mentorship (`startup-india-maarg-mentorship`) | Department for Promotion of Industry and Internal Trade - Startup India | central (India) | active | STALE (91d) | 3 / 0 / 0 / 3 / 0 | — |
| Startup India Seed Fund Scheme (`startup-india-seed-fund-scheme`) | Department for Promotion of Industry and Internal Trade (DPIIT) | central (India) | closed | fresh (0d) | 4 / 1 / 1 / 2 / 0 | Date of incorporation; Running since |
| Start-up Village Entrepreneurship Programme (SVEP) (`startup-village-entrepreneurship-programme`) | DAY-NRLM - Start-up Village Entrepreneurship Programme | central (India) | active | amber (52d) | 3 / 1 / 0 / 2 / 0 | — |
| Technology Development Board Technology Commercialisation Finance (`technology-development-board-technology-commercialisation-finance`) | Technology Development Board | central (India) | active | amber (52d) | 4 / 0 / 0 / 4 / 0 | — |
| Technology Incubation and Development of Entrepreneurs (TIDE 2.0) (`technology-incubation-and-development-of-entrepreneurs-tide-2`) | Ministry of Electronics and Information Technology - TIDE | central (India) | active | amber (52d) | 3 / 0 / 0 / 3 / 0 | — |
| Tin Stall Assistance to Gatai Kamgars, Maharashtra (LIDCOM) (`tin-stall-gatai-kamgar-maharashtra`) | Leather Industries Development Corporation (LIDCOM), Government of Maharashtra | state (maharashtra) | active | fresh (0d) | 5 / 5 / 0 / 0 / 0 | — |
| Trade Infrastructure for Export Scheme (TIES) (`trade-infrastructure-for-export-scheme-ties`) | Department of Commerce - Trade Infrastructure for Export Scheme | central (India) | closed | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Udyam Registration (`udyam-registration`) | Office of the Development Commissioner (MSME) | central (India) | active | amber (52d) | 2 / 2 / 0 / 0 / 0 | — |
| Uttar Poorva Transformative Industrialization Scheme (UNNATI), 2024 (`uttar-poorva-transformative-industrialization-scheme`) | Department for Promotion of Industry and Internal Trade (DPIIT) | central (arunachal_pradesh, assam, manipur, meghalaya, mizoram, nagaland, sikkim, tripura) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Bee Keeping Assistance, Uttarakhand (`uttarakhand-bee-keeping`) | Horticulture Department, Government of Uttarakhand | state (uttarakhand) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Venture Capital Fund for Scheduled Tribes (VCF-ST) (`vcf-st-tribal-startups`) | Ministry of Tribal Affairs - VCF-ST | central (India) | active | fresh (0d) | 3 / 0 / 0 / 3 / 0 | — |
| Assistance for Area Expansion of Vegetable Crops through Hybrid Seed, Gujarat (`vegetable-hybrid-seed-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| Assistance for Planting Vegetable Crops on Mandap, Gujarat (`vegetable-mandap-assistance-gujarat`) | Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 3 / 3 / 0 / 0 / 0 | — |
| 6% Interest Subsidy on Vehicle-Purchase Loans, Gujarat (ST) (`vehicle-loan-interest-subsidy-st-gujarat`) | Tribal Development Department, Government of Gujarat | state (gujarat) | active | fresh (0d) | 4 / 4 / 0 / 0 / 0 | — |
| Vermicompost Unit Assistance, Uttarakhand (`vermicompost-unit-assistance-uttarakhand`) | Horticulture Department, Government of Uttarakhand | state (uttarakhand) | active | fresh (0d) | 4 / 3 / 0 / 1 / 0 | — |
| Women Entrepreneurship Platform (WEP) (`women-entrepreneurship-platform-wep`) | Women Entrepreneurship Platform (WEP) | central (India) | active | STALE (91d) | 2 / 0 / 0 / 2 / 0 | — |
| Yuva Sahakar - Cooperative Enterprise Support and Innovation Scheme (`yuva-sahakar-cooperative-enterprise-support-innovation`) | National Cooperative Development Corporation - Yuva Sahakar | central (India) | active | fresh (0d) | 5 / 2 / 0 / 3 / 0 | — |

## Per-scheme criteria

### Agricultural and Processed Food Products Export Development Authority (APEDA)

#### APEDA BHARATI Export Enablement Acceleration (`apeda-bharati-export-enablement-acceleration`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must apply under only one BHARATI category relevant to the business or solution; startup, exporter and FPC routes must satisfy the applicable Indian-registration and category conditions on the current APEDA page; a startup must generally be a private limited company, registered partnership or LLP, be no more than 5 years old, have not exceeded INR 10 crore turnover in any financial year, not be formed by splitting or reconstruction, and pursue innovation or a scalable model; participants must demonstrate export intent focused on international markets, APEDA scheduled agri-food products, export-enabling technology or SPS risk/compliance solutions; high-value agri-food and export-enabling technology applicants must have an MVP or commercialized product; SPS solution applicants may qualify with an idea, research paper, MVP or validated solution under the stated category; shortlisted or selected non-APEDA applicants must obtain the applicable APEDA RCMC before the acceleration phase; individual SPS solution applicants are expressly exempt from the merchant RCMC requirement; screening, business challenge, cohort selection and APEDA discretion are required; submission is not acceptance
- **Exclusions:** The pilot application window has closed, and dates for later phases are yet to be announced.; BHARATI does not provide or guarantee direct funding, grants, investment or automatic access to other Government schemes; the 120-hour acceleration, 3 one-hour mentorship sessions, trade events, buyer connections, exposure visits and investor interactions are programme opportunities subject to selection, participation, availability and stated terms; only one category may be selected and a maximum of one representative may participate for an entity; APEDA may require INR 5,000 for the optional personalized one-to-one mentorship sessions; participants otherwise receive only the common acceleration content; applicants bear application, travel, attendance, infrastructure and related participation costs and must satisfy attendance, conduct, reporting, data-use and disclosure conditions
- **Machine criteria:** 7 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 7, unmapped: 0.
  - `high_value_agri_food_startup_verified` → bank (The bank or department will check: high value agri food startup)
  - `startup_definition_under_apeda_verified` → bank (The bank or department will check: startup definition under apeda)
  - `mvp_or_commercialized_product_verified` → bank (The bank or department will check: mvp or commercialized product)
  - `export_enabling_technology_startup_verified` → bank (The bank or department will check: export enabling technology startup)
  - `mvp_or_commercialized_solution_verified` → bank (The bank or department will check: mvp or commercialized solution)
  - `sps_solution_provider_verified` → bank (The bank or department will check: sps solution provider)
  - `sps_idea_research_mvp_or_validated_solution_verified` → bank (The bank or department will check: sps idea research mvp or validated solution)

### Agriculture Department, Government of Maharashtra

#### Bhausaheb Fundkar Falbag Lagvad Yojana, Maharashtra (`bhausaheb-fundkar-falbag-lagvad-yojana`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident farmer of Maharashtra with land in own name on the 7/12 extract (joint holders with consent; forest-rights pattadars eligible); Area limits: Konkan 0.10–10 hectare; other divisions 0.20–6 hectare; drip-irrigation set compulsory; Small/marginal farmers, women and disabled farmers get preference; individual farmers only (not institutions)
- **Exclusions:** Area already covered under other government orchard schemes is excluded; Later instalments require 80% (year 1) / 90% (year 2) plant survival, failing which the farmer replant​s at own cost
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Namo Shetkari Mahasanman Nidhi Yojana, Maharashtra (`namo-shetkari-mahasanman-nidhi-yojana`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Cultivable land-holding farmer family (husband, wife and minor children) with land holding as on 01.02.2019; Eligible under PM-KISAN (beneficiary list provided by Government of India)
- **Exclusions:** Higher-economic-status categories excluded under PM-KISAN (institutional landholders, income-tax-paying and specified professional families)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Nanaji Deshmukh Krishi Sanjivani Prakalp (POCRA), Maharashtra (`nanaji-deshmukh-krishi-sanjivani-pocra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer producer companies (minimum 100 farmer members from the district) for agribusiness components; registered farmer groups/SHGs in project villages; Eligible groups of interested/qualified farmers, women or landless individuals registered with a government department (ATMA/MAVIM/MSRLM etc.) selected in the village
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)

### Agriculture, Animal Husbandry and Co-operative Department, Government of Jharkhand

#### Jharkhand Rajya Fasal Rahat Yojana (`jharkhand-rajya-fasal-rahat-yojana`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident small/marginal farmer (Raiyat or Bataidaar/sharecropper), aged 18+, with Aadhaar; Agricultural land between 10 decimals and 5 acres with requisite land papers (LPC/land receipts); government/non-majurua land with lease/settlement documents also eligible
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### Agriculture, Farmers Welfare and Cooperation Department, Government of Gujarat

#### AGR-2 Farm Mechanization Scheme, Gujarat (non-SC/ST) (`agr-2-farm-mechanization-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident farmer of Gujarat, other than SC/ST, in the 208 talukas where SMAM is not implemented; Purchase from an empanelled manufacturer/authorised dealer (periodic price-discovery panels)
- **Exclusions:** SC/ST farmers are covered under the parallel AGR-3/AGR-4 components instead
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)

#### AGR-50 Tractor Assistance Scheme, Gujarat (`agr-50-tractor-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident farmer of Gujarat; Purchase of an empanelled tractor model from an authorised dealer (price-discovery empanelment by the Agriculture Department)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance for Cattleshed, Gaman, Water Tank and Bucket (SC), Gujarat (`cattleshed-assistance-sc-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer belonging to the Scheduled Caste category in Gujarat; Owns land or holds a minimum 10-year lease agreement
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Assistance for Cultivation of Lotus Fruit (Dragon Fruit), Gujarat (`dragon-fruit-cultivation-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer resident of Gujarat with minimum land between 0.20 ha and 1 ha; Quality planting material procured from a nursery and plantation started (preference to small-scale and women farmers)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Assistance Program for Planting in Floriculture, Gujarat (`floriculture-planting-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer resident of Gujarat engaged in floriculture farming (loose, cut or tuberous flowers)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance Program for Expansion of Fruit Crop Cultivation, Gujarat (`fruit-crop-expansion-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer and resident of Gujarat engaged in horticultural/fruit-crop cultivation; Assistance capped at 4 hectares per beneficiary
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance for Cultivation of Medicinal/Aromatic Crops, Gujarat (`medicinal-aromatic-crops-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer resident of Gujarat with cultivable land between 0.20 and 4 hectares
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### On-Farm Storage for Sorting-Grading Assistance, Gujarat (`on-farm-storage-sorting-grading-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Gujarat
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### 90% Assistance for Planting Material of Horticultural Fruit Crops, Gujarat (`planting-material-assistance-horticulture-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer and resident of Gujarat; Planting material purchased from approved/accredited sources (NHB/state-accredited nurseries for fruit crops and cuttings); only saplings up to Rs 250/unit eligible for subsidy
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Power Driven Chaff Cutter Assistance, Gujarat (`power-driven-chaff-cutter-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant engaged in dairy farming in Gujarat (general, Scheduled Caste and Scheduled Tribe categories)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)

#### Assistance for Protected Cultivation, Gujarat (`protected-cultivation-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Gujarat
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance for Area Expansion of Spice Crops, Gujarat (`spice-crop-area-expansion-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer resident of Gujarat engaged in cultivation of spice crops (seed spices or rhizomatic spices)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance for Area Expansion of Vegetable Crops through Hybrid Seed, Gujarat (`vegetable-hybrid-seed-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Gujarat engaged in vegetable crop cultivation
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

#### Assistance for Planting Vegetable Crops on Mandap, Gujarat (`vegetable-mandap-assistance-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer resident of Gujarat planting vegetable crops on mandaps (raw, semi-ripe or ripe types); Maximum eligible area 2 hectares
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

### Animal Husbandry Department, Government of Madhya Pradesh

#### Advanced Animal Breeding Scheme — Murrah Bull on Subsidy, Madhya Pradesh (`murrah-bull-subsidy-madhya-pradesh`) — active, state, madhya_pradesh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Madhya Pradesh; progressive cattle breeder or trained cow-helper; Willing to maintain and breed the Murrah bull
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `cattle_breeder_verified` → bank (The bank or department will check: progressive cattle breeder/trained cattle-helper status and willingness to maintain and breed the bull)

### Animal Husbandry Department, Government of Uttarakhand

#### Bakri Palan Yojana (Goat Rearing), Uttarakhand (`bakri-palan-yojana-uttarakhand`) — active, state, uttarakhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Uttarakhand belonging to general, SC or ST category, included in the SECC list, interested in goat rearing
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `secc_listed_verified` → bank (The bank or department will check: inclusion in the SECC (Socio-Economic and Caste Census) list)

#### Bhed Palan Yojana (Sheep Rearing), Uttarakhand (`bhed-palan-yojana-uttarakhand`) — active, state, uttarakhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Uttarakhand belonging to SC or ST category, included in the SECC list, interested in sheep rearing
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `secc_listed_verified` → bank (The bank or department will check: inclusion in the SECC (Socio-Economic and Caste Census) list)

### Atal Innovation Mission - NITI Aayog

#### Atal Incubation Centres (AIC) (`atal-incubation-centres`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the proposed AIC must meet the current AIM eligibility and evaluation criteria; the discovery page allows public, private and PPP modes, but the legal and operating structure must be verified
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_aic_host` → bank (The bank or department will check: eligible aic host)
  - `aic_call_open` → bank (The bank or department will check: aic call open)

### Bihar Building and Other Construction Workers Welfare Board

#### Grant for Purchase of Tools (BBOCWWB), Bihar (`grant-for-purchase-of-tools-bbocwwb`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Worker engaged in building or construction work, registered with the BBOCWWB with active membership at application; Completed skill-upgradation training (any) — only registered workers who have completed training are eligible
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `training_certificate` → stage18: Has a training / EDP certificate (`training_certificate`, stage 8)
  - `construction_worker_registered` → bank (The bank or department will check: active registration with the Bihar Building and Other Construction Workers Welfare Board)

### Biotechnology Industry Research Assistance Council (BIRAC)

#### Biotechnology Ignition Grant (BIG) (`biotechnology-ignition-grant-big`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** technology must have commercialisation potential; individual applicants may need an eligible incubator route; prior BIG award and current call-specific criteria must be checked
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `biotechnology_innovation` → bank (The bank or department will check: biotechnology innovation)
  - `proof_of_concept_stage` → bank (The bank or department will check: proof of concept stage)
  - `current_big_call_open` → bank (The bank or department will check: current big call open)
  - `prior_big_award` → bank (No earlier BIRAC BIG award)

#### BIRAC AcE Fund (Accelerating Entrepreneurs) (`birac-ace-fund-biotech-fund-of-funds`) — paused, central, India, checked 2026-10-24 (amber (46d)), packs: —

- **Conditions:** the startup must be sourced and selected by an AcE Fund Partner or daughter AIF; BIRAC does not directly select individual startup applicants through this route; the startup should have biotech or life-science fit and growth potential, with the daughter funds targeting early or growth-stage businesses that may be ready for pre-Series-A or Series-A funding; the selected fund must apply its own investment, diligence, securities, valuation and portfolio-company process; the portfolio investment must count toward the partner's obligation to invest at least twice BIRAC's commitment in biotech or life-science startups over the daughter-fund term; Indian ownership and any applicable contribution-agreement conditions must be verified before matching; the official FAQ explains the 51% as-converted Indian ownership requirement in the contribution terms
- **Exclusions:** an individual or ordinary business cannot apply to BIRAC as though AcE were a direct grant or loan; BIRAC's maximum commitment to a daughter fund is not the startup's guaranteed investment amount; the partner's 2x investment commitment is a fund-level obligation, not an entitlement for every matched startup; investment is equity or equity-linked through the AIF and depends on private-fund selection, diligence, valuation, dilution and investment committee approval; BIRAC's fund commitment and a partner fund's corpus are not the amount a startup receives; the investment is set by the partner fund.; Partner lists and lists of previously supported startups are not open calls; apply through a partner fund when it is accepting proposals.
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `biotech_or_life_science_fit_verified` → bank (The bank or department will check: biotech or life science fit)
  - `early_or_growth_stage_fit_verified` → bank (The bank or department will check: early or growth stage fit)
  - `current_ace_partner_route_verified` → bank (The bank or department will check: current ace partner route)
  - `aif_diligence_ready` → bank (The bank or department will check: aif diligence)

#### BIRAC Biotechnology Industry Partnership Programme (BIPP) (`birac-bipp-biotechnology-industry-partnership-programme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is an Indian company or LLP or an eligible consortium with an academic/research collaborator; at least 51% of company shares are held by Indian citizens, or the applicable LLP partner condition is met; the applicant has adequate in-house capability or is incubated at a recognised facility; the proposal is high-risk and transformational rather than incremental development; the project ends at TRL 7 or above for the advanced technology route and fits a BIPP category; the applicant is not in a disqualifying default, duplicate-funding or prior-project irregularity state
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_birac_company_or_llp` → bank (The bank or department will check: eligible birac company or llp)
  - `transformational_biotech_project` → bank (The bank or department will check: transformational biotech project)
  - `target_end_trl_at_least_7` → bank (The bank or department will check: target end trl at least 7)
  - `bipp_cost_sharing_and_regulatory_plan_ready` → bank (The bank or department will check: bipp cost sharing and regulatory plan)

#### E-YUVA - Empowering Youth for Undertaking Value Added Innovative Translational Research (`birac-eyuva-student-research-innovation`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** Innovation Fellow route is for an Indian student who has completed a Masters or PhD, subject to the applicable degree-age and full-time E-YUVA Centre requirements; PhD candidates cannot receive the Innovation Fellowship grant and selected fellows cannot pursue a PhD during fellowship tenure under the guideline; E-YUVA Fellow route is for a team of up to five Indian undergraduate students from Indian institutes or colleges, supported by a mentor or guide; The undergraduate team must apply through an E-Cell, Institutional Innovation Council or incubation-centre route as specified by the call; the proposal must be original, interdisciplinary where appropriate, and have societal or commercial potential for an innovative biotech product or technology; application must be submitted online during an active BIRAC E-YUVA call
- **Exclusions:** E-YUVA is not a general grant for an incorporated company, ordinary MSME or established startup applying without the student or researcher route; fellowship, research grant, incubation access and mentoring are separate benefits and must not be combined into one cash entitlement; Past calls and lists of selected fellows or centres are not open calls; apply only when BIRAC announces a new E-YUVA call.; E-YUVA Centre institutional support is distinct from fellow-facing support; OCI/PIO and foreign-citizen routes are subject to the guideline's Indian-citizenship boundary and must not be assumed eligible
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `indian_student_or_researcher_route_verified` → bank (The bank or department will check: indian student or researcher route)
  - `current_eyuva_call_verified` → bank (The bank or department will check: current eyuva call)
  - `eligible_eyuva_component_verified` → bank (The bank or department will check: eligible eyuva component)
  - `institution_mentor_or_ecell_support_verified` → bank (The bank or department will check: institution mentor or ecell support)

#### LEAP Fund - Launching Entrepreneurial Driven Affordable Products Fund (`birac-leap-fund-biotech-startup-equity`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the startup must be identified and selected through a BIRAC LEAP Fund partner incubator; the startup must be registered under the Companies Act, 2013; at least 51% of shareholders must be Indian citizens; OCI and PIO holdings do not satisfy this mandatory condition; the startup should have a post-PoC product or technology with pilot or commercialization potential; the startup must satisfy the selected incubator's screening, diligence, investment and milestone process; the startup must execute a legally binding funding and investment agreement with the incubator; SEED funding must have completed and must not have been foreclosed or terminated before LEAP support; a startup suitable for up to INR 30 lakh investment support belongs under SEED, not LEAP; SEED, LEAP and AcE support are mutually exclusive instruments and SEED/LEAP support must not be concurrent
- **Exclusions:** individual applicants without an eligible startup entity are not the beneficiary route; a startup may not receive BIRAC LEAP funding if its SEED funding duration has not completed or its SEED funding was foreclosed or terminated; a startup suitable for up to INR 30 lakh investment support must not be matched to LEAP; the INR 1 crore figure is a maximum investment ceiling, not a guaranteed grant or entitlement; support is equity or equity-linked investment, not a non-repayable startup grant; current partner availability, valuation, dilution, instrument, milestones and investment approval remain incubator-controlled; the selected incubator must address conflicts of interest before final recommendation
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `biotech_medtech_or_life_science_fit_verified` → bank (The bank or department will check: biotech medtech or life science fit)
  - `post_poc_or_pilot_stage_verified` → bank (The bank or department will check: post poc or pilot stage)
  - `indian_citizen_shareholding_percent` → bank (Indian citizens hold the required share of the business)
  - `selected_leap_partner_route_verified` → bank (The bank or department will check: selected leap partner route)
  - `seed_nonconcurrency_status_verified` → bank (The bank or department will check: seed nonconcurrency status)

#### PACE - Promoting Academic Research Conversion to Enterprise (`birac-pace-academic-research-conversion-to-enterprise`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** An eligible accredited academic institute, university, NGO or research foundation must be the primary applicant; AIR supports academic proof-of-concept/prototype development and industry or LLP involvement is optional; CRS requires an industrial partner or LLP to validate an academic process or prototype; AIR requires established proof-of-principle, preliminary data, technical credentials and an eligible project route; basic/exploratory research is excluded; CRS requires established PoC, validation-ready data and an industrial partner commitment including the first right for commercialization as applicable; proposals must be submitted online through BIRAC Institution User Registration during the applicable call
- **Exclusions:** PACE is not a general direct grant for an ordinary startup, MSME or company without the academia-led route; AIR and CRS are separate components and their funding, TRL, partner and IP terms must not be merged; the CRS no-ceiling statement is not a guaranteed applicant entitlement or a single grant amount; Past RFP deadlines are not open calls; apply only when BIRAC announces a new PACE call.; industry collaborator ownership, facility, background-IP and first-right terms require component-specific review
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_academic_primary_applicant_verified` → bank (The bank or department will check: eligible academic primary applicant)
  - `current_pace_call_verified` → bank (The bank or department will check: current pace call)
  - `air_or_crs_component_verified` → bank (The bank or department will check: air or crs component)
  - `proof_of_principle_or_poc_evidence_available` → bank (The bank or department will check: proof of principle or poc evidence)

#### BIRAC Small Business Innovation Research Initiative (SBIRI) (`birac-sbiri-small-business-innovation-research-initiative`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** a Company or LLP incorporated in India is the applicant or collaborator; the startup is less than 10 years old at call closure for the startup-specific first-time-BIRAC route; the applicant satisfies the Indian ownership and partner conditions; the applicant has adequate in-house project capability or is incubated at a recognised facility; the project is eligible biotechnology R&D and the required proposal and regulatory evidence is prepared
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_birac_company_or_llp` → bank (The bank or department will check: eligible birac company or llp)
  - `biotechnology_rd_project` → bank (The bank or department will check: biotechnology rd project)
  - `sbiri_applicant_track_verified` → bank (The bank or department will check: sbiri applicant track)
  - `milestone_and_contribution_plan_ready` → bank (The bank or department will check: milestone and contribution plan)

#### SEED Fund - Sustainable Entrepreneurship and Enterprise Development Fund (`birac-seed-fund-biotech-startup-equity`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the startup must be identified and selected through a BIRAC SEED Fund partner incubator; the startup must be registered under the Companies Act, 2013; at least 51% of shareholders must be Indian citizens; OCI and PIO holdings do not satisfy this mandatory condition; the startup should be at post-PoC stage with new and meritorious ideas, innovations or technologies; the proposal must pass the selected incubator's due diligence, selection mechanism and investment committee process; the startup must enter a legally binding funding and investment agreement with the incubator; the startup must satisfy any current BioNEST partner-specific eligibility, diligence, sector and milestone conditions
- **Exclusions:** individual applicants without an eligible startup entity are not the beneficiary route; a startup may not receive BIRAC SEED Funding support more than once; There is no single application window for all startups; apply through a partner incubator when it is accepting proposals.; the INR 30 lakh figure is a maximum investment ceiling, not a guaranteed grant or entitlement; support is equity or equity-linked investment, not a non-repayable startup grant; current partner availability, valuation, dilution, instrument, milestones and investment approval remain incubator-controlled; the selected incubator must address conflicts of interest before final recommendation
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `biotech_or_life_science_fit_verified` → bank (The bank or department will check: biotech or life science fit)
  - `post_poc_stage_verified` → bank (The bank or department will check: post poc stage)
  - `indian_citizen_shareholding_percent` → bank (Indian citizens hold the required share of the business)
  - `selected_seed_partner_route_verified` → bank (The bank or department will check: selected seed partner route)

#### SITARE — Students Innovations for Translation and Advancement of Research Explorations (`birac-sitare-student-innovation`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** SITARE-GYTI applicant must be an Indian student pursuing PhD or Masters with a valid institution or university ID and prescribed No Objection Certificate, subject to the current call; GYTI proposal must be translational research with potential to develop an innovative product or technology and lead toward a biotech startup; BIIS participant must be an eligible undergraduate student with valid institution or university ID under the applicable workshop route; SITARE-Appreciation support is selected from BIIS work and is not a separate open founder grant; application must be submitted online during an active BIRAC/SITARE call or notified BIIS route
- **Exclusions:** SITARE is not a general grant for an incorporated company, ordinary MSME or established startup applying without the student route; GYTI, BIIS training and SITARE-Appreciation grants are separate components and cannot be merged; the INR 15 lakh and INR 1 lakh figures are component maxima, not guaranteed awards or a combined entitlement; Previously supported projects are not open calls; apply only when BIRAC announces a new SITARE call.; a student cannot receive GYTI more than once and BIIS participation has its own one-opportunity rule subject to the stated exception
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `indian_student_route_verified` → bank (The bank or department will check: indian student route)
  - `current_sitare_call_or_biis_route_verified` → bank (The bank or department will check: current sitare call or biis route)
  - `biotechnology_or_applicable_sitare_scope` → bank (The bank or department will check: biotechnology or applicable sitare scope)
  - `institution_id_and_required_noc_available` → bank (The bank or department will check: institution id and required noc)

### Biotechnology Industry Research Assistance Council - BioNEST

#### BIRAC BioNEST Incubation Support (`birac-bionest-incubation-support`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant must fit one of the published BioNEST categories; private academic, research, hospital or incubator applicants are shown as contributing 20 percent of total capex; already-funded BioNEST facilities may have a separate scale-up route
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_bionest_host` → bank (The bank or department will check: eligible bionest host)
  - `bionest_category_selected` → bank (The bank or department will check: bionest category)

### Bureau of Indian Standards - Compulsory Registration Scheme

#### BIS Compulsory Registration Scheme (CRS) for Electronics and IT Products (`bis-crs-electronics-it-registration`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** product must be within the current MeitY-notified Electronics and IT product list; product must conform to the applicable Indian Standard; recognized laboratory test evidence and manufacturer records are required; registration is product and manufacturer specific and the current portal controls forms and fees; CRS is the relevant route for notified Electronics and IT products rather than FMCS
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `electronics_or_it_product_verified` → bank (The bank or department will check: electronics or it product)
  - `current_meity_notification_verified` → bank (The bank or department will check: current meity notification)
  - `applicable_indian_standard_verified` → bank (The bank or department will check: applicable indian standard)
  - `recognized_lab_evidence_available` → bank (The bank or department will check: recognized lab evidence)

### Bureau of Indian Standards - Foreign Manufacturers Certification Scheme

#### BIS Foreign Manufacturers Certification Scheme (FMCS) (`bis-fmcs-foreign-manufacturer-licence`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** foreign factory must manufacture the product and conform to the applicable Indian Standard; factory must have required manufacturing, testing and quality-control capability; an Authorized Indian Representative is required for the application and licence relationship; a separate application is required for each product/Indian Standard and factory combination; Electronics and IT products notified by MeitY follow the separate CRS route; current QCO or product notification determines whether BIS certification is compulsory
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `foreign_factory_verified` → bank (The bank or department will check: foreign factory)
  - `applicable_indian_standard_verified` → bank (The bank or department will check: applicable indian standard)
  - `authorized_indian_representative_confirmed` → bank (The bank or department will check: authorized indian representative)
  - `required_factory_testing_capability_verified` → bank (The bank or department will check: required factory testing capability)

### Bureau of Indian Standards - Hallmarking

#### BIS Registration of Jewellers for Sale of Hallmarked Gold and Silver Articles (`bis-hallmarking-jeweller-registration`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** business sells or proposes to sell hallmarked gold or silver articles; registration route and hallmarking category must be checked for the business and articles; only gold and silver are currently within the BIS hallmarking scope described in the official overview; businesses below the current mandatory-hallmarking turnover threshold may have an exemption from mandatory hallmarking but can still register; job workers and other excluded cases require supporting evidence and current guidance
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `jeweller_identity_verified` → bank (The bank or department will check: jeweller identity)
  - `articles_and_hallmarking_scope_verified` → bank (The bank or department will check: articles and hallmarking scope)
  - `current_bis_registration_route_available` → bank (The bank or department will check: current bis registration route)

### Central Pollution Control Board - E-Waste EPR

#### CPCB E-Waste Extended Producer Responsibility Registration (`cpcb-e-waste-epr-producer-registration`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** role must be covered by current rules and schedules; covered producers must register; producer EPR is fulfilled through registered e-waste recyclers; targets are phase-wise and may change by amendment
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `covered_electrical_electronic_role_verified` → bank (The bank or department will check: covered electrical electronic role)
  - `schedule_i_product_coverage_verified` → bank (The bank or department will check: schedule i product coverage)
  - `cpcb_e_waste_route_available` → bank (The bank or department will check: cpcb e waste route)

### Central Pollution Control Board - Plastic Packaging EPR

#### CPCB Plastic Packaging Extended Producer Responsibility Registration (`cpcb-plastic-packaging-epr-registration`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** entity must fall within a covered plastic-packaging or processor category; registration is required before carrying on covered business; multiple categories and State units require separate treatment under the SOP; targets, returns, certificates and records remain after registration
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `covered_plastic_packaging_role_verified` → bank (The bank or department will check: covered plastic packaging role)
  - `applicable_state_or_ut_identified` → bank (The bank or department will check: applicable state or ut)
  - `cpcb_epr_portal_route_available` → bank (The bank or department will check: cpcb epr portal route)

### Chhattisgarh Unorganized Workers State Social Security Board (Labour Department), Government of Chhattisgarh

#### E-Rickshaw Sahayata Yojana, Chhattisgarh (`e-rickshaw-sahayata-chhattisgarh`) — active, state, chhattisgarh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Auto/cycle rickshaw driver registered with the Chhattisgarh Unorganized Workers State Social Security Board for at least 90 days, aged 18-50; RTO-registered with a commercial vehicle driver's licence; benefit once; no equivalent benefit from another scheme
- **Exclusions:** Beneficiaries who have already received benefits under an equivalent scheme
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `cg_unorganized_worker_registered` → bank (The bank or department will check: active registration (at least 90 days) with the Chhattisgarh Unorganized Workers State Social Security Board, RTO registration and commercial driver licence)

### Co-operative Department, Government of Bihar

#### Bihar Rajya Fasal Sahayata Yojna (`bihar-rajya-fasal-sahayata-yojana`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer cultivating own land, others' land, or both; DBT-portal registration with land/tenancy documentation as applicable
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### Coir Board - Ministry of Micro, Small and Medium Enterprises

#### Coir Vikas Yojana (CVY) (`coir-vikas-yojana`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** component-specific eligibility and Coir Board route apply; enterprise, worker and institution categories may have different documentation; current calls and state/centre implementation must be checked
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `industry` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `coir_component_available` → bank (The bank or department will check: coir component)

### Coir Board, Ministry of Micro, Small and Medium Enterprises

#### Coir Udyami Yojana (`coir-udyami-yojana`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Individual above 18 years of age with Indian citizenship (no income ceiling); Project for production of coir fibre, yarn or coir products; Applicant may be an individual, company, SHG, NGO, registered institution/society, production cooperative society, joint liability group or charitable trust; Entrepreneurship Development Programme (EDP) training is mandatory before the Regional Level Selection Committee recommends the case to a bank
- **Exclusions:** Units that already availed government subsidy under any other scheme for the same purpose; Only one person per family (self and spouse); Working capital is not eligible for subsidy; inflated project costing is not allowed
- **Machine criteria:** 7 total — Stage 1–8: 7, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `country` → stage18: State (`state`, stage 3) (Derived from state)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `family_prior_schemes` → stage18: Schemes your husband or wife has taken (`family_prior_schemes`, stage 8)
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `training_certificate` → stage18: Has a training / EDP certificate (`training_certificate`, stage 8)

### Commercial Taxes Department, Government of Goa

#### 25% Subsidy for Self-Employed, Goa (`goa-25-percent-subsidy-self-employed`) — active, state, goa, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Individual, group of individuals or partnership firm who has availed self-employment finance under CMRY/VKRY or from nationalised/scheduled/co-operative banks or registered credit societies; Applicant with spouse income not exceeding Rs 3,00,000 per annum, minimum 7th-grade pass, below 42 years of age
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `goa_rozgar_loan_verified` → bank (The bank or department will check: existing self-employment loan under CMRY/VKRY or from a nationalised/scheduled/co-operative bank or registered credit society)

### Credit Enhancement Guarantee Scheme for Scheduled Castes (SCs)

#### Credit Enhancement Guarantee Scheme for Scheduled Castes (`credit-enhancement-guarantee-sc`) — active, central, India, checked 2026-09-08 (STALE (91d)), packs: —

- **Conditions:** SC entrepreneurs/promoters/members must have more than 51% shareholding or ownership with management control for the past 6 months as stated by the current implementing portal; credit must be extended by a participating member lending institution; covered facility may be working capital, term loan or composite term loan; the lender and borrower must satisfy the current scheme, restricted-category and documentation conditions; guarantee cover is subject to the scheme and lender approval; it is not an automatic loan sanction
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `entity_form_eligible` → bank (The bank or department will check: entity form)
  - `sc_ownership_percent` → stage18: Business form (`entity_type`, stage 8), Social category (`social_category`, stage 1) (Derived from entity_type, social_category)
  - `sc_management_control_months` → bank (The bank or department will check: sc management control months)
  - `member_lending_institution_route` → bank (The bank or department will check: member lending institution route)
  - `facility_type_covered` → bank (The bank or department will check: facility type covered)

### Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)

#### Credit Guarantee Scheme for Micro and Small Enterprises (`credit-guarantee-scheme-cgtmse`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** credit must be extended by an eligible Member Lending Institution; IT PAN is required before availing the credit facility
- **Exclusions:** agriculture; self_help_group; joint_liability_group
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `activity` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `udyam_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `has_pan` → stage18: Has PAN card (`has_pan`, stage 8)
  - `eligible_lending_institution` → bank (The bank or department will check: eligible lending institution)

### DAY-NRLM - Start-up Village Entrepreneurship Programme

#### Start-up Village Entrepreneurship Programme (SVEP) (`startup-village-entrepreneurship-programme`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: agri

- **Conditions:** the proposed or existing enterprise must fall within an active SVEP implementation area; the applicant must satisfy the applicable State/block and community-implementation process; business profile and plan information must be available for the local support workflow
- **Exclusions:** SVEP is not represented as a universal direct national cash or loan entitlement; the official portal route does not itself prove that a particular block is currently covered; finance, training, mentoring and convergence support may have separate local conditions
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `location_type` → stage18: Village or town (`area_type`, stage 3)
  - `svep_block_covered` → bank (The bank or department will check: svep block covered)
  - `enterprise_profile_present` → bank (The bank or department will check: enterprise profile present)

### DPIIT - Startup India

#### Bharat Startup Grand Challenge (`bharat-startup-grand-challenge`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** a viable solution must address the applicable published problem statement; each challenge may have additional eligibility criteria
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `startup_exists` → stage18: Business stage (`stage`, stage 4) (Derived from stage)
  - `active_challenge_problem_match` → bank (The bank or department will check: active challenge problem match)

#### National Startup Awards (`national-startup-awards`) — paused, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** current edition categories and eligibility must be satisfied; the official programme page currently highlights DPIIT-recognized startups for NSA 5.0
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `startup_exists` → stage18: Business stage (`stage`, stage 4) (Derived from stage)
  - `current_nsa_category_eligibility` → bank (The bank or department will check: current nsa category eligibility)
  - `application_window_open` → bank (The bank or department will check: application window open)

### Dairy Development Department, Government of Uttar Pradesh

#### Mukhyamantri Svadeshi Gau Samvardhan Yojana, Uttar Pradesh (`mukhyamantri-svadeshi-gau-samvardhan-yojana`) — active, state, uttar_pradesh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Uttar Pradesh, aged 18 years or above; Milk producer/animal rearer with adequate space/shed for the animals; Does not already have more than 02 cows of indigenous advanced breed (Gir, Sahiwal, Haryana, Tharparkar) or F-1 hybrid; Purchases indigenous improved-breed cows of first or second calving from outside the state, with animal insurance for 3 years and transit insurance
- **Exclusions:** Grant is recovered if the asset is sold or transferred before three years
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)

### Defence Innovation Organisation - ADITI

#### iDEX ADITI Critical and Strategic Defence Technologies (`idex-aditi-critical-technologies`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** technology must address a current ADITI problem statement or approved critical/strategic technology focus; startups must meet current DPIIT recognition and iDEX conditions; Indian companies primarily operating as MSMEs may apply under the current route; individual innovators may apply but must establish an eligible startup/MSME entity after selection before grant execution; product development budget, matching contribution, milestone and user-acceptance conditions apply
- **Exclusions:** the displayed ADITI 1 timeline is historical and does not prove an open call; a registration or proposal does not guarantee selection or grant; iDEX does not assure minimum pilot orders or procurement; Open Challenge grant limits cannot be transferred to ADITI
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `aditi_call_currently_open` → bank (The bank or department will check: aditi call currently open)
  - `critical_defence_technology_fit_verified` → bank (The bank or department will check: critical defence technology fit)
  - `eligible_applicant_type_verified` → bank (The bank or department will check: eligible applicant type)
  - `matching_contribution_plan_verified` → bank (The bank or department will check: matching contribution plan)

### Defence Innovation Organisation - iDEX

#### iDEX Open Challenge 2026 (`idex-open-challenge-2026`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** proposal must address the applicable current challenge or open-challenge focus; selected applicant must satisfy the current iDEX challenge and grant-agreement conditions; startup ownership and entity evidence must satisfy current official requirements
- **Exclusions:** selection is not guaranteed by registration or proposal submission; a generic product without a relevant challenge or focus-area fit is not automatically eligible; grant approval, milestones, procurement and adoption are separate decisions
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `applicant_type` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8), Has Udyam registration (`udyam_registered`, stage 8), Business form (`entity_type`, stage 8) (Derived from dpiit_recognized, udyam_registered, entity_type)
  - `challenge_fit_confirmed` → bank (The bank or department will check: challenge fit)
  - `proposal_submitted_before_deadline` → bank (The bank or department will check: proposal submitted before deadline)

### Defence Research and Development Organisation - Technology Development Fund

#### DRDO Technology Development Fund (TDF) for Startups and MSMEs (`drdo-technology-development-fund-startup-msme`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must be resident-Indian owned and controlled within the current TDF terms; foreign investment or partnership must remain within the current published limit; project must develop a defence/dual-use system, subsystem, component or technology with potential Service use; project cost and duration must fit the current TDF financial and schedule criteria; startup/MSME recognition and technical capability evidence are required; project-specific EOI/DPR, evaluation, NDA, security, testing and agreement conditions apply
- **Exclusions:** non-profit applicants are not eligible under the current FAQ; research/educational institution involvement is subject to the published share and lead-agency conditions; submission or EOI does not guarantee award; test facilities may be chargeable and access is subject to custodian priority
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `tdf_project_currently_available` → bank (The bank or department will check: tdf project currently)
  - `indian_entity_and_control_verified` → bank (The bank or department will check: indian entity and control)
  - `defence_or_dual_use_project_fit_verified` → bank (The bank or department will check: defence or dual use project fit)
  - `startup_or_msme_recognition_verified` → bank (The bank or department will check: startup or msme recognition)

### Department for Promotion of Industry and Internal Trade (DPIIT)

#### DPIIT Startup Recognition (`dpiit-startup-recognition`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: tech_lite

- **Conditions:** entity must be incorporated or registered in an eligible form; entity must work toward innovation or improvement of products, services or processes; entity must have potential to generate employment or create wealth; entity must not be formed by splitting up or reconstruction of an existing business
- **Machine criteria:** 6 total — Stage 1–8: 2, Stage 9: 1, never-asked: 0, bank checks: 3, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `innovation_or_improvement_case` → bank (The bank or department will check: innovation or improvement case)
  - `not_split_or_reconstructed_entity` → bank (The bank or department will check: not split or reconstructed entity)
  - `turnover_inr` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `incorporation_age_years` → stage9: Date of incorporation (`incorporation_date`, stage 9), Running since (`operating_since`, stage 4) (Needs a Stage 9 detail)
  - `deeptech_startup` → bank (The bank or department will check: deeptech startup)

#### Startup India Seed Fund Scheme (`startup-india-seed-fund-scheme`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: tech_lite

- **Conditions:** DPIIT recognised; incorporated not more than 2 years before application; technology in the core product, service, business model, distribution model or methodology; not more than INR 10 lakh monetary support from another government scheme; Indian promoter shareholding is at least 51%
- **Exclusions:** sole proprietorship; public limited company; individual entrepreneur
- **Machine criteria:** 4 total — Stage 1–8: 1, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `dpiit_recognized` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8)
  - `incorporation_age_years` → stage9: Date of incorporation (`incorporation_date`, stage 9), Running since (`operating_since`, stage 4) (Needs a Stage 9 detail)
  - `government_support_received_inr` → bank (The bank or department will check: government support received (₹))
  - `indian_promoter_shareholding_percent` → bank (Indian promoters hold the required share of the business)

#### Uttar Poorva Transformative Industrialization Scheme (UNNATI), 2024 (`uttar-poorva-transformative-industrialization-scheme`) — active, central, arunachal_pradesh, assam, manipur, meghalaya, mizoram, nagaland, sikkim, tripura, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Unit located in one of the eight North-Eastern states (Arunachal Pradesh, Assam, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura) and GST-registered there; Minimum investment: Rs 1 crore in plant & machinery (manufacturing), Rs 50 lakh in building/durable assets (services), Rs 50 lakh for micro industries (both sectors); New unit (registered on/after 09.03.2024, commercial production/operation within 4 years of registration) or substantial expansion (additional investment ≥25% of existing investment); Product/service not on the scheme negative/positive lists; not formed by splitting, reconstruction, relocation or reopening of an existing unit
- **Exclusions:** Units manufacturing products on the Negative List (Annexure I); services outside the Positive List (Annexure II); Units with more than 50% government stake/shareholding; Same incentives on the same investment cannot be claimed under another Government of India scheme
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `gst_registered` → stage18: Has GST registration (`gst_registered`, stage 8)
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)

### Department for Promotion of Industry and Internal Trade - Startup India

#### Credit Guarantee Scheme for Startups (`credit-guarantee-scheme-for-startups`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: tech_lite

- **Conditions:** the startup must be recognized by DPIIT as per Gazette notifications issued from time to time; the startup must not be in default to a lending or investing institution; the startup must not be classified as an NPA under applicable RBI guidance; eligibility must be certified by the Member Institution for guarantee cover
- **Exclusions:** the guarantee is not direct cash to the startup; the trustee does not receive a direct borrower application for guarantee cover; lender appraisal, facility sanction, fees, claims and guarantee conditions remain separate requirements
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `dpiit_recognized` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8)
  - `lending_default` → stage18: Overdue loan (`existing_loan_overdue`, stage 8)
  - `npa_classification` → bank (Your loan accounts are not classified as NPA)
  - `member_institution_certifies_eligibility` → bank (The bank or department will check: member institution certifies eligibility)

#### Startup India Fund of Funds 2.0 (`startup-india-fund-of-funds-2`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** A startup can only access the scheme indirectly through a selected AIF and must satisfy that AIF's mandate and diligence.; An AIF route requires Category I or Category II status and SEBI registration.
- **Exclusions:** the Government corpus is not a direct grant, subsidy or individual startup entitlement; the startup must separately satisfy the selected AIF investment mandate, diligence and commercial terms; the selected-AIF list, proposal windows and startup-facing access route require current review
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `applicant_role` → bank (The bank or department will check: applicant role)
  - `dpiit_recognized` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8)
  - `selected_scheme_aif_available` → bank (The bank or department will check: selected scheme aif)
  - `aif_category` → bank (The bank or department will check: aif category)
  - `sebi_registered` → bank (The bank or department will check: sebi registered)

#### Startup India Investor Connect (`startup-india-investor-connect`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the startup must complete the current Startup India/BHASKAR profile or other portal onboarding required for access; investor participation and screening are controlled by the platform and participating investors
- **Exclusions:** the platform does not guarantee an investor response, pitch invitation, investment, valuation or funding; investor due diligence and commercial negotiation remain separate from platform participation; current profile, visibility, data-sharing and participating-investor conditions must be confirmed from the live portal
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `applicant_role` → bank (The bank or department will check: applicant role)
  - `startup_profile_complete` → bank (The bank or department will check: startup profile)
  - `investor_data_sharing_consent` → bank (The bank or department will check: investor data sharing consent)

#### Startup India MAARG Mentorship (`startup-india-maarg-mentorship`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** startup must complete the current Startup India or MAARG onboarding route; mentor matching depends on the current platform profile, stated needs and available mentors; the startup must follow platform communication, consent and conduct terms; a mentor match or session is not guaranteed
- **Exclusions:** cash-grant or loan claims; guaranteed mentor, investment, customer, regulatory or commercial outcome
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `mentorship_intent` → bank (The bank or department will check: mentorship intent)
  - `startup_profile_ready` → bank (The bank or department will check: startup profile)
  - `maarg_route_available` → bank (The bank or department will check: maarg route)

### Department of Agricultural Research and Education (DARE)

#### RKVY-RAFTAAR NAVODAYA Agripreneurship Orientation (`pm-rkvy-raftaar-navodaya-agripreneurship-orientation`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: agri

- **Conditions:** applicant must propose one innovative technology, service, business-platform or business-model idea that improves agriculture or an allied sector; applicant must intend to pursue the entrepreneurial activity and follow the participating R-ABI programme; pre-seed incubatees must have market fit, proof of concept or prototype evidence before funds are recommended and the MoU is signed; before release of funds, the incubatee must satisfy the applicable current startup-definition and R-ABI conditions; selection is made by the R-ABI incubation or selection committee and is not automatic from submission
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `innovative_agriculture_or_allied_idea_verified` → bank (The bank or department will check: innovative agriculture or allied idea)
  - `participating_r_abi_current_route_verified` → bank (The bank or department will check: participating r abi current route)
  - `applicant_and_startup_conditions_verified` → bank (The bank or department will check: applicant and startup conditions)
  - `current_cohort_window_verified` → bank (The bank or department will check: current cohort window)

#### RKVY-RAFTAAR SAMRIDDHI Startup Agribusiness Incubation (`pm-rkvy-raftaar-samriddhi-startup-incubation`) — paused, central, India, checked 2026-09-09 (STALE (91d)), packs: agri

- **Conditions:** the applicant must be a registered legal entity in India; the applicant must meet the current Indian start-up definition referenced by the programme; the product, service, business process or model must be an innovative agriculture/allied solution with an MVP ready for commercialisation; the start-up must be admitted to or supported by the relevant R-ABI and satisfy the incubation committee’s performance evaluation; a start-up supported once is not eligible for a subsequent round of seed support through any R-ABI under the stated programme condition
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `registered_indian_legal_entity_verified` → bank (The bank or department will check: registered indian legal entity)
  - `dpiit_startup_definition_verified` → bank (The bank or department will check: dpiit startup definition)
  - `mvp_ready_for_commercialisation_verified` → bank (The bank or department will check: mvp ready for commercialisation)
  - `participating_r_abi_current_route_verified` → bank (The bank or department will check: participating r abi current route)
  - `current_cohort_window_verified` → bank (The bank or department will check: current cohort window)

### Department of Agriculture and Cooperation, Government of India

#### National Agriculture Market (e-NAM) (`national-agriculture-market-enam`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmers selling produce through e-NAM-linked APMC mandis (registration with the mandi); Traders holding a valid trade licence for the mandi/state as applicable
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `mandi_registration_verified` → bank (The bank or department will check: registration/trading licence with an e-NAM APMC mandi or farmer registration)

### Department of Agriculture and Farmers Welfare

#### Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) (`pm-kisan`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** All landholding farmers' families with cultivable land holding in their names (as on the notified cut-off)
- **Exclusions:** Institutional landholders and farmer families with members in higher economic status categories (income-tax payers, constitutional post holders, government employees (excluding MTS/Group D/multi-tasking staff), professionals such as doctors/engineers/lawyers/chartered accountants, and pensioners drawing more than Rs 10,000/month) as per PM-KISAN guidelines
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Pradhan Mantri Fasal Bima Yojana (PMFBY) (`pmfby`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** All farmers including tenant farmers and sharecroppers growing notified crops in notified areas, with an insurable interest in the crop; Valid/authenticated land ownership certificate or land tenure agreement; apply within the prescribed window (usually within 2 weeks of sowing-season start)
- **Exclusions:** Crop losses in non-notified areas and losses outside the crop cycle generally not covered; no duplicate compensation for the same loss
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### Department of Agriculture and Farmers Welfare - Agriculture Infrastructure Fund

#### Agriculture Infrastructure Fund (AIF) (`agriculture-infrastructure-fund`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: agri

- **Conditions:** project must fit eligible post-harvest management infrastructure or viable farming asset categories; loan must be sanctioned through a participating eligible lending institution; each project location must have a separate LGD code where the guideline requires it; a private-sector farmer, agri-entrepreneur or startup is subject to the stated project-count and location conditions; current scheme guidelines and amendments govern project and entity eligibility
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `project_category_in_aif_guidelines` → bank (The bank or department will check: project category in aif guidelines)
  - `eligible_lending_institution_available` → bank (The bank or department will check: eligible lending institution)

### Department of Agriculture and Farmers Welfare, Government of India

#### Agri-Clinics and Agri-Business Centres Scheme (`agri-clinics-agri-business-centres`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Age between 18 and 60 years; Graduates, post-graduates or diploma holders in agriculture and allied subjects from recognised agricultural universities/institutions; Project to set up an agri-clinic or agri-business centre
- **Exclusions:** Retired employees getting pensionary benefits are not eligible for subsidy (they may still train and establish self-financed projects)
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `agri_qualification_verified` → bank (The bank or department will check: agriculture or allied qualification with a recognised institution (MANAGE nodal training institute))
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)

### Department of Agriculture, Animal Husbandry and Co-operative, Government of Jharkhand

#### Kisan Samriddhi Yojana, Jharkhand (`kisan-samriddhi-yojana-jharkhand`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer, self-help group, cooperative or farmer producer organisation registered in Jharkhand (registered office in Jharkhand for groups); Age 18 years or above; Aadhaar with linked mobile number; Owns or has access to land near a water source; Only one member per family is eligible
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `aadhaar_mobile_linked` → stage18: Aadhaar linked to own mobile (`aadhaar_mobile_linked`, stage 8)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### Department of Animal Husbandry and Dairying - AHIDF

#### Animal Husbandry Infrastructure Development Fund (AHIDF) (`animal-husbandry-infrastructure-development-fund-ahidf`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: livestock_fisheries, food

- **Conditions:** viable eligible project; scheduled-bank or eligible lender appraisal; beneficiary contribution varies by entity category; current AHIDF continuation and portal operation must be confirmed
- **Exclusions:** working capital loan; recurring expenditure; land purchase, lease or hiring; old machinery where excluded; personal-use vehicle
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `viable_project_ready` → bank (The bank or department will check: viable project)
  - `lender_appraisal_ready` → bank (The bank or department will check: lender appraisal)

### Department of Animal Husbandry and Dairying - National Livestock Mission

#### National Livestock Mission (NLM) - Entrepreneurship Development (`national-livestock-mission-entrepreneurship-development`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: livestock_fisheries

- **Conditions:** Individuals, SHGs, FPOs, farmer cooperatives, JLGs and Section 8 companies; Poultry: parent farm, rural hatchery or mother unit with at least 1,000 parent layers; Sheep and goat: breeding unit with at least 500 females and 25 males; Piggery: breeder farm with at least 100 sows and 25 boars; Subsidy released in two instalments through SIDBI after 25% of the infrastructure cost is spent and verified
- **Exclusions:** working capital; land purchase or lease; personal vehicle; office accommodation where excluded by the component
- **Machine criteria:** 9 total — Stage 1–8: 1, Stage 9: 6, never-asked: 0, bank checks: 2, unmapped: 0.
  - `nlm_component_eligible` → bank (The bank or department will check: nlm component)
  - `project_appraisal_ready` → bank (The bank or department will check: project appraisal)
  - `project_sector` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `poultry_unit_type` → stage9: Type of poultry unit (`poultry_unit_type`, stage 9) (Needs a Stage 9 detail)
  - `poultry_bird_count` → stage9: Number of birds (`poultry_bird_count`, stage 9) (Needs a Stage 9 detail)
  - `small_ruminant_females` → stage9: Breeding female goats or sheep (`small_ruminant_females`, stage 9) (Needs a Stage 9 detail)
  - `small_ruminant_males` → stage9: Breeding male goats or sheep (`small_ruminant_males`, stage 9) (Needs a Stage 9 detail)
  - `sow_count` → stage9: Breeding sows (`sow_count`, stage 9) (Needs a Stage 9 detail)
  - `boar_count` → stage9: Breeding boars (`boar_count`, stage 9) (Needs a Stage 9 detail)

### Department of Chemicals and Petrochemicals

#### Chemicals Promotion and Development Scheme (`chemicals-promotion-development-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant organization must satisfy the registration, governance and financial conditions in the current guidelines; proposal must promote or develop the chemicals and petrochemicals sector and fit an eligible CPDS activity; audited accounts, activity plan, budget, outputs and utilization evidence must be provided as required; activities and assistance are subject to official approval, sanction and grant conditions; participating companies may benefit indirectly through an approved association activity but are not automatically grant recipients
- **Exclusions:** individual businesses applying for a direct CPDS subsidy without an eligible association route; activities outside the approved sector-promotion and development scope; claims that participation guarantees procurement, finance, sales or reimbursement; proposals without the required governance, financial, activity and utilization evidence
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_registered_sector_association` → bank (The bank or department will check: is registered sector association)
  - `chemical_sector_development_activity_identified` → bank (The bank or department will check: chemical sector development activity)
  - `association_proposal_evidence_ready` → bank (The bank or department will check: association proposal evidence)

### Department of Commerce - Export Promotion Mission

#### Export Promotion Mission (Niryat Protsahan and Niryat Disha) (`export-promotion-mission-niryat-protsahan-niryat-disha`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** current Niryat Protsahan or Niryat Disha route must be available; IEC and export documentation requirements apply where relevant; sub-scheme and lender-specific conditions apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `export_intent_or_existing_export_activity` → stage9: Will sell outside India (`exports`, stage 9) (Needs a Stage 9 detail)
  - `iec_or_applicable_export_registration_available` → bank (The bank or department will check: iec or applicable export registration)
  - `current_epm_route_verified` → bank (The bank or department will check: current epm route)

### Department of Commerce - Market Access Initiative

#### Market Access Initiative (MAI) (`market-access-initiative-mai`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the cited guidelines describe an agency-led proposal route; direct individual or business entitlement must not be assumed; current Department of Commerce approval and project conditions apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_export_promotion_agency` → bank (The bank or department will check: eligible export promotion agency)
  - `mai_project_proposal_available` → bank (The bank or department will check: mai project proposal)
  - `current_mai_route_verified` → bank (The bank or department will check: current mai route)

### Department of Commerce - RoDTEP

#### Remission of Duties and Taxes on Exported Products (RoDTEP) (`remission-of-duties-and-taxes-on-exported-products-rodtep`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** export product and tariff line must be covered by the current notified rates; rebate is not available for duties or taxes already exempted, remitted or credited; shipping, customs and DGFT documentation conditions apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `export_transaction_identified` → bank (The bank or department will check: export transaction)
  - `current_rodtep_tariff_line_covered` → bank (The bank or department will check: current rodtep tariff line covered)
  - `same_duty_or_tax_not_already_remitted` → bank (The bank or department will check: same duty or tax not already remitted)

### Department of Commerce - Special Economic Zones

#### Special Economic Zone Unit Approval and Authorized-Operations Benefits (`commerce-special-economic-zone-unit-approval-and-authorized-operations`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant must propose an authorized operation in an available/notified SEZ; the unit must obtain the applicable Development Commissioner/Approval Committee approval and Letter of Approval; the unit must achieve positive Net Foreign Exchange cumulatively over the prescribed five-year period from commencement of production; duty-free imports/domestic procurement apply to authorized operations and require current customs/SEZ documentation; supplies to SEZ units or developers require the current zero-rated IGST route and supporting evidence; state-level approvals, levies, land/lease terms and sector restrictions remain separately applicable
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `applicant_proposes_authorized_operation_in_notified_sez` → bank (The bank or department will check: applicant proposes authorized operation in notified sez)
  - `entity_and_iec_pan_details_ready` → bank (The bank or department will check: entity and iec pan details)
  - `positive_nfe_plan_feasible` → bank (The bank or department will check: positive nfe plan)
  - `current_sez_rules_and_igst_customs_route_verified` → bank (The bank or department will check: current sez rules and igst customs route)

### Department of Commerce - Trade Infrastructure for Export Scheme

#### Trade Infrastructure for Export Scheme (TIES) (`trade-infrastructure-for-export-scheme-ties`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the implementing agency must own the facility and be responsible for operation and maintenance; the project must establish overwhelming export linkage and address a documented infrastructure gap; the agency must prepare a DPR, obtain statutory approvals and use transparent competitive procurement; land must be available and unencumbered and the project must not receive duplicate support under another sector-specific Central scheme
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_ties_implementing_agency` → bank (The bank or department will check: eligible ties implementing agency)
  - `overwhelming_export_linkage_verified` → bank (The bank or department will check: overwhelming export linkage)
  - `dpr_finance_land_and_statutory_documents_ready` → bank (The bank or department will check: dpr finance land and statutory documents)

### Department of Consumer Affairs - Legal Metrology

#### Legal Metrology Importer Registration for Weights and Measures (Section 19) (`legal-metrology-importer-registration-weights-measures-section-19`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the business imports weights or measures or a covered weighing/measuring instrument; the instrument and intended use fit the current Legal Metrology rules and approvals; importer, product, manufacturer, country-of-origin and technical documents are available; State/UT enforcement, customs, model approval and product-specific requirements may also apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `imports_weights_or_measures` → bank (The bank or department will check: imports weights or measures)
  - `section_19_route_applicable` → bank (The bank or department will check: section 19 route applicable)
  - `importer_and_instrument_documents_ready` → bank (The bank or department will check: importer and instrument documents)

#### Legal Metrology Model Approval for Weights and Measures (Section 22) (`legal-metrology-model-approval-weights-measures-section-22`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the instrument model is within the current model-approval scope; the applicant supplies drawings, specifications, test and manufacturer/importer evidence required by the current route; testing, verification, OIML or State/UT obligations are checked for the model and intended market; the current rules and any 2025/2026 amendments are reconciled before filing
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `covered_weights_or_measures_model` → bank (The bank or department will check: covered weights or measures model)
  - `section_22_route_applicable` → bank (The bank or department will check: section 22 route applicable)
  - `model_technical_evidence_ready` → bank (The bank or department will check: model technical evidence)

#### Legal Metrology Packaged Commodities Registration (Rule 27) (`legal-metrology-packaged-commodities-registration-rule-27`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food

- **Conditions:** the business manufactures, packs or imports a commodity falling within the current Rule 27 route; the applicant provides the entity, premises, commodity, label and responsible-person information required by the current portal and applicable rules; product declarations, MRP/unit-sale-price/quantity and other packaged-commodity requirements must be checked separately; State/UT enforcement and any product-specific rules may add requirements
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `manufactures_packs_or_imports_packaged_commodity` → stage9: Will sell packed and labelled goods (`sells_packaged`, stage 9) (Needs a Stage 9 detail)
  - `rule_27_route_applicable` → bank (The bank or department will check: rule 27 route applicable)
  - `packaged_commodity_documents_ready` → bank (The bank or department will check: packaged commodity documents)

### Department of Defence Production (DDP)

#### Scheme for Promotion of MSMEs in Defence (`scheme-for-promotion-of-msmes-in-defence`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** organiser must fit an eligible agency category or be recommended through the current DDP route; event proposal must show catchment area, expected MSME participation, target defence items/equipment and regional or infrastructure potential; event must be relevant to defence procurement, Make in India, vendor development, innovation, exports or related approved themes; individual MSMEs are intended beneficiaries/participants unless they separately qualify as an eligible event organiser
- **Exclusions:** this is not a universal cash grant for every MSME; national/state sponsorship ceilings apply per approved event, not per participating MSME; approval, event dates, venue, co-hosts and support are subject to DDP/Empowered Committee review; the FY 2026-27 proposal form does not itself prove an open application window
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_organiser_or_participant_route_verified` → bank (The bank or department will check: eligible organiser or participant route)
  - `current_ddp_event_route_verified` → bank (The bank or department will check: current ddp event route)
  - `event_or_defence_market_access_fit_verified` → bank (The bank or department will check: event or defence market access fit)

### Department of Financial Services

#### Kisan Credit Card for animal husbandry and fisheries (`kisan-credit-card-animal-husbandry-fisheries`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: livestock_fisheries, agri

- **Conditions:** Farmers, tenant farmers and groups engaged in animal husbandry or fisheries; Apply at a bank branch
- **Machine criteria:** 2 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `existing_loan_overdue` → stage18: Overdue loan (`existing_loan_overdue`, stage 8)

#### Pradhan Mantri MUDRA Yojana (`pradhan-mantri-mudra-yojana`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** applicant must have a business plan for a non-farm income-generating activity
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `country` → stage18: State (`state`, stage 3) (Derived from state)
  - `business_plan_present` → bank (The bank or department will check: business plan present)
  - `activity` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)

### Department of Financial Services - Stand Up India

#### Stand Up India Scheme (`stand-up-india-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** greenfield enterprise; borrower must not be in default to a bank or financial institution; for non-individuals, at least 51% shareholding and controlling stake must be held by an SC/ST or woman entrepreneur
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `founder_category` → stage18: Gender (`gender`, stage 1), Social category (`social_category`, stage 1) (Derived from gender, social_category)
  - `is_greenfield` → stage18: Kind of project (`project_kind`, stage 4), Business stage (`stage`, stage 4) (Derived from project_kind, stage)
  - `bank_default` → stage18: Overdue loan (`existing_loan_overdue`, stage 8)

### Department of Fisheries - PM-MKSSY

#### Pradhan Mantri Matsya Kisan Samridhi Sah-Yojana (PM-MKSSY) (`pradhan-mantri-matsya-kisan-samridhi-sah-yojana`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: livestock_fisheries

- **Conditions:** the applicant is directly engaged in the fisheries or aquaculture value chain or is an eligible fisheries micro or small enterprise; the applicant registers as an individual or organisation on the National Fisheries Digital Platform through self-registration or assisted CSC registration; the requested component is available under current PM-MKSSY operational guidance and the applicant meets its component-specific verification and performance conditions; performance-grant applicants make the qualifying investment first and claim after the required post-verification and monitoring
- **Exclusions:** the scheme outlay is not an applicant entitlement and performance-grant amounts are not inferred without the component guideline; no upfront subsidy is assumed for projects supported after post-verification; prior infrastructure may be excluded from project requirements; projects in or around conservation areas, wetlands or other negative-list locations may be excluded; working-capital access, insurance purchase and performance grants are separate benefit buckets and must not be added together; State/UT fisheries, environmental, labour, food-safety, coastal, aquaculture and local permissions may remain necessary
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `fisheries_value_chain_activity` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `nfdp_registration_completed` → bank (The bank or department will check: nfdp registration)
  - `pm_mkssy_component_identified` → bank (The bank or department will check: pm mkssy component)

### Department of Fisheries - PMMSY

#### Pradhan Mantri Matsya Sampada Yojana (PMMSY): beneficiary-oriented projects (`pmmsy-beneficiary-oriented-subsidy`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: livestock_fisheries

- **Conditions:** Fish farmers, fishers and entrepreneurs with an approved fisheries project; Pond or land ownership or a registered lease for pond-based projects; Apply through the State Fisheries Department
- **Machine criteria:** 2 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `land_or_pond_status` → stage18: Land or pond papers (`land_or_pond_status`, stage 7)

### Department of Forest, Environment and Climate Change, Government of Jharkhand

#### Mukhyamantri Jan-Van Scheme, Jharkhand (`mukhyamantri-jan-van-scheme-jharkhand`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer/landowner with verifiable land records, minimum 0.5 acre and maximum 50 acres (individual or joint farmers)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### Department of MSME and Export Promotion, Government of Uttar Pradesh

#### Mukhyamantri Yuva Udyami Vikas Abhiyan (CM-YUVA), Uttar Pradesh (`cm-yuva-uttar-pradesh`) — active, state, uttar_pradesh, checked 2026-12-09 (fresh (0d)), packs: food, manufacturing, services_retail

- **Conditions:** Resident of Uttar Pradesh; Aged 21 to 40; Class 8 pass, or a certified training, diploma or degree; Manufacturing, service or trade units
- **Exclusions:** Anyone availing another central or state loan-subsidy scheme
- **Machine criteria:** 7 total — Stage 1–8: 7, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `training_certificate` → stage18: Has a training / EDP certificate (`training_certificate`, stage 8)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `prior_schemes` → stage18: Schemes taken before (`prior_schemes`, stage 1)

#### ODOP Financial Assistance (Margin Money) Scheme, Uttar Pradesh (`odop-margin-money-uttar-pradesh`) — active, state, uttar_pradesh, checked 2026-12-09 (fresh (0d)), packs: food, agri, manufacturing

- **Conditions:** Unit must make the ODOP product identified for its own district (for example woodcraft in Saharanpur); No minimum education is required; Industry, service and business sectors are covered
- **Exclusions:** Products that are not the district's identified ODOP product
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 1, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `matches_district_odop` → stage9: Product is the district's ODOP product (`matches_district_odop`, stage 9) (Needs a Stage 9 detail)

### Department of Pharmaceuticals

#### PRIP Component A - NIPER Centres of Excellence (`prip-component-a-niper-centres-of-excellence`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the proposal is within a NIPER Centre of Excellence or an eligible approved collaboration route; the work fits an identified PRIP priority area and approved CoE programme; the project has research, infrastructure, collaboration, milestones and reporting evidence; a private company or startup participates only through the approved collaboration/partner route
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `relevant_prip_niper_coe_identified` → bank (The bank or department will check: relevant prip niper coe)
  - `priority_area_research_project_identified` → bank (The bank or department will check: priority area research project)
  - `approved_collaboration_route_confirmed` → bank (The bank or department will check: approved collaboration route)

#### PRIP Component B - Industry, Startup and MSME Pharma-MedTech R&D Projects (`prip-component-b-industry-startup-rd-projects`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the project fits a PRIP priority area: new medicines, complex generics/biosimilars, precision medicine, medical devices, orphan drugs or antimicrobial resistance; the applicant and project satisfy the current early-stage or later-stage TRL route; the applicant can meet co-funding and financial-closure conditions where applicable; the proposal has milestones within the scheme period even if the longer R&D journey extends beyond it; the application is submitted through the official PRIP portal and any academic collaboration is documented
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_prip_priority_area_identified` → bank (The bank or department will check: eligible prip priority area)
  - `trl_stage_and_route_confirmed` → bank (The bank or department will check: trl stage and route)
  - `official_prip_portal_application_route_confirmed` → bank (The bank or department will check: official prip portal application route)
  - `cofunding_or_financial_closure_plan_ready` → bank (The bank or department will check: cofunding or financial closure plan)

#### Production Linked Incentive Scheme for Bulk Drugs (KSMs, DIs and APIs) (`production-linked-incentive-bulk-drugs-ksm-di-api`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is a manufacturer registered in India; the proposed product is one of the 41 eligible KSM, DI or API products in the controlling Gazette/guidelines and amendments; the project is a greenfield project and satisfies the applicable target-segment investment threshold; the applicant meets the applicable production, domestic-sales, commercial-operation and reporting conditions before claiming incentive; the applicant follows the official application, selection, bank-guarantee, claim and verification route; the current selected-applicant and claim status is confirmed from the Department or designated implementing route
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `is_registered_indian_manufacturer` → bank (The bank or department will check: is registered indian manufacturer)
  - `eligible_bulk_drug_product_identified` → bank (The bank or department will check: eligible bulk drug product)
  - `greenfield_project_confirmed` → bank (The bank or department will check: greenfield project)
  - `target_segment_investment_threshold_met` → bank (The bank or department will check: target segment investment threshold)
  - `current_application_or_claim_route_confirmed` → bank (The bank or department will check: current application or claim route)

#### Production Linked Incentive Scheme for Promoting Domestic Manufacturing of Medical Devices (`production-linked-incentive-medical-devices`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is a company registered in India and proposes to manufacture covered goods; the product falls within one of the four target segments: cancer care/radiotherapy, radiology/imaging and nuclear imaging, anaesthetics/cardio-respiratory including renal care, or implants including implantable electronic devices; the project is greenfield and satisfies the applicable investment and sales conditions; the applicant is selected/approved under the scheme and follows the PMA and Department route; medical-device regulatory, quality, manufacturing, audit and claim evidence is available; the current claim or selected-participant status is confirmed before any recommendation is shown as actionable
- **Machine criteria:** 4 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_registered_indian_company` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `eligible_medical_device_target_segment_identified` → bank (The bank or department will check: eligible medical device target segment)
  - `greenfield_project_confirmed` → bank (The bank or department will check: greenfield project)
  - `current_pma_or_claim_route_confirmed` → bank (The bank or department will check: current pma or claim route)

#### Production Linked Incentive Scheme for Pharmaceuticals (`production-linked-incentive-pharmaceuticals`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must be a manufacturer of eligible pharmaceutical goods registered in India; product must fall within an eligible target category and satisfy the applicable scheme definition; applicant group and baseline financial criteria must be demonstrated using the current guidelines; investment, production, sales and other performance conditions apply before any incentive is claimed; the official application, approval and claim process and any current implementing-agency route must be followed
- **Exclusions:** businesses that do not manufacture eligible target products; claims that scheme outlay is an individual applicant entitlement; applications or claims that ignore current guidelines, selection decisions, milestones or verification
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_registered_indian_manufacturer` → bank (The bank or department will check: is registered indian manufacturer)
  - `pharmaceutical_target_product_identified` → bank (The bank or department will check: pharmaceutical target product)
  - `scheme_evidence_ready` → bank (The bank or department will check: scheme evidence)

#### Promotion of Medical Device Parks (`promotion-of-medical-device-parks`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the proposer is a State Government and establishes or designates the eligible State Implementing Agency; the park is a contiguous designated area intended exclusively for medical-device manufacturing; the proposal provides common infrastructure facilities and a project plan, cost and implementation route; the proposal is selected and approved through the Department and Scheme Steering Committee route; the project can satisfy utilization, monitoring, procurement, completion and reporting requirements
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `medical_device_business_or_project_identified` → bank (The bank or department will check: medical device business or project)
  - `selected_medical_device_park_identified` → bank (The bank or department will check: selected medical device park)
  - `current_park_access_route_confirmed` → bank (The bank or department will check: current park access route)

#### SMDI - Capacity Building and Skill Development for Medical Devices (`smdi-capacity-building-skill-development-medical-devices`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the institution and course are eligible under current operational guidelines; the course has industry-relevant curriculum, faculty, facilities and outcome plan; short-term or diploma routes meet NCVET and current modification conditions where applicable; the proposal follows the current Department/PMA call and reporting route
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_medical_device_training_institution` → bank (The bank or department will check: eligible medical device training institution)
  - `eligible_course_and_industry_linkage_confirmed` → bank (The bank or department will check: eligible course and industry linkage)
  - `current_smdi_call_confirmed` → bank (The bank or department will check: current smdi call)

#### SMDI - Common Facilities for Medical Device Clusters (`smdi-common-facilities-medical-device-clusters`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the proposal serves an identified medical-device cluster or qualifying testing facility; the applicant is eligible under the current operational guidelines and call; the project has the required facility, equipment, cost, co-funding, technical and implementation evidence; the grant is used for eligible common or testing facilities and not ordinary company capex; the current Department/PMA call and proposal route is open or otherwise permits the action
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_medical_device_cluster_or_testing_entity` → bank (The bank or department will check: eligible medical device cluster or testing entity)
  - `common_or_testing_facility_identified` → bank (The bank or department will check: common or testing facility)
  - `current_smdi_call_confirmed` → bank (The bank or department will check: current smdi call)

#### SMDI - Marginal Investment Scheme for Reducing Import Dependence (`smdi-marginal-investment-reducing-import-dependence`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the applicant manufactures an eligible key component, raw material or accessory; the proposed investment reduces identified import dependence and fits the current product/technology list; the applicant satisfies the current project, investment, domestic-manufacturing and regulatory conditions; the proposal is submitted through the current Department/PMA call and is approved before subsidy claim
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_medical_device_component_or_accessory_identified` → bank (The bank or department will check: eligible medical device component or accessory)
  - `domestic_manufacturing_project_confirmed` → bank (The bank or department will check: domestic manufacturing project)
  - `current_smdi_call_confirmed` → bank (The bank or department will check: current smdi call)

#### SMDI - Medical Device Clinical Studies Support Scheme (`smdi-medical-device-clinical-studies-support`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the device and study are eligible under current clinical-studies guidelines; the applicant has the regulatory, ethics, site, protocol, investigator and safety arrangements required for the study; the study is an eligible animal study, clinical investigation or post-market follow-up; the proposal uses the current Department/PMA route and follows the 23 February 2026 modification
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_medical_device_study_identified` → bank (The bank or department will check: eligible medical device study)
  - `protocol_and_regulatory_readiness_confirmed` → bank (The bank or department will check: protocol and regulatory readiness)
  - `current_smdi_clinical_guideline_confirmed` → bank (The bank or department will check: current smdi clinical guideline)

#### SMDI - Medical Device Promotion Scheme (`smdi-medical-device-promotion-scheme`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the proposal supports medical-device industry promotion and fits an eligible activity; the applicant and event/study/database/mission plan meet the current guideline; the proposal is approved through the Department route and provides outputs, budget and reporting evidence
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_medical_device_promotion_body` → bank (The bank or department will check: eligible medical device promotion body)
  - `eligible_promotion_activity_identified` → bank (The bank or department will check: eligible promotion activity)
  - `current_smdi_call_confirmed` → bank (The bank or department will check: current smdi call)

### Department of Pharmaceuticals - RPTUAS

#### Revamped Pharmaceutical Technology Upgradation Assistance Scheme (RPTUAS) (`revamped-pharmaceutical-technology-upgradation-assistance-scheme`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** Existing pharmaceutical manufacturing unit with a proven operating track record; Average turnover for the preceding three years must be below INR 500 crore; Unit must be upgrading toward Revised Schedule M and/or WHO-GMP standards; Eligible expenditure must be incurred after 01 January 2024; Current scheme intake and shortlisted-applicant status must be confirmed from the Department/SIDBI route; CA-certified expenditure and the applicable regulatory certificate are required for staged claims
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `pharmaceutical_manufacturing_unit_verified` → bank (The bank or department will check: pharmaceutical manufacturing unit)
  - `preceding_three_year_average_turnover_inr` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `eligible_investment_after_2024_01_01_verified` → bank (The bank or department will check: eligible investment after 2024 01 01)
  - `schedule_m_or_who_gmp_upgrade_scope_verified` → bank (The bank or department will check: schedule m or who gmp upgrade scope)
  - `current_rptuas_intake_verified` → bank (The bank or department will check: current rptuas intake)

### Department of Posts - India Post Franchise Scheme

#### India Post Franchise Outlet (`india-post-franchise-outlet`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must be an individual or eligible local shop, institution, organization or other entity able to manage and market the service range; individual applicant must be above 18 years with no upper age limit; individual applicant must be at least 8th-class pass under the scheme document; suitable and accessible premises must be available and maintained with approved signage; applicant must be willing to invest, provide operating hours, business plan, local reference and proposed service/marketing details; family members of serving postal employees are excluded from taking the franchise in the same Division; selection is by the concerned Postal Divisional authority and requires a Department agreement; minimum security deposit is ₹5,000 in NSC form, with the actual amount based on expected daily transactions
- **Machine criteria:** 6 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `applicant_or_entity_form_eligible` → bank (The bank or department will check: applicant or entity form)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `premises_and_location_verified` → bank (The bank or department will check: premises and location)
  - `postal_division_route_available` → bank (The bank or department will check: postal division route)
  - `serving_postal_employee_family_same_division` → bank (No serving postal employee in your family in the same postal division)
  - `security_deposit_inr` → bank (The bank or department will check: security deposit (₹))

#### India Post Postal Agent (`india-post-postal-agent`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant may be an individual or eligible local shop, institution, organization or other entity; individual applicant must be above 18 years with no upper age limit; no prescribed educational qualification is stated for postal agents; proper premises/shop/outlet must be available with adequate stamps and stationery and approved signage; family members of serving postal employees are excluded from taking a postal-agent route in the same Division; selection is by the concerned Divisional Head on receipt of the prescribed application; postal agents do not sign a Memorandum of Agreement and do not provide a security deposit under the scheme document
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `applicant_or_entity_form_eligible` → bank (The bank or department will check: applicant or entity form)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `premises_and_stock_route_verified` → bank (The bank or department will check: premises and stock route)
  - `postal_division_route_available` → bank (The bank or department will check: postal division route)
  - `serving_postal_employee_family_same_division` → bank (No serving postal employee in your family in the same postal division)

### Department of Science and Technology (DST)

#### NIDHI Entrepreneur-in-Residence (EIR) Fellowship (`dst-nidhi-entrepreneur-in-residence-fellowship`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must be an Indian citizen; applicant must meet the formal education or equivalent education-plus-work-experience condition in the current guideline; applicant must propose one promising technology business idea and be committed to exploring it full time; applicant must be admitted to or registered in the pre-incubation/incubation programme of a selected NIDHI-EIR TBI for the support period; support cannot be treated as concurrent with another remuneration or fellowship and the applicant must disclose material prior company ownership or support; selection is made by the selected TBI under the current NIDHI-EIR process
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `indian_citizenship_verified` → bank (Indian citizenship)
  - `education_or_experience_criteria_verified` → bank (The bank or department will check: education or experience criteria)
  - `technology_business_idea_verified` → bank (The bank or department will check: technology business idea)
  - `selected_nidhi_eir_tbi_route_verified` → bank (The bank or department will check: selected nidhi eir tbi route)
  - `full_time_and_no_concurrent_fellowship_verified` → bank (The bank or department will check: full time and no concurrent fellowship)

### Department of Science and Technology - NIDHI

#### NIDHI Centres of Excellence (NIDHI-CoE) (`dst-nidhi-centres-of-excellence`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** institutional applicants use the DST e-PMS route when a relevant call is open; startups and innovators apply to one of the supported CoEs through periodic calls; CoE support includes incubation, product/prototype, validation, IP, mentoring and acceleration access
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `technology_or_knowledge_based_startup_or_innovator` → stage9: What you will do (`activity_codes`, stage 2), Builds a new or improved product or process (`has_innovative_product`, stage 9) (Needs a Stage 9 detail)
  - `coe_or_supported_incubator_route_verified` → bank (The bank or department will check: coe or supported incubator route)
  - `current_coe_call_open_or_route_verified` → bank (The bank or department will check: current coe call open or route)

#### NIDHI Seed Support Program (NIDHI-SSP) (`dst-nidhi-seed-support-program`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** startup route is through a listed NIDHI Seed Supported TBI or incubator; the relevant TBI must have a current call or verified intake route; support is assessed by the intermediary under its call and process; incubator-level support and startup-level support are separate value buckets
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `technology_or_knowledge_based_startup_or_innovator` → stage9: What you will do (`activity_codes`, stage 2), Builds a new or improved product or process (`has_innovative_product`, stage 9) (Needs a Stage 9 detail)
  - `listed_nidhi_seed_supported_tbi_route_verified` → bank (The bank or department will check: listed nidhi seed supported tbi route)
  - `current_tbi_call_open_or_route_verified` → bank (The bank or department will check: current tbi call open or route)

### Department of Science and Technology - NIDHI PRAYAS

#### NIDHI PRAYAS 2.0 (`nidhi-prayas-2-0`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** application is through a PRAYAS Centre or Advance PRAYAS Centre; current centre-specific intake conditions apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `technology_innovation_identified` → bank (The bank or department will check: technology innovation)
  - `prototype_or_poc_need` → bank (The bank or department will check: prototype or poc need)
  - `current_prayas_centre_route_available` → bank (The bank or department will check: current prayas centre route)

### Department of Science and Technology - National Quantum Mission

#### National Quantum Mission Startup Support (`national-quantum-mission-startup-support`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the startup should be DPIIT-registered at the time of application, or complete registration before release of funds under the guideline; the business idea should have market fit, viable commercialisation and scope to scale; technology must be core to the product, service, business model, distribution model or methodology used to solve the target problem; the holding company must be registered in India, IP must reside in India and the company must be majority owned in India; Indian promoters must hold at least 51% shareholding under the applicable Companies Act and SEBI rules; the proposal must fit a current NQM hub vertical, call, problem statement or open challenge and pass hub evaluation, diligence, Board/IEMC and agreement conditions
- **Exclusions:** NQM support is not a guaranteed grant, loan, subsidy or automatic entitlement; financial support, equity, CCPS, incubation fee, valuation, dilution, milestones, tranches, reporting, facility charges and follow-on capital are route- and agreement-controlled; a startup should apply to only one of the four NQM hubs for the applicable support route; historical I-HUB QTF calls and hub pages do not prove a current open deadline; Quantum relevance, DPIIT recognition, Indian ownership and IP, and the current hub intake are checked before selection.
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `dpiit_recognized` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8)
  - `indian_company_and_ip_verified` → bank (The bank or department will check: indian company and ip)
  - `quantum_technology_fit_verified` → bank (The bank or department will check: quantum technology fit)
  - `current_nqm_hub_call_verified` → bank (The bank or department will check: current nqm hub call)
  - `application_submitted_to_only_one_hub` → bank (The bank or department will check: application submitted to only one hub)

### Department of Science and Technology - Technology Business Incubator

#### DST Technology Business Incubator (TBI) (`dst-technology-business-incubator`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** host institute must have adequate incubation expertise and infrastructure; a non-academic host should have a clear Indian legal purpose related to research, innovation and entrepreneurship; the host institution should generally be in existence for at least three years, subject to the stated government-entity exception
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_incubator_host` → bank (The bank or department will check: eligible incubator host)
  - `incubator_proposal_route_open` → bank (The bank or department will check: incubator proposal route open)

### Department of Scientific and Industrial Research

#### DSIR PRISM Innovation Support for Individuals, Start-ups and MSMEs (`dsir-prism-innovation-support`) — closed, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** individual/start-up applicants must satisfy the applicable PRISM innovation and technology criteria; Phase-II applicants must have completed PRISM Phase-I or demonstrated proof of concept with another Government institution/agency where required; MSME-cluster technology proposals must be initiated by an eligible institution or laboratory in consultation/collaboration with an MSME cluster; proposal must fit the applicable focus areas, stage, cost and evaluation route; technical, financial, IP, milestone and commercialization evidence must be provided
- **Exclusions:** ordinary business expansion without a qualifying innovation or technology-development proposal; claims that a guideline or proposal submission guarantees a grant; MSME-cluster proposals without the required institutional or cluster collaboration; applications relying on the earlier scheme after its reported end date without a current call or successor confirmation
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_individual_startup_msme_or_eligible_rd_institution` → bank (The bank or department will check: is individual startup msme or eligible rd institution)
  - `qualifying_technology_innovation_identified` → bank (The bank or department will check: qualifying technology innovation)
  - `prism_track_evidence_ready` → bank (The bank or department will check: prism track evidence)

### Department of Social Justice and Empowerment

#### Pradhan Mantri Dakshta Aur Kushalta Sampann Hitgrahi (PM-DAKSH) (`pm-daksh`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Age 18–45 years; Indian national with Aadhaar and Aadhaar-linked bank account; register on Skill India Digital Hub; Belongs to SC (no income limit), OBC/EWS (annual family income below Rs 3 lakh), DNT (no income limit), or Safai Mitra including waste pickers and dependants (no income limit)
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `aadhaar_mobile_linked` → stage18: Aadhaar linked to own mobile (`aadhaar_mobile_linked`, stage 8)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### Department of Social Justice and Empowerment (VCF-SC / IFCI Venture Capital Funds)

#### Ambedkar Social Innovation and Incubation Mission (ASIIM) (`asiim-ambedkar-social-innovation-incubation-mission`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** SC/SC-Divyang youth identified for incubation by a TBI/AIC/STPI/other government-supported incubator, a reputed private TBI, or Smart India Hackathon awardees, with an innovative idea focused on socio-economic development
- **Exclusions:** Investments in RBI negative-sector activities
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `asiim_tbi_identified_verified` → bank (The bank or department will check: identification for incubation by a Technology Business Incubator / Atal Incubation Centre / STPI or reputed private TBI, or Smart India Hackathon award)

### Department of Telecommunications

#### Digital Communication Innovation Square (DCIS) (`digital-communication-innovation-square-dcis`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** startup or MSME must satisfy the criteria in the current DCIS guidelines; project must fall within the DCIS digital-communication focus areas; applicant must be able to explain the technology, development stage, milestones, budget and commercialization path; application is online and subject to Technical Expert Committee evaluation; future tranches depend on performance assessment and official recommendations
- **Exclusions:** projects outside the current DCIS focus areas; claims of automatic grant approval or automatic release of every tranche; applications relying on an expired call without a new official extension or notice; businesses unable to provide the technical, financial, milestone and ownership evidence required by the current call
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `is_startup_or_msme` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8), Has Udyam registration (`udyam_registered`, stage 8) (Derived from dpiit_recognized, udyam_registered)
  - `digital_communication_project_identified` → bank (The bank or department will check: digital communication project)
  - `technical_application_evidence_ready` → bank (The bank or department will check: technical application evidence)

#### Production Linked Incentive Scheme for Telecom and Networking Products (`production-linked-incentive-telecom-networking-products`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must be a company registered in India under the applicable guidelines; proposed products must fall within the scheme target segments; eligible investment, sales, domestic value addition and other qualification conditions must be demonstrated; one application and the current Project Management Agency process apply subject to the guidelines; the applicant must satisfy current application, approval, reporting and claim conditions
- **Exclusions:** products outside the current target segments; applications submitted after a closed window unless the competent authority permits otherwise; claims that an application acknowledgement or scheme listing confers a right to incentive; businesses unable to evidence the required investment, sales, manufacturing or reporting conditions
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `is_registered_indian_company` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `telecom_target_segment_identified` → bank (The bank or department will check: telecom target segment)
  - `investment_sales_evidence_ready` → bank (The bank or department will check: investment sales evidence)

### Department of Telecommunications - Telecom Engineering Centre

#### Reimbursement of Testing and Certification Charges for Telecom Start-ups and MSEs (`dot-telecom-testing-certification-reimbursement-startups-mses`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant must be a telecom start-up or MSE satisfying the current scheme route; testing or certification must be carried out at a TEC/NCCS-designated or recognized lab or an eligible NABL-accredited lab where applicable; the applicant must provide the required incorporation, financial, registration, lab, report, invoice, payment and bank evidence; the same testing and certification charges must not already have been reimbursed under another Government scheme
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_telecom_startup_or_mse` → bank (The bank or department will check: eligible telecom startup or mse)
  - `eligible_lab_and_certification_expense` → bank (The bank or department will check: eligible lab and certification expense)
  - `testing_reimbursement_documents_ready` → bank (The bank or department will check: testing reimbursement documents)
  - `same_expense_not_reimbursed_elsewhere` → bank (The bank or department will check: same expense not reimbursed elsewhere)

### Directorate General of Foreign Trade (DGFT)

#### Importer Exporter Code (IEC) (`importer-exporter-code-iec`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** business intends to undertake import or export activity; current policy and statutory exceptions must be checked before concluding that IEC is required; applicant identity, PAN, address, bank and authorised-person information must match the current DGFT form
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 1, never-asked: 0, bank checks: 0, unmapped: 0.
  - `intends_import_or_export` → stage9: Will sell outside India (`exports`, stage 9) (Needs a Stage 9 detail)
  - `business_operates_in_india` → stage18: State (`state`, stage 3) (Derived from state)

### Directorate General of Foreign Trade - EPCG

#### Export Promotion Capital Goods (EPCG) Scheme (`dgft-export-promotion-capital-goods-epcg`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** manufacturer exporters may apply with or without supporting manufacturers; merchant exporters must be tied to supporting manufacturers; service providers are covered subject to the policy and HBP; supporting manufacturers must be endorsed before installation where applicable; restricted imports or exports require the prescribed DGFT approval route; IEC-linked DGFT account, digital signature/e-sign, GST branch details and current RCMC/application evidence may be required by the live route
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `iec_active_and_dgft_profile_linked` → bank (The bank or department will check: iec active and dgft profile linked)
  - `applicant_is_covered_exporter_or_service_provider` → bank (The bank or department will check: applicant is covered exporter or service provider)
  - `qualifying_capital_goods_identified` → bank (The bank or department will check: qualifying capital goods)
  - `export_obligation_plan_feasible` → bank (The bank or department will check: export obligation plan)
  - `current_ftp_hbp_and_customs_treatment_verified` → bank (The bank or department will check: current ftp hbp and customs treatment)

### Directorate of Industries, Government of Maharashtra

#### Chief Minister Employment Generation Programme (CMEGP), Maharashtra (`cmegp-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: food, agri, manufacturing, services_retail

- **Conditions:** Permanent resident (domicile) of Maharashtra; Aged 18 or above; Only new projects; existing units are not eligible; Only one person per family (self and spouse); Must not have taken PMEGP or any other subsidy-linked government scheme; Class 8 pass needed for projects above ₹10 lakh (manufacturing) or ₹5 lakh (service); Proprietorship, partnership or registered self-help group
- **Exclusions:** Units that already received a government subsidy under any central or state scheme
- **Machine criteria:** 9 total — Stage 1–8: 9, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `stage` → stage18: Business stage (`stage`, stage 4)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `prior_schemes` → stage18: Schemes taken before (`prior_schemes`, stage 1)
  - `family_prior_schemes` → stage18: Schemes your husband or wife has taken (`family_prior_schemes`, stage 8)
  - `education_level` → stage18: Education (`education_level`, stage 1)

### Employees' Provident Fund Organisation (EPFO)

#### EPFO Establishment Registration and Employer Compliance (`epfo-establishment-registration`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** the establishment must assess whether the EPF law and current notifications apply to its establishment class, workforce and activities; coverage can depend on establishment facts, employee information, exclusions and current legal notifications; the employer or authorised representative must provide its own identity and establishment information
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `business_operates_in_india` → stage18: State (`state`, stage 3) (Derived from state)
  - `employee_compliance_assessed` → bank (The bank or department will check: employee compliance)

### Employees' State Insurance Corporation (ESIC)

#### ESIC Employer Registration (`esic-employer-registration`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** the business must assess whether it is a covered factory or establishment in the applicable area; coverage depends on establishment type, employee count, wage and other current statutory conditions; the employer must provide current unit, employer, factory or establishment and employee information
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `business_operates_in_india` → stage18: State (`state`, stage 3) (Derived from state)
  - `employee_compliance_assessed` → bank (The bank or department will check: employee compliance)

### Empowerment of Persons with Disabilities Department, Government of Uttar Pradesh

#### Artificial Limbs / Assistive Equipments Scheme, Uttar Pradesh (`artificial-limbs-assistive-equipments-up`) — active, state, uttar_pradesh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Uttar Pradesh with any disability of minimum 40%, certified by the competent authority; Medical officer recommendation for the required artificial limb/accessory; Not benefited from Government/State/local-body equipment assistance in the last three years (one year for regular students)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)

#### Free Motorized Tricycle Scheme for Persons with Disabilities, Uttar Pradesh (`free-motorized-tricycle-pwd-up`) — active, state, uttar_pradesh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Uttar Pradesh; age 16 years or above; Disability of 80% or more, certified by the Chief Medical Officer of the district; Family annual income from all sources not exceeding Rs 1,50,000; Benefit only once; not previously benefited with a motorized tricycle from Government/local bodies/MP/MLA funds
- **Exclusions:** Obtaining the tricycle/funds through false information or fake records leads to recovery
- **Machine criteria:** 5 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### Fisheries and Animal Resources Development Department, Government of Odisha

#### Buffalo Entrepreneurship Development Scheme, Odisha (`buffalo-entrepreneurship-development-odisha`) — active, state, odisha, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer, entrepreneur or SHG member resident of Odisha (general, SC, ST, SHG members, PwD above 40% disability, women and transgender applicants); Purchase two graded Murrah she-buffaloes, preferably in 1st/2nd lactation yielding at least 8 litres/day, with insurance; assistance once per family
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `murrah_buffalo_unit_verified` → bank (The bank or department will check: purchase of two graded Murrah she-buffaloes (preferably 1st/2nd lactation, minimum 8 litres/day) with insurance)

#### Input Assistance for Fish Farming in Farm Ponds (MMKY), Odisha (`fish-farming-farm-ponds-input-assistance-odisha`) — active, state, odisha, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Odisha with a bank account in Odisha; Farm pond excavated by the applicant (including under government schemes/MGNREGA) with minimum 5 feet depth and 5 months water retention
- **Exclusions:** Multiple benefits under the same scheme, or a family subsidy under the scheme in the last two years
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `farm_pond_fishpond_verified` → bank (The bank or department will check: farm pond excavated (including under government schemes/MGNREGA) with minimum 5 feet depth and 5 months water retention)

### Food Safety and Standards Authority of India (FSSAI)

#### FSSAI Food Business Registration or Licence (`fssai-food-business-registration-licensing`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri

- **Conditions:** every food business operator must follow the applicable registration or licensing route; the current 2026 amendment FAQ states that registration applies up to INR 1.5 crore for new applications from 1 April 2026; state and central licensing bands depend on turnover, kind of business, capacity, location and other activity-specific criteria; larger, central, multi-state or activity-specific businesses may require a licence
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `food_business_activity` → bank (The bank or department will check: food business activity)
  - `food_business_operates_in_india` → stage18: State (`state`, stage 3) (Derived from state)

### Food, Civil Supplies and Consumer Affairs Department, Government of Assam

#### Aamar Dukan On Wheels, Assam (`aamar-dukan-on-wheels-assam`) — active, state, assam, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident of Assam; educated unemployed youth aged 18 years and above; Minimum educational qualification HSLC or equivalent; Name registered in the Employment Exchange
- **Exclusions:** Candidates below 18 years or without Employment Exchange registration are not eligible
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `employment_exchange_registered` → bank (The bank or department will check: registration in the Employment Exchange)

### Goa State Scheduled Tribe Finance and Development Corporation, Government of Goa

#### Goa Tribal Employment Generation Programme (GTEGP) (`goa-tribal-employment-generation-programme`) — active, state, goa, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Unemployed member of a Goa-notified tribal community, aged 18-45, minimum Class 4 pass (relaxable), permanent resident of Goa for at least 15 years, not a bank defaulter; Eligible activities: micro/small manufacturing, service and trade enterprises (farming, tobacco and red-category activities excluded)
- **Exclusions:** Bank/financial-institution defaulters; Farming activities, tobacco products and red-category activities
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)

### Goods and Services Tax Network (GSTN)

#### GST Registration (`gst-registration`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** registration may be mandatory when the business is liable under applicable GST law; voluntary registration may be available where permitted; state, supply, turnover, e-commerce and sector facts affect applicability
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `business_operates_in_india` → stage18: State (`state`, stage 3) (Derived from state)
  - `gst_applicability_assessed` → bank (The bank or department will check: gst applicability)

### Government e-Marketplace (GeM)

#### GeM Startup Runway (`gem-startup-runway-public-procurement`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** seller registration on GeM is required for the relevant seller route; the Startup Runway route is intended for eligible innovative startup products or services under current GeM rules; DPIIT recognition and a current recognition number are required for the Startup Runway startup route where stated by the current guidance; product, service, quality, catalogue, bid and buyer-specific conditions apply; a listing or seller profile does not guarantee a tender award, order or revenue
- **Exclusions:** businesses that cannot satisfy current GeM seller verification or product/service listing requirements; claims of automatic contract, grant, subsidy or procurement value
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `government_sales_intent` → bank (The bank or department will check: government sales intent)
  - `gem_seller_route_available` → bank (The bank or department will check: gem seller route)
  - `innovative_product_or_service_ready` → bank (The bank or department will check: innovative product or service)

### Haryana Scheduled Castes Finance and Development Corporation, Government of Haryana

#### Dairy Farming Scheme (HSFDC), Haryana (`dairy-farming-scheme-hsfdc-haryana`) — active, state, haryana, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Haryana belonging to the Scheduled Caste category and a BPL family (name in the BPL Survey List); Annual family income not exceeding Rs 1,80,000 and within the BPL limit; eligibility verified by field staff before bank sponsorship
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `haryana_bpl_verified` → bank (The bank or department will check: BPL family status included in the BPL Survey List and annual family income limit (Rs 1,80,000))

### Horticulture Department, Government of Bihar

#### Beej Masaale Ki Yojana, Bihar (`beej-masaale-ki-yojana`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Bihar registered on the DBT portal; Agricultural land between 0.25 acres (0.1 ha) and 10 acres (4 ha) (ryot farmers on land documents; non-ryot on contract form); Selection on first-come-first-served basis within category quotas (General 78.56%, SC 20%, ST 1.44%; 30% women participation)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Kufri Chipsona-1 Potato Seed Assistance, Bihar (`kufri-chipsona-potato-seed-assistance-bihar`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Bihar registered on the DBT portal; Agricultural land between 0.25 acres (0.1 ha) and 5 acres (2 ha) — ryot farmers on land documents, non-ryot on contract form; Selection first-come-first-served within category quotas (General 78.56%, SC 20%, ST 1.44%; 30% women participation)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Makhana Beej Vitaran Yojana, Bihar (`makhana-beej-vitaran-bihar`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer in Katihar, Purnia, Madhubani, Kishanganj, Supaul, Araria, Madhepura, Saharsa, Darbhanga, Sitamarhi or Khagaria district; Agricultural land between 0.25 acres (0.1 ha) and 10 acres (4 ha); registered on the DBT portal; Ryot farmers on land documents; non-ryot farmers on contract form; first-come-first-served (30% women participation target)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

#### Mushroom Kit Vitaran Yojana, Bihar (`mushroom-kit-vitaran-bihar`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Bihar registered on the DBT portal; Not benefited under the scheme in the last three years (2021-22 to 2023-24); benefit only once per family; Selection on first-come-first-served basis
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)

### Horticulture Department, Government of Uttarakhand

#### Bee Keeping Assistance, Uttarakhand (`uttarakhand-bee-keeping`) — active, state, uttarakhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Uttarakhand interested in beekeeping
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)

#### Vermicompost Unit Assistance, Uttarakhand (`vermicompost-unit-assistance-uttarakhand`) — active, state, uttarakhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident farmer of Uttarakhand with a valid Udhyan Card and own or leased land; women members of self-help groups also eligible
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `udhyan_card_verified` → bank (The bank or department will check: valid Udhyan Card and land ownership or lease for the vermicompost unit)

### Income Tax Department and Ministry of Corporate Affairs

#### PAN and TAN Allocation Readiness (`pan-tan-allocation-readiness`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** PAN or TAN requirement depends on applicant, entity and tax-deduction or collection role; company incorporation may offer PAN/TAN allocation through the current SPICe+ linked route; current tax law and form-specific documents control the final route
- **Machine criteria:** 1 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `business_or_founder_identity_available` → bank (The bank or department will check: business or founder identity)

### India Cine Hub - Foreign Film Incentive

#### Incentive Scheme for Production of Foreign Films in India and Official Co-productions (`incentive-scheme-foreign-films-official-coproduction-india`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** Project must fit an eligible production or official co-production category under the current guideline; Qualifying production expenditure must be incurred in India; Foreign production applicants use an Indian line producer or production services company where required; The project must pass the portal's script/content and permission review; For the additional manpower bonus, at least 15% Indian cast/crew manpower must be evidenced where the guideline applies; For the Significant Indian Content bonus, the project must satisfy expert script evaluation
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_foreign_or_official_coproduction_verified` → bank (The bank or department will check: eligible foreign or official coproduction)
  - `india_qualifying_production_expenditure_verified` → bank (The bank or department will check: india qualifying production expenditure)
  - `current_ich_guideline_verified` → bank (The bank or department will check: current ich guideline)
  - `required_permission_documents_verified` → bank (The bank or department will check: required permission documents)

### Indian National Space Promotion and Authorisation Centre (IN-SPACe)

#### Antariksh Venture Capital Fund (AVCF) (`antariksh-venture-capital-fund`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the applicant must be an Indian company operating in the space sector; the fund-manager page states a Technology Readiness Level of 4 or above as a key investment criterion; the company must satisfy the fund's investment strategy, due-diligence, valuation, governance and exit requirements; the investment is negotiated with the fund and is subject to the Private Placement Memorandum, fund documents and applicable SEBI AIF regulations; the applicant must use the fund manager's current application/contact route and provide the requested diligence information
- **Exclusions:** AVCF is not a universal grant, subsidy, loan or guaranteed government payment; the committed corpus is not an amount available to an individual company; the TRL 4+ criterion does not by itself guarantee selection or a ticket size; fund-level investment restrictions, portfolio construction, valuation, governance, dilution, exit and other terms require the current fund documents and negotiated diligence; a Startup India Playbook entry or PIB status release does not replace the fund manager's current application and investment process; the fund manager may require a company to be unlisted and may apply additional sector, financial, legal and commercial conditions
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `indian_company_verified` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `space_sector_activity_verified` → bank (The bank or department will check: space sector activity)
  - `unlisted_status_verified` → bank (The bank or department will check: unlisted status)
  - `technology_readiness_level` → bank (The bank or department will check: technology readiness level)
  - `current_avcf_route_verified` → bank (The bank or department will check: current avcf route)

#### IN-SPACe Seed Fund Scheme (`in-space-seed-fund`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** applicant must be an eligible startup or micro/small enterprise under the controlling IN-SPACe call; technology must be core to the product or service and relevant to the commercial space sector; Indian shareholding by employees, promoters and angel investors must meet the stated minimum of 80 percent, subject to the controlling document; promoters and angel investors must have invested at least the requested grant amount at application time; the startup must not have received more than INR 50 lakh of monetary support under other Central or State Government schemes, subject to stated exclusions; project must be suitable for milestone-based research, development, testing, validation or demonstration; applicant must comply with any additional criteria stated by IN-SPACe and the current announcement
- **Exclusions:** a results page or historical announcement does not prove that a new application window is open; the INR 1 crore ceiling is not an automatic award and the Experts Committee decides the exact amount and instalments; venture-capital investment may be permitted but does not remove the other ownership, funding-round or scheme conditions; prize money, subsidized workspace, lab access and prototype-facility access must be treated only as the specific exclusions stated in the controlling document; unverified space activity, ownership, milestone or commercialization claims cannot be used to recommend eligibility
- **Machine criteria:** 6 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `eligible_startup_or_micro_small_enterprise` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8), Has Udyam registration (`udyam_registered`, stage 8) (Derived from dpiit_recognized, udyam_registered)
  - `space_technology_is_core_to_product_or_service` → bank (The bank or department will check: space technology is core to product or service)
  - `indian_shareholding_percent` → bank (Indian shareholders hold the required share of the business)
  - `promoter_and_angel_investment_matches_requested_grant` → bank (The bank or department will check: promoter and angel investment matches requested grant)
  - `prior_government_support_within_limit` → bank (The bank or department will check: prior government support within limit)
  - `current_inspace_call_verified` → bank (The bank or department will check: current inspace call)

### Industries Department, Government of Bihar

#### Bihar Laghu Udyami Yojana (`bihar-laghu-udyami-yojana`) — paused, state, bihar, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail

- **Conditions:** Aged 18 to 50 on the date of application; Resident of Bihar with a Bihar address on Aadhaar; Family income below ₹6,000 a month, with an income certificate; One person per family (husband, wife and unmarried children)
- **Exclusions:** Beneficiaries of Mukhyamantri Udyami Yojana
- **Machine criteria:** 5 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `prior_schemes` → stage18: Schemes taken before (`prior_schemes`, stage 1)
  - `family_prior_schemes` → stage18: Schemes your husband or wife has taken (`family_prior_schemes`, stage 8)

#### Mukhyamantri Udyami Yojana, Bihar (`mukhyamantri-udyami-yojana-bihar`) — paused, state, bihar, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail

- **Conditions:** Permanent resident of Bihar; Passed 10+2, intermediate, ITI, polytechnic diploma or equivalent; Aged 18 to 50; Unit set up as a proprietorship, partnership, LLP or private limited company; The unit must be in your home district; Only projects from the approved list
- **Exclusions:** Bihar Laghu Udyami Yojana beneficiaries
- **Machine criteria:** 7 total — Stage 1–8: 7, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `stage` → stage18: Business stage (`stage`, stage 4)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `prior_schemes` → stage18: Schemes taken before (`prior_schemes`, stage 1)
  - `family_prior_schemes` → stage18: Schemes your husband or wife has taken (`family_prior_schemes`, stage 8)

### Jharkhand Building and Other Construction Workers Welfare Board

#### Cycle Sahayata Yojana, Jharkhand (JBOCWW) (`cycle-sahayata-yojana-jharkhand`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Woman domiciled in Jharkhand, aged 18–60 years; Registered worker with the JBOCWW Board, engaged in construction work (mason, carpenter, electrician, porter, painter etc.) with at least 90 days of work; Not already availed of this scheme's benefit
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `jbocww_registered` → bank (The bank or department will check: active registration with the Jharkhand Building and Other Construction Workers Welfare Board)

### Jharkhand Skill Development Mission Society

#### Saksham Jharkhand Kaushal Vikas Yojana (`saksham-jharkhand-kaushal-vikas-yojana`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Jharkhand, aged 18–35 years; Priority groups: SC/ST, women, persons with disabilities, transgender persons
- **Machine criteria:** 6 total — Stage 1–8: 6, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)

### Jharkhand State Tribal Cooperative Development Corporation

#### Mukhyamantri Rojgar Srijan Yojana, Jharkhand (`mukhyamantri-rojgar-srijan-yojana-jharkhand`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail

- **Conditions:** Permanent resident of Jharkhand; From the ST, SC, BC, minority or divyang category; Aged 18 to 50; Annual family income up to ₹5 lakh; Not in government or semi-government service
- **Exclusions:** Anyone who earlier took a government loan subsidy; Loan defaulters
- **Machine criteria:** 10 total — Stage 1–8: 10, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `applicant_age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `minority_community` → stage18: From a notified minority community (`minority_community`, stage 1)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `existing_loan_overdue` → stage18: Overdue loan (`existing_loan_overdue`, stage 8)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `family_govt_employee` → stage18: Family member in government service (`family_govt_employee`, stage 8)

### Karnataka Leather Industries Development Corporation (LIDKAR), Government of Karnataka

#### Charmashilpa Scheme (LIDKAR), Karnataka (`charmashilpa-scheme-karnataka`) — active, state, karnataka, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Leather artisan, artisan SHG or co-operative society from notified SC sub-castes (Arundathiyar, Chamar, Madiga, Mochi, Rohidas groups etc.), age 18+; Annual family income not exceeding Rs 30,000 (rural) / Rs 25,000 (urban); not previously benefited under the scheme
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `lidkar_eligibility_verified` → bank (The bank or department will check: leather-artisan sub-caste membership (LIDKAR notified list) and annual family income limit (Rs 30,000 rural / Rs 25,000 urban))

#### Direct Loan Scheme (LIDKAR), Karnataka (`direct-loan-scheme-lidkar-karnataka`) — active, state, karnataka, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Leather artisan from notified SC sub-castes (Arundathiyar, Chamar, Madiga, Mochi, Rohidas groups etc.), age 18+; Annual family income not exceeding Rs 30,000 (rural) / Rs 25,000 (urban)
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `lidkar_eligibility_verified` → bank (The bank or department will check: leather-artisan sub-caste membership (LIDKAR notified list) and annual family income limit (Rs 30,000 rural / Rs 25,000 urban))

### Kerala State Minorities Development Finance Corporation (KSMDFC)

#### Self-Employment Loan Scheme for Minority Widows, Divorcees / Abandoned Women (Kerala) (`self-employment-loan-minority-widows-kerala`) — active, state, kerala, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Belongs to a minority community (Muslim, Christian, Buddhist, Sikh, Parsi, Jain); Widow, divorced woman or abandoned woman; age between 20 and 60 years; Annual family income not exceeding Rs 2,50,000
- **Exclusions:** Kuzhikanam/Verumpattom/Devaswam Verumpattom, pledged land and patta-less agricultural fields are not accepted as collateral; residential land below 4 cents also not accepted
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `minority_community` → stage18: From a notified minority community (`minority_community`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `widow_or_abandoned_woman_verified` → bank (The bank or department will check: widow/divorcee/abandoned or destitute-woman status with certificate)

### Khadi and Village Industries Commission (KVIC)

#### Prime Minister's Employment Generation Programme (`prime-ministers-employment-generation-programme`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: food, manufacturing, services_retail

- **Conditions:** individual beneficiary must be above 18 years; only new projects sanctioned specifically under PMEGP; no income ceiling is stated for new projects; education threshold of at least VIII standard applies where manufacturing project cost exceeds INR 10 lakh or business/service project cost exceeds INR 5 lakh
- **Exclusions:** existing units under PMRY, REGP or other government schemes; units that already availed government subsidy under another government scheme
- **Machine criteria:** 6 total — Stage 1–8: 6, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `stage` → stage18: Business stage (`stage`, stage 4)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `prior_schemes` → stage18: Schemes taken before (`prior_schemes`, stage 1)
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `education_level` → stage18: Education (`education_level`, stage 1)

### Labour Department, Government of Maharashtra

#### Shop and Establishment registration, Maharashtra (`shop-establishment-maharashtra`) — active, state, maharashtra, checked 2026-10-25 (amber (45d)), packs: food, manufacturing, services_retail

- **Conditions:** Shops, offices and commercial establishments in Maharashtra; Fewer than 20 workers: a one-time intimation of commencing business is enough. From 20 workers: full registration.
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)

### Labour Department, Government of NCT of Delhi

#### Shop and Establishment registration, Delhi (`shop-establishment-delhi`) — active, state, delhi, checked 2026-10-25 (amber (45d)), packs: food, manufacturing, services_retail

- **Conditions:** Shops, offices and commercial establishments in Delhi; Registration is required for shops and establishments; check the renewal period on the Labour Department portal.
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)

### Labour Department, Government of Uttar Pradesh

#### Shop and Establishment registration, Uttar Pradesh (`shop-establishment-uttar-pradesh`) — active, state, uttar_pradesh, checked 2026-10-25 (amber (45d)), packs: food, manufacturing, services_retail

- **Conditions:** Shops, offices and commercial establishments in Uttar Pradesh; Registration is required for shops and commercial establishments; the fee depends on the previous year's turnover.
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)

### Labour Resources Department, Government of Bihar

#### Shop and Establishment registration, Bihar (`shop-establishment-bihar`) — active, state, bihar, checked 2026-10-25 (amber (45d)), packs: food, manufacturing, services_retail

- **Conditions:** Shops, offices and commercial establishments in Bihar; The state Shop Act was repealed on 1 June 2026. Registration now falls under the national OSH Code and is needed from 10 workers.
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)

### Labour, Employment, Training and Skill Development Department, Government of Jharkhand

#### Jharkhand State Migrant Labourers Survey and Rehabilitation Scheme (`jharkhand-migrant-labourers-rehabilitation-scheme`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident migrant worker of Jharkhand, aged 18–65, engaged in unskilled/semi-skilled work outside the state, belonging to economically weaker sections; Death or injury due to an accident while working outside the state (registered workers receive higher amounts than unregistered)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `migrant_worker_registered` → bank (The bank or department will check: migrant worker registration/survey enrolment with the Labour Department)

#### Shop and Establishment registration, Jharkhand (`shop-establishment-jharkhand`) — active, state, jharkhand, checked 2026-10-25 (amber (45d)), packs: food, manufacturing, services_retail

- **Conditions:** Shops, offices and commercial establishments in Jharkhand; Register on the Shramadhan portal. Whether shops with fewer than 10 workers are exempt is not clear, so check on the portal before opening.
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)

### Leather Industries Development Corporation (LIDCOM), Government of Maharashtra

#### LIDCOM Gattai Stall Scheme, Maharashtra (`lidcom-gattai-stall-scheme`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Citizen of India and permanent resident of Maharashtra; Roadside cobbler identified by the Gram Panchayat, belonging to the Charmakar community; Age 18 to 50 years; annual family income up to Rs 1,00,000; Knowledge of the leather/cobbler business applied for
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `charmakar_community_verified` → bank (The bank or department will check: Charmakar community identification and caste certificate through LIDCOM)

#### Mahila Kisan Yojana, Maharashtra (LIDCOM) (`mahila-kisan-yojana-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident of Maharashtra; woman applicant of the Charmakar community; Age between 18 and 50 years; Business knowledge for the activity applied for; for agricultural project loans, land record (7/12) in her name (or joint/husband's with affidavit); Income below poverty line for the 50% subsidy/margin-money route; NSFDC route income limits Rs 98,000 rural / Rs 1,20,000 urban
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `charmakar_community_verified` → bank (The bank or department will check: Charmakar community identification and caste certificate through LIDCOM)

#### Mahila Samriddhi Yojana, Maharashtra (LIDCOM) (`mahila-samriddhi-yojana-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Woman applicant belonging to the Charmakar community; Permanent resident of Maharashtra; age between 18 and 50 years; Knowledge of the business/activity the loan is applied for
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `charmakar_community_verified` → bank (The bank or department will check: Charmakar community identification and caste certificate through LIDCOM)

#### Micro Credit Finance Scheme, Maharashtra (LIDCOM) (`micro-credit-finance-lidcom-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant belongs to the Charmakar community and is a permanent resident of Maharashtra; Age between 18 and 50 years; Below Poverty Line category; Business knowledge for the activity applied for
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `charmakar_community_verified` → bank (The bank or department will check: Charmakar community identification and caste certificate through LIDCOM)

#### Tin Stall Assistance to Gatai Kamgars, Maharashtra (LIDCOM) (`tin-stall-gatai-kamgar-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant belongs to a Scheduled Caste and is a resident of Maharashtra; Age 18 years or above; household income below Rs 40,000 (rural) / Rs 50,000 (urban); Stall place provided on rent/lease/purchase/free hand by Gram Panchayat, Municipality, Cantonment Board or Municipal Corporation, or own property
- **Machine criteria:** 5 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### MeitY Startup Hub - SAMRIDH

#### Startup Accelerator of MeitY for Product Innovation, Development and Growth (SAMRIDH) (`startup-accelerator-meity-samridh`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** startup must be selected by a participating SAMRIDH accelerator; product and scale-readiness conditions apply under the current cohort route
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 1, unmapped: 0.
  - `technology_product_startup` → stage9: What you will do (`activity_codes`, stage 2), Builds a new or improved product or process (`has_innovative_product`, stage 9) (Needs a Stage 9 detail)
  - `samridh_accelerator_selection` → bank (The bank or department will check: samridh accelerator selection)

### Ministry of AYUSH

#### AYUSH Super-Speciality Hospital and Day-Care Centre Infrastructure Support (`ayush-super-speciality-hospital-day-care-infrastructure`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must fall within the organization/investor categories and conditions in the current guidelines; project must establish an eligible AYUSH super-speciality hospital or day-care centre; land, building, equipment, clinical, staffing, financial and statutory evidence must be provided as required; proposal must pass the prescribed scrutiny and Project Screening Committee process; grant use, milestones, monitoring, reporting and asset conditions apply after sanction
- **Exclusions:** projects outside the eligible AYUSH healthcare infrastructure scope; claims that a guideline or proposal submission guarantees sanction; diversion or unauthorized use of sanctioned grant assets or funds; applicants unable to satisfy the current legal, technical, financial and operational conditions
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_eligible_healthcare_organization_or_investor` → bank (The bank or department will check: is eligible healthcare organization or investor)
  - `ayush_infrastructure_project_identified` → bank (The bank or department will check: ayush infrastructure project)
  - `project_proposal_evidence_ready` → bank (The bank or department will check: project proposal evidence)

### Ministry of Civil Aviation - Drone PLI

#### Production Linked Incentive Scheme for Drones and Drone Components (Closed) (`moca-production-linked-incentive-drones-components-closed`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must be a company registered in India and manufacture qualifying drones or drone components; eligible products include drones, airframes, propulsion, power systems, batteries, navigation, control, communication, cameras, sensors, spraying/payload and safety components; the list may change; Indian MSME/startup annual sales turnover threshold was INR 2 crore for drones and INR 0.5 crore for components; Indian non-MSME annual sales turnover threshold was INR 4 crore for drones and INR 1 crore for components; component manufacturer must establish that the component is used solely in drone manufacturing; eligible value addition in India must reach at least 40% of eligible sales turnover for the relevant financial year
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `indian_company_manufacturing_qualifying_drone_or_component` → bank (The bank or department will check: indian company manufacturing qualifying drone or component)
  - `turnover_threshold_met_for_applicant_category` → bank (The bank or department will check: turnover threshold met for applicant category)
  - `eligible_value_addition_percent` → bank (The bank or department will check: eligible value addition percent)
  - `claim_period_and_scheme_status_verified` → bank (The bank or department will check: claim period and scheme status)

### Ministry of Coal - Surface Coal/Lignite Gasification

#### Scheme for Promotion of Surface Coal/Lignite Gasification Projects (2026 RFP) (`ministry-of-coal-surface-coal-lignite-gasification`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant must set up a new surface coal/lignite gasification project in India; the project must produce an eligible Product under the RFP; the applicant must arrange coal/lignite, other raw materials and product offtake; the application must pass the RFP's technical, financial, responsiveness and selection process
- **Machine criteria:** 6 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `is_new_surface_coal_lignite_gasification_project` → bank (The bank or department will check: is new surface coal lignite gasification project)
  - `clean_syngas_capacity_mtpa` → bank (The bank or department will check: clean syngas capacity mtpa)
  - `applicant_net_worth_percent_of_project_cost` → bank (The bank or department will check: applicant net worth percent of project cost)
  - `eligible_product_and_rfp_route_verified` → bank (The bank or department will check: eligible product and rfp route)
  - `current_application_window_open` → bank (The bank or department will check: current application window open)

### Ministry of Corporate Affairs (MCA)

#### Company Incorporation through SPICe+ (`company-incorporation-spice-plus`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: tech_lite

- **Conditions:** proposed company must satisfy the current Companies Act and incorporation rules; name reservation and incorporation information must pass MCA validation; linked services depend on the entity, location and current form conditions
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `intends_company_incorporation` → bank (The bank or department will check: intends company incorporation)
  - `promoter_and_director_information_available` → bank (The bank or department will check: promoter and director information)

### Ministry of Culture - Allied Cultural Activities

#### Financial Assistance for Allied Cultural Activities (`financial-assistance-allied-cultural-activities`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** not-for-profit organization must have been engaged for at least three years in the specified allied cultural activities; not-for-profit organization must be registered as a society, trust or not-for-profit company for at least three years; applicant organization must submit the prescribed recommendation from the District Authority; State Governments, Union Territories and District Authorities may apply where the project and executing agency satisfy the scheme boundary; project must concern eligible audio or audio-video equipment for cultural spectacles and include a plan for operation and maintenance; organization must provide the required matching share and comply with the prescribed noise, inspection, reporting and asset conditions
- **Machine criteria:** 6 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `institutional_applicant_eligible` → bank (The bank or department will check: institutional applicant)
  - `registration_age_years` → stage18: Running since (`operating_since`, stage 4) (Derived from operating_since)
  - `allied_cultural_activity_history_verified` → bank (The bank or department will check: allied cultural activity history)
  - `district_authority_recommendation_obtained` → bank (The bank or department will check: district authority recommendation obtained)
  - `matching_share_plan_verified` → bank (The bank or department will check: matching share plan)
  - `current_notification_and_cutoff_verified` → bank (The bank or department will check: current notification and cutoff)

### Ministry of Culture - Building Grants including Studio Theatres

#### Financial Assistance for Building Grants including Studio Theatres (`financial-assistance-building-grants-studio-theatres`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** not-for-profit organization must have a predominantly cultural profile and work primarily for arts and culture for at least three years; society, trust or not-for-profit company must be registered for at least three years; organization must be well established and have a local, regional or national identity with a charter devoted to Indian arts and culture; government-sponsored performing-arts bodies and dedicated performing-arts university departments or colleges may qualify subject to the stated record conditions; project must create or improve an eligible cultural space or associated equipment; applicant must provide the required matching share, ownership/title and approved local building evidence where applicable; application must use the prescribed form and recommendation route
- **Machine criteria:** 6 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `eligible_cultural_organization_or_performing_arts_institution` → bank (The bank or department will check: eligible cultural organization or performing arts institution)
  - `registration_age_years` → stage18: Running since (`operating_since`, stage 4) (Derived from operating_since)
  - `performing_arts_cultural_profile_verified` → bank (The bank or department will check: performing arts cultural profile)
  - `project_and_title_documents_verified` → bank (The bank or department will check: project and title documents)
  - `matching_share_plan_verified` → bank (The bank or department will check: matching share plan)
  - `current_cutoff_and_wzcc_route_verified` → bank (The bank or department will check: current cutoff and wzcc route)

### Ministry of Culture - Cultural Function and Production Grant

#### Cultural Function and Production Grant (CFPG) (`cultural-function-and-production-grant-cfpg`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** organization must be not-for-profit and registered under the applicable Societies, Trusts, Companies or Central/State Act route; organization should have been functioning and registered for at least three years; organization must have a properly constituted managing body with written powers and responsibilities; NGO/voluntary organization must have an NGO Darpan Unique ID and provide PAN where applicable; organization must have facilities, resources, personnel and experience for the proposed project; organization must have tied up or planned matching resources of at least 25 percent of project cost; application should be recommended by a National Akademy, Government culture-related organization or State/UT authority or academy
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `registered_not_for_profit_cultural_organization` → bank (The bank or department will check: registered not for profit cultural organization)
  - `registration_age_years` → stage18: Running since (`operating_since`, stage 4) (Derived from operating_since)
  - `matching_resources_percent` → bank (The bank or department will check: matching resources percent)
  - `recommendation_obtained` → bank (The bank or department will check: recommendation obtained)
  - `complete_project_dossier` → bank (The bank or department will check: complete project dossier)

### Ministry of Culture - Cultural Organizations with National Presence

#### Financial Assistance to Cultural Organizations with National Presence (`financial-assistance-cultural-organizations-national-presence`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must be registered in India and have an all-India character with national or international operational presence; activities must be primarily or significantly cultural; organization must have a properly constituted governing body and facilities, resources, personnel and experience for the project; organization should have capacity to conduct at least 20 events or programmes in a year and adequate artistes, staff or volunteers; organization should have spent at least INR 1 crore on cultural activities in 3 of the preceding 5 years; application must use the prescribed format and required recommendation or routing channel; organization must provide the required matching share and maintain separate audited grant accounts; previous grant utilization certificates and required reporting must not be pending
- **Machine criteria:** 6 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 6, unmapped: 0.
  - `registered_not_for_profit_cultural_organization` → bank (The bank or department will check: registered not for profit cultural organization)
  - `national_presence_verified` → bank (The bank or department will check: national presence)
  - `cultural_spend_inr_last_three_of_five_years` → bank (The bank or department will check: cultural spend inr last three of five years)
  - `cultural_programme_capacity_per_year` → bank (The bank or department will check: cultural programme capacity per year)
  - `matching_share_plan_verified` → bank (The bank or department will check: matching share plan)
  - `current_cultural_call_open` → bank (The bank or department will check: current cultural call open)

### Ministry of Culture - Tagore Cultural Complexes

#### Financial Assistance for Tagore Cultural Complexes (TCC) (`financial-assistance-tagore-cultural-complexes`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** State Governments and UT Administrations, eligible government-sponsored bodies, universities, municipal corporations and approved agencies may apply; reputed not-for-profit organization must be capable of setting up and operating the project and meeting recurring costs; not-for-profit organization must be registered as a society, trust or not-for-profit company for at least three years; not-for-profit charter must be primarily devoted to Indian arts and culture and the organization must have a predominantly cultural profile and at least three years of meaningful activity; not-for-profit applicant must be inspected and recommended by an appropriate Central or State/UT agency; applicant must arrange 40 percent matching share outside NER or 10 percent in NER and operate/maintain the completed complex; new TCC projects must recognize the name Rabindranath Tagore and include an auditorium, subject to district/municipal alternatives
- **Machine criteria:** 7 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 7, unmapped: 0.
  - `eligible_tcc_institutional_applicant` → bank (The bank or department will check: eligible tcc institutional applicant)
  - `tagore_cultural_complex_project_verified` → bank (The bank or department will check: tagore cultural complex project)
  - `land_and_civic_plan_readiness_verified` → bank (The bank or department will check: land and civic plan readiness)
  - `dpr_and_feasibility_ready` → bank (The bank or department will check: dpr and feasibility)
  - `matching_share_plan_verified` → bank (The bank or department will check: matching share plan)
  - `operation_maintenance_plan_verified` → bank (The bank or department will check: operation maintenance plan)
  - `current_submission_route_verified` → bank (The bank or department will check: current submission route)

### Ministry of Electronics and Information Technology (MeitY)

#### Chips to Startup (C2S) Programme (`chips-to-startup-c2s`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must fit the current C2S project category and notified call; startup/MSME status is determined under the extant DPIIT or Ministry of MSME norms; project must state technical novelty, deliverables, targeted TRL, fabrication/testing or prototype plan and commercialization or technology-transfer roadmap as applicable; collaborative proposals must define nodal institution, roles, financial requirements, timelines and applicable MoUs; academic institutions must meet the infrastructure, faculty, accreditation and student-project conditions applicable to their category; the applicant must submit through the current official C2S route and proposal format
- **Exclusions:** the umbrella programme is not a universal direct grant for every startup or MSME; programme-level manpower or institution counts are not applicant benefits; EDA access, fabrication support, training, grant-in-aid and project funding are separate benefit buckets; Past call deadlines, including the closed BLDC call, are not open calls; apply only when a new C2S call is announced.; the RSC call is institution-led and its 22 July 2026 deadline has passed; no generic C2S grant ceiling may be inferred from the portal without the controlling call and category terms
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `current_c2s_call_or_route_verified` → bank (The bank or department will check: current c2s call or route)
  - `applicant_fits_current_c2s_category` → bank (The bank or department will check: applicant fits current c2s category)
  - `project_is_relevant_to_semiconductor_design_or_c2s_scope` → bank (The bank or department will check: project is relevant to semiconductor design or c2s scope)
  - `required_infrastructure_and_team_evidence_available` → bank (The bank or department will check: required infrastructure and team evidence)

#### Design Linked Incentive (DLI) Scheme (`design-linked-incentive-semiconductor-design`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant must be a domestic company, startup or MSME under the applicable current definition; the applicant must be engaged in eligible semiconductor design for ICs, chipsets, SoCs, systems and IP cores or semiconductor-linked design; a domestic company must satisfy the applicable resident-Indian ownership condition; the proposal must satisfy the relevant product-design or deployment-linked component and milestone conditions; approved applicants must retain the required domestic status after claiming incentives
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `domestic_semiconductor_design_entity_verified` → bank (The bank or department will check: domestic semiconductor design entity)
  - `eligible_dli_component_verified` → bank (The bank or department will check: eligible dli component)
  - `dli_dpr_and_milestone_evidence_ready` → bank (The bank or department will check: dli dpr and milestone evidence)

### Ministry of Electronics and Information Technology - GENESIS

#### GEN-NEXT Support for Innovative Startups (GENESIS) (`meity-genesis-gen-next-support-for-innovative-startups`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: tech_lite

- **Conditions:** the startup or ecosystem entity must fit the current component and implementing-agency route; the support route is component-specific and may require an eligible incubator, accelerator or selected implementing agency; startup location, technology, stage, selection, diligence, matching and pilot evidence must be verified for the relevant call; a scheme outlay or aggregate ecosystem target is not an individual applicant entitlement
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 1, never-asked: 0, bank checks: 2, unmapped: 0.
  - `technology_startup_or_eligible_ecosystem_entity` → stage9: What you will do (`activity_codes`, stage 2), Builds a new or improved product or process (`has_innovative_product`, stage 9) (Needs a Stage 9 detail)
  - `tier_two_or_tier_three_or_component_fit_verified` → bank (The bank or department will check: tier two or tier three or component fit)
  - `genesis_component_and_agency_call_verified` → bank (The bank or department will check: genesis component and agency call)

### Ministry of Electronics and Information Technology - IPHW Division

#### Production Linked Incentive Scheme 2.0 for IT Hardware (`production-linked-incentive-2-it-hardware`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** manufacturing must be carried out at one or more locations in India; the applicant must submit the prescribed application to MeitY or the Project Management Agency; qualification criteria, investment, sales, localization and claim requirements apply
- **Exclusions:** the portal's approximate average percentage is not an applicant-specific entitlement; eligible production, net incremental sales, localization, base year, product scope and audit evidence must be established under the current parameters; application-window, migration, contract-manufacturing and subsequent-amendment conditions must be confirmed
- **Machine criteria:** 5 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `country_of_registration` → stage18: State (`state`, stage 3) (Derived from state)
  - `manufactures_in_india` → bank (The bank or department will check: manufactures in india)
  - `it_hardware_target_segment` → bank (The bank or department will check: it hardware target segment)
  - `current_qualification_criteria_met` → bank (The bank or department will check: current qualification criteria)

### Ministry of Electronics and Information Technology - TIDE

#### Technology Incubation and Development of Entrepreneurs (TIDE 2.0) (`technology-incubation-and-development-of-entrepreneurs-tide-2`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the official page describes TRL 3 potential as an eligibility signal; application is routed through a supported incubation centre or current programme route
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `technology_innovation_identified` → bank (The bank or department will check: technology innovation)
  - `innovation_readiness_level` → bank (The bank or department will check: innovation readiness level)
  - `supported_tide_centre_available` → bank (The bank or department will check: supported tide centre)

### Ministry of Electronics and Information Technology - TIDE 2.0

#### MeitY TIDE 2.0 Incubation Centres (`meity-tide-2-incubation-centres`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** G1C, G2C and G3C categories have different legal-status, experience and industry-linkage conditions; the discovery page states that G1C and G2C centres should nurture other centres; category-specific eligibility must be verified from the current MeitY notice
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_tide_host` → bank (The bank or department will check: eligible tide host)
  - `tide_category_selected` → bank (The bank or department will check: tide category)
  - `tide_call_open` → bank (The bank or department will check: tide call open)

### Ministry of Environment, Forest and Climate Change - Environmental Impact Assessment

#### MoEFCC Environmental Clearance through PARIVESH (`moefcc-parivesh-environmental-clearance`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** project/activity must fall within an applicable clearance category; site, sector, scale and sensitive-area status determine appraisal; Form-I and pre-feasibility material may be required; EIA/EMP, public hearing and appraisal stages apply where prescribed; forest, wildlife, coastal, pollution-control and local permissions may be separate
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `project_requires_environmental_clearance` → bank (The bank or department will check: project requires environmental clearance)
  - `project_site_and_category_verified` → bank (The bank or department will check: project site and category)
  - `parivesh_application_route_available` → bank (The bank or department will check: parivesh application route)

### Ministry of Food Processing Industries - PMFME

#### Pradhan Mantri Formalisation of Micro Food Processing Enterprises (PMFME) (`pm-formalisation-micro-food-processing-enterprises`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: food

- **Conditions:** existing unit in operation for the individual route; unincorporated enterprise; fewer than 10 workers; applicant owns the enterprise; applicant is above 18 years and at least VIII-standard pass; unit should preferably be engaged in the district ODOP product; new-unit support is restricted to ODOP products under the guideline route
- **Exclusions:** group, SHG, FPO and common-infrastructure components have separate conditions and must not be merged with the individual-unit rule set; land cost is excluded from project cost; only one person from one family may receive financial assistance under the individual route
- **Machine criteria:** 9 total — Stage 1–8: 8, Stage 9: 1, never-asked: 0, bank checks: 0, unmapped: 0.
  - `sector` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `enterprise_status` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `employees` → stage18: People working (including you) (`workers_count`, stage 5)
  - `stage` → stage18: Business stage (`stage`, stage 4)
  - `matches_district_odop` → stage9: Product is the district's ODOP product (`matches_district_odop`, stage 9) (Needs a Stage 9 detail)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `family_prior_schemes` → stage18: Schemes your husband or wife has taken (`family_prior_schemes`, stage 8)

### Ministry of Food Processing Industries - PMKSY

#### Creation of Infrastructure for Agro Processing Clusters (APC) (`mofpi-agro-processing-cluster-pmksy`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, agri

- **Conditions:** the proposal must establish or strengthen a cluster with common enabling or core processing infrastructure; the project must link producers or farmers with processors and markets and satisfy current cluster design requirements; applications depend on an active MoFPI EOI and project-level appraisal; common infrastructure grant support must not be presented as an individual-unit cash entitlement
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_cluster_entity_or_project_structure` → bank (The bank or department will check: eligible cluster entity or project structure)
  - `agro_processing_cluster_fit_verified` → bank (The bank or department will check: agro processing cluster fit)
  - `current_apc_eoi_open_or_route_verified` → bank (The bank or department will check: current apc eoi open or route)
  - `cluster_finance_and_statutory_documents_ready` → bank (The bank or department will check: cluster finance and statutory documents)

#### Creation/Expansion of Food Processing and Preservation Capacities (CEFPPC) (`mofpi-cefppc-food-processing-preservation-capacities-pmksy`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: food, agri

- **Conditions:** the project must create, modernise or expand an eligible processing or preservation unit; applications are invited through EOI from time to time and are not continuously open by default; the eligible project-cost base, promoter contribution, term loan, capacity and statutory evidence must satisfy the current guidelines; approved project support is not the same as a personal grant or operating subsidy
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_food_processing_entity` → bank (The bank or department will check: eligible food processing entity)
  - `new_or_expansion_unit_project` → bank (The bank or department will check: new or expansion unit project)
  - `current_cefppc_eoi_open_or_route_verified` → bank (The bank or department will check: current cefppc eoi open or route)
  - `project_and_finance_documents_ready` → bank (The bank or department will check: project and finance documents)

#### Integrated Cold Chain and Value Addition Infrastructure (PMKSY) (`mofpi-integrated-cold-chain-value-addition-pmksy`) — paused, central, India, checked 2026-09-09 (STALE (91d)), packs: food, agri

- **Conditions:** the proposal must fit the current component and eligible project-cost definition; promoter contribution, term-loan and project-execution evidence are required for grant release; the relevant EOI must be open and the proposed facility must satisfy current technical and food-safety requirements; the irradiation deadline applies only to the specified multiproduct irradiation EOI, not to every cold-chain project
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_food_chain_entity` → bank (The bank or department will check: eligible food chain entity)
  - `cold_chain_or_value_addition_project_fit_verified` → bank (The bank or department will check: cold chain or value addition project fit)
  - `current_mofpi_eoi_open_or_route_verified` → bank (The bank or department will check: current mofpi eoi open or route)
  - `project_finance_and_statutory_documents_ready` → bank (The bank or department will check: project finance and statutory documents)

### Ministry of Heavy Industries

#### Production Linked Incentive Scheme for Automobile and Auto Component Industry (`production-linked-incentive-automobile-auto-components`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant must satisfy the applicable Indian company and manufacturer criteria; product must be an eligible Advanced Automotive Technology product or component under the current guidelines; global-group revenue, domestic investment, sales, domestic value addition and other track conditions must be evidenced; the applicant must satisfy the applicable scheme approval, testing, localization, reporting and claim conditions; the official implementation and application route must be followed
- **Exclusions:** products outside the current eligible AAT list; claims based only on the scheme budgetary outlay; applications or claims that ignore current amendments, approval conditions or performance milestones; businesses unable to evidence the relevant manufacturing, investment and sales conditions
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `is_eligible_automotive_manufacturer` → bank (The bank or department will check: is eligible automotive manufacturer)
  - `aat_product_identified` → bank (The bank or department will check: aat product)
  - `investment_sales_localization_evidence_ready` → bank (The bank or department will check: investment sales localization evidence)

### Ministry of Heavy Industries (MoHI)

#### PM E-DRIVE: EV Public Charging Station deployment support (`mhi-pm-e-drive-ev-public-charging-stations`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** proposal must be submitted by an eligible Government or public-sector entity through the appointed nodal agency route; the nodal agency must aggregate demand and submit the EV PCS proposal to the Ministry of Heavy Industries; each proposed location must have a feasibility study covering location selection, configuration and charger rating; locations must provide unrestricted public access; the implementing agency must commission, maintain and monitor the chargers and share required location, availability, pricing and payment data with the designated national hub; a private Charge Point Operator may be appointed only through the nodal agency's fair and transparent selection process
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `institutional_eligibility_verified` → bank (The bank or department will check: institutional eligibility)
  - `appointed_nodal_agency_verified` → bank (The bank or department will check: appointed nodal agency)
  - `ev_pcs_feasibility_study_verified` → bank (The bank or department will check: ev pcs feasibility study)
  - `public_access_verified` → bank (The bank or department will check: public access)
  - `mhi_proposal_route_verified` → bank (The bank or department will check: mhi proposal route)

### Ministry of Housing and Urban Affairs (MoHUA)

#### PM-eBus Sewa: PPP Urban Electric Bus and Mobility Procurement Access (`mohua-pm-ebus-sewa-ppp-urban-transport-access`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the city must be in the official eligible-city list and be selected through the challenge method; eligible city proposals are submitted to the State Level Steering Committee for approval and onward submission to the Centre; approved demand is aggregated and tendered through CESL; business participation depends on a live lot, concession, tender or subcontract route; the selected bidder or service provider must meet the live technical, financial, safety, statutory, localisation and contract conditions; the city/state must provide the institutional, depot, land, power, payment-security and data arrangements required by the guidelines; bus operations use a gross-cost-contract wet-lease model and the service provider is paid through the competitively discovered per-kilometre contract route
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `current_eligible_city_or_tender_route_verified` → bank (The bank or department will check: current eligible city or tender route)
  - `business_role_matches_live_tender` → bank (The bank or department will check: business role matches live tender)
  - `technical_and_financial_qualification_verified` → bank (The bank or department will check: technical and financial qualification)
  - `depot_power_and_operations_evidence_verified` → bank (The bank or department will check: depot power and operations evidence)
  - `current_submission_deadline_verified` → bank (The bank or department will check: current submission deadline)

### Ministry of Housing and Urban Affairs - PM SVANidhi

#### Prime Minister Street Vendors AtmaNirbhar Nidhi (PM SVANidhi) (`pm-street-vendors-atmanirbhar-nidhi-pm-svanidhi`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: services_retail

- **Conditions:** applicant is engaged in vending goods, food or services in a public street-vending setting; vendor identification through Certificate of Vending, identity card, survey record, provisional certificate or applicable Letter of Recommendation route; coverage expansion beyond statutory towns is graded and current local implementation must be verified; lender and local-body checks still apply
- **Exclusions:** a business that cannot establish the applicable street-vending activity or identification route; an application that treats the scheme ceiling as an assured sanction
- **Machine criteria:** 5 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `street_vendor` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `street_vendor_identified` → bank (The bank or department will check: Certificate of Vending, Identity Card or Letter of Recommendation issued by ULB/TVC or BDO)
  - `current_local_body_or_portal_route_available` → bank (The bank or department will check: current local body or portal route)
  - `existing_loan_overdue` → stage18: Overdue loan (`existing_loan_overdue`, stage 8)

### Ministry of Labour and Employment

#### Pradhan Mantri Viksit Bharat Rozgar Yojana - Part A First-Time Employees (`pm-viksit-bharat-rozgar-yojana-part-a-first-timers`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** employee joins an EPFO-covered or eligible exempted establishment during 01 August 2025 to 31 July 2027; employee was not a contributing EPFO or exempted-trust member before commencement of the scheme; gross wages at joining are up to INR 100000; establishment files ECRs with contributions for six continuous completed months, subject to the seasonal-industry rule; UAN is authenticated through Face Authentication Technology on the UMANG App; for the second instalment, twelve completed months' ECRs are filed within eighteen months of joining and the employee completes the financial-literacy programme
- **Exclusions:** re-joiners or employees with prior contributory EPFO or exempted-trust membership are not first timers for Part A; employees above the INR 100000 gross-wage threshold at joining; claims without the required ECR filings or contribution receipt; records that treat this employee incentive as an employer subsidy or add it to Part B
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `is_first_time_epfo_employee` → bank (The bank or department will check: is first time epfo employee)
  - `gross_wage_at_joining_inr` → bank (The bank or department will check: gross wage at joining (₹))
  - `joining_date_in_scheme_period` → bank (The bank or department will check: joining date in scheme period)
  - `establishment_epfo_covered` → bank (The bank or department will check: establishment epfo covered)
  - `uan_face_authenticated_on_umang` → bank (The bank or department will check: uan face authenticated on umang)

#### Pradhan Mantri Viksit Bharat Rozgar Yojana - Part B Employer Incentive (`pm-viksit-bharat-rozgar-yojana-part-b-employer-incentive`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** establishment is covered under the EPF and MP Act, 1952, including eligible exempted establishments; establishment files ECRs with contributions regularly and meets the applicable threshold; new employment is created during 01 August 2025 to 31 July 2027 and concerns first timers or re-joiners; net employment is at least two additional employees where baseline is below 50, or at least five where baseline is 50 or above; new employee gross wage at joining is up to INR 100000; employer satisfies the applicable baseline and rolling-average tests and employees complete six months with the same employer
- **Exclusions:** no incentive for old employees who joined before 01 August 2025; no benefit for months in which the threshold is not met, with no extension of the incentive period; establishments with the specified pending or non-complied EPFO inquiries, fraud FIRs or unresolved irregularity findings; claims that ignore the distinction between employer Part B reimbursement and employee Part A incentive; benefits for employment created after 31 July 2027, except that such employment may count toward threshold determination as specified in the guideline
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `establishment_epfo_covered` → bank (The bank or department will check: establishment epfo covered)
  - `new_employment_created_during_scheme_period` → bank (The bank or department will check: new employment created during scheme period)
  - `new_employee_gross_wage_at_joining_inr` → bank (The bank or department will check: new employee gross wage at joining (₹))
  - `ecr_filed_with_contributions` → bank (The bank or department will check: ecr filed with contributions)
  - `additional_employment_threshold_met` → bank (The bank or department will check: additional employment threshold)

### Ministry of Micro, Small and Medium Enterprises

#### Public Procurement Policy for Micro and Small Enterprises (MSEs) (`public-procurement-policy-for-micro-and-small-enterprises`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** enterprise must satisfy the relevant procurement notice and buyer requirements; Udyam or other current registration evidence may be required by the tender route; benefits are procurement-policy measures, not an automatic award or cash entitlement
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `procurement_opportunity_available` → bank (The bank or department will check: procurement opportunity)
  - `procurement_documents_ready` → bank (The bank or department will check: procurement documents)

### Ministry of Micro, Small and Medium Enterprises - ASPIRE

#### A Scheme for Promoting Innovation, Rural Industry and Entrepreneurship (ASPIRE) (`aspire-innovation-rural-industry-entrepreneurship`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** institutional eligibility and approval route apply; current availability and component rules must be verified
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_host_institute` → bank (The bank or department will check: eligible host institute)
  - `aspire_current_route_available` → bank (The bank or department will check: aspire current route)

### Ministry of Micro, Small and Medium Enterprises - ATI

#### Assistance to Training Institutions (ATI) (`assistance-to-training-institutions-ati`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** institution must satisfy the current ATI guidelines; infrastructure and programme-support routes have different conditions; training providers may need enrolment with an eligible national-level EDI
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_training_institution` → bank (The bank or department will check: eligible training institution)
  - `ati_proposal_ready` → bank (The bank or department will check: ati proposal)

### Ministry of Micro, Small and Medium Enterprises - Development Commissioner

#### Entrepreneurship and Skill Development Programme (ESDP) (`entrepreneurship-and-skill-development-programme-esdp`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** specific programme component and implementing agency determine eligibility; course, participant and institution requirements apply; local programme schedule must be checked
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `esdp_component_available` → bank (The bank or department will check: esdp component)
  - `participant_or_institution_eligible` → bank (The bank or department will check: participant or institution)

#### Micro and Small Enterprises Cluster Development Programme (MSE-CDP) (`micro-and-small-enterprises-cluster-development-programme`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** proposal must concern an identifiable MSE cluster or eligible industrial area; cluster beneficiaries and implementing SPV or public proposal route must satisfy the current guidelines; state government, autonomous body or MSME field institute route may be required
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `cluster_or_collective_proposal` → bank (The bank or department will check: cluster or collective proposal)
  - `eligible_implementing_body` → bank (The bank or department will check: eligible implementing body)

#### MSME Technology Centres, Tool Rooms and Extension Centres (`msme-technology-centres-tool-rooms-extension-centres`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the requested service must be offered by a relevant Technology Centre or Extension Centre; the business or participant must satisfy the selected centre's service, training, sector, location and documentation requirements; centre capacity, fees, concessions and local programme schedule must be confirmed directly; institutional establishment and expansion targets do not create an automatic business grant or service entitlement
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `selected_official_technology_centre` → bank (The bank or department will check: selected official technology centre)
  - `requested_centre_service_available` → bank (The bank or department will check: requested centre service)
  - `centre_specific_documents_ready` → bank (The bank or department will check: centre specific documents)

### Ministry of Micro, Small and Medium Enterprises - International Cooperation

#### International Cooperation (IC) Scheme (`msme-international-cooperation-scheme`) — active, central, India, international, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** The applicant must fit the applicable IC component and current official call.; The proposed activity and claimed costs must fall within the eligible component and call conditions.
- **Exclusions:** component-specific eligibility and eligible-cost rules apply; call dates, applicant categories, caps and reimbursement treatment must be confirmed from the current notice
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `ic_component_selected` → bank (The bank or department will check: ic component)
  - `ic_call_open` → bank (The bank or department will check: ic call open)

### Ministry of Micro, Small and Medium Enterprises - Khadi and Village Industries Commission

#### Khadi Gramodyog Vikas Yojana (KGVY) (`khadi-gramodyog-vikas-yojana`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: manufacturing

- **Conditions:** the applicant must fit the current KVY or GVY component and its prescribed beneficiary or institution category; institutional components may require KVIC certification, registration, assessment, an approved proposal or a current notice; artisan and unit support depends on the relevant activity, training, toolkit, technology, common-facility or market component; the application or selection route is through the applicable KVIC, KVIB, Khadi Institution, NGO, DIC or notified implementing channel; Component eligibility, documents, beneficiary selection and support terms are set in the current notice; check it before applying.
- **Machine criteria:** 5 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `received_govt_subsidy_before` → stage18: Has taken a government subsidy or scheme loan before (`received_govt_subsidy_before`, stage 1)
  - `khadi_artisan_or_institution_registered` → bank (The bank or department will check: Khadi artisan or institution registration with KVIC/KVIB)
  - `activity_category_verified` → bank (The bank or department will check: activity category)
  - `current_component_call_verified` → bank (The bank or department will check: current component call)

### Ministry of Micro, Small and Medium Enterprises - MSME Competitive LEAN

#### MSME Competitive (LEAN) Scheme (`msme-competitive-lean-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** registered on the Udyam portal; Common Facility Centres under SFURTI and MSE-CDP may also be eligible; Lean pledge and level-specific implementation route apply
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `udyam_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `lean_pledge_completed` → bank (The bank or department will check: lean pledge)

### Ministry of Micro, Small and Medium Enterprises - MSME Samadhaan

#### MSME Samadhaan - Delayed Payment Assistance (`msme-samadhaan-delayed-payment-assistance`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** valid Udyam Registration; delayed payment claim against buyer
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `enterprise_status` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `has_udyam` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `delayed_payment_claim_present` → bank (The bank or department will check: delayed payment claim present)

### Ministry of Micro, Small and Medium Enterprises - National SC-ST Hub

#### National Scheduled Caste and Scheduled Tribe Hub (NSSH) (`national-scheduled-caste-scheduled-tribe-hub`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** SC/ST ownership threshold depends on entity form; current successor or extension notice must be verified
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `sc_st_ownership_percent` → stage18: Business form (`entity_type`, stage 8), Social category (`social_category`, stage 1), Share owned by SC or ST owners (`sc_st_ownership_band`, stage 8) (Derived from entity_type, social_category, sc_st_ownership_band)
  - `nssh_current_route_verified` → bank (The bank or department will check: nssh current route)

### Ministry of Micro, Small and Medium Enterprises - PM Vishwakarma

#### PM Vishwakarma (`pm-vishwakarma`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: manufacturing, services_retail

- **Conditions:** the applicant works with hands and tools in an identified traditional trade; the applicant is self-employed in the unorganised sector; the applicant is engaged in the concerned trade on the registration date; the applicant must not have availed a similar Central or State self-employment/business loan in the past five years; only one member of the family may register
- **Exclusions:** government employees and their family members; benefits are not released until the prescribed multi-stage verification is completed
- **Machine criteria:** 6 total — Stage 1–8: 4, Stage 9: 2, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `traditional_trade` → stage9: Your traditional trade (`artisan_trade`, stage 9) (Needs a Stage 9 detail)
  - `self_employed_artisan` → stage9: Your traditional trade (`artisan_trade`, stage 9) (Needs a Stage 9 detail)
  - `prior_scheme_within_5_years` → stage18: Taken in the last 5 years (`prior_scheme_within_5_years`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `family_govt_employee` → stage18: Family member in government service (`family_govt_employee`, stage 8)

### Ministry of Micro, Small and Medium Enterprises - Promotion of MSMEs in NER and Sikkim

#### Promotion of MSMEs in North Eastern Region and Sikkim (`msme-promotion-north-eastern-region-sikkim-infrastructure`) — active, central, India, North Eastern Region, Sikkim, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** proposal must be made by an eligible State Government or State organization engaged in MSME promotion; project must fit a mini technology centre, industrial estate or tourism common-facility component; a detailed project report, project site, implementation agency and outcome plan are required; geo-tagging is mandatory for the project; State contribution, land and costs above the permitted Central assistance must be arranged by the State or implementing agency; proposal must follow the MSME-DFO, O/o DC MSME and Project Approval and Monitoring Committee route
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `state_or_state_agency_applicant_verified` → bank (The bank or department will check: state or state agency applicant)
  - `ner_or_sikkim_project_verified` → bank (The bank or department will check: ner or sikkim project)
  - `dpr_and_geo_tagging_ready` → bank (The bank or department will check: dpr and geo tagging)
  - `state_contribution_available` → bank (The bank or department will check: state contribution)

### Ministry of Micro, Small and Medium Enterprises - RAMP

#### MSE Green Investment and Financing for Transformation (MSE GIFT) (`mse-green-investment-and-financing-for-transformation`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** Udyam registration required; loan must be routed through an eligible participating lending institution; project must fit an eligible green or climate-related sector
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `udyam_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `green_project_category` → bank (The bank or department will check: green project category)
  - `participating_lender` → bank (The bank or department will check: participating lender)

#### MSE Scheme on Online Dispute Resolution (MSE-ODR) (`mse-online-dispute-resolution-scheme`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** registered on Udyam or Udyam Assist Platform; the dispute and filing must fit the applicable MSMED Act and MSEFC route
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `udyam_or_uap_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `delayed_payment_matter` → bank (The bank or department will check: delayed payment matter)

#### MSE Scheme for Promotion and Investment in Circular Economy (MSE SPICE) (`mse-scheme-for-promotion-and-investment-in-circular-economy`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** Udyam registration required; brownfield project required; subsidy applies to eligible plant and machinery
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `udyam_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `is_brownfield_project` → bank (The bank or department will check: is brownfield project)
  - `circular_economy_project` → bank (The bank or department will check: circular economy project)

#### MSME Trade Enablement and Marketing (TEAM) Initiative (`msme-trade-enablement-and-marketing-team-initiative`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the enterprise must fit the current MSE route; specific onboarding, product and partner conditions apply; current geographic or cohort availability must be checked
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `team_onboarding_route_available` → bank (The bank or department will check: team onboarding route)
  - `product_catalogue_ready` → bank (The bank or department will check: product catalogue)

### Ministry of Micro, Small and Medium Enterprises - SFURTI

#### Scheme of Fund for Regeneration of Traditional Industries (SFURTI) (`scheme-for-fund-for-regeneration-of-traditional-industries-sfurti`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: manufacturing

- **Conditions:** proposal and cluster must satisfy the current scheme process
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `traditional_industry_cluster_identified` → bank (The bank or department will check: traditional industry cluster)
  - `sfurti_proposal_route_open` → bank (The bank or department will check: sfurti proposal route open)

### Ministry of Micro, Small and Medium Enterprises - SRI Fund / NVCFL

#### Self-Reliant India (SRI) Fund (`self-reliant-india-sri-fund-msme-growth-capital`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the enterprise must be an MSME as defined under the MSMED Act, as amended from time to time; the enterprise should be viable or have high-growth potential and fit the applicable daughter-fund mandate; the enterprise must be evaluated through an empanelled daughter fund; SRI is not a direct founder application or guaranteed entitlement; the enterprise must satisfy the applicable investment strategy, diligence, governance and documentation requirements; the proposed investment must fit the applicable Private Placement Memorandum, SEBI requirements and current fund terms
- **Exclusions:** SRI is not a universal grant, subsidy, interest subvention or government loan; non-profit institutions, NBFCs, financial-inclusion entities, micro-credit entities, SHGs and other financial intermediaries are excluded under the published scheme page; the INR 10,000 crore government provision and approximately INR 50,000 crore leveraged structure are fund-level figures, not an applicant ticket; NVCFL empanels daughter funds; it does not promise investment to every MSME; investment amount, valuation, dilution, governance, exit, milestones, fees, reporting and selection remain daughter-fund and fund-document controlled
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `msme_status_verified` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `viable_or_high_growth_case_verified` → bank (The bank or department will check: viable or high growth case)
  - `empanelled_daughter_fund_mandate_fit_verified` → bank (The bank or department will check: empanelled daughter fund mandate fit)

### Ministry of Micro, Small and Medium Enterprises - Tool Rooms and Technology Centres

#### MSME Tool Rooms and Technology Centres (`msme-tool-rooms-and-technology-centres`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** service, course and centre-specific eligibility applies; industrial units and training applicants use different routes; current centre catalogue, fees, schedule and capacity must be checked
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `technology_or_training_need` → bank (The bank or department will check: technology or training need)
  - `eligible_centre_route_available` → bank (The bank or department will check: eligible centre route)

### Ministry of New and Renewable Energy - PM-KUSUM

#### Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyaan (PM-KUSUM) (`pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: agri

- **Conditions:** component-specific beneficiary, land, pump and capacity conditions apply; state designated implementing department, DISCOM and allocation route apply; projects must be completed and documented within the applicable sanction and implementation conditions; current extension and state allocation must be confirmed
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `pm_kusum_component_selected` → bank (The bank or department will check: pm kusum component)
  - `state_implementing_route_available` → bank (The bank or department will check: state implementing route)
  - `current_pm_kusum_period_or_extension_verified` → bank (The bank or department will check: current pm kusum period or extension)

### Ministry of Petroleum and Natural Gas - CBG/BAM

#### Financial Assistance to CBG Producers for Biomass Aggregation Machinery (BAM) (`mopng-cbg-biomass-aggregation-machinery`) — paused, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the CBG project must use at least 50% agricultural-residue biomass as feedstock according to the DPR; installed or proposed CBG capacity must be at least 2 TPD; the CBG project must be registered on the GOBARdhan portal; an under-construction project must have at least 50% physical progress as per the DPR; the applicant must apply before procuring the biomass aggregation machinery; the same machinery must not receive another Central or State subsidy/assistance
- **Machine criteria:** 6 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 6, unmapped: 0.
  - `cbg_capacity_tpd` → bank (The bank or department will check: cbg capacity tpd)
  - `agri_residue_feedstock_percent` → bank (The bank or department will check: agri residue feedstock percent)
  - `gobardhan_registration_verified` → bank (The bank or department will check: gobardhan registration)
  - `bam_not_yet_purchased` → bank (The bank or department will check: bam not yet purchased)
  - `duplicate_subsidy_on_same_machinery` → bank (No earlier subsidy on the same machinery)
  - `current_bam_application_window_open_or_extension_verified` → bank (The bank or department will check: current bam application window open or extension)

### Ministry of Ports, Shipping and Waterways

#### Shipbuilding Financial Assistance Scheme (SBFAS) (`shipbuilding-financial-assistance-scheme-sbfas`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the applicant is an eligible shipyard constructing a vessel under a qualifying shipbuilding contract; the contract date and approval route fall within the current SBFAS eligibility boundary; the major portion of the vessel hull is constructed and assembled in India and major machinery, equipment installation, commissioning and tests/trials meet the guideline conditions; the vessel satisfies the applicable domestic-content requirement and the domestic-content value can be certified by the prescribed Chartered Accountant route; the shipyard applies on the SBFAS web portal within 45 days of signing the contract and submits the prescribed contract, project and financial evidence; the vessel is not excluded by Schedule I and the project is not improperly claiming duplicate support for the same vessel
- **Exclusions:** ordinary logistics, shipping-company operations or vessel ownership without an eligible shipyard construction contract; vessels excluded under Schedule I or contracts outside the current date and approval boundaries; domestic content below 30 percent, which receives nil SBFAS support; construction, assembly, machinery installation, commissioning or testing that does not satisfy the India-location conditions; applications submitted outside the 45-day route without an applicable official exception; the contract price, fair price and calculated assistance must follow the lowest-price and re-evaluation rules; no scheme outlay is an applicant entitlement; the same vessel must not be represented as receiving duplicate central or State support where the current guidelines prohibit it
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `eligible_indian_shipyard` → bank (The bank or department will check: eligible indian shipyard)
  - `qualifying_vessel_contract_signed` → bank (The bank or department will check: qualifying vessel contract signed)
  - `major_hull_construction_in_india` → bank (The bank or department will check: major hull construction in india)
  - `domestic_content_percent` → bank (The bank or department will check: domestic content percent)
  - `sbfas_application_within_deadline` → bank (The bank or department will check: sbfas application within deadline)

### Ministry of Ports, Shipping and Waterways - National Shipbuilding Mission

#### Shipbuilding Development Scheme - Brownfield Capacity Expansion (`shipbuilding-development-scheme-brownfield-capacity-expansion`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the applicant is an existing Indian shipyard with the required operating history and current guideline eligibility; the project expands, modernizes or upgrades shipbuilding or repair capacity and contains eligible items under Schedule I; the applicant prepares a prescribed DPR and obtains IA/NSbM approval; the applicant demonstrates complete financial closure for the approved project cost before the first grant instalment; the project accepts third-party monitoring, completion certification, utilization and milestone reporting
- **Exclusions:** new greenfield clusters belong to the separate Greenfield component; capital assistance is calculated case-by-case on approved eligible project cost and is not a guaranteed maximum for every applicant; a later project phase or expansion requires fresh application and appraisal; the first instalment requires complete financial closure for the entire expansion; unsupported land, ordinary working capital, ineligible assets or costs outside Schedule I cannot be assumed eligible; sanction, grant release, monitoring and completion are conditional
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `existing_indian_shipyard` → bank (The bank or department will check: existing indian shipyard)
  - `shipyard_operational_three_years_before_2025_09_24` → bank (The bank or department will check: shipyard operational three years before 2025 09 24)
  - `brownfield_expansion_dpr_ready` → bank (The bank or department will check: brownfield expansion dpr)
  - `complete_financial_closure_ready` → bank (The bank or department will check: complete financial closure)

#### Shipbuilding Development Scheme - Greenfield Shipbuilding Cluster Development (`shipbuilding-development-scheme-greenfield-cluster`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the proposal is for an approved or eligible greenfield shipbuilding cluster and not an ordinary standalone yard subsidy; the SPV has the required State-Centre or eligible Central-entity structure and responsibilities; the SPV prepares a prescribed Detailed Project Report and identifies eligible cluster infrastructure; the cluster secures the applicable in-principle/final approval, implementation-agency and National Shipbuilding Mission route; the project can meet KPIs, quarterly reporting, monitoring, climate-resilience, insurance and utilization conditions
- **Exclusions:** ordinary private development without an eligible SPV/cluster route; all proposed infrastructure is not automatically funded; support is limited to eligible items essential to cluster viability; anchor-shipyard commercial assets and common maritime assets remain distinct; capital assistance is subject to DPR, approval, KPI, monitoring and utilization evidence; scheme outlay and current cluster status are not an individual applicant entitlement
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_greenfield_cluster_entity` → bank (The bank or department will check: eligible greenfield cluster entity)
  - `greenfield_cluster_dpr_ready` → bank (The bank or department will check: greenfield cluster dpr)
  - `nsbm_or_ia_route_confirmed` → bank (The bank or department will check: nsbm or ia route)
  - `eligible_cluster_infrastructure_identified` → bank (The bank or department will check: eligible cluster infrastructure)

#### Shipbuilding Development Scheme - Shipbuilding Risk Coverage (`shipbuilding-development-scheme-risk-coverage`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the risk falls within an approved SbDS shipbuilding-related coverage product; the applicant or insured party satisfies the current insurer/credit-risk agency and vessel/project terms; a Government-nominated Credit Risk Cover Agency or approved implementation route is available; the policy, premium, exclusions, claim process, security and documentation are confirmed before contract reliance; the application/project fits the SbDS validity and approval boundary
- **Exclusions:** this record is not a direct grant, loan, equity investment or unconditional Government guarantee; coverage is not automatic merely because a shipyard or vessel qualifies for another SbDS component; premiums, deductibles, exclusions, claim settlement and agency product terms must be confirmed; risks outside the approved product, project or policy terms are excluded; draft or proposed products must not be represented as available insurance
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `shipbuilding_project_or_contract_identified` → bank (The bank or department will check: shipbuilding project or contract)
  - `sbds_risk_type_identified` → bank (The bank or department will check: sbds risk type)
  - `approved_credit_risk_product_confirmed` → bank (The bank or department will check: approved credit risk product)

### Ministry of Power

#### Mission on Advanced and High-Impact Research (MAHIR) (`mahir-advanced-high-impact-research-power-startup-support`) — closed, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the proposal must address an approved MAHIR research area or a disruptive technology relevant to the future power or energy sector; the project must have substantial research and innovation content and a clearly defined implementation plan; the expected outcome should be a demonstrable product, prototype, technology or other call-defined deliverable; the applicant must satisfy the specific current RFP, call or proposal format and pass technical, financial and committee evaluation; Indian startups may be considered for pilot projects and commercialization, subject to the applicable approved project and agreement terms
- **Exclusions:** The first call closed on 20 January 2024; there is no open call right now.; MAHIR is not an automatic grant, subsidy or individual startup entitlement; funding, milestones, tranche schedule, project duration, selection method and eligible costs are call- and agreement-specific; the Office Memorandum states that developed technology IP is shared with the Government of India and research agency, and startup pilots have applicable IP-sharing conditions; proposals must not duplicate already funded work or be partly or fully financed by another Government grant where the call certificate requires that declaration
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `mahir_research_or_disruptive_energy_fit_verified` → bank (The bank or department will check: mahir research or disruptive energy fit)
  - `substantial_research_and_innovation_content_verified` → bank (The bank or department will check: substantial research and innovation content)
  - `current_mahir_call_or_rfp_verified` → bank (The bank or department will check: current mahir call or rfp)
  - `technical_and_financial_proposal_ready` → bank (The bank or department will check: technical and financial proposal)

### Ministry of Power - Bureau of Energy Efficiency (ADEETIE)

#### ADEETIE - Assistance for Deployment of Energy Efficient Technologies in MSMEs (`mop-adeetie-energy-efficiency-msme`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** enterprise must be registered on the Udyam portal; enterprise must operate in an identified ADEETIE energy-intensive cluster; project must fall within a covered sector and adopt eligible energy-efficient technology or measure; interest-subvention applicant must avail an eligible loan from a bank or financial institution; eligible loan amount must be between INR 10 lakh and INR 15 crore; up to 75% of project cost may qualify as debt funding for interest subvention; project must achieve and sustain at least 10% energy savings during the scheme period; the current cluster list, technology list, financial-institution route and implementation guideline must be verified
- **Machine criteria:** 7 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 6, unmapped: 0.
  - `udyam_id_operational` → stage18: Has Udyam registration (`udyam_registered`, stage 8)
  - `adeetie_cluster_verified` → bank (The bank or department will check: adeetie cluster)
  - `adeetie_sector_verified` → bank (The bank or department will check: adeetie sector)
  - `eligible_project_loan_inr` → bank (The bank or department will check: eligible project loan (₹))
  - `debt_funding_percent` → bank (The bank or department will check: debt funding percent)
  - `project_energy_savings_percent` → bank (The bank or department will check: project energy savings percent)
  - `bank_or_financial_institution_loan_verified` → bank (The bank or department will check: bank or financial institution loan)

### Ministry of Railways - Railway Board Procurement

#### Indian Railways Procurement Access for DPIIT-Recognized Startups (`railways-dpiit-startup-procurement-access`) — active, central, India, checked 2026-09-08 (STALE (91d)), packs: —

- **Conditions:** startup must be recognized by DPIIT; entity must be a private limited company, registered partnership or LLP in India; incorporation or registration must be within 10 years under the manual definition; turnover must not have exceeded INR 100 crore in any financial year since incorporation or registration; business must work toward innovation, development or improvement of products, processes or services, or have a scalable business model with high employment or wealth-creation potential; entity must not have been formed by splitting up or reconstructing an existing business; bid must satisfy the applicable quality and technical specifications and tender conditions
- **Machine criteria:** 6 total — Stage 1–8: 2, Stage 9: 1, never-asked: 0, bank checks: 3, unmapped: 0.
  - `dpiit_startup_recognition_verified` → stage18: Has DPIIT startup recognition (`dpiit_recognized`, stage 8)
  - `entity_form_eligible` → bank (The bank or department will check: entity form)
  - `startup_age_years` → stage9: Date of incorporation (`incorporation_date`, stage 9), Running since (`operating_since`, stage 4) (Needs a Stage 9 detail)
  - `turnover_since_incorporation_inr` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `quality_and_technical_requirements_met_or_reviewed` → bank (The bank or department will check: quality and technical requirements met or reviewed)
  - `current_tender_route_verified` → bank (The bank or department will check: current tender route)

### Ministry of Skill Development and Entrepreneurship - PM-NAPS

#### Pradhan Mantri National Apprenticeship Promotion Scheme (PM-NAPS / NAPS-2) (`msde-national-apprenticeship-promotion-scheme-2`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the establishment must be eligible to engage apprentices under the Apprentices Act and current portal rules; the employer must create and manage eligible apprenticeship contracts and pay the prescribed stipend; the establishment and apprentice must complete the official portal and DBT-linked process; trade, qualification, age, training-period and establishment conditions depend on the current route and applicable rules
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `eligible_apprenticeship_establishment` → bank (The bank or department will check: eligible apprenticeship establishment)
  - `approved_trade_or_apprenticeship_route` → bank (The bank or department will check: approved trade or apprenticeship route)
  - `apprenticeship_contract_and_stipend_plan_ready` → bank (The bank or department will check: apprenticeship contract and stipend plan)

### Ministry of Skill Development and Entrepreneurship - PMKVY

#### Pradhan Mantri Kaushal Vikas Yojana 4.0 (PMKVY 4.0) (`msde-pradhan-mantri-kaushal-vikas-yojana-4`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: services_retail

- **Conditions:** individual candidates must satisfy the current job-role, route and identity requirements; RPL candidates need prior experience in the relevant job role where required; training providers and RPL project entities must satisfy the current institutional, accreditation, infrastructure and project conditions; course, age, location, batch, assessment and certification availability must be confirmed on the current Skill India route
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `current_skill_india_route_available` → bank (The bank or department will check: current skill india route)
  - `beneficiary_or_provider_route_eligible` → bank (The bank or department will check: beneficiary or provider route)
  - `course_job_role_or_project_verified` → bank (The bank or department will check: course job role or project)

### Ministry of Steel

#### Production Linked Incentive Scheme for Specialty Steel (`production-linked-incentive-specialty-steel`) — closed, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is an eligible Indian company or participating group/JV route under the current PLI documents; the proposed product falls within the applicable specialty-steel target segment or PLI 1.2 product sub-category; the company can demonstrate the committed investment, capacity, production, sales, technology and other scheme evidence required by the applicable round; the company has been selected or a current official application invitation is open; the current record does not assume a new window; claims are made only after the applicable investment and production commitments and verification conditions are satisfied
- **Exclusions:** the scheme outlay, committed investment, capacity or employment figures are not an applicant benefit ceiling; a company not selected under a concluded round must not be told that it can apply through this record without a current official invitation; incentive is performance-linked and depends on approved product, investment, production, sales, reporting and verification conditions; ordinary steel products outside the applicable target categories are excluded; loan, grant, subsidy, reimbursement and PLI values must not be combined into one eligible-value figure; MoU, claim, audit, quality, environmental, labour, tax and other statutory obligations remain separate
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `eligible_indian_steel_company` → bank (The bank or department will check: eligible indian steel company)
  - `specialty_steel_target_category_identified` → bank (The bank or department will check: specialty steel target category)
  - `investment_and_production_commitment_ready` → bank (The bank or department will check: investment and production commitment)
  - `selected_under_pli_round` → bank (The bank or department will check: selected under pli round)
  - `current_pli_application_window_open` → bank (The bank or department will check: current pli application window open)

### Ministry of Textiles (MoT)

#### GREAT - Grant for Research and Entrepreneurship across Aspiring Innovators in Technical Textiles (`great-technical-textiles-startup-grant`) — paused, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the proposal must translate an idea or prototype into a technical-textiles technology or product with commercialization potential; an individual applicant must be an Indian citizen aged at least 21 on the application date and must be incubated or have identified an associated incubator; an individual applicant who is a promoter or shareholder of a technical-textiles startup cannot apply as an individual and must use the startup route if eligible; an individual must have a registered company or startup before release of the grant; a startup must be incorporated as a private limited company, registered partnership or LLP, be registered under Indian company law, have turnover below INR 100 crore in any previous financial year, and be no more than 5 years old at application; at least 51% of startup capital must be owned by resident Indian citizens or ultimately Indian-owned and controlled Indian companies; the startup must have an adequate functional R&D facility or be associated/incubated at an incubator; the project leader and any current employment, NOC, full-time commitment and incubator agreement requirements must be satisfied under the controlling guideline; the application must pass the applicable call, incubator and Empowered Programme Committee review
- **Exclusions:** There is no open call right now; apply when the Ministry of Textiles (NTTM) announces a new GREAT call.; the maximum support is a ceiling for an approved startup and not a guaranteed entitlement; the 10% amount described for incubators is an incubator incentive, not additional startup cash; the incubatee must contribute a minimum 10% of funding in two equal installments under the announced guidelines; an individual promoter/shareholder route is excluded even if the shareholding percentage is small; a promoter holding at least 20% in the applicant startup who is also a co-promoter or partner of another ineligible startup is excluded under the extracted criteria; selection, grant release, milestones, monitoring, eligible costs and commercialization outcomes remain committee- and guideline-controlled
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `technical_textiles_fit_verified` → bank (The bank or department will check: technical textiles fit)
  - `current_great_call_verified` → bank (The bank or department will check: current great call)
  - `applicant_route_verified` → bank (The bank or department will check: applicant route)
  - `incubator_or_functional_rd_capability_verified` → bank (The bank or department will check: incubator or functional rd capability)

### Ministry of Textiles - PLI Textiles

#### Production Linked Incentive (PLI) Scheme for Textiles - Existing Participant Added-Product Track (`production-linked-incentive-textiles-existing-participants-added-products`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant is an existing PLI Textiles applicant or selected participant in the applicable round; fresh investment meets at least 15% of the prescribed minimum threshold where the additional existing-applicant provision applies; the proposed products are within the current amended notified HSN-code lists and GST invoice descriptions correspond to the applicable 8-digit codes; the project unit or separate accounting records satisfy the applicable amended conditions; the current portal confirms the additional application route and accepts the filing
- **Exclusions:** new applicants without the existing-applicant or participant status required by the route; added products or HSN codes not in the current notified annexures; an assumption that the existence of a participant approval automatically approves new products, investment or claims; a claim that treats the scheme outlay or projected turnover as the applicant's benefit; applications made outside the currently notified portal route or window
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `existing_pli_textiles_participant` → bank (The bank or department will check: existing pli textiles participant)
  - `additional_product_or_fresh_investment_route_available` → bank (The bank or department will check: additional product or fresh investment route)
  - `current_notified_hsn_code_match` → bank (The bank or department will check: current notified hsn code match)
  - `fresh_investment_threshold_met` → bank (The bank or department will check: fresh investment threshold)

#### Production Linked Incentive (PLI) Scheme for Textiles - New Applicant Track (`production-linked-incentive-textiles-new-applicants`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant manufactures products in the notified product lists and maintains the required product and accounting evidence; for subsequent rounds, the applicant satisfies the applicable amended minimum plan investment threshold: INR 150 crore for Part I or INR 50 crore for Part II, excluding land and administrative-building cost; the project or separate project unit satisfies the applicable company, distinct-books, investment, turnover and GST invoice conditions; the participant achieves the prescribed threshold turnover and applicable incremental-turnover condition in the performance year; only notified products manufactured by the registered participant and invoiced with the relevant 8-digit HS code are counted
- **Exclusions:** trading, job work, non-notified products, captive consumption or related transactions that do not satisfy the applicable rules; turnover or investment presented as a guarantee of incentive payment; claims that use the original 2021 thresholds without reconciling subsequent amendments; new applications after the latest verified application deadline or outside the notified portal route; land and administrative-building cost counted as eligible plan investment
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `manufactures_notified_textile_products` → bank (The bank or department will check: manufactures notified textile products)
  - `pli_textiles_investment_threshold_met` → bank (The bank or department will check: pli textiles investment threshold)
  - `pli_textiles_turnover_threshold_met` → bank (The bank or department will check: pli textiles turnover threshold)
  - `notified_product_gst_hsn_evidence_ready` → bank (The bank or department will check: notified product gst hsn evidence)
  - `statutory_auditor_certificate_ready` → bank (The bank or department will check: statutory auditor certificate)

### Ministry of Tourism - NIDHI+

#### Incredible India Bed & Breakfast / Homestay Classification (`incredible-india-bed-breakfast-homestay-classification`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: services_retail

- **Conditions:** the establishment is in a State or Union Territory where the Ministry route is applicable and no conflicting State/UT classification scheme controls the route; a homestay owner/promoter and family physically reside in the establishment and let one to six rooms, up to 12 beds; a bed-and-breakfast establishment has an owner-appointed agent or operator residing at the premises and offers one to six lettable rooms, up to 12 beds; the establishment is ready for inspection and can satisfy the applicable facility, safety, hygiene and service checklist
- **Exclusions:** classification does not replace municipal, fire, police, food, building, tax, labour, environmental or State/UT permissions; the Ministry guideline does not create a universal entitlement to approval; the NIDHI+ notice dated 16 March 2026 discontinued fresh voluntary project-approval applications at the construction or pre-construction stage; do not route users to that discontinued service; current State/UT rules may control or vary applicability, fees, documents and approvals
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 1, never-asked: 0, bank checks: 3, unmapped: 0.
  - `hospitality_unit_type` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `room_count` → stage9: Rooms for guests (`rooms_count`, stage 9) (Needs a Stage 9 detail)
  - `bed_count` → bank (The bank or department will check: bed count)
  - `applicable_state_or_ut_route_confirmed` → bank (The bank or department will check: applicable state or ut route)
  - `inspection_readiness` → bank (The bank or department will check: inspection readiness)

### Ministry of Tribal Affairs - PMJVM

#### Pradhan Mantri Janjatiya Vikas Mission (PMJVM) (`pmjvm-tribal-value-chain`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** activity must serve eligible Scheduled Tribe communities and a tribal value chain; route may involve VDVK/producer groups, State Government proposals and TRIFED; support is project and implementation-route dependent, not a direct universal founder grant; MFP, farm/non-farm produce, value addition, procurement and market linkage must be evidenced; FY 2026-27 continuation, local allocation and current operational guideline require verification
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `tribal_group_or_vdvk_verified` → bank (The bank or department will check: tribal group or vdvk)
  - `activity_in_tribal_value_chain` → bank (The bank or department will check: activity in tribal value chain)
  - `state_or_trifed_route_available` → bank (The bank or department will check: state or trifed route)

### Ministry of Tribal Affairs - VCF-ST

#### Venture Capital Fund for Scheduled Tribes (VCF-ST) (`vcf-st-tribal-startups`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** founder or controlling applicant must satisfy the current Scheduled Tribe condition; startup idea or venture must fit the current fund and investment mandate; application is managed through IFCI VCF Ltd or the currently notified fund route; investment terms, dilution, instrument, ticket size and call status require current verification; incubation, due diligence, milestones and reporting may apply
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `st_founder_status_verified` → bank (The bank or department will check: st founder status)
  - `startup_or_innovative_venture_verified` → bank (The bank or department will check: startup or innovative venture)
  - `ifci_vcf_application_route_available` → bank (The bank or department will check: ifci vcf application route)

### Minor Water Resources Department, Government of Bihar

#### Mukhyamantri Nijee Nalkup Yojana, Bihar (`mukhyamantri-nijee-nalkup-yojana-bihar`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Farmer identified under Saat Nischay-2 after joint technical survey; owns at least 0.40 acre (40 decimal) of land, with priority to small and marginal farmers; No existing borewell at the site; no previous grant for borewell construction at the same site; one borewell + one motor pump set per farmer; depth 15–70 metres, diameter 4–6 inches
- **Exclusions:** Applications from over-exploited and critical blocks/panchayats identified by the Central Ground Water Board are not considered
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### NABVENTURES Limited / NABARD - AgriSURE Fund

#### AgriSURE - Agri Fund for Start-ups & Rural Enterprises (`agrisure-agri-fund-startups-rural-enterprises`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** Direct Scheme applicants must be early-stage startups focused on agriculture and rural development opportunities; FoF applicants must be eligible SEBI-registered Category I or Category II AIFs incorporated in India and investing in permitted equity, equity-related instruments and/or debt securities; the startup or AIF must fit the applicable AgriSURE preferred sector, instrument and investment strategy; the applicant must approach NABVENTURES as Investment Manager through the current official contact route and complete the applicable fund diligence and documentation; investment is merit-based and qualifying criteria do not guarantee sanction, contribution or investment
- **Exclusions:** AgriSURE is not a universal grant, subsidy, loan window or guaranteed payment to every startup; the INR 750 crore total corpus, INR 450 crore FoF corpus and INR 300 crore Direct corpus are fund-level figures, not applicant entitlements; FoF and Direct routes must not be merged: FoF invests in AIFs while Direct invests in eligible early-stage startups; targeting approximately 85 startups is a fund objective, not a promise or quota for applicants; no intermediary may charge a fee for seeking assistance from AgriSURE; use the direct NABVENTURES contact route; investment amount, valuation, dilution, governance, repayment/debt terms, fees, milestones, exit and selection remain subject to fund documents and Investment Manager decision
- **Machine criteria:** 7 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 7, unmapped: 0.
  - `applicant_role` → bank (The bank or department will check: applicant role)
  - `direct_scheme_route_verified` → bank (The bank or department will check: direct scheme route)
  - `agriculture_or_rural_focus_verified` → bank (The bank or department will check: agriculture or rural focus)
  - `early_stage_status_verified` → bank (The bank or department will check: early stage status)
  - `fof_route_verified` → bank (The bank or department will check: fof route)
  - `sebi_registered_category_i_or_ii_aif` → bank (The bank or department will check: sebi registered category i or ii aif)
  - `aif_incorporated_in_india` → bank (The bank or department will check: aif incorporated in india)

### National Backward Classes Finance and Development Corporation (NBCFDC)

#### Mahila Samriddhi Yojana (NBCFDC) (`mahila-samriddhi-yojana`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Woman belonging to Backward Classes as notified by Central/State Government; Annual family income up to Rs 3 lakh; For her own business or income-generating activity (directly or through an SHG)
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

#### General Term Loan Scheme (NBCFDC) (`nbcfdc-general-loan-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Entrepreneur belonging to Backward Classes as notified by Central/State Government; Annual family income up to Rs 3,00,000; Income-generating activity: agriculture and allied, small business/artisan/traditional occupation, transport, service sector, or technical/professional trade
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

#### New Swarnima Scheme for Women (NBCFDC) (`new-swarnima-scheme-for-women`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Woman entrepreneur belonging to Backward Classes as notified by Central/State Government; Annual family income up to Rs 3 lakh
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### National Bank for Agriculture and Rural Development (NABARD)

#### Kisan Credit Card (crop and general) (`kisan-credit-card`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Individual/joint borrower farmer who is an owner cultivator; Tenant farmers, oral lessees and sharecroppers; Self-help groups or joint liability groups of farmers including tenant farmers and sharecroppers
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `land_record_verified` → bank (The bank or department will check: land record (khasra/7-12 or equivalent) and possession for the proposed activity)

### National Cooperative Development Corporation - Ayushman Sahakar

#### Ayushman Sahakar - Cooperative Healthcare and Health-Education Support (`ayushman-sahakar-cooperative-healthcare-support`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is registered under a State or Multi-State Cooperative Societies Act; the bye-laws contain suitable provisions to undertake hospital, healthcare or health-education services; the project fits an eligible healthcare, AYUSH, education, insurance, telemedicine, digital-health, margin-money or working-capital activity; the project satisfies the current NCDC appraisal, contribution, security, statutory-permit and financing-route requirements
- **Exclusions:** a private company, LLP or individual cannot use this cooperative-only record without an eligible cooperative applicant; credit linkage does not guarantee sanction, grant, viability-gap funding or interest incentive; healthcare approvals, clinical, education, insurance, pharmacy, environmental, building and local permissions remain separate requirements; converged subsidy or grant retains the other scheme's eligibility and sanction conditions; project cost, rates, funding pattern, security and current NCDC terms may change by circular
- **Machine criteria:** 5 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `activity_codes` → stage18: What you will do (`activity_codes`, stage 2)
  - `healthcare_or_health_education_bye_law_provision` → bank (The bank or department will check: healthcare or health education bye law provision)
  - `required_statutory_permissions_ready` → bank (The bank or department will check: required statutory permissions)
  - `viable_business_plan` → bank (The bank or department will check: viable business plan)

### National Cooperative Development Corporation - Dairy Sahakar

#### Dairy Sahakar - Cooperative Dairy Business and Infrastructure Support (`dairy-sahakar-cooperative-dairy-business-support`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is registered under a State or Multi-State Cooperative Societies Act with suitable bye-law provisions; the project fits dairy production, procurement, processing, quality, value addition, branding, packaging, marketing, transport, storage, export or an eligible supporting activity; the project satisfies current NCDC project assessment, contribution, statutory, security and financing-route requirements
- **Exclusions:** a private dairy company, LLP or individual cannot use this cooperative-only record without an eligible cooperative applicant; credit linkage does not guarantee sanction, grant, subsidy, sales or export approval; food safety, animal husbandry, veterinary, environmental, factory, building, labour and local permissions remain separate requirements; subsidy or interest subvention from another scheme retains its own eligibility and approval conditions; project cost, loan rates, funding pattern, security and current NCDC terms may change
- **Machine criteria:** 5 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_dairy_cooperative` → bank (The bank or department will check: eligible dairy cooperative)
  - `dairy_or_supporting_activity` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `suitable_cooperative_bye_laws` → bank (The bank or department will check: suitable cooperative bye laws)
  - `required_dairy_statutory_permissions_ready` → bank (The bank or department will check: required dairy statutory permissions)
  - `viable_business_plan` → bank (The bank or department will check: viable business plan)

### National Cooperative Development Corporation - Nandini Sahakar

#### Nandini Sahakar - Women Cooperative Enterprise and Credit Support (`nandini-sahakar-women-cooperative-enterprise-support`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the society is registered as a women cooperative under a State or Multi-State Cooperative Societies Act, or has at least 50% women as primary members; the proposed business-plan activity or service falls within NCDC's credit-linkage mandate and is not urban housing; new or innovative activity proposals satisfy the applicable minimum operating-period and current NCDC guidelines; the proposal is viable and passes the applicable direct or State Government/UT financing route, appraisal and security requirements
- **Exclusions:** urban housing activities; membership or application does not guarantee NCDC sanction, subsidy, interest subvention or disbursement; Nandini Sahakar credit linkage must not be presented as a direct grant; converged subsidy or interest subvention retains the other scheme's eligibility and sanction conditions; project-cost limits, funding pattern, rates, security and current lending terms can change under NCDC circulars
- **Machine criteria:** 5 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 5, unmapped: 0.
  - `registered_as_women_cooperative` → bank (The bank or department will check: registered as women cooperative)
  - `women_primary_members_percent` → bank (The bank or department will check: women primary members percent)
  - `ncdc_credit_linkage_activity` → bank (The bank or department will check: ncdc credit linkage activity)
  - `urban_housing_activity` → bank (The bank or department will check: urban housing activity)
  - `viable_business_plan` → bank (The bank or department will check: viable business plan)

### National Cooperative Development Corporation - Yuva Sahakar

#### Yuva Sahakar - Cooperative Enterprise Support and Innovation Scheme (`yuva-sahakar-cooperative-enterprise-support-innovation`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** the applicant is a cooperative society with a new, innovative or value-chain-enhancement project; the society has operated for at least three months; the society has positive net worth; the society satisfies the applicable cash-loss, project-viability, contribution, security and NCDC appraisal conditions; the project activity and any proposed subsidy or convergence fit the current NCDC and implementing-scheme rules
- **Exclusions:** a newly registered company, LLP or sole proprietorship cannot use this cooperative-only record unless it is an eligible cooperative society; membership or application does not guarantee NCDC sanction, subsidy or interest incentive; working capital included in the project is subject to the stated percentage cap and current NCDC terms; subsidy under another government scheme is conditional on that scheme's separate eligibility and approval; project cost, rates, security and category preferences can change through NCDC circulars
- **Machine criteria:** 5 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `registration_age_years` → stage18: Running since (`operating_since`, stage 4) (Derived from operating_since)
  - `positive_net_worth` → bank (The bank or department will check: positive net worth)
  - `new_innovative_or_value_chain_project` → bank (The bank or department will check: new innovative or value chain project)
  - `viable_business_plan` → bank (The bank or department will check: viable business plan)

### National Jute Board

#### Improved Cultivation and Advanced Retting Exercise (I-CARE), Jute (`icare-jute-cultivation-scheme`) — active, central, west_bengal, bihar, assam, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Small and marginal jute grower registered in the scheme by the Jute Corporation of India with farmer societies/cooperatives/PACSs/KVKs/farmers' clubs; Formal consent to use land for scientific retting pond construction by the State Department; Willingness to adopt scientific cultivation and microbial retting
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `jci_registration_verified` → bank (The bank or department will check: registration as a jute grower with the Jute Corporation of India)

#### Jute Design Resource Centre Scheme (`jute-design-resource-centre-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant is a jute artisan, an MSME unit, an exporter, a women SHG, or a Jute Raw Material Centre & Production Centre trained beneficiary; Formal request for sharing of jute bag designs developed/stored by the Jute Design Resource Centre
- **Exclusions:** Design specifications for trademarked products must be kept confidential; trademark registration costs are borne by the applicant
- **Machine criteria:** 1 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)

#### Jute Diversification Scheme (`jute-diversification-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Bona fide Indian agency/citizen: reputed registered jute entrepreneur, manufacturer, exporter, merchant trader, NGO, cooperative society, federation, PSU or organisation; At least 3 years' engagement in identification, bulk production, skill training and marketing of jute diversified products; Office/infrastructure requirements (minimum office space with computer/email; 500 sq ft for a Jute Resource-cum-Production Centre) and minimum evaluation marks for selection
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `jute_experience_verified` → bank (The bank or department will check: at least three years' engagement in jute diversified products (production, training or marketing))

### National Minorities Development and Finance Corporation - Micro-Finance Scheme

#### NMDFC Micro-Finance Scheme for Minority SHGs (`nmdfc-micro-finance-shg`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** beneficiary must belong to a notified minority community under the selected current credit line; beneficiaries must be organized into an eligible SHG and satisfy thrift, credit and SCA requirements; Credit Line 1 and Credit Line 2 have different income, member-level, group-level, interest and repayment terms; the route is implemented through State Channelizing Agencies and current SHG/partner rules; women-focused and minority-composition conditions must be verified against the current guideline and SCA
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `eligible_shg_verified` → bank (The bank or department will check: eligible shg)
  - `notified_minority_status_verified` → stage18: From a notified minority community (`minority_community`, stage 1) (Derived from minority_community)
  - `annual_family_income_inr` → stage18: Yearly family income (`annual_family_income_band`, stage 1) (Derived from annual_family_income_band)
  - `sca_microfinance_route_available` → bank (The bank or department will check: sca microfinance route)

### National Minorities Development and Finance Corporation - Term Loan Scheme

#### NMDFC Term Loan Scheme for Employment-Generating Ventures (`nmdfc-term-loan-employment-venture`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must belong to a notified minority community: Muslim, Christian, Sikh, Buddhist, Parsi or Jain; Credit Line 1 applies to annual family income up to INR 3 lakh and Credit Line 2 applies to annual family income up to INR 8 lakh, subject to current policy confirmation; venture must be commercially viable and technically feasible under the selected route; application and appraisal are handled through State Channelizing Agencies or banking partners; credit line, project cost, beneficiary contribution, interest, moratorium and repayment terms must be selected and verified separately; women beneficiaries may receive the stated Credit Line 2 rate concession subject to current terms
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `notified_minority_status_verified` → stage18: From a notified minority community (`minority_community`, stage 1) (Derived from minority_community)
  - `annual_family_income_inr` → stage18: Yearly family income (`annual_family_income_band`, stage 1) (Derived from annual_family_income_band)
  - `venture_commercially_viable` → bank (The bank or department will check: venture commercially viable)
  - `sca_or_banking_partner_route` → bank (The bank or department will check: sca or banking partner route)

### National Minorities Development and Finance Corporation - Virasat Scheme

#### NMDFC Virasat Credit Scheme for Craftpersons (`nmdfc-virasat-artisan-credit`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** applicant must belong to a notified minority community and be engaged in an eligible craft/artisan occupation; credit may support working capital and fixed capital for equipment, tools, machinery or raw material; Credit Line 1 and Credit Line 2 income and interest conditions apply; application is routed through the relevant SCA/partner and requires current artisan/activity evidence; female artisan rate concession is subject to current scheme terms
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `notified_minority_status_verified` → stage18: From a notified minority community (`minority_community`, stage 1) (Derived from minority_community)
  - `eligible_artisan_activity_verified` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `annual_family_income_inr` → stage18: Yearly family income (`annual_family_income_band`, stage 1) (Derived from annual_family_income_band)
  - `sca_or_partner_route_available` → bank (The bank or department will check: sca or partner route)

### National SC-ST Hub - SCLCSS

#### Special Credit Linked Capital Subsidy Scheme (SCLCSS) (`special-credit-linked-capital-subsidy-scheme-sclcss`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** new plant, machinery or equipment; term loan from an eligible Prime Lending Institution
- **Machine criteria:** 4 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `sc_st_owned` → stage18: Social category (`social_category`, stage 1) (Derived from social_category)
  - `new_plant_machinery_or_equipment` → bank (The bank or department will check: new plant machinery or equipment)
  - `term_loan_from_prime_lending_institution` → bank (The bank or department will check: term loan from prime lending institution)

### National Safai Karamcharis Finance and Development Corporation (NSKDC)

#### Green Business Scheme (NSKDC) (`green-business-scheme`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant is a Safai Karamchari, scavenger, or a dependant of one, identified through the State Channelising Agency
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `safai_karmachari_or_dependant_identified` → bank (The bank or department will check: Safai Karamchari, scavenger or dependant identification by the State Channelising Agency)

### National Scheduled Castes Finance and Development Corporation

#### NSFDC Income-Generating Credit Schemes (`nsfdc-income-generating-credit`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** applicant must belong to the Scheduled Caste community and hold a valid caste certificate; annual family income from all sources must not exceed INR 5 lakh for loan assistance, stated as applicable from 7 January 2026 and subject to amendment; project or activity must be legal and viable under the selected credit track; application must be routed through an authorized State Channelizing Agency or other channel partner; direct applicant correspondence to NSFDC is not the loan route; product-specific project cost, loan ceiling, interest, margin, moratorium and repayment terms apply
- **Machine criteria:** 4 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `scheduled_caste_status_verified` → bank (The bank or department will check: scheduled caste status)
  - `annual_family_income_inr` → stage18: Yearly family income (`annual_family_income_band`, stage 1) (Derived from annual_family_income_band)
  - `income_generating_activity_viable` → bank (The bank or department will check: income generating activity viable)
  - `authorized_channel_partner_route` → bank (The bank or department will check: authorized channel partner route)

### National Scheduled Castes Finance and Development Corporation (NSFDC)

#### Micro Credit Finance Scheme (NSFDC) (`micro-credit-finance-nsfdc`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant belongs to a Scheduled Caste community (partnership firms/cooperatives only if all members are SC); Annual family income below Rs 3,00,000 (rural and urban, w.e.f. 08.03.2018)
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### National Scheduled Tribes Finance and Development Corporation - TRIFED Empanelled Artisan Assistance

#### NSTFDC Assistance for TRIFED-empanelled Tribal Artisans (`nstfdc-trifed-empanelled-artisan-credit`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** applicant must be a Scheduled Tribe artisan or eligible group; individual or group must satisfy the current TRIFED empanelment condition; finance is for project-related assets and working capital; individual and SHG/cooperative ceilings are separate and must not be combined; current SCA, contribution, rate and repayment terms require confirmation
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `scheduled_tribe_artisan_verified` → bank (The bank or department will check: scheduled tribe artisan)
  - `trifed_empanelment_verified` → bank (The bank or department will check: trifed empanelment)
  - `artisan_credit_route_available` → bank (The bank or department will check: artisan credit route)

### National Scheduled Tribes Finance and Development Corporation - Term Loan Scheme

#### NSTFDC Term Loan Scheme for Scheduled Tribe Entrepreneurs (`nstfdc-term-loan-st-entrepreneurs`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** applicant or required share of cooperative membership must belong to the Scheduled Tribes community; project must be viable and income-generating; application is routed through an NSTFDC State Channelising Agency or approved partner; project cost, finance share, promoter contribution/subsidy, income ceiling and beneficiary rate must be reconciled against the current scheme; security, repayment and monitoring terms are determined under the current appraisal
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `scheduled_tribe_status_verified` → bank (The bank or department will check: scheduled tribe status)
  - `viable_income_generating_project_verified` → bank (The bank or department will check: viable income generating project)
  - `nstfdc_sca_route_available` → bank (The bank or department will check: nstfdc sca route)

### National Small Industries Corporation - Ministry of Micro, Small and Medium Enterprises

#### NSIC Consortia & Tender Marketing Scheme (`nsic-consortia-and-tender-marketing-scheme`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** enterprise must meet the current NSIC scheme and tender requirements; consortia participation, product capability and tender-specific documents apply; procurement opportunity and bid terms control final eligibility
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `tender_or_bulk_order_available` → bank (The bank or department will check: tender or bulk order)
  - `tender_documents_ready` → bank (The bank or department will check: tender documents)

#### Performance and Credit Rating Scheme for Micro and Small Enterprises (`performance-and-credit-rating-scheme-for-micro-and-small-enterprises`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** enterprise must be registered in India as an MSE; rating agency must be selected from the applicable NSIC-empanelled route; reimbursement is subject to scheme conditions and current fund availability
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `rating_agency_route_available` → bank (The bank or department will check: rating agency route)
  - `rating_information_ready` → bank (The bank or department will check: rating information)

### Office of Development Commissioner (Handicrafts) - NHDP

#### National Handicrafts Development Programme - Marketing Support and Services (`nhdp-marketing-support-services-handicrafts`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: manufacturing

- **Conditions:** the applicant is an eligible agency or organization under the current MSS guidelines and notice; the proposal or participation fits an approved domestic or international marketing activity and is submitted through the prescribed field-office or official notice route; the project supports handicraft artisans or eligible sector products and follows the applicable event, stall, branding, reporting and utilization conditions
- **Exclusions:** an individual artisan should not be shown as automatically entitled to a project grant under the agency proposal route; a listing in an annual calendar does not guarantee selection, stall allotment, reimbursement or sales; third-party event organizers and partner offerings require separate due diligence; project support must not be combined with unrelated MSME marketing benefits
- **Machine criteria:** 3 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 3, unmapped: 0.
  - `handicraft_sector_activity` → bank (The bank or department will check: handicraft sector activity)
  - `eligible_nhdp_mss_organization_or_group` → bank (The bank or department will check: eligible nhdp mss organization or group)
  - `current_mss_notice_or_event_route_available` → bank (The bank or department will check: current mss notice or event route)

#### National Handicrafts Development Programme - Skill Development in Handicraft Sector (`nhdp-skill-development-handicraft-sector`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: manufacturing

- **Conditions:** the participant is an artisan with the relevant craft evidence, including PAHCHAN-card evidence where required for the component; the training, workshop or design activity is part of an approved current proposal or official programme route; the implementing agency and batch satisfy the component's prescribed norms
- **Exclusions:** training availability is not a guaranteed grant, job, loan or market order; individual eligibility can differ by component, craft and programme notice; the implementing agency must not claim a current opening solely from an old guideline or archived notice; attendance, certification and any toolkit or stipend condition must be verified from the current programme notice
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `relevant_handicraft_craft_identified` → bank (The bank or department will check: relevant handicraft craft)
  - `artisan_or_handicraft_participant` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `current_nhdp_skill_programme_available` → bank (The bank or department will check: current nhdp skill programme)

### Office of the Development Commissioner (Handlooms)

#### Marketing Incentive under Handloom Marketing Assistance (NHDP) (`handloom-marketing-assistance`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Handloom agency: state-level handloom corporations, apex cooperative societies, national-level organisations, primary weavers' cooperative societies, producer companies, SHGs, JLGs, federations or other eligible handloom entities; Final transaction of product sale is to the consumer, using Handloom Mark or India Handloom Brand; Average handloom-product sales turnover of the last 3 years is used for incentive calculation
- **Exclusions:** Sales by one handloom agency to another, agency-to-apex/federation/corporation sales, sales to government departments/agencies, and barter sales are not eligible
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `handloom_mark_verified` → bank (The bank or department will check: Handloom Mark / India Handloom Brand usage and final consumer sale transaction)

### Office of the Development Commissioner (MSME)

#### Udyam Registration (`udyam-registration`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite

- **Conditions:** PAN and GSTIN are required where applicable; Aadhaar is required; the applicable proprietor, managing partner, karta or authorised signatory must provide it; one enterprise must not file more than one Udyam Registration; multiple activities may be specified in one registration
- **Machine criteria:** 2 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `country` → stage18: State (`state`, stage 3) (Derived from state)

### Office of the Development Commissioner (MSME) - Innovative

#### MSME Innovative (Incubation, Design and IPR) (`msme-innovative-incubation-design-ipr`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** component-specific eligibility must be met; Udyam registration may be required for MSME applicants
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `innovative_component_selected` → bank (The bank or department will check: innovative component)
  - `current_component_call_or_route_available` → bank (The bank or department will check: current component call or route)

### Office of the Development Commissioner (MSME) - PMS

#### IITF 2026 under Procurement and Marketing Support Scheme (`iitf-2026-pms-domestic-trade-fair`) — closed, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** the enterprise must be an eligible MSE under the applicable PMS component; valid Udyam registration must exist as of 31 August 2026; the application must be submitted through the official PMS event route before the deadline
- **Exclusions:** applications received after 20 September 2026 are not considered; stall fee or receipt is not required at application stage and must not be represented as an upfront application fee; event participation and allotment are not guaranteed
- **Machine criteria:** 3 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `udyam_registration_valid_as_of` → bank (Your Udyam registration was valid on the scheme cut-off date)
  - `pms_event_application_open` → bank (The bank or department will check: pms event application open)

#### Procurement and Marketing Support (PMS) Scheme (`procurement-and-marketing-support-pms`) — active, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** eligible MSE under the applicable PMS component; event or activity must be approved under the current scheme process
- **Exclusions:** support is event and component specific; illustrative guideline caps cannot be treated as a current universal entitlement
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `enterprise_size` → stage18: Yearly sales (expected) (`annual_turnover_band`, stage 5) (Derived from annual_turnover_band)
  - `pms_event_or_component_available` → bank (The bank or department will check: pms event or component)

### Office of the Development Commissioner (MSME) - ZED

#### MSME Sustainable (ZED) Certification (`msme-sustainable-zed-certification`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: manufacturing

- **Conditions:** registered on the Udyam registration portal
- **Machine criteria:** 2 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `enterprise_activity` → stage18: What you will do (`activity_codes`, stage 2) (Derived from activity_codes)
  - `udyam_registered` → stage18: Has Udyam registration (`udyam_registered`, stage 8)

### Pharmaceuticals and Medical Devices Bureau of India (PMBI)

#### Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP) (`pradhan-mantri-bhartiya-janaushadhi-pariyojana`) — pending_renewal, central, India, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Applicant holds D.Pharmacy/B.Pharmacy, or employs a D.Pharmacy/B.Pharmacy holder (registered pharmacist) — individuals, entrepreneurs, pharmacists, trusts, societies, companies and charitable organisations; Minimum space and drug licence (Forms 20/21) for the outlet; in government hospital premises reputed NGOs/charitable organisations are preferred though individuals are eligible
- **Machine criteria:** 2 total — Stage 1–8: 1, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `pharmacist_qualification_verified` → bank (The bank or department will check: D. Pharma/B. Pharma qualification or employment of a registered pharmacist)

### Skill Development and Entrepreneurship Department, Government of Maharashtra

#### Craftsman Training Scheme, Maharashtra (ITI stipend) (`craftsman-training-scheme-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Maharashtra enrolled as an ITI craftsman trainee; Belongs to SC/ST/Freed Castes & Nomadic Tribes/OBC/Special Backward Classes/minority communities or economically-backward open category; Parents' annual income not exceeding Rs 8,00,000; only two siblings per family; 80% average attendance and first-year pass required to continue
- **Exclusions:** Trainees suspended or found non-eligible for the All India Trade Test, and trainees who have left the ITI, do not qualify
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

### Social Justice and Empowerment Department, Government of Gujarat

#### 100% State Government Divyangjan Term Loan Yojana, Gujarat (`sgdtly-divyangjan-term-loan-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of Gujarat with disability of 40% or above, certified by a civil surgeon; Self-employment venture/project as per scheme norms
- **Machine criteria:** 3 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)

### Social Justice and Empowerment Department, Government of Rajasthan

#### Gadiya Lohar Raw Material Purchase Grant, Rajasthan (`gadiya-lohar-raw-material-grant-rajasthan`) — active, state, rajasthan, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Native of Rajasthan belonging to the Gadiya Lohar community
- **Machine criteria:** 3 total — Stage 1–8: 2, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `gadiya_lohar_community_verified` → bank (The bank or department will check: Gadiya Lohar community membership/native status of Rajasthan)

### Social Justice and Special Assistance Department, Government of Maharashtra

#### Financial Assistance to Disabled Persons for Self-Employment, Maharashtra (`financial-assistance-disabled-self-employment-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Citizen of India and domicile/permanent resident of Maharashtra; Person with disability of 40% or above (21 categories under the RPwD Act, 2016); Age between 18 and 50 years; Annual income below Rs 1,00,000
- **Machine criteria:** 5 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)

#### Financial Assistance to Trained Disabled Persons for Self-Employment, Maharashtra (`financial-assistance-trained-disabled-self-employment-maharashtra`) — active, state, maharashtra, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Citizen of India and permanent resident/domicile of Maharashtra; Person with disability of 40% or above; Vocational training completed in a government or government-recognised institution
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)
  - `training_certificate` → stage18: Has a training / EDP certificate (`training_certificate`, stage 8)

### Social Welfare Department, Government of Bihar

#### Chief Minister Divyangjan Empowerment Scheme (Sambal), Bihar (`chief-minister-divyangjan-empowerment-scheme-sambal`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident (native) of Bihar; Person with disability of 40% or above (RPwD Act, 2016 categories); Age 18–60 years for the self-employment loan component
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `has_disability` → stage18: Person with disability (`has_disability`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)

### Social Welfare Department, Government of Jammu and Kashmir

#### AASRA Scheme, Jammu and Kashmir (`aasra-jammu-kashmir`) — active, state, jammu_kashmir, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident of the Union Territory of Jammu and Kashmir; Widow or destitute residing in the UT, or breadwinner of a BPL family with total annual income below Rs 75,000 and no other income source (income certificate)
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `widow_or_abandoned_woman_verified` → bank (The bank or department will check: widow/divorcee/abandoned or destitute-woman status with certificate)

### Social Welfare and Women Empowerment Department, Government of Tamil Nadu

#### Amma Two Wheeler Scheme for Working Women, Tamil Nadu (`amma-two-wheeler-scheme-tamil-nadu`) — active, state, tamil_nadu, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Native/resident woman of Tamil Nadu, aged 18–40 years; Annual family income not exceeding Rs 2,50,000; one woman per family; Has appeared for Class 8 examination (pass/fail) and knows driving with valid two-wheeler licence/LLR at application; Priority/reservation for remote/hilly-area working women, women-headed households, deserted women, destitute widows, differently-abled women, unmarried women above 35, SC/ST and transgender women
- **Machine criteria:** 7 total — Stage 1–8: 6, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `gender` → stage18: Gender (`gender`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `annual_family_income_band` → stage18: Yearly family income (`annual_family_income_band`, stage 1)
  - `education_level` → stage18: Education (`education_level`, stage 1)
  - `driving_license_verified` → bank (The bank or department will check: a valid driving licence for the vehicle class)

### Technology Development Board

#### Technology Development Board Technology Commercialisation Finance (`technology-development-board-technology-commercialisation-finance`) — active, central, India, checked 2026-10-18 (amber (52d)), packs: —

- **Conditions:** the applicant is an Indian industrial concern or other eligible agency with a technology-based product or service proposal; the project develops or commercialises indigenous technology or adapts imported technology for wider domestic application; where technology comes from a domestic R&D institution, the required technology-transfer or collaboration agreement is available; the applicant can demonstrate the remaining project funding and provide the technical, financial, IP, milestone and commercialisation evidence required by the current route; the proposal is submitted in the prescribed format through the current official TDB route
- **Exclusions:** the cited funding guidelines exclude sole entrepreneurs, sole proprietorship concerns and partnership concerns from the commercial-enterprise route; a project or technology idea does not guarantee sanction, equity, grant or loan disbursement; the published loan/equity percentages are funding-mode guidance and not a combined applicant entitlement; the FAQ describes a possible committee exception up to 70% and up to INR 5 crore; this conflicts with the general 50% mode and must be reconciled against the current approved terms before publication; loan applicants may need collateral, guarantees, security, insurance and royalty obligations under the current sanction; the remaining project cost, milestones, appraisal, Board decision and current forms remain applicant-specific
- **Machine criteria:** 4 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 4, unmapped: 0.
  - `eligible_tdb_legal_form` → bank (The bank or department will check: eligible tdb legal form)
  - `technology_development_or_commercialisation_project` → bank (The bank or department will check: technology development or commercialisation project)
  - `tdb_proposal_evidence_ready` → bank (The bank or department will check: tdb proposal evidence)
  - `remaining_project_funding_evidence_ready` → bank (The bank or department will check: remaining project funding evidence)

### Tourism Department, Government of Madhya Pradesh

#### Additional Subsidy for Tourism Projects in Distant/New Ulterior Areas, Madhya Pradesh (`additional-tourism-subsidy-distant-areas-mp`) — active, state, madhya_pradesh, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Tourism project (hotel, resort etc. as defined in the Tourism Policy) located in an area classified 'distant' or 'new ulterior' by the MP Tourism Department; Minimum investment at least 50% of the prescribed limit for the project category and at least 50% of the prescribed room-capacity ceiling, established and operationalised during the policy tenure
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `project_cost_band` → stage18: Total project cost (`project_cost_band`, stage 5)
  - `tourism_project_verified` → bank (The bank or department will check: tourism project classification, location in a distant/new-ulterior area, and investment/capacity thresholds under the Tourism Policy)

### Transport Department, Government of Bihar

#### Mukhyamantri Gram Parivahan Yojana, Bihar (`mukhyamantri-gram-parivahan-yojana`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Permanent resident of a rural gram panchayat in Bihar; apply from the panchayat of residence; Belongs to SC, ST or EBC category with valid caste certificate; Age 21 years or older on the date of application; Valid Light Motor Vehicle driving licence; not in government service; does not already own a commercial vehicle; Vehicle must be a new commercial passenger vehicle (4 to 10 seats); ambulance buyers must serve public health services
- **Exclusions:** Old/second-hand vehicles are not eligible; Applicants who previously benefited from a similar transport scheme
- **Machine criteria:** 6 total — Stage 1–8: 5, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `driving_license_verified` → bank (The bank or department will check: a valid driving licence for the vehicle class)

#### Mukhyamantri Prakhand Parivahan Yojana, Bihar (`mukhyamantri-prakhand-parivahan-yojana`) — active, state, bihar, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Domicile resident of Bihar and resident of the block from which applying; Age at least 18 years; Valid driving licence; Not employed in government service; Belongs to SC, ST, EBC, BC, minority or general category (quota selection per block)
- **Exclusions:** Bus purchased under the scheme cannot be transferred for five years without prior written approval; If a loan is taken for the bus, the subsidy is used only towards loan repayment
- **Machine criteria:** 5 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `age_years` → stage18: Your age (`applicant_age_years`, stage 1)
  - `current_work` → stage18: What you do now (`current_work`, stage 1)
  - `driving_license_verified` → bank (The bank or department will check: a valid driving licence for the vehicle class)

### Transport Department, Government of Jharkhand

#### Jharkhand Mukhyamantri Gram Gadi Yojana (`jharkhand-mukhyamantri-gram-gadi-yojana`) — active, state, jharkhand, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Private bus/vehicle operator registered in Jharkhand; New light/medium commercial four-wheeler with 7 to 42 seats (excluding driver), hard or soft top, Motor Vehicles Act compliant; Operate on approved routes at the prescribed fare structure; preference for rural routes to block/district headquarters, schools, colleges, hospitals and main roads
- **Exclusions:** Operators who previously violated permit conditions may be excluded
- **Machine criteria:** 4 total — Stage 1–8: 3, Stage 9: 0, never-asked: 0, bank checks: 1, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `entity_type` → stage18: Business form (`entity_type`, stage 8) (Derived from entity_type)
  - `vehicle_permit_verified` → bank (The bank or department will check: vehicle registration and route permit under the Motor Vehicles Act)

### Tribal Development Department, Government of Gujarat

#### 6% Interest Subsidy on Vehicle-Purchase Loans, Gujarat (ST) (`vehicle-loan-interest-subsidy-st-gujarat`) — active, state, gujarat, checked 2026-12-09 (fresh (0d)), packs: —

- **Conditions:** Resident of tribal areas in Gujarat belonging to the Scheduled Tribe category; Bank loan taken specifically for vehicle purchase (loan eligibility range Rs 5,00,000–20,00,000)
- **Machine criteria:** 4 total — Stage 1–8: 4, Stage 9: 0, never-asked: 0, bank checks: 0, unmapped: 0.
  - `state` → stage18: State (`state`, stage 3)
  - `permanent_resident_of_state` → stage18: Permanent resident of the state (`permanent_resident_of_state`, stage 3)
  - `social_category` → stage18: Social category (`social_category`, stage 1)
  - `needs_loan` → stage18: Need a loan (`needs_loan`, stage 6)

### Women Entrepreneurship Platform (WEP)

#### Women Entrepreneurship Platform (WEP) (`women-entrepreneurship-platform-wep`) — active, central, India, checked 2026-09-09 (STALE (91d)), packs: —

- **Conditions:** user is an aspiring or existing entrepreneur seeking women-focused ecosystem support; specific mentor, programme, scheme or partner resource eligibility is checked separately on the linked official route; smart matching may use industry, stage, location, language, ecosystem need, engagement mode and mentor preference
- **Exclusions:** WEP membership or registration is not a promise of grant, loan sanction, investment, mentorship acceptance or business-service delivery; a WEP-listed scheme must not inherit WEP eligibility; the underlying scheme's official record controls; partner services, competitions and third-party offerings require their own terms and due diligence; the platform should not be represented as a government filing or disbursement portal
- **Machine criteria:** 2 total — Stage 1–8: 0, Stage 9: 0, never-asked: 0, bank checks: 2, unmapped: 0.
  - `is_woman_entrepreneur_or_women_led_collective` → bank (The bank or department will check: is woman entrepreneur or women led collective)
  - `ecosystem_support_need_identified` → bank (The bank or department will check: ecosystem support need)

