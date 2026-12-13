// Phase 3 pilot: deep, own-words guides for a first batch of discovered
// (myScheme) schemes that passed the v2 completeness gate and the
// confirmed Udyam Veda scope — business entities + entrepreneur
// individuals only (11 Dec 2026; scripts/myscheme_v2_gate_report.py →
// docs/seo/batch1-gate-report.md). Mixed schemes keep their guide framed
// on the business/person route (see the Ayush guide's scope note).
//
// Every guide is written from that scheme's v2 source fields (brief,
// detailed, benefits, eligibility, documents, application process,
// references, FAQs — data/myscheme-export-v2). Wording is original;
// facts, amounts and conditions are the source listing's. Each page shows
// its provenance and dates; the official portal remains the final authority.
//
// Deliberately excluded from the pilot despite passing the automated gate:
// Consortia & Tender Marketing (already a curated page) and the MSME IPR
// component (covered inside the curated MSME Innovative page) — the
// name-token dedupe matcher missed both, so they are documented here
// instead of duplicated.

import type { GuideChart } from '@/lib/marketing/patra'

export type EnrichedGuide = {
  myschemeSlug: string
  name: string
  shortName: string
  ministry: string
  department?: string
  scopeSlug: string
  scopeLabel: string
  authoritySlug: string
  authorityLabel: string
  pathSlug: string
  categoryKey: 'grant' | 'loan_credit' | 'subsidy_incentive' | 'equity' | 'tax' | 'incubation' | 'market_access' | 'registration_compliance' | 'skills' | 'enterprise_support'
  categoryLabel: string
  summary: string
  whatItIs: string[]
  whoShouldConsider: string[]
  benefits: string[]
  eligibility: string[]
  cautions: string[]
  documents: string[]
  steps: Array<{ title: string; description?: string; url?: string }>
  applicationMode: string
  faqs: Array<{ question: string; answer: string }>
  references: Array<{ title: string; url: string }>
  /** Canonical paths of related reviewed-catalog scheme pages. */
  relatedPaths: Array<{ label: string; path: string }>
  // --- Deep template v2 (locked 11 Dec 2026) ---
  /** Hero key-facts strip, e.g. benefit headline · mode · window. */
  keyFacts?: Array<{ label: string; value: string }>
  /** "Is this for you?" verdict bullets (fallback: whoShouldConsider/cautions). */
  fitChecks?: string[]
  notFitChecks?: string[]
  /** Benefit table rows (fallback: benefits list). */
  benefitTable?: Array<{ benefit: string; amount?: string }>
  /** Fees, timeline and selection bullets — sourced facts only. */
  feesTimeline?: string[]
  /** Document table rows (fallback: documents chips). */
  documentsTable?: Array<{ document: string; where?: string; tip?: string }>
  /** Application windows/deadlines as sourced (never invented). */
  windows?: string[]
  /** What happens after applying: tracking, compliance, disbursement. */
  afterApply?: string[]
  /** Illustrative applicant walk-through (labelled illustrative in UI). */
  workedExample?: string[]
  /** Compare-with entries for close alternative schemes. */
  compareWith?: Array<{ title: string; path: string; points: string[] }>
  /** ISO date (YYYY-MM-DD) the official source listing was last checked for this guide. */
  sourceCheckedOn?: string
  /** Editor-entered chart (never derived from prose). Checked by isValidChart. */
  chart?: GuideChart
}

export function guideCanonicalPath(guide: EnrichedGuide): string {
  return `/schemes/${guide.scopeSlug}/${guide.authoritySlug}/${guide.pathSlug}`
}

export const PILOT_GUIDES: EnrichedGuide[] = [
  {
    myschemeSlug: 'pliwg',
    name: 'Production Linked Incentive (PLI) Scheme for White Goods (Air Conditioners and LED Lights)',
    shortName: 'PLI for White Goods',
    ministry: 'Ministry of Commerce and Industry',
    department: 'Department for Promotion of Industry and Internal Trade (DPIIT)',
    scopeSlug: 'india',
    scopeLabel: 'India',
    authoritySlug: 'ministry-of-commerce-and-industry',
    authorityLabel: 'Ministry of Commerce and Industry',
    pathSlug: 'production-linked-incentive-white-goods-air-conditioners-led-lights',
    categoryKey: 'subsidy_incentive',
    categoryLabel: 'Subsidies & incentives',
    summary:
      'A production-linked incentive of 4–6% on incremental sales for companies manufacturing air-conditioner and LED-light components in India — built to deepen component manufacturing, cut import dependence and raise domestic value addition.',
    whatItIs: [
      'The PLI Scheme for White Goods (PLI-WG) supports companies that invest in manufacturing components or sub-assemblies for air conditioners and for LED lights in India. It runs from FY 2021-22 to FY 2028-29 with an approved outlay of ₹6,238 crore, and incentives are paid for five years on incremental sales over the base year (after a one- or two-year gestation period, depending on the option a company chose).',
      'For air conditioners, eligible components range from compressors and copper tubes to heat exchangers, motors and control assemblies. For LED lights, the value chain runs from LED chips and packaging through drivers, LED engines and light-management systems. Companies may invest in multiple eligible components, and backward-integration investments are eligible too.',
    ],
    whoShouldConsider: [
      'An India-incorporated company planning greenfield or brownfield investment in AC or LED component manufacturing.',
      'A component maker whose incremental sales can credibly cross the scheme’s yearly thresholds over its base year.',
      'A manufacturer aiming to substitute imported components and sell into domestic AC/LED assembly — up to 40% of incremental sales may be to sectors outside AC/LED, and captive consumption counts when at least 60% goes into AC/LED manufacturing.',
    ],
    benefits: [
      'Financial incentive of 4% to 6% on net incremental sales of eligible products manufactured in India under the scheme.',
      'The policy goal behind the rates: lift domestic value addition in white-goods components from roughly 15–20% today to about 75–80%.',
      'Support for scaling incremental production and exports of AC and LED components, with employment (direct and indirect) creation across the manufacturing ecosystem as a stated outcome.',
    ],
    eligibility: [
      'Only companies incorporated in India (Companies Act 2013 or 1956) can apply — LLPs cannot.',
      'The applicant must meet pre-qualification financial criteria (gross block, global revenue and net worth thresholds specified per target segment in the guidelines).',
      'In each claim year, the company must achieve both the threshold cumulative incremental investment (in the preceding financial year) and the threshold net incremental sales over the base year (or FY 2020-21, whichever the guidelines specify for its cohort). Missing a year’s thresholds loses that year’s incentive but does not bar claims in later years if criteria are met then.',
      'Incremental sales must be commensurate with the production capacity created by the committed investment.',
      'Investment counted under another PLI scheme cannot be counted again under PLI-WG (and vice versa) — no double benefit for the same products.',
    ],
    cautions: [
      'Check the current application window on the PLI-WG portal before preparing an application: applications open for specified windows (the initial window was 15 June–15 September 2021, with possible later rounds).',
      'Incentive is disbursed in the year after both investment and sales thresholds are met — plan working capital accordingly.',
      'The application fee listed in the source FAQs is ₹1,00,000, paid online. Confirm the current amount in the portal’s application module.',
    ],
    documents: [
      'Authorization letter and board resolution approving the application and authorized signatory',
      'PAN card, certificate of incorporation, MOA and AOA of the company',
      'Business profile of the applicant, top-10 shareholders list and directors’ profiles',
      'Latest CIBIL report',
      'Technology-transfer agreement (if applicable) and business agreements',
    ],
    steps: [
      { title: 'Register on the PLI-WG online portal', description: 'Visit the official DPIIT PLI-WG website and register on the online portal.' },
      { title: 'Complete the application and upload documents', description: 'Fill the online application form and upload the required documents; pay the application fee online.' },
      { title: 'Review and approval', description: 'The application is reviewed and approval is granted by the competent authority if requirements are met.' },
      { title: 'Comply and claim', description: 'After approval, follow the compliance procedures in the guidelines — incentives follow once investment and incremental-sales thresholds are met for a year.' },
    ],
    applicationMode: 'Online',
    faqs: [
      { question: 'How much incentive does the scheme pay?', answer: '4% to 6% on net incremental sales of eligible products manufactured in India over the base year, for five years.' },
      { question: 'Can an LLP apply?', answer: 'No. Only companies incorporated in India under the Companies Act, 2013 or 1956 are eligible; LLPs cannot apply.' },
      { question: 'Can sales outside AC/LED count?', answer: 'Up to 40% of incremental sales of eligible products may be to sectors outside AC/LED, which helps companies use economies of scale.' },
      { question: 'Can the same investment claim PLI under two schemes?', answer: 'No. Double benefits for the same products across PLI schemes are not allowed, and investment counted under another PLI scheme is excluded here.' },
      { question: 'When is the incentive disbursed?', answer: 'In the year after the company meets both the investment and sales thresholds for a claim year, subject to the scheme conditions.' },
    ],
    references: [
      { title: 'Scheme website (PLI-WG portal)', url: 'https://pliwg.dpiit.gov.in/' },
      { title: 'Gazette notification (16 April 2021)', url: 'https://pliwg.dpiit.gov.in/docs/PLIWG%20Notification-16042021.pdf' },
      { title: 'Scheme guidelines', url: 'https://pliwg.dpiit.gov.in/docs/Guidelines%20for%20the%20PLI%20Scheme04062021.pdf' },
    ],
    keyFacts: [
      { label: 'Incentive', value: '4–6% on incremental sales' },
      { label: 'Outlay / period', value: '₹6,238 crore · FY 2021-22 to 2028-29' },
      { label: 'Who can apply', value: 'Companies only (no LLPs)' },
      { label: 'Mode', value: 'Online (PLI-WG portal)' },
    ],
    fitChecks: [
      'India-incorporated company manufacturing AC or LED components/sub-assemblies.',
      'Investment plan (greenfield or brownfield) with credible yearly incremental-sales thresholds over the base year.',
    ],
    notFitChecks: [
      'LLP or proprietorship applicant — company incorporation is required.',
      'Pure trading/import activity without manufacturing investment in India.',
      'Same products already claiming incentive under another PLI scheme.',
    ],
    benefitTable: [
      { benefit: 'Production-linked incentive on net incremental sales of eligible products manufactured in India', amount: '4% to 6%' },
      { benefit: 'Incentive duration on incremental sales over the base year (after gestation)', amount: '5 years' },
      { benefit: 'Policy target: domestic value addition in white-goods components', amount: 'From ~15–20% to ~75–80%' },
      { benefit: 'Component ecosystem and employment creation (direct + indirect) as stated scheme outcomes' },
    ],
    feesTimeline: [
      'Application fee listed in the source FAQs: ₹1,00,000, paid online — confirm the current amount in the portal module.',
      'Incentives are disbursed in the year after investment and sales thresholds are met for a claim year.',
      'Scheme period FY 2021-22 to FY 2028-29; incentives run five years on incremental sales after a one- or two-year gestation period.',
    ],
    documentsTable: [
      { document: 'PAN card, certificate of incorporation, MOA and AOA', tip: 'Keep attested copies; details must match across documents.' },
      { document: 'Board resolution approving the application and authorized signatory + authorization letter' },
      { document: 'Business profile, top-10 shareholders list, directors’ profiles' },
      { document: 'Latest CIBIL report' },
      { document: 'Technology-transfer agreement (if applicable) and business agreements' },
    ],
    windows: [
      'Applications open for specified windows — the initial window was 15 June–15 September 2021, with possible later rounds. Check pliwg.dpiit.gov.in for the current round.',
    ],
    afterApply: [
      'After approval, follow the scheme’s compliance procedures and guidelines to maintain eligibility.',
      'Claim incentive year by year only when both cumulative investment and threshold incremental sales are met for that year.',
    ],
    workedExample: [
      'Illustrative arithmetic only (actual rate depends on segment and year per the guidelines): a company with net incremental sales of ₹100 crore in an eligible year would, at the scheme’s headline 4–6% band, earn ₹4–6 crore of incentive for that year — disbursed the following year, provided its investment threshold was also met.',
      'The same company must be incorporated in India and investing in eligible AC/LED component manufacturing; an LLP with identical sales would earn nothing, because only companies can apply.',
    ],
    compareWith: [
      { title: 'PLI for Textiles (new applicants)', path: '/schemes/india/ministry-of-textiles/production-linked-incentive-textiles-new-applicants', points: ['Both pay production-linked incentives on incremental sales, but segments, threshold investments, rates and windows are scheme-specific.', 'PLI-WG is for air-conditioner and LED-light components; the textiles scheme covers textile products — eligibility in one does not transfer to the other.'] },
      { title: 'PLI 2.0 for IT Hardware', path: '/schemes/india/ministry-of-electronics-and-information-technology/production-linked-incentive-2-it-hardware', points: ['Same PLI architecture (incentive on incremental sales), different products: IT hardware vs white-goods components.', 'Investment counted under one PLI scheme cannot be counted under another for the same products.'] },
    ],
    relatedPaths: [
      { label: 'PLI for Textiles — new applicants', path: '/schemes/india/ministry-of-textiles/production-linked-incentive-textiles-new-applicants' },
      { label: 'PLI 2.0 for IT Hardware', path: '/schemes/india/ministry-of-electronics-and-information-technology/production-linked-incentive-2-it-hardware' },
      { label: 'PLI for Specialty Steel', path: '/schemes/india/ministry-of-steel/production-linked-incentive-specialty-steel' },
    ],
  },
  {
    myschemeSlug: 'idex',
    name: 'Innovations for Defence Excellence',
    shortName: 'iDEX',
    ministry: 'Ministry of Defence',
    department: 'Department of Defence Production',
    scopeSlug: 'india',
    scopeLabel: 'India',
    authoritySlug: 'ministry-of-defence',
    authorityLabel: 'Ministry of Defence',
    pathSlug: 'innovations-for-defence-excellence',
    categoryKey: 'grant',
    categoryLabel: 'Grants & awards',
    summary:
      'The Ministry of Defence’s innovation programme that funds startups, MSMEs and individual innovators to build defence and aerospace prototypes — SPARK grants up to ₹1.5 crore (₹10 crore under iDEX Prime), released against milestones, with a route into defence procurement.',
    whatItIs: [
      'Innovations for Defence Excellence (iDEX) was launched in May 2021 by the Defence Innovation Organization (DIO), a not-for-profit Section 8 company set up by HAL and BEL under the Department of Defence Production. iDEX is DIO’s executive arm; DIO provides high-level policy guidance.',
      'The programme exists to make Indian defence and aerospace less dependent on imports by getting innovative small firms to solve real operational problems quickly. Problem statements come through two main routes: the Defence India Startup Challenge (DISC), where the Armed Forces and defence PSUs pose specific challenges, and the Open Challenge, where innovators propose their own solutions. Both run under the SPARK framework — Support for Prototype and Research Kickstart.',
      'Crucially, iDEX is also a procurement pathway: the Defence Acquisition Procedure recognises innovative solutions developed under iDEX (for low-capital, high-innovation projects) and under DRDO’s Technology Development Fund, so a funded prototype can move toward adoption by the Services rather than ending as a laboratory demo.',
    ],
    whoShouldConsider: [
      'A DPIIT-recognised startup with a defence or aerospace technology idea that matches a live DISC problem statement or fits the Open Challenge.',
      'An Indian MSME company developing dual-use or defence-specific technology — hardware, software or processes — that could be prototyped within a grant project.',
      'An individual innovator or academic team with a credible prototype plan, prepared to form a startup before signing the SPARK grant agreement.',
    ],
    benefits: [
      'SPARK grants up to ₹1.50 crore per project (up to ₹10 crore in iDEX Prime cases), released in milestone-based tranches — typically 10%, 20%, 30%, 30% and 10% across five tranches — against deployment of matching contribution.',
      'Partner-incubator support for winners: mentorship, accelerator and incubation programmes, and outreach into academia to build the defence-innovation pipeline.',
      'Access to defence testing facilities and experts, and visibility with the Services and defence PSUs that framed the challenges.',
      'A designed route from prototype to procurement under the Defence Acquisition Procedure’s iDEX category.',
    ],
    eligibility: [
      'Startups recognised by DPIIT (formerly DIPP), Ministry of Commerce and Industry.',
      'Any Indian company incorporated under the Companies Act 1956/2013, primarily an MSME as defined under the MSME Act framework cited in the source listing.',
      'Individual innovators (including researchers and academics) may apply, but must form a startup before signing the SPARK grant agreement.',
      'Grant spending is expected to concentrate on R&D, prototyping, pilot implementation and market assessment. Under SPARK, at least 75% of the grant goes to prime costs and up to 25% to primary overheads; matching contribution rules (cash and in-kind) apply alongside.',
    ],
    cautions: [
      'This umbrella page is not a live challenge. Funding happens challenge-by-challenge: check current DISC/Open Challenge problem statements on the iDEX website — there is no standing “apply for iDEX” window.',
      'iDEX grants are milestone-based, not equity or debt: money follows technical milestones and matching-contribution deployment, so plan co-funding and cash flow for tranche gaps.',
      'Specific challenge documents govern eligibility, budgets and IP terms for each call — read the challenge guidelines for the call you’re targeting.',
    ],
    documents: [
      'Company incorporation certificate, AOA and MOA (for private/public limited companies)',
      'DPIIT registration or valid MSME (Udyam) certificate',
      'Latest audited balance sheet, ITR and profit-and-loss statement, if applicable',
      'Government-issued ID of the applicant',
    ],
    steps: [
      { title: 'Find a live challenge', description: 'Browse current Defence India Startup Challenge (DISC) problem statements and Open Challenges on the iDEX website.' },
      { title: 'Apply online for the challenge', description: 'Submit your proposal through the challenge application on idex.gov.in; applications go through multi-stage technical and commercial evaluation.' },
      { title: 'Selection and SPARK agreement', description: 'Winners are selected transparently (there is no fixed cap on winners per challenge), then agree milestones, budgets and matching contribution in the SPARK grant agreement.' },
      { title: 'Prototype against milestones', description: 'Work through milestone tranches with your partner incubator’s mentorship; funds are released as milestones are achieved.' },
      { title: 'Test, induct, procure', description: 'Promising solutions are tested with defence users and can progress toward procurement under the iDEX category of the Defence Acquisition Procedure.' },
    ],
    applicationMode: 'Online (via challenge calls)',
    chart: {
      caption: 'A ₹1.5 crore project, paid in five parts',
      unit: '₹ lakh',
      bars: [
        { label: 'Part 1', value: 15 },
        { label: 'Part 2', value: 30 },
        { label: 'Part 3', value: 45 },
        { label: 'Part 4', value: 45 },
        { label: 'Part 5', value: 15 },
      ],
    },
    faqs: [
      { question: 'Does iDEX invest equity or give loans?', answer: 'No. iDEX provides milestone-based grants under the SPARK framework for defence-relevant innovative products, per its published guidelines.' },
      { question: 'How large can a grant be?', answer: 'Up to ₹1.5 crore under SPARK for most projects, and up to ₹10 crore in iDEX Prime cases, subject to project costing and matching contribution.' },
      { question: 'Can an individual innovator apply without a company?', answer: 'Individuals are encouraged to apply, but must form a startup before signing the SPARK grant agreement.' },
      { question: 'How are winners chosen?', answer: 'Through the published process for each programme — under DISC, specific Armed Forces/DPSU problem statements are evaluated rigorously and transparently; Open Challenge and other programmes follow their own published procedures.' },
      { question: 'What is the difference between iDEX, ADITI and TDF?', answer: 'iDEX is the umbrella innovation programme run by DIO. ADITI is a challenge-based window under iDEX-adjacent defence innovation efforts, while the Technology Development Fund (TDF) is DRDO’s separate scheme that funds industry (especially MSMEs/startups) to develop defence technologies — see the related reviewed pages below.' },
    ],
    references: [
      { title: 'iDEX official website', url: 'https://idex.gov.in' },
      { title: 'iDEX challenge categories', url: 'https://idex.gov.in/challenge-categories' },
    ],
    keyFacts: [
      { label: 'SPARK grant', value: 'Up to ₹1.50 crore (₹10 crore iDEX Prime)' },
      { label: 'Who can apply', value: 'Startups · MSMEs · individual innovators' },
      { label: 'Mode', value: 'Online via challenge calls' },
      { label: 'Form', value: 'Milestone-based grant (not equity/debt)' },
    ],
    fitChecks: [
      'Your technology matches a live DISC problem statement or fits the Open Challenge.',
      'Startup/MSME (or individual innovator ready to form a startup before signing the SPARK agreement).',
    ],
    notFitChecks: [
      'Looking for equity investment or a loan — iDEX pays milestone grants only.',
      'No defence/aerospace application for the technology.',
      'Individual applicant unwilling to form a startup before the grant agreement.',
    ],
    benefitTable: [
      { benefit: 'SPARK grant for prototype/R&D projects under DISC and Open Challenges', amount: 'Up to ₹1.50 crore' },
      { benefit: 'iDEX Prime cases', amount: 'Up to ₹10 crore' },
      { benefit: 'Partner-incubator mentorship, accelerator/incubation programmes' },
      { benefit: 'Access to defence testing facilities and experts for selected teams' },
    ],
    feesTimeline: [
      'No application fee is stated in the source listing — check the specific challenge document.',
      'Funds release in tranches against milestones (FAQ schedule: 10% / 20% / 30% / 30% / 10%), with matching contribution deployed alongside (Tranche 3 is matching-only; Tranche 5 reimburses).',
      'At least 75% of the SPARK grant must go to prime costs; up to 25% to primary overheads, with matching-contribution caps per the SPARK agreement.',
    ],
    documentsTable: [
      { document: 'Incorporation certificate, AOA and MOA (companies)', tip: 'Ungated copies must match MCA records.' },
      { document: 'DPIIT registration or valid MSME/Udyam certificate' },
      { document: 'Latest audited balance sheet, ITR and P&L (if applicable)' },
      { document: 'Government-issued ID of the applicant' },
    ],
    windows: [
      'Challenge-based: DISC problem statements and Open Challenges open in rounds on idex.gov.in — there is no standing application window.',
    ],
    afterApply: [
      'Prototype against agreed milestones with partner-incubator support; each tranche follows milestone completion and matching-contribution deployment.',
      'Successful solutions can progress to testing with defence users and procurement under the iDEX category of the Defence Acquisition Procedure.',
    ],
    workedExample: [
      'Illustrative arithmetic from the FAQ tranche schedule: a ₹1.50 crore SPARK project releases roughly ₹15 lakh (10%), ₹30 lakh (20%), ₹45 lakh (30%), ₹45 lakh (30%) and ₹15 lakh (10%) across milestones — with the startup’s matching contribution (at least 50% cash recommended) deployed alongside, including a matching-only Tranche 3.',
    ],
    compareWith: [
      { title: 'ADITI — critical technologies challenge', path: '/schemes/india/government-implementing-authority/idex-aditi-critical-technologies', points: ['ADITI is a challenge window for critical/emerging technologies; iDEX is the umbrella programme (DISC + Open Challenge under SPARK) through which such challenges run.', 'Apply to the specific live challenge that matches your technology — the umbrella brand alone has no application form.'] },
      { title: 'Technology Development Fund (DRDO)', path: '/schemes/india/ministry-of-defence/drdo-technology-development-fund-startup-msme', points: ['TDF is DRDO’s scheme funding industry (especially MSMEs/startups) to develop defence technologies; iDEX (via DIO) runs challenge-based SPARK grants with a designed procurement route.', 'The Defence Acquisition Procedure recognises both iDEX and TDF routes — pick the call whose problem statement and funding terms fit your project.'] },
    ],
    relatedPaths: [
      { label: 'ADITI — critical technologies challenge', path: '/schemes/india/government-implementing-authority/idex-aditi-critical-technologies' },
      { label: 'Technology Development Fund (DRDO) for startups/MSMEs', path: '/schemes/india/ministry-of-defence/drdo-technology-development-fund-startup-msme' },
      { label: 'Credit Guarantee Scheme for Startups (CGSS)', path: '/schemes/india/ministry-of-commerce-and-industry/credit-guarantee-scheme-for-startups' },
    ],
  },
  {
    myschemeSlug: 'leaaps',
    name: 'Logistics Excellence, Advancement, and Performance Shield',
    shortName: 'LEAPS',
    ministry: 'Ministry of Commerce and Industry',
    department: 'Department for Promotion of Industry and Internal Trade (DPIIT)',
    scopeSlug: 'india',
    scopeLabel: 'India',
    authoritySlug: 'ministry-of-commerce-and-industry',
    authorityLabel: 'Ministry of Commerce and Industry',
    pathSlug: 'logistics-excellence-advancement-and-performance-shield',
    categoryKey: 'grant',
    categoryLabel: 'Grants & awards',
    summary:
      'DPIIT’s national awards for excellence in logistics — recognising companies, startups, MSMEs and institutions across freight, warehousing and multimodal transport that improve efficiency, sustainability and technology adoption. This is recognition and benchmarking, not a grant scheme.',
    whatItIs: [
      'The Logistics Excellence, Advancement, and Performance Shield (LEAPS) is DPIIT’s flagship awards initiative for the logistics sector, aligned with the National Logistics Policy (2022) and PM GatiShakti. The source listing describes this as the fourth edition of the awards.',
      'LEAPS covers the whole logistics value chain — air, road, sea and rail freight, warehousing and multimodal transportation — with dedicated categories for core logistics companies, startups, MSMEs and academic institutions. A total of 13 awardees are selected, one per category across these groups, per the source FAQs.',
      'Beyond the trophy, the initiative is designed to surface replicable best practices: process innovation, technology adoption, ESG and green-logistics practices, diversity and inclusion, and collaboration between government, industry and academia.',
    ],
    whoShouldConsider: [
      'A logistics company (registered in India) with a measurable innovation in freight movement, warehousing, multimodal transport or logistics technology.',
      'A DPIIT-recognised logistics startup whose product or process solution is already in the market.',
      'An Udyam-registered MSME logistics provider, or an institution, with at least three financial years of operating and audited-financial history to showcase.',
    ],
    benefits: [
      'A national trophy/certificate and public recognition as a logistics-excellence benchmark under DPIIT’s awards — valuable mainly as credibility with customers, partners and government buyers.',
      'Visibility for your practices (sustainability, ESG, technology adoption) in a government-convened industry forum spanning core logistics, startups, MSMEs and academia.',
      'No cash grant is listed in the source listing — treat LEAPS as a recognition and benchmarking opportunity, not funding.',
    ],
    eligibility: [
      'Core logistics applicants: a company registered under the Companies Act 2013, or a partnership firm registered under the LLP Act 2008, holding all relevant trade registrations (e.g. GST).',
      'Startups: DPIIT-recognised, with a hardware/software product or process solution already present in the market, plus applicable registrations.',
      'MSMEs: Udyam-registered entities with applicable trade registrations.',
      'Institutions: officially registered with appropriate educational/government authorities and accredited by national or regional bodies.',
      'Across categories: the entity, promoters and affiliates must have no defaults in the last three financial years, must submit audited financial statements for those years, and must have been in operations for at least three financial years (provisional statements may be considered for the latest year).',
    ],
    cautions: [
      'Self-nomination only: the organisation itself must apply — third-party nominations are not the route described in the source FAQs.',
      'Award editions run in cycles with their own windows and category definitions; confirm the current edition’s eligibility years, categories and deadlines on the National Awards portal before preparing financial submissions.',
      'Because three years of audited financials and a no-default history are mandatory, young firms without that record should build the track record first and consider later editions.',
    ],
    documents: [
      'Certificate of incorporation (and partnership deed where applicable)',
      'GST certificate and other trade-specific registrations',
      'Audited financial statements (balance sheet and P&L) for the last three financial years',
      'Startup (DPIIT) or MSME (Udyam) certificate, as applicable',
      'Authorised person’s ID proof; any additional documents the award portal asks for',
    ],
    steps: [
      { title: 'Register on the National Awards portal', description: 'Create an account on awards.gov.in as an Individual or Organization with the authorised person’s details.' },
      { title: 'Log in and find LEAPS', description: 'From the awards library, select the LEAPS scheme for the current edition.' },
      { title: 'Nominate / Apply', description: 'Open “Nominate / Apply Now”, complete every mandatory field in the online form and submit.' },
      { title: 'Evaluation', description: 'Applications are evaluated against the edition’s category criteria, including innovation, efficiency, ESG and technology adoption.' },
    ],
    applicationMode: 'Online (self-nomination)',
    faqs: [
      { question: 'Is there any cash prize or grant?', answer: 'The source listing lists the benefit as trophy/certificate recognition. LEAPS is an awards programme, not a funding scheme.' },
      { question: 'Can MSMEs and startups apply?', answer: 'Yes — recognised MSMEs (Udyam) and DPIIT-recognised startups have dedicated categories, subject to the three-year financials and no-default conditions.' },
      { question: 'Can someone else nominate my company?', answer: 'Per the source FAQs, only the organisation itself can nominate its application; self-nomination is required.' },
      { question: 'Who organises LEAPS?', answer: 'DPIIT, Ministry of Commerce and Industry, under the National Logistics Policy / PM GatiShakti umbrella.' },
    ],
    references: [
      { title: 'National Awards portal — award library & guidelines', url: 'https://awards.gov.in/Home/AwardLibrary' },
      { title: 'National Awards portal', url: 'https://awards.gov.in/' },
    ],
    keyFacts: [
      { label: 'Benefit', value: 'Trophy / certificate (recognition)' },
      { label: 'Awardees', value: '13 (one per category, per source FAQs)' },
      { label: 'Who can apply', value: 'Companies · startups · MSMEs · institutions' },
      { label: 'Mode', value: 'Online self-nomination' },
    ],
    fitChecks: [
      'Logistics company/startup/MSME/institution with a demonstrable innovation and three years of audited financials.',
      'No defaults in the last three financial years.',
    ],
    notFitChecks: [
      'Expecting a grant or prize money — the listed benefit is recognition.',
      'Less than three years of operations/financial history.',
      'Someone else applying on your behalf — self-nomination is required.',
    ],
    benefitTable: [
      { benefit: 'National trophy/certificate recognising logistics excellence', amount: 'Recognition, not cash' },
      { benefit: 'Benchmark visibility with government, industry and academia under DPIIT/National Logistics Policy' },
    ],
    feesTimeline: [
      'No application fee is stated in the source listing — confirm on the National Awards portal for the current edition.',
      'Edition-based cycle (source listing: 4th edition) — eligibility years and deadlines are set per edition.',
    ],
    documentsTable: [
      { document: 'Incorporation certificate / partnership deed', tip: 'Must match the applicant category (company/LLP/startup/MSME/institution).' },
      { document: 'GST certificate and trade-specific registrations (e.g. FSSAI where relevant)' },
      { document: 'Audited financial statements (balance sheet + P&L) for the last three financial years' },
      { document: 'DPIIT startup certificate or Udyam certificate, as applicable' },
      { document: 'Authorised person’s ID proof' },
    ],
    windows: [
      'Awards run in editions with notified windows on awards.gov.in — check the current LEAPS edition’s dates and category definitions before applying.',
    ],
    afterApply: [
      'Applications are evaluated under the current edition’s categories (innovation, efficiency, technology adoption, ESG/diversity practices per the guiding principles).',
      'Selected organisations receive trophy/certificate recognition; there is no grant disbursement.',
    ],
    workedExample: [
      'Illustrative journey: an Udyam-registered warehousing MSME with three years of audited financials and no defaults self-nominates on awards.gov.in, evidencing a technology-led reduction in empty-running — it is then evaluated in the MSME category. A two-year-old logistics startup, however strong its product, would not yet meet the three-year financial-history condition.',
    ],
    compareWith: [
      { title: 'Startup India Seed Fund Scheme', path: '/schemes/india/department-for-promotion-of-industry-and-internal-trade-dpiit/startup-india-seed-fund-scheme', points: ['Seed Fund provides early-stage funding through incubators; LEAPS provides recognition for logistics excellence.', 'A logistics startup could pursue both: funding for product development, and LEAPS once it has market traction and three years of financials.'] },
    ],
    relatedPaths: [
      { label: 'Startup India Seed Fund Scheme', path: '/schemes/india/department-for-promotion-of-industry-and-internal-trade-dpiit/startup-india-seed-fund-scheme' },
    ],
  },
  {
    myschemeSlug: 'aa',
    name: 'Advance Authorisation (AA)',
    shortName: 'Advance Authorisation',
    ministry: 'Ministry of Commerce and Industry',
    department: 'Directorate General of Foreign Trade (DGFT)',
    scopeSlug: 'india',
    scopeLabel: 'India',
    authoritySlug: 'ministry-of-commerce-and-industry',
    authorityLabel: 'Ministry of Commerce and Industry',
    pathSlug: 'advance-authorisation-dgft',
    categoryKey: 'subsidy_incentive',
    categoryLabel: 'Subsidies & incentives',
    summary:
      'DGFT’s duty-free import authorisation for export production: import inputs without paying customs duties and IGST, provided the finished product is exported within the obligation period (minimum 15% value addition, generally 18 months).',
    whatItIs: [
      'Advance Authorisation (AA) lets an exporter import inputs duty-free when those inputs are physically incorporated into the export product, with normal allowance for wastage. Fuel, oil and catalysts consumed in producing the export product can also be covered.',
      'The authorisation is issued under the Foreign Trade Policy/Handbook of Procedures in force on the date of issue, and the quantity allowed follows the norms for that export product: either the notified Standard Input Output Norms (SION) for the sector, a self-declaration route, applicant-specific norms fixed by the Norms Committee, or the Self Ratification Scheme.',
      'AA covers manufacturer exporters, and merchant exporters tied to supporting manufacturer(s). It can be issued for physical exports (including to SEZs), intermediate supplies and specified supplies under FTP paragraph 7.02, and stores supplied on board foreign-going vessels/aircraft where SION exists.',
    ],
    whoShouldConsider: [
      'A manufacturer exporter who imports raw materials/components that end up in the exported product and currently pays duty on them.',
      'A merchant exporter tied to a supporting manufacturer, working to a confirmed export order with known input-output ratios.',
      'An exporter whose inputs sit in a sector with notified SION — you can apply straight against the standard norm instead of seeking ad-hoc fixation.',
    ],
    benefits: [
      'Duty-free import of eligible inputs, exempting Basic Customs Duty, Additional Customs Duty, Education Cess, anti-dumping and safeguard duties (where applicable), plus IGST and compensation cess.',
      'Predictable input costing for export orders because the duty saving is locked in before import, rather than claimed afterwards as a refund.',
      'Sector-specific flexibility: standard SION norms for quick authorisations, or self-declaration/adhoc norms where the standard norm doesn’t fit your process.',
    ],
    eligibility: [
      'Manufacturer exporter, or merchant exporter tied to supporting manufacturer(s). For pharmaceutical products made through a Non-Infringing (NI) process, AA is issued to the manufacturer exporter only.',
      'Export obligation: minimum value addition of 15%, to be fulfilled within 18 months from the date of issue of the authorisation (or as notified by DGFT).',
      'You need the usual DGFT prerequisites in place: PAN-based IEC, a registered digital signature token on the DGFT portal, and a valid RCMC from the relevant Export Promotion Council/Commodity Board.',
      'Special case — spices (ITC HS Chapter 9): duty-free import is allowed only for crushing, grinding, sterilisation or manufacturing oils/oleoresins, not for simple cleaning, grading or repacking.',
    ],
    cautions: [
      'AA is an obligation, not just a benefit: inputs imported duty-free must be consumed in export production and the export obligation discharged in time — track authorisation-wise consumption and EO redemption carefully.',
      'Match your norm route before applying: if your actual input-output ratio differs materially from SION, use the correct declaration/fixation route rather than forcing a bad fit.',
      'Keep CA-certified consumption statements ready (the source listing asks for CA certificates including consumption for the last three years) — EO discharge scrutiny is where exporters most often get stuck.',
    ],
    documents: [
      'IEC copy; valid RCMC from the EPC suitable to the export product; industrial licence where applicable',
      'Export item description, ITC HS code, quantity and FOB value of the export item',
      'Import item description, ITC HS code, quantity and CIF value of the import item',
      'IGST and customs duty percentages on the import item; port of registration',
      'CA certificate and CA certificate of consumption for the last three years',
    ],
    steps: [
      { title: 'Get onto the DGFT portal with prerequisites ready', description: 'Log in to dgft.gov.in, ensure your PAN-based IEC is active/updated, register your DSC token (My Dashboard → View and Register Digital Signatures Token), and obtain/renew your RCMC from the concerned EPC/Commodity Board.' },
      { title: 'Apply for Advance Authorisation (ANF 4A)', description: 'Go to Services → Advance Authorisation / DFIA → Apply for Advance Authorisation (ANF 4A) and submit online with item-wise import/export details.' },
      { title: 'Import under the authorisation', description: 'Import eligible inputs duty-free against the authorisation, within the quantities norms permit.' },
      { title: 'Export and discharge the obligation', description: 'Produce and export within 18 months (minimum 15% value addition), then complete export-obligation discharge/redemption with the required evidence.' },
    ],
    applicationMode: 'Online (DGFT portal)',
    faqs: [
      { question: 'Which duties are exempted?', answer: 'Basic Customs Duty, Additional Customs Duty, Education Cess, anti-dumping/safeguard duties where applicable, IGST and compensation cess — subject to scheme conditions.' },
      { question: 'What are SION norms?', answer: 'Standard Input Output Norms are sector-wise, DGFT-notified ratios of inputs required per unit of export product (with wastage allowance). You can apply against SION, or seek ad-hoc/self-declared norms where SION doesn’t fit.' },
      { question: 'What is the export obligation period?', answer: 'Minimum 15% value addition, fulfilled within 18 months from the date of issue of the authorisation, or as notified by DGFT.' },
      { question: 'Can a merchant exporter apply?', answer: 'Yes — merchant exporters tied to supporting manufacturer(s) are covered. For NI-process pharmaceutical products, AA is issued to the manufacturer exporter only.' },
      { question: 'Is AA available for SEZ or intermediate supplies?', answer: 'Yes, AA can be issued for physical exports including SEZ supplies, intermediate supplies and specified supplies under FTP paragraph 7.02.' },
    ],
    references: [
      { title: 'DGFT — scheme details: Advance Authorisation', url: 'https://www.dgft.gov.in/CP/?opt=adnavce-authorisation' },
      { title: 'DGFT application help', url: 'https://www.dgft.gov.in/CP/?opt=application-help' },
      { title: 'AA module user manual (PDF)', url: 'https://content.dgft.gov.in/Website/Advance%20Authorisation%20Help%20Document%20V2.0.pdf' },
    ],
    keyFacts: [
      { label: 'Benefit', value: 'Duty-free inputs (BCD + IGST exempt)' },
      { label: 'Export obligation', value: 'Min. 15% value addition' },
      { label: 'Obligation period', value: '18 months from issue' },
      { label: 'Mode', value: 'Online — DGFT portal (ANF 4A)' },
    ],
    fitChecks: [
      'Manufacturer exporter (or merchant exporter tied to supporting manufacturer) importing inputs physically incorporated in the export product.',
      'IEC + DSC + valid RCMC already in place, and a SION or other norm route identified for your product.',
    ],
    notFitChecks: [
      'Inputs not physically incorporated in the export product (beyond normal wastage / fuel-oil-catalyst consumed in production).',
      'Pharma via Non-Infringing process through a merchant exporter — AA there is manufacturer-exporter only.',
      'Spices (HS Ch. 9) for mere cleaning/grading/repacking — not eligible activities.',
    ],
    benefitTable: [
      { benefit: 'Basic Customs Duty exemption on eligible inputs', amount: 'Duty saved at import' },
      { benefit: 'Additional Customs Duty, Education Cess, anti-dumping/safeguard duties (where applicable)' },
      { benefit: 'IGST and compensation cess exemption on eligible inputs' },
    ],
    feesTimeline: [
      'No application fee is stated in the source listing — confirm current DGFT module charges on the portal.',
      'Export obligation: minimum 15% value addition within 18 months from the date of issue of the authorisation (or as notified).',
      'Authorisation quantities follow your norm route — notified SION, self-declaration, Norms-Committee fixation, or Self Ratification.',
    ],
    documentsTable: [
      { document: 'IEC copy', where: 'DGFT (PAN-based, lifetime validity, yearly updation)', tip: 'Must be active before applying.' },
      { document: 'Valid RCMC from the Export Promotion Council for the product', where: 'Concerned EPC / Commodity Board', tip: 'Needed to claim export benefits and restricted licences.' },
      { document: 'Export/import item descriptions with ITC HS codes, quantities, FOB and CIF values', tip: 'These fields drive the authorisation quantity — be precise.' },
      { document: 'CA certificate + CA certificate of consumption (last 3 years)', where: 'Chartered Accountant', tip: 'Keep ready early; EO discharge scrutiny depends on consumption evidence.' },
    ],
    windows: [
      'Rolling Foreign Trade Policy scheme: authorisations issue under the policy/procedure in force on the date of issue; each authorisation carries its own 18-month obligation clock.',
    ],
    afterApply: [
      'Import inputs against the authorisation within permitted quantities, consume them in export production, and export within the obligation period.',
      'Complete export-obligation discharge/redemption with evidence (including CA consumption certificates) — track authorisation-wise consumption from day one.',
    ],
    workedExample: [
      'Illustrative arithmetic: duty saving equals (customs duty % + IGST %) × CIF value of eligible imports — on a ₹1 crore CIF import, every 1% of duty saved is ₹1 lakh kept out of landed cost. The exporter must still export the finished product achieving at least 15% value addition within 18 months.',
    ],
    compareWith: [
      { title: 'Export Promotion Capital Goods (EPCG) scheme', path: '/schemes/india/ministry-of-commerce-and-industry/dgft-export-promotion-capital-goods-epcg', points: ['EPCG addresses capital goods imports (machinery) under duty exemption with an export obligation; Advance Authorisation addresses inputs consumed in export production.', 'Many exporters use both: EPCG for the plant, AA for the raw materials that plant consumes.'] },
    ],
    relatedPaths: [
      { label: 'Export Promotion Capital Goods (EPCG) scheme', path: '/schemes/india/ministry-of-commerce-and-industry/dgft-export-promotion-capital-goods-epcg' },
    ],
  },
  {
    myschemeSlug: 'ttdf',
    name: 'Telecom Technology Development Fund',
    shortName: 'TTDF',
    ministry: 'Ministry of Communications',
    department: 'Department of Telecommunications (DoT)',
    scopeSlug: 'india',
    scopeLabel: 'India',
    // Matches the segment already used by reviewed Communications schemes.
    authoritySlug: 'ministry-of-communications',
    authorityLabel: 'Ministry of Communications',
    pathSlug: 'telecom-technology-development-fund',
    categoryKey: 'grant',
    categoryLabel: 'Grants & awards',
    summary:
      'A DoT fund (fed by 5% of annual USOF collections) that finances Indian companies, startups/MSMEs, academia and R&D institutions to design, develop and commercialise telecom products for affordable rural and remote-area broadband and mobile services.',
    whatItIs: [
      'Telecom products need large upfront R&D funding and long gestation — prototype to commercial grade is expensive — so the Department of Telecommunications created TTDF to build a domestic pipeline of such technologies. From FY 2021-22 collections, 5% of annual Universal Service Obligation Fund (USOF) collections are available for telecom R&D under the scheme.',
      'The fund’s centre of gravity is rural relevance: technologies that enable affordable broadband and mobile services in rural and remote areas, proven through pilots and field trials, and then adopted — including through USOF’s own schemes, which are expected to carry rollout provisions for indigenously developed, piloted technologies.',
      'TTDF covers the full journey it wants to create in India: research and design, prototyping, proof-of-concept, IPR creation, field testing, security and certification, manufacturing, pilots and commercialisation — with explicit aims around indigenous manufacturing (Atmanirbhar Bharat), import substitution and export opportunities.',
    ],
    whoShouldConsider: [
      'A domestic company or startup/MSME building telecom products or use-cases for rural/remote connectivity — chipsets, network gear, rural broadband solutions and similar deep-tech.',
      'An academic institution, R&D organisation, Section 8 company/society, government entity/PSU, autonomous body, LLP or consortium of these with a telecom R&D focus.',
      'A team at pilot stage (minimum Technology Readiness Level 7 for pilot proposals) looking to field-trial a working solution with ecosystem partners such as TSPs or PSUs.',
    ],
    benefits: [
      'Grant funding for design, development and commercialisation of telecom products and solutions — the source listing frames TTDF as bridging the gap between R&D and commercialisation rather than lending.',
      'A structured route beyond the lab: technical evaluation, administrative scrutiny, implementation-agency assignment and continuous monitoring with guided disbursement.',
      'Ecosystem effects the scheme is designed for: IPR creation, standards participation, academia–industry co-creation, and priority adoption of successful technologies through USOF schemes.',
      'Measured impact the scheme itself tracks — products developed/commercialised, education-to-full orders, and IPs generated — which signals what a strong proposal should evidence.',
    ],
    eligibility: [
      'Only Indian entities are eligible: domestic companies focused on telecom R&D/use-case development; startups/MSMEs; academic institutions; R&D institutions, Section 8 companies/societies, Central/State government entities, PSUs, autonomous bodies, SPVs and LLPs with a telecom R&D focus — including collaborative consortiums of these.',
      'For pilots, applicants may partner with PSUs, TSPs, government entities/autonomous bodies and SPVs — and a minimum TRL 7 is required.',
      'A funded Indian company is expected to retain ‘domestic company’ status for at least two years after project completion so publicly funded R&D benefits percolate into the domestic ecosystem.',
    ],
    cautions: [
      'Read the TTDF guidelines (and the 14.08.2023 addendum referenced in the FAQs) before budgeting: contribution requirements, eligible-expenditure heads (e.g. land/building/workspace rent is not eligible) and IP-sharing terms (clause 8) all sit in the guidelines, not in summaries.',
      'If a foreign investor or successor-in-interest seeks majority stake within the two-year domestic-status window, the source listing states the grant principal must be repaid at twice the amount — structure cap tables with this in mind.',
      'There is no preference by applicant type (startup vs academia vs PSU) in evaluation — proposals stand on technical merit, readiness and rural relevance.',
    ],
    documents: [
      'Proposal presentation and detailed technical architecture diagram',
      'GANTT/PERT chart for the work plan',
      'Registration certificate of the organisation/institute and approval certificate on letterhead for the proposal',
      'Annual reports of the last three years; TAN/PAN/CIN of the primary applicant',
      'Resumes of applicant and collaborator/team members; declaration document',
    ],
    steps: [
      { title: 'Submit the proposal online', description: 'File the proposal on the USOF portal (usof.gov.in), choosing the right track (open/pilot/chipset as per the guidelines).' },
      { title: 'Screening', description: 'The applicant is screened for eligibility and completeness.' },
      { title: 'Technical evaluation and due diligence', description: 'The Technical Evaluation Committee reviews technology, readiness and feasibility.' },
      { title: 'Administrative examination and approval', description: 'The Administrative Committee examines the proposal, followed by final approval from the competent authority.' },
      { title: 'Implementation and monitoring', description: 'The project is assigned to an implementation agency; the agency continuously monitors progress and disburses funds accordingly.' },
    ],
    applicationMode: 'Online (USOF portal)',
    faqs: [
      { question: 'Who can apply — only startups/MSMEs, or any domestic telecom R&D company?', answer: 'Any eligible Indian entity in the guidelines’ clause 6 can apply: domestic companies, startups/MSMEs, academic and R&D institutions, Section 8 companies/societies, government entities/PSUs/autonomous bodies/SPVs and LLPs focused on telecom R&D, including consortiums.' },
      { question: 'Is there a preference for startups or academia?', answer: 'No — the source FAQs state there is no preference by applicant type.' },
      { question: 'Is workspace rent an eligible expense?', answer: 'No. Land/building and similar costs are not part of eligible expenditure; see clause 5 of the guidelines.' },
      { question: 'Who owns the IP developed under TTDF?', answer: 'IP terms are governed by clause 8 of the TTDF guidelines on the USOF website — review them with your institution’s IP counsel before applying.' },
      { question: 'What readiness level is needed for a pilot?', answer: 'Minimum TRL 7 is required for pilot applications.' },
    ],
    references: [
      { title: 'TTDF guidelines (PDF)', url: 'https://usof.gov.in/web_assets/img/ttdf_guidelines.pdf' },
      { title: 'USOF official website', url: 'https://usof.gov.in/en/home' },
    ],
    keyFacts: [
      { label: 'Fund source', value: '5% of annual USOF collections (from FY 2021-22)' },
      { label: 'Who can apply', value: 'Indian companies · startups/MSMEs · academia · R&D bodies' },
      { label: 'Pilot readiness', value: 'Minimum TRL 7 for pilots' },
      { label: 'Mode', value: 'Online (USOF portal)' },
    ],
    fitChecks: [
      'Indian entity (company/startup/MSME/academic or R&D institution/consortium) with a telecom R&D or use-case proposal for affordable rural/remote connectivity.',
      'Pilot proposal at TRL 7 or above, ideally with ecosystem partners (TSPs/PSUs) for field trials.',
    ],
    notFitChecks: [
      'Foreign entity or non-telecom R&D with no rural/remote connectivity relevance.',
      'Pilot below TRL 7.',
      'Budget built on land/building/workspace rent — not eligible expenditure.',
    ],
    benefitTable: [
      { benefit: 'R&D grant funding for design, development and commercialisation of telecom products/solutions', amount: 'Per applicable call/guidelines' },
      { benefit: 'Priority adoption route: successful technologies to be rolled out through USOF schemes' },
      { benefit: 'Ecosystem outcomes the scheme measures: products commercialised, IP generated, education-to-full orders' },
    ],
    feesTimeline: [
      'No application fee or grant ceiling is stated in the source listing — the applicable call documents and the 14.08.2023 addendum govern amounts and contribution requirements.',
      'Process: online submission → screening → Technical Evaluation Committee review/due diligence → Administrative Committee → competent-authority approval → implementation agency monitoring and disbursement.',
    ],
    documentsTable: [
      { document: 'Detailed technical architecture diagram + proposal presentation', tip: 'The TEC evaluates technology and readiness — make the architecture reviewable.' },
      { document: 'GANTT/PERT chart for the work plan' },
      { document: 'Registration certificate + organisation approval certificate on letterhead' },
      { document: 'Annual reports (last 3 years); TAN/PAN/CIN of the primary applicant' },
      { document: 'Applicant/team and collaborator resumes; declaration document' },
    ],
    windows: [
      'Proposal-based (open/pilot/chipset tracks per the guidelines) — confirm the current call and deadlines on usof.gov.in.',
    ],
    afterApply: [
      'Projects are assigned to an implementation agency for continuous monitoring and fund disbursement.',
      'Funded companies must retain domestic-company status for at least two years post-project; majority foreign acquisition inside that window requires repaying twice the grant principal (per source listing).',
    ],
    workedExample: [
      'Illustrative journey: a startup with a TRL-7 rural broadband chipset solution applies with a TSP partner for field trials, clears TEC due diligence, and runs a monitored pilot whose commercialisation can then be picked up through USOF schemes. A lab-stage concept at TRL 3 should first use an open R&D track rather than the pilot track.',
    ],
    compareWith: [
      { title: 'PLI for Telecom & Networking Products', path: '/schemes/india/ministry-of-communications/production-linked-incentive-telecom-networking-products', points: ['TTDF funds R&D and commercialisation of telecom technology; the telecom PLI rewards manufacturing/sales scale.', 'A firm can sequence them: TTDF support to develop and pilot the product, PLI incentives once manufacturing sales scale up.'] },
      { title: 'MeitY GENESIS — support for innovative startups', path: '/schemes/india/ministry-of-electronics-and-information-technology/meity-genesis-gen-next-support-for-innovative-startups', points: ['GENESIS is a broad electronics/startup support programme; TTDF is telecom-specific with a rural-connectivity mandate and USOF adoption route.', 'Choose by sector fit: telecom products for rural/remote deployment belong in TTDF’s frame.'] },
    ],
    relatedPaths: [
      { label: 'PLI for Telecom & Networking Products', path: '/schemes/india/ministry-of-communications/production-linked-incentive-telecom-networking-products' },
      { label: 'MeitY GENESIS — support for innovative startups', path: '/schemes/india/ministry-of-electronics-and-information-technology/meity-genesis-gen-next-support-for-innovative-startups' },
    ],
  },
  {
    myschemeSlug: 'aogeusy',
    name: 'Ayush Oushadhi Gunvatta Evam Uttpadan Samvardhan Yojana',
    shortName: 'Ayush Oushadhi Yojana',
    ministry: 'Ministry of Ayush',
    department: 'Ministry of Ayush',
    scopeSlug: 'india',
    scopeLabel: 'India',
    authoritySlug: 'ministry-of-ayush',
    authorityLabel: 'Ministry of Ayush',
    pathSlug: 'ayush-oushadhi-gunvatta-evam-utpadan-samvardhan-yojana',
    categoryKey: 'subsidy_incentive',
    categoryLabel: 'Subsidies & incentives',
    summary:
      'Central assistance to upgrade Ayush (ASU&H) pharmacies and drug-testing laboratories — for private GMP manufacturers and laboratories, 50% of project cost (capped at ₹3 crore / ₹1.5 crore) — to raise the safety, efficacy and quality of traditional medicines. This guide focuses on the private business route; government pharmacy/laboratory components are noted for completeness.',
    whatItIs: [
      'This Ministry of Ayush scheme funds four things: (A) infrastructure and technology upgradation for ASU&H (Ayurveda, Siddha, Unani and Homoeopathy) pharmacies and drug-testing laboratories; (B) pharmacovigilance and surveillance of misleading advertisements; (C) regulatory strengthening — the Ayush vertical in CDSCO, State Ayush directorates/drug controllers, training, portals and sample testing; and (D) standards development for Ayush materials.',
      'The policy intent is quality-led manufacturing under Atmanirbhar Bharat: safer, efficacious Ayush medicines, stronger testing capacity, and better manufacturing capability with an export push for traditional medicines and health-promotion products.',
      'Proposals are invited through open advertisements in national newspapers twice a year — in January and July, per the source listing — and funds are released in yearly instalments through PFMS against approvals and progress reports.',
    ],
    whoShouldConsider: [
      'A private, GMP-compliant ASU&H manufacturer (functional for at least three years) or a private drug-testing / in-house QC laboratory of a GMP-certified unit needing equipment or facility upgradation — the primary business route in this guide.',
      'A government or research-council drug-testing laboratory, or a standards/pharmacovigilance institution (National Institute, university, hospital, standards body), strengthening testing, safety monitoring or standards work (Component B/D routes).',
      'A State/UT government ASU&H pharmacy or PSU planning a technology/infrastructure upgrade (Component A government route — listed for completeness; Udyam Veda’s focus is the business/private route above).',
    ],
    benefits: [
      'Component A caps: up to ₹6.00 crore per State/UT ASU&H pharmacy/PSU unit; up to ₹3.00 crore per government drug-testing/research-council laboratory; for private pharmacies, 50% of project cost capped at ₹3.00 crore; for private drug-testing/in-house QC labs of GMP units, 50% capped at ₹1.50 crore.',
      'Pharmacovigilance support for safety monitoring of Ayush drugs and surveillance of misleading advertisements.',
      'Regulatory support at State level up to ₹15 lakh per State/UT per year (portal maintenance, statutory/survey sample collection and testing, staff training, IEC), and standards-development funding up to ₹20 lakh per year for eligible institutions.',
      'CDSCO Ayush-vertical support including professional charges, capacity-building/training programmes (₹5 lakh per programme, up to three), QC documentation/publications and drug-regulatory portal upgradation.',
    ],
    eligibility: [
      'Component A: State Government ASU&H pharmacies, cooperatives or PSUs; private ASU&H manufacturing units that are GMP-compliant and functional for at least three years; licensed drug-testing laboratories in the government/research-council sector (such a lab’s State/UT must have a functional ASU&H pharmacy).',
      'Component B (pharmacovigilance): a National Institute, university or hospital under the Ministry of Ayush or a State Government.',
      'Component C (regulatory): a State Drug Regulatory Authority or State Licensing Authority.',
      'Component D (standards): a medical, scientific or standards-development institution in the government or private sector.',
      'GMP compliance is mandatory for manufacturing licence/support under the scheme (per source FAQs).',
    ],
    cautions: [
      'Scope note: Udyam Veda covers business and entrepreneur beneficiaries. The government pharmacy/laboratory and regulatory components below are institutional routes included for completeness — private GMP manufacturers and laboratories should use the Component A private caps and process described here.',
      'Currency check first: the source listing’s FAQs state the scheme is valid up to 31 March 2026 and may be extended — as of this guide’s publication that date has passed, so confirm the current validity/extension and the live advertisement schedule in the official guidelines before spending on a proposal.',
      'Applications are offline-led: hard copy to the Ministry as per the advertisement, plus a soft copy (PDF/Word) emailed to the Drug Policy Section — follow the current advertisement’s exact instructions and email ID.',
      'Component matters: a private manufacturer, a government lab and a standards institution apply under different components with different caps — map yourself to the right component before costing the project.',
    ],
    documents: [
      'Project proposal and application form (technical + financial)',
      'Recommendation letter from the controlling authority',
      'Certificate of no financial assistance from other sources',
      'Registration/compliance certificates under the Drugs and Cosmetics Act',
      'Progress reporting pack: annual progress report, statement of expenditure, utilisation certificate and audited statement of accounts',
      'Bank account details for PFMS and authorisation letter from the head of institution',
    ],
    steps: [
      { title: 'Watch for the invitation', description: 'The Ministry invites proposals from GMP-compliant ASU&H units and licensed testing labs through open advertisements in national dailies — listed as issued twice a year, in January and July.' },
      { title: 'Prepare the proposal by component', description: 'Cost the project against your component’s cap (e.g. 50% of project cost for private units, subject to the ceiling) and assemble technical/financial documents.' },
      { title: 'Submit hard + soft copies', description: 'Send the duly filled application with supporting documents in hard copy to the Ministry of Ayush as instructed, and email the soft copy (PDF/Word) to the Drug Policy Section at dcc-Ayush@nic.in per the source listing.' },
      { title: 'Approval and instalments', description: 'On approval, funds are released in yearly instalments through PFMS based on approval and progress reports, with utilisation certification.' },
    ],
    applicationMode: 'Offline (hard copy + emailed soft copy, per advertisement)',
    faqs: [
      { question: 'How much can a private manufacturer get?', answer: 'Private ASU&H pharmacies: 50% of project cost, capped at ₹3 crore. Private drug-testing/in-house QC labs of GMP-certified units: 50% of project cost, capped at ₹1.50 crore.' },
      { question: 'Is GMP compliance mandatory?', answer: 'Yes — GMP compliance is mandatory for obtaining manufacturing licences and support under the scheme, and private applicants must have been functional for at least three years.' },
      { question: 'How are funds released?', answer: 'In yearly instalments through PFMS, based on approval and progress reports.' },
      { question: 'How long is the scheme valid?', answer: 'The source listing’s FAQs state validity up to 31 March 2026, extendable — confirm the current position in the official guidelines/advertisement before applying.' },
      { question: 'Are private institutions eligible?', answer: 'Yes — private Ayush drug manufacturers and laboratories are eligible, subject to the scheme guidelines and their component conditions.' },
    ],
    references: [
      { title: 'Scheme guidelines (PDF, Ministry of Ayush)', url: 'https://ayush.gov.in/resources/pdf/schemes/aoushdhi.pdf' },
    ],
    keyFacts: [
      { label: 'Private pharmacy', value: '50% of project cost, capped ₹3 crore' },
      { label: 'Private lab / QC', value: '50% capped at ₹1.50 crore' },
      { label: 'Government pharmacy/PSU', value: 'Up to ₹6 crore (institutional route)' },
      { label: 'Applications', value: 'Per Jan/July advertisements (hard + soft copy)' },
    ],
    fitChecks: [
      'Private GMP-compliant ASU&H manufacturer functional for at least three years, or a private drug-testing/in-house QC lab of a GMP-certified unit.',
      'Government/research-council drug-testing laboratory, pharmacovigilance institute, or standards institution (Components B/D).',
    ],
    notFitChecks: [
      'Non-GMP manufacturing unit — GMP compliance is mandatory for licence/support.',
      'Private manufacturer functional for under three years (Component A private route).',
      'Drug-testing lab funding where the State/UT has no functional ASU&H pharmacy.',
    ],
    benefitTable: [
      { benefit: 'Private ASU&H pharmacies — infrastructure/technology upgradation', amount: '50% of project cost, up to ₹3.00 crore' },
      { benefit: 'Private drug-testing / in-house QC labs of GMP units', amount: '50% of project cost, up to ₹1.50 crore' },
      { benefit: 'Government ASU&H pharmacies/PSUs (institutional component)', amount: 'Up to ₹6.00 crore per unit' },
      { benefit: 'Government drug-testing/research-council labs (institutional component)', amount: 'Up to ₹3.00 crore per lab' },
      { benefit: 'Regulatory strengthening (State Ayush directorates/controllers)', amount: 'Up to ₹15 lakh per State/UT per year' },
      { benefit: 'Standards development for Ayush materials', amount: 'Up to ₹20 lakh per year' },
    ],
    feesTimeline: [
      'No application fee is stated in the source listing — follow the current advertisement’s instructions.',
      'Funds release in yearly instalments through PFMS against approval and progress reports.',
      'Advertisements are issued twice a year (January and July, per the source listing); validity per FAQs runs to 31.03.2026 and may be extended — confirm current status first.',
    ],
    documentsTable: [
      { document: 'Project proposal + application form (technical and financial)', tip: 'Cost it against your component cap (e.g. 50% for private units).' },
      { document: 'Recommendation letter from controlling authority' },
      { document: 'Certificate of no financial assistance from other sources' },
      { document: 'Registration/compliance certificates under the Drugs & Cosmetics Act' },
      { document: 'PFMS bank details; authorisation letter from head of institution' },
      { document: 'Progress pack later: annual progress report, expenditure statement, utilisation certificate, audited accounts' },
    ],
    windows: [
      'Proposal invitations via national newspaper advertisements, listed as twice a year (January and July). Source FAQs state validity up to 31.03.2026 (extendable) — verify the current extension/advertisement in the official guidelines before applying.',
    ],
    afterApply: [
      'Submit hard copy to the Ministry of Ayush as instructed and the soft copy (PDF/Word) by email to the Drug Policy Section.',
      'On approval, receive yearly PFMS instalments against progress reports, with utilisation certification and audited statements.',
    ],
    workedExample: [
      'Illustrative arithmetic for the private route: a GMP-certified manufacturer (functional 3+ years) proposes a ₹4 crore laboratory upgradation — 50% of cost is ₹2 crore, but the private-lab cap is ₹1.50 crore, so support is capped at ₹1.50 crore. The same ₹4 crore project as a private pharmacy upgrade computes 50% = ₹2 crore, within its higher ₹3 crore cap.',
    ],
    compareWith: [
      { title: 'Ayush super-speciality hospital/day-care infrastructure', path: '/schemes/india/ministry-of-ayush/ayush-super-speciality-hospital-day-care-infrastructure', points: ['That scheme supports Ayush hospital/day-care infrastructure; this Yojana supports drugs — manufacturing, testing, pharmacovigilance and standards.', 'A manufacturer needing QC-lab upgradation belongs here; a hospital needing clinical infrastructure belongs there.'] },
    ],
    relatedPaths: [
      { label: 'Ayush super-speciality hospital/day-care infrastructure', path: '/schemes/india/ministry-of-ayush/ayush-super-speciality-hospital-day-care-infrastructure' },
    ],
  },
]

export function findPilotGuide(canonicalPath: string): EnrichedGuide | undefined {
  return PILOT_GUIDES.find(guide => guideCanonicalPath(guide) === canonicalPath)
}

export function pilotGuidesForScope(scopeSlug: string): EnrichedGuide[] {
  return PILOT_GUIDES.filter(guide => guide.scopeSlug === scopeSlug)
}

export function pilotGuidesForAuthority(scopeSlug: string, authoritySlug: string): EnrichedGuide[] {
  return PILOT_GUIDES.filter(guide => guide.scopeSlug === scopeSlug && guide.authoritySlug === authoritySlug)
}

export function pilotGuidesForCategory(categoryKey: EnrichedGuide['categoryKey']): EnrichedGuide[] {
  return PILOT_GUIDES.filter(guide => guide.categoryKey === categoryKey)
}
