# Eligibility extraction review (gate 2)

- Schemes scanned: 4771
- Candidate rows (all pending, NONE inserted): 1920
- Source: stored scheme columns only (`who_can_apply, description, summary, benefits, funding_details, selection_process, how_to_apply`). No official pages fetched. No rows inserted into `scheme_eligibility`.
- Policy: **founder_type is BOOST-ONLY** (never hides a scheme). **has_udyam/has_gst rejected** (mention != requirement).

## Counts by field
- founder_type: 1920

## founder_type: restriction wording vs mention
- restricted wording (only/exclusively/reserved for/limited to/restricted to/eligible:): 56
- mention/preference/unknown (no restriction wording in surrounding sentence): 1864
- Note: even "restricted wording" rows are boost-only in the matcher; this flag is for review priority only.

## Spot-check (30 random rows, full surrounding sentence)
1. `ihs` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: The applicant should be studying in a government school in Madhya Pradesh. The applicant should be studying in class 1 to 12 or co
2. `sfis` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: The applicant may belong to any caste category, including General, Scheduled Caste (SC), Scheduled Tribe (ST), Other Backward Class (OBC), or be a woman.
3. `rmfgp` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: He/She should represent any Micro and Small Enterprises (MSEs).
4. `mmpyu` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: The scheme aims to improve the health of pregnant and lactating women by providing nutritional food
5. `fapnw` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: The objective of the scheme is to provide social security by way of financial assistance to
6. `iddpdaman` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: A higher subsidy rate is applicable for Scheduled Caste and Scheduled Tribe applicants.
7. `mmky` | founder_type=woman | restriction_wording=false | source=who_can_apply | quote="women"
   - sentence: Orphan girls/neglected girls and women, including inmates of Nari Niketan and former inmates of Balika Ashrams, with no regular source of income. Deserted/divorced women whose income does not exceed
8. `km` | founder_type=woman | restriction_wording=false | source=who_can_apply | quote="Female"
   - sentence: There are no restrictions based on caste, religion, or gender.
9. `msk` | founder_type=woman | restriction_wording=true | source=who_can_apply | quote="female"
   - sentence: 30% scholarships are reserved for female students.
10. `mfsfshg` | founder_type=woman | restriction_wording=false | source=description | quote="women"
   - sentence: The scheme aims to economically empower women from Thakor and Koli castes through self-employment opportunities via Self Help Groups (SHGs). Under this scheme, eligible members of SHGs receive a loan at lo
11. `ipsasmerctse` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: ncentives and assistance to the MSME Sector in order to nurture them and protect them from market vagaries thereby making them vibrant and successful, maximize Women participation in the business sector, reduce unemployment among the local residents and incentivize the industries to employ resident laborers etc.
12. `grsscgs` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: The concession envisaged under the scheme will be granted to Scheduled Ca
13. `apdccstaspstc` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Tribe"
   - sentence: The beneficiary should have a minimum of five (5) animals of his/her own.
14. `msmsy` | founder_type=woman | restriction_wording=false | source=description | quote="women"
   - sentence: The main objective of this scheme is to provide grants to women of Scheduled Caste or Scheduled Tribe families living below the poverty line and provide them relief from tasks like collecting firewood for domestic purposes
15. `shreshta-m2-ngoos` | founder_type=woman | restriction_wording=false | source=who_can_apply | quote="female"
   - sentence: The applicant must have female service staff, wardens and chowkidars for girls' residential schools with adequate security provisions. The applicant must have one toilet and bathroom for eve
16. `vdy` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: The Vahli Dikri Yojana, launched by the Women and Child Development Department under the Government of Gujarat, aims to empower girl children by providing financial assistance to their parents.
17. `aptmicsct` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: The applicant must belong to the Scheduled Caste or Scheduled Tribe community.
18. `pmmsyemrguj` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: All categories (General, Women, Scheduled Caste, and Scheduled Tribe) will receive benefits under the Inland Schemes. Scheduled Caste and Scheduled Tribe beneficiaries are required to have a Scheduled Caste/
19. `csispwd` | founder_type=differently_abled | restriction_wording=false | source=description | quote="Persons with Disabilities"
   - sentence: The "Civil Services Incentive Scheme for Persons with Disabilities" scheme was started on 8th August 2008 by the Social Justice and Empowerment of Persons with Disabilities Department, Government of Madhya Pradesh.
20. `mmkvymp` | founder_type=obc | restriction_wording=false | source=who_can_apply | quote="Other Backward Class"
   - sentence: The applicant should belong to the General, Other Backward Class, Scheduled Caste, or Scheduled Tribe category. There are no income restrictions for receiving assistance under the scheme. The bride and groom should participa
21. `serbpowerf` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: SERB - POWER (Promoting Opportunities For Women in Exploratory Research) Fellowship was launched by the Department of Science & Technology, Government of India to mitigate gender disparity in science and eng
22. `sbstspddsy` | founder_type=differently_abled | restriction_wording=false | source=who_can_apply | quote="PwD"
   - sentence: Unique Disability ID (UDID) registration under the Department of Empowerment of Persons with Disabilities (DEPwD), Ministry of Social Justice and Empowerment, Government of India, is mandatory for loan amounts of ₹15 lakhs and above. The applicant should have a Parivar Pe
23. `wwhh` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: The scheme "Working Women Hostel" by the Women and Child Development Department, Government of Haryana aims to provide secure, affordable, and conveniently located housing to employed w
24. `nsycg` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: Launched in 2014, the scheme "Noni Suraksha Yojana" by the Women and Child Development Department, Chhattisgarh Government, aims to address the declining child sex ratio and foster a positive societal attitude towards girls.
25. `ipsafmsme` | founder_type=woman | restriction_wording=false | source=description | quote="Women"
   - sentence: ncentives and assistance to the MSME Sector in order to nurture them and protect them from market vagaries thereby making them vibrant and successful, maximize Women participation in the business sector, reduce unemployment among the local residents and incentivize the industries to employ resident laborers etc.
26. `fiscmgs` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Caste"
   - sentence: The applicant must have secured a minimum of 80% marks in the HSLC examination held in 2025. The annual income of the applicant's pare
27. `mns` | founder_type=sc_st | restriction_wording=false | source=description | quote="SC/ST"
   - sentence: All farmers are eligible to apply, with a target of 24% of the benefits flowing to SC/ST farmers and 20% to women farmers or women groups.
28. `pmmsyesrguj` | founder_type=woman | restriction_wording=false | source=who_can_apply | quote="Women"
   - sentence: All categories (General, Women, Scheduled Caste, and Scheduled Tribe) will receive benefits under the Inland Schemes. Scheduled Caste and Scheduled Tribe beneficiaries are required to have a
29. `cmmsiscjl` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="SC/ST"
   - sentence: For SC/ST students, a relaxation of 5% is provided in both marks and attendance requirements. There is no income criterion for the parents/guardians of the student under
30. `6islbse` | founder_type=sc_st | restriction_wording=false | source=who_can_apply | quote="Scheduled Tribe"
   - sentence: The applicant must have availed a bank loan for self-employment purposes.

## Skipped / rejected
- has_udyam, has_gst: REJECTED and removed (mention is not a requirement). 0 rows.
- stage, employee_count, initial_capital: not auto-extracted (high invention risk from free text). 0 rows.
- state: deterministic from structured `schemes.state` in migration `20261220000004_seed_scheme_eligibility.sql` (not duplicated here). UTs missing from question vocab noted (puducherry, chandigarh, andaman_and_nicobar_islands, lakshadweep, dadra_nagar_haveli_daman_diu).
- founder_type: keyword-based, conservative; may miss implied eligibility and may over-match generic mentions. BOOST-ONLY; requires review before any apply.
- Official-page extraction: not performed (no network crawl in this pass).

## Next (only after your approval)
- Review `docs/eligibility-review/candidates-*.json`, mark rows `reviewer_status: "approved"` where evidence is correct.
- Run `node scripts/apply-eligibility-review.mjs` to generate an idempotent SQL migration from approved rows only. Do NOT run against DB automatically.
