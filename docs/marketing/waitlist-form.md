# Udyam Veda waitlist — Google Form blueprint

Purpose: collect a small, high-signal list of founders who want the workspace, and
segment them well enough to invite the right people into the private beta first.

Rules that shaped the design:
- 13 questions, about 2 minutes. Every question earns its place.
- Ask for the business context first, the wishlist second, contact last — people
  finish forms when the first questions are easy.
- Only three required fields: what you run, business stage, email.
- No sensitive personal data. No income, caste, religion, PAN, GSTIN, bank details.

## Section 1 — About your business (5 questions)

1. **What do you run?** (short answer, required)
   Hint: "e.g. garment unit in Tiruppur, dairy farm, D2C skincare brand, consultancy"

2. **Where is it based?** (short answer, optional)
   Hint: "City and state"

3. **Which stage are you at?** (multiple choice, required)
   - Idea / exploring
   - Setting up (registrations in progress)
   - Running, under 2 years
   - Running, 2–5 years
   - Running, 5+ years
   - I support businesses rather than run one

4. **How do you operate?** (multiple choice, optional)
   - Sole proprietor / individual
   - Partnership or LLP
   - Private limited company
   - Self-help group / family livelihood unit
   - Cooperative or society
   - Not registered yet

5. **Which sector fits best?** (multiple choice, optional)
   - Manufacturing / fabrication
   - Agri, dairy, food processing
   - Retail or trading
   - Services / consultancy
   - Textiles, handicrafts, artisan work
   - Technology / software
   - Tourism, hospitality, logistics
   - Other

## Section 2 — What you need from Udyam Veda (4 questions)

6. **What are you trying to solve in the next 3 months?** (checkboxes, pick up to 3)
   - Find a scheme, subsidy or loan I qualify for
   - Understand a registration or licence (Udyam, GST, FSSAI, BIS…)
   - Get my documents and application ready
   - Track deadlines and follow-ups
   - Find buyers, tenders or export markets
   - Understand my sector and competition
   - Something else

7. **How do you find scheme information today?** (multiple choice)
   - Search engines
   - Government portals (myScheme, ministry sites)
   - A consultant or CA
   - Industry association / WhatsApp groups
   - I mostly do not; it is too hard

8. **What usually stops you?** (checkboxes, pick up to 2)
   - I cannot tell if I am eligible
   - The official language is unclear
   - I do not know which documents are needed
   - The portal or process fails
   - I start, then lose track of it
   - I am not sure it is worth the effort

9. **How many schemes have you actually applied for in the last 2 years?** (multiple choice)
   - None
   - 1
   - 2–3
   - 4 or more
   - Applied but never completed one

## Section 3 — Early access (2 questions)

10. **What should the workspace do first for you?** (short answer, optional)
    Hint: "One sentence is enough. We are building the first version around these answers."

11. **Would you join a 20-minute call to shape it?** (multiple choice)
    - Yes, and here is the best way to reach me (add contact below)
    - Maybe later
    - No, just keep me posted

## Section 4 — Contact (2 questions)

12. **Email** (short answer, required, email validation)

13. **WhatsApp number** (short answer, optional)
    Hint: "Include country code. We only use it for beta invitations."

## Form settings

- Collect email addresses: **off** — an explicit required "Email" question (with
  email validation) is used instead, so respondents on any account can leave a
  contact and the sheet has one email column.
- Allow response edits: **on** — people re-submit when their stage changes.
- Limit to 1 response: **off**.
- Show a progress bar: **on**.
- Confirmation message: "You're on the list. We invite small batches every week,
  starting with businesses whose answers match what the workspace does best.
  Reply to the confirmation email if anything changes."
- Do not collect phone numbers as a required field; it lowers completion and is not
  needed before the beta invite.

## Live form (built 13 Dec 2026)

| | |
|---|---|
| Form | [Udyam Veda - Join the waitlist](https://docs.google.com/forms/d/1QRVs2Fm5HUcls8ylvjERJGpHsotr8CShGHMAQBadm10/edit) |
| Response link | https://docs.google.com/forms/d/1QRVs2Fm5HUcls8ylvjERJGpHsotr8CShGHMAQBadm10/viewform |
| Responses sheet | [Udyam Veda - Waitlist responses](https://docs.google.com/spreadsheets/d/1eDuLZp4nYuSS-dOa73X-lLScPIh0z6M9sE2ok4fGW10/edit) (tab: `waitlist`) |

Built by the Apps Script in `scripts/google/waitlist-form.gs`. The form is public
(no sign-in required), collects the 13 questions above across three sections,
and every submission appends a row to the `waitlist` tab of the responses sheet.

Current wiring: `src/lib/marketing/waitlist.ts` holds the response link, so every
public CTA already points at the live form. Override with
`NEXT_PUBLIC_WAITLIST_FORM_URL` if you later switch to a `forms.gle` short link.

## Optional: short link

Keep the `forms.gle` link short enough for WhatsApp and business cards, and point
`udyamveda.in/waitlist` at it later if you want a branded URL.


## Website pop-up (added 13 Dec 2026)

Every "Join the waitlist" button on the public site opens a pop-up that asks the
same 13 questions (`src/lib/marketing/waitlist-questions.ts`; a test fails if
they drift from `waitlist-form.gs`). It only opens on click, never by itself.

- The pop-up posts to `/api/waitlist`, which checks the answers, drops bots (a
  hidden field, and forms filled in under 3 seconds), and forwards one row to the
  Apps Script web app in `scripts/google/waitlist-webhook.gs`.
- That script appends the row to the tab **`website`** of the responses sheet
  (the Google Form keeps writing to `waitlist`). Same question columns, plus
  "Submitted at" (IST), "Source" and "Page". Download either tab as CSV.
- Server settings (Vercel, Production): `WAITLIST_SHEET_WEBHOOK_URL` (the web
  app's `/exec` URL) and `WAITLIST_SHEET_WEBHOOK_SECRET` (same value as the
  script property `WEBHOOK_SECRET`). Without them the pop-up says it could not
  save and offers the Google Form link instead, so no one is turned away.
- The buttons still link to the Google Form, so they work without JavaScript.
