# MVP Scheme Coverage Matrix (Table 1 ↔ Table 3)

## Goal
Match a founder's saved answers (Table 1) against normalized scheme rules (Table 3) and return explainable results:
- **A (eligible now):** all required rules pass and scheme is applicable/open.
- **B (needs info / one step away):** a deciding fact is missing/unknown (or save-for-later partial profile).
- **C/D (blocked/not eligible):** a hard rule fails (with reason).

This supports low-attention onboarding: users can "Save for later" after any stage; we match whatever facts exist, show partial results, and nudge them to complete onboarding for exact eligibility.

## Table 1 = shared subset (facts we collect)

| Stage | Fact keys |
|---|---|
| 1 About you | `applicant_age_years`, `education_level`, `gender`, `social_category`, `minority_community`, `ex_serviceman`, `has_disability`, `annual_family_income_band`, `received_govt_subsidy_before`, `current_work`, `prior_schemes`, `prior_scheme_within_5_years` |
| 2 Activity | `activity_codes` (NIC-led) |
| 3 Where | `state`, `district`, `area_type`, `permanent_resident_of_state` (asked once the state is known) |
| 4 Project | `stage`, `operating_since`, `project_kind` |
| 5 Size & money | `project_cost_band`, `annual_turnover_band`, `workers_count`, `investment_plant_machinery_band` |
| 6 Money | `own_contribution_band`, `needs_loan` |
| 7 Premises | `premises_type`, `premises_owner`, `land_or_pond_status` |
| 8 Readiness/entity | `entity_type`, `aadhaar_mobile_linked`, `has_pan`, `has_bank_account`, `udyam_registered`, `gst_registered`, `shop_act_registered`, `training_certificate`, `dpiit_recognized`, `fssai_status`, `owners_count_band`, `women_ownership_band`, `sc_st_ownership_band`, `family_govt_employee`, `family_prior_schemes`, `existing_loan_overdue` |

**Rule:** Table 1 keys are the canonical matching vocabulary. Table 3 rules must use these same keys/operators/values.

**Fundamental vs detail (2026-12-09):** Stages 1–8 ask only fundamentals that apply to every sector (person/family, place/residence, project, size/money, premises, entity/readiness) — sector facts enter only through pack-fitted questions already in those stages (e.g. `land_or_pond_status`, `fssai_status`). Stage 9 holds sector/unit details (`poultry_*`, `small_ruminant_*`, `sow_count`/`boar_count`, `artisan_trade`, `rooms_count`, `matches_district_odop`, `project_cost_exact_inr`, …); each is activity/state/entity-gated in `questions.json` and is shown on the complete-onboarding page only when a live scheme is actually waiting on that fact (`decidingFactKeys`). Sales-channel questions (`sells_online`, `sells_interstate`) are not grant eligibility and are no longer asked; the fact definitions remain for producer-profile/GST advice. Onboarding progress divides answered Stage 1–8 facts by the Stage 1–8 facts applicable to the founder's sector — never by all 91 dictionary facts.

## Table 3 = richer scheme record (normalize to this)

```yaml
scheme_record:
  identity: {id, slug, name, ministry_department, coverage, states, status, official_url, last_checked_at}
  content_display_only:
    - what_scheme_is
    - objective/context/current_practice
    - benefits
    - documents_required
    - process_steps
    - fine_print/exclusions_text
  matching_machine:
    applicability_rules: []   # state/district/activity/sector/window
    eligibility_rules: []     # hard/soft rules using Table 1 keys
    exclusion_rules: []
    required_facts: []        # missing => Bucket B + refinement prompt
    benefit_rules: []         # amount/rate/cap logic
  explainability:
    reason_text per rule
    source_ref (official clause/url/anchor)
  freshness:
    window_type/state
    active_status
    stale_after_days
```

**Normalization rule:** every eligibility criterion from official text becomes one of:
- `match_now` (rule using existing Table 1 key),
- `add_rule` (Table 1 key exists, rule missing),
- `add_fact` (real deciding criterion, no Table 1 key yet -> refinement question / required fact),
- `table3_only` (document/process/context, not a match gate).

## MVP Coverage Matrix (P0.4 / 8 schemes)

### 1. CMEGP Maharashtra
| Criterion (official) | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Maharashtra resident/domicile | `state` | `== maharashtra` | match_now (proxy) | Keep; domicile proof is Table 3 doc |
| Age 18+ | `applicant_age_years` | `>= 18` | match_now | Keep |
| New project only | `stage` | `in [idea, setting_up]` | match_now | Keep |
| Not taken PMEGP/other subsidy | `received_govt_subsidy_before` | `== false` | match_now (proxy) | Also map `prior_schemes` contains PMEGP/CMEGP |
| Project cost within cap | `project_cost_band` | allowed bands | match_now | Keep band rule; add upper-cap note |
| Only one person per family (self/spouse) | *(missing)* | `family_already_availed_same_scheme == false` | add_fact | Add refinement fact/question (family availed) |
| Class 8 pass needed above threshold | `education_level`, `project_cost_band` | conditional rule | add_rule | Encode conditional: if cost>threshold => education >= class_8 |
| Entity proprietorship/partnership/SHG | `entity_type` | in allowed values | add_rule | Map entity values; SHG may need fact value |
| Manufacturing/service/agro eligible | `activity_codes` | pack/sector in allowed | add_rule | Use activity packs |
| Aadhaar/PAN/domicile/project report | — | docs | table3_only | Display/checklist |

### 2. CM-YUVA Uttar Pradesh
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Resident of UP | `state` | `== uttar_pradesh` | match_now | Keep |
| Age 21-40 | `applicant_age_years` | `>=21 && <=40` | match_now | Keep |
| Class 8 pass OR training/diploma/degree | `education_level`, `training_certificate` | any-of | match_now | Keep |
| Not availing other loan/subsidy scheme | `received_govt_subsidy_before` | `== false` | match_now (proxy) | Keep + prior_schemes check |
| Manufacturing/service/trade unit | `activity_codes` | allowed sectors | add_rule | Add sector/activity rule |
| Project report, preference | — | docs/preference | table3_only | Display |

### 3. ODOP Margin Money Uttar Pradesh (high-impact gap)
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| In Uttar Pradesh | `state` | `== uttar_pradesh` | match_now | Keep |
| Product must be district's identified ODOP product | `district`, `activity_codes` | district->ODOP product map matches activity | add_rule + data | **High priority:** add ODOP district-product mapping in Table 3/reference; else required fact/refinement |
| Industry/service/business covered | `activity_codes` | sector allowed | add_rule | Add |
| No minimum education | — | none | table3_only | Display |

### 4. Mukhyamantri Udyami Yojana Bihar
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Resident of Bihar | `state` | `== bihar` | match_now | Keep |
| Age 18-50 | `applicant_age_years` | 18-50 | match_now | Keep |
| 10+2/ITI/polytechnic/equivalent+ | `education_level` | in allowed | match_now | Keep |
| New/eligible unit | `stage` | idea/setting_up (confirm) | add_rule | Confirm official text; encode |
| Entity proprietorship/partnership/LLP/Pvt Ltd | `entity_type` | in allowed | add_rule | Add rule (fact exists) |
| Unit in home district | `district` + home district fact | same district/home district | add_fact | Refinement fact: unit in home district/resident district |
| Project from approved list | `activity_codes` | mapped approved list | add_rule/data | Map activities |
| Not Bihar Laghu Udyami beneficiary | `prior_schemes`/`family_prior_schemes` | excludes scheme | add_rule | Add explicit exclusion mapping |

### 5. Bihar Laghu Udyami Yojana
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Resident of Bihar | `state` | `== bihar` | match_now | Keep |
| Age 18-50 | `applicant_age_years` | 18-50 | match_now | Keep |
| Family income below Rs 6000/month | `annual_family_income_band` | `in [up_to_72k]` | match_now | Keep |
| One person per family | `family_prior_schemes`/missing | no family member benefited | add_fact | Refinement: family member already availed this scheme |
| Not Mukhyamantri Udyami beneficiary | `prior_schemes`/`family_prior_schemes` | excludes scheme | add_rule | Map scheme IDs |
| Income certificate/Aadhaar docs | — | docs | table3_only | Display |

### 6. Mukhyamantri Rojgar Srijan Yojana Jharkhand
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Resident of Jharkhand | `state` | `== jharkhand` | match_now | Keep |
| ST/SC/BC/minority/divyang | `social_category`,`minority_community`,`has_disability` | any-of | match_now | Keep |
| Age 18-50 | `applicant_age_years` | 18-50 | match_now | Keep |
| Family income up to Rs 5 lakh | `annual_family_income_band` | not_in above 5L bands | match_now | Keep |
| Not taken govt loan subsidy earlier | `received_govt_subsidy_before` | == false | match_now | Keep |
| Not a loan defaulter | `existing_loan_overdue` | no/none | add_rule | **High impact:** map fact to rule (key exists) |
| Not in govt/semi-govt service | `current_work` (`family_govt_employee` as related) | not govt service | add_rule | **High impact:** encode rule |
| Docs/process | — | docs | table3_only | Display |

### 7. PMMSY (beneficiary-oriented, fisheries)
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Fisheries activity/project | `activity_codes` | contains fisheries activities | match_now | Keep |
| Pond/land ownership or registered lease | `land_or_pond_status` | owned/leased acceptable | add_rule | **High impact:** add rule (key exists) |
| Fish farmer/fisher/entrepreneur profile | `current_work`/`stage` | eligible applicant profile | add_rule | Light rule/refinement |
| Apply via State Fisheries Dept/project approval | — | process | table3_only | Display |

### 8. KCC (Animal Husbandry & Fisheries)
| Criterion | Table 1 key | Rule/value | Status | Action |
|---|---|---|---|---|
| Engaged in AH/fisheries | `activity_codes` | contains AH/fisheries activities | match_now | Keep |
| Farmer/tenant farmer/group | `current_work`,`entity_type` | eligible applicant types | add_rule | Add rule/refinement |
| Bank/branch process, KYC | — | process/docs | table3_only | Display |
| Credit/land context | `existing_loan_overdue`,`land_or_pond_status` | context/risk | partial | Optional, not hard gate unless official |

## Consolidated backlog (MVP)

### A. Normalize Table 3 rules (fast, no new questions)
1. Add missing rules for existing facts: `entity_type`, `land_or_pond_status`, `existing_loan_overdue`, `current_work`, `family_prior_schemes`, `prior_schemes`, `training_certificate`.
2. Encode conditional rules (CMEGP education-vs-project-cost threshold).
3. Add activity/sector applicability rules where only state is currently checked.
4. Keep `unknown_handling` explicit: missing deciding fact => B/needs info.

### B. High-impact data/rule gaps
1. **ODOP UP**: district -> identified ODOP product mapping (reference data) + activity match rule.
2. **CMEGP**: family-one-person / already availed rule; entity type; education threshold rule.
3. **PMMSY**: land/pond ownership-or-lease rule.
4. **Jharkhand/Bihar exclusions**: loan defaulter (`existing_loan_overdue`), govt service (`current_work`/`family_govt_employee`), prior/family scheme exclusions.

### C. Add only deciding refinement facts (Table 1 expansion, minimal)
Only when a criterion cannot be safely derived from existing facts:
- `family_member_availed_same_scheme` / scheme-specific family prior benefit (or structured mapping via `family_prior_schemes`).
- `home_district_same_as_unit` / domicile confirmation (if needed beyond `state`).
- `district_odop_product_match` (or compute via reference mapping; prefer computed).
- `loan_defaulted` precision only if `existing_loan_overdue` is insufficient.

Do **not** add broad new question screens unless they decide real scheme outcomes.

### D. UX/flow behavior (already aligned, preserve)
- Ask 8-stage questions strategically (high-signal facts first).
- "Save for later" at every stage saves partial Table 1 facts.
- Match runs on whatever facts exist; missing facts produce B/"one step away", never false confidence.
- Dashboard shows partial results + clear nudge: "complete onboarding to find exact schemes/policies/grants you’re eligible for".
- Results always explain: why eligible / why blocked / what answer will confirm.

## Persona checks (after normalization)
1. **UP ODOP candidate**: UP + district + matching activity => eligible/one-step-away; non-matching district product => not eligible/blocked (not falsely eligible).
2. **Bihar low-income**: income band + age + state => Laghu Udyami candidate; family/prior-scheme conflict => blocked/needs confirmation.
3. **Fisheries founder**: fisheries activity => PMMSY/KCC visible; missing land/lease => B; land/lease present => A (if other rules pass).

## Implementation order
1. Normalize P04 scheme rules/mappings (this MVP set).
2. Add reference mapping for ODOP district-product.
3. Wire existing-but-unused facts into rules (`existing_loan_overdue`, `entity_type`, `land_or_pond_status`, `current_work`).
4. Add minimal refinement questions only for remaining deciding gaps.
5. Run typecheck + tests + 3 persona smoke tests.
