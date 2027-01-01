# myScheme API Data Quality Audit
_Date: 2026-12-16_

## Verdict

**Do not trust the API alone to repopulate the DB.** Two major fields are completely absent from the API response, and one has a systematic encoding bug. Use the CSV as the authoritative restore source, then run the fixed sync for future updates.

---

## Field-by-field findings

| Field | API provides? | Quality | CSV has? | Action |
|---|---|---|---|---|
| `who_can_apply` | ✅ Yes | Good — structured `ul_list` correctly extracted by `bullets()` | 4,771/4,771 | API sufficient |
| `benefits` | ✅ Yes | ⚠️ ₹ symbol corrupted (`â¹` instead of `₹`) — encoding bug in API | 4,555/4,771 | Use CSV; fix encoding in script |
| `how_to_apply` | ✅ Yes | Good — `process_md` well-extracted by `applicationSteps()` | 4/4,771 (nearly all empty) | API sufficient |
| `description` | ✅ Yes | Good — `detailedDescription` rich object + `detailedDescription_md` | 4,771/4,771 | API sufficient |
| `summary` | ✅ Yes | Good — `briefDescription` plain text | 4,771/4,771 | API sufficient |
| `documents` | ❌ **MISSING** | Not in API response at any path | 4,416/4,771 (93%) | **Must restore from CSV** |
| `faqs` | ❌ **MISSING** | Not in API response at any path | 4,755/4,771 (99%) | **Must restore from CSV** |
| `selection_process` | ❌ **MISSING** | Not in API response | 4/4,771 | Leave null |

---

## Root cause: documents and FAQs are absent

Confirmed across 5 different schemes (`ahst`, `kkt`, `pmmsyeoscguj`, `ssboscbpbs`, `crs`). The API endpoint `/schemes/v6/public/schemes` top-level `en` object has only these keys:

```
basicDetails, schemeContent, applicationProcess, schemeDefinitions, eligibilityCriteria
```

`schemeContent` has: `references, schemeImageUrl, detailedDescription_md, benefits_md, exclusions_md, briefDescription, detailedDescription, benefitTypes, benefits, exclusions`

`schemeDefinitions` is `null`. Neither `documentsRequired` nor `faqs` appear anywhere.

The CSV's 4,416 documents and 4,755 FAQs came from a prior data import (likely a different API version or manual enrichment). The broken sync script was silently overwriting these with empty arrays on every Monday run.

---

## The ₹ encoding bug

The API serves the ₹ symbol (UTF-8 `E2 82 B9`) as `â¹` — a classic UTF-8-read-as-Latin-1 mojibake. The `decode()` function in `myscheme-content.mjs` handles HTML entities but not this encoding issue. Example from `ahst` benefits:

```
API returns: "Higher Secondary / ITI: â¹ 2,500/-."
CSV has:     "Higher Secondary / ITI: ₹ 2,500/-."
```

Fix: add `.replace(/â¹/g, "₹")` to the `decode()` function in `myscheme-content.mjs`.

---

## Mapping code correctness

The `mapDetail` function in `sync-myscheme.mjs` is otherwise correct:
- `en.eligibilityCriteria?.eligibilityDescription` → `who_can_apply` ✅
- `applicationSteps(en.applicationProcess)` using `process_md` ✅
- `en.schemeContent.benefits` → `benefits` (but ₹ corrupted) ⚠️
- `en.documentsRequired || c.documentsRequired || c.documents` → all null ❌
- `en.faqs || c.faqs` → both null ❌

---

## Recommendation

**Two-step recovery:**

1. **Restore from CSV** (one-time): write a script that reads `schemes_rows.csv` and upserts all rows into Supabase, preserving `documents`, `faqs`, `benefits` (with correct ₹), and all other fields.

2. **Fix the ₹ encoding bug** in `myscheme-content.mjs` before the next sync run.

3. **Run the fixed sync** (the content_hash bug is already fixed): it will correctly detect unchanged schemes and only update what actually changed, without overwriting `documents`/`faqs` with empty arrays — because those fields are included in the content hash, so a scheme with documents will have a different hash than the API's empty-documents version and will be marked "changed."

   _Wait — this means the sync will still overwrite documents/faqs with empty arrays for all 4,416+ schemes on the first run after the hash fix, because the stored hash (from before) doesn't match the API's hash (which has empty documents)._ The sync needs to either skip those two fields in the upsert, or the CSV restore must run first and set a correct hash baseline.

**Correct order:**
1. Fix ₹ encoding in `myscheme-content.mjs`
2. Restore from CSV (sets data + content_hash baseline)
3. Run sync — only schemes where the API has genuinely new content will be updated
