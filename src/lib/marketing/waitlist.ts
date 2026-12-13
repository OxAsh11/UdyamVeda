// Single source of truth for the pre-launch waitlist CTA.
//
// The live form is "Udyam Veda - Join the waitlist" (13 questions, 3 sections).
// Responses are written to the linked Google Sheet:
//   "Udyam Veda - Waitlist responses"
//   https://docs.google.com/spreadsheets/d/1eDuLZp4nYuSS-dOa73X-lLScPIh0z6M9sE2ok4fGW10/edit
//
// Override per environment with NEXT_PUBLIC_WAITLIST_FORM_URL (for example a
// forms.gle short link for WhatsApp). Every public "Join the waitlist" CTA reads
// from this module, so one swap changes the whole site.
export const WAITLIST_FORM_PLACEHOLDER =
  'https://docs.google.com/forms/d/1QRVs2Fm5HUcls8ylvjERJGpHsotr8CShGHMAQBadm10/viewform'

export const WAITLIST_FORM_URL =
  process.env.NEXT_PUBLIC_WAITLIST_FORM_URL?.trim() || WAITLIST_FORM_PLACEHOLDER

export const WAITLIST_CTA_LABEL = 'Join the waitlist'

// The on-site waitlist pop-up (waitlist-dialog.tsx). Turned off by the owner on
// 13 Dec 2026 until the data-use consent wording is settled; while off, every
// "Join the waitlist" button opens the Google Form above in a new tab.
export const WAITLIST_POPUP_ENABLED = false
