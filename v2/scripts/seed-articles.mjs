import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnv(file) {
  const out = {};
  let text = fs.readFileSync(file, "utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

const env = loadEnv(path.resolve(".env.local"));
const url = env.NEXT_PUBLIC_V2_SUPABASE_URL;
const key = env.V2_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_V2_SUPABASE_URL or V2_SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const publishedAt = "2026-12-17T00:00:00.000Z";

const articles = [
  {
    slug: "how-to-register-msme-on-udyam-portal",
    title: "How to Register Your MSME on Udyam Portal",
    type: "guide",
    summary: "A step-by-step guide to registering your business on the official Udyam Registration portal.",
    body: `## What is Udyam Registration?\nUdyam Registration is the official government process for recognising a business as a Micro, Small, or Medium Enterprise (MSME). The registration is free and done online on the Udyam portal.\n\n## Before you start\nKeep your Aadhaar number, PAN, and basic business details ready. The portal uses Aadhaar-based verification for the proprietor or authorised signatory.\n\n## Step-by-step registration\n1. Visit the official portal at [udyamregistration.gov.in](https://udyamregistration.gov.in).\n2. Choose the registration option for new entrepreneurs.\n3. Enter your Aadhaar number and name, then validate with the OTP sent to your Aadhaar-linked mobile number.\n4. Fill in PAN, organisation type, business name, address, and bank details.\n5. Select your main business activity and enter investment and turnover details as asked.\n6. Submit the form and save the Udyam Registration Number and certificate.\n\n## After registration\nYour Udyam certificate can be used when applying for MSME schemes, loans, and other government support. Always confirm current requirements on the official portal before applying.`,
    source: "Udyam Registration Portal",
    source_url: "https://udyamregistration.gov.in",
    tags: ["MSME", "Udyam", "Registration"],
    category: "business",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
  {
    slug: "top-5-government-schemes-for-women-entrepreneurs-2024",
    title: "Top 5 Government Schemes for Women Entrepreneurs in 2024",
    type: "guide",
    summary: "Five key government schemes that support women-led businesses with loans, credit, and training.",
    body: `## Why these schemes matter\nWomen entrepreneurs can access dedicated credit, subsidies, and training through central government programmes. Each scheme has its own eligibility rules, so always check the official source before applying.\n\n## 1. Pradhan Mantri Mudra Yojana (PMMY)\nPM Mudra offers collateral-free micro loans through banks and lending institutions. Women entrepreneurs commonly use the Shishu, Kishor, and Tarun categories for small business needs.\n\n## 2. Stand-Up India\nStand-Up India supports bank loans between Rs. 10 lakh and Rs. 1 crore for greenfield enterprises by women and SC/ST entrepreneurs. Applications are routed through participating banks and the Stand-Up India portal.\n\n## 3. Mahila Udyam Nidhi Scheme\nMahila Udyam Nidhi provides financial assistance for women setting up new small-scale ventures or upgrading existing ones. It is offered through SIDBI and partner institutions.\n\n## 4. Women Entrepreneurship Development (WDC-MSME)\nThe Ministry of MSME's women entrepreneurship support includes training and capacity-building programmes. It helps women build skills and access support for running a business.\n\n## 5. Trade Related Entrepreneurship Assistance and Development (TREAD)\nTREAD supports women entrepreneurs through NGOs by combining access to credit with counselling and training. It is aimed at improving the sustainability of women-led enterprises.\n\n## Before you apply\nConfirm current eligibility, documents, and application steps on the official portal for each scheme.`,
    source: "Ministry of MSME / MyScheme",
    source_url: "https://www.myscheme.gov.in",
    tags: ["Women", "Entrepreneurship", "Schemes"],
    category: "business",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
  {
    slug: "understanding-pmegp-who-can-apply-and-how",
    title: "Understanding PMEGP: Who Can Apply and How",
    type: "guide",
    summary: "Learn PMEGP eligibility, subsidy support up to Rs. 25 lakh, and how to apply through KVIC.",
    body: `## What is PMEGP?\nThe Prime Minister's Employment Generation Programme (PMEGP) is a credit-linked subsidy scheme for setting up new micro enterprises. It is implemented through KVIC, State KVIC Directorates, DICs, and banks.\n\n## Who can apply\nIndividuals aged 18 years and above can apply for new projects. Self-help groups, registered societies, production co-operative societies, and charitable trusts are also eligible. Existing units or units already availing similar government subsidies are not eligible.\n\n## Benefit and subsidy\nPMEGP provides margin money subsidy support. For manufacturing projects, the maximum project cost considered is Rs. 50 lakh, and for service projects Rs. 20 lakh. The subsidy can go up to 25% (and higher in special categories/areas as per rules), which can mean support up to around Rs. 25 lakh for eligible manufacturing projects. Confirm the latest rates on the official portal.\n\n## How to apply\n1. Visit the official PMEGP portal at [kvic.gov.in](https://www.kvic.org.in/).\n2. Read the scheme guidelines and check eligibility for your category and area.\n3. Fill the online application form with project, personal, and bank details.\n4. Submit required documents and track your application through the portal and implementing agency.\n\n## Important note\nFinal eligibility, subsidy rate, and project approval depend on official guidelines and bank appraisal. Always verify details on kvic.gov.in before applying.`,
    source: "KVIC",
    source_url: "https://www.kvic.org.in/",
    tags: ["PMEGP", "Subsidy", "KVIC"],
    category: "financial-assistance",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
  {
    slug: "msme-ministry-launches-new-credit-guarantee-scheme-for-startups",
    title: "MSME Ministry Launches New Credit Guarantee Scheme for Startups",
    type: "news",
    summary: "A new credit guarantee support measure aims to make collateral-free loans easier for eligible startups.",
    body: `## What was announced\nThe Ministry of MSME has announced a credit guarantee scheme aimed at improving access to collateral-free credit for eligible startups. The move is intended to reduce lending risk for institutions and make formal credit easier to access.\n\n## Why it matters\nMany early-stage businesses struggle to provide collateral for loans. A credit guarantee can help lenders extend credit while supporting startups that meet scheme conditions.\n\n## What founders should do\nFounders should review the official notification, eligibility conditions, and participating lender details before planning an application. Scheme rules, limits, and timelines can change.\n\n## Source\nFor official updates and notifications, refer to the Press Information Bureau and the Ministry of MSME communications on pib.gov.in.`,
    source: "Press Information Bureau",
    source_url: "https://pib.gov.in",
    tags: ["MSME", "Startups", "Credit Guarantee"],
    category: "business",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
  {
    slug: "udyam-registrations-cross-4-crore-mark",
    title: "Udyam Registrations Cross 4 Crore Mark",
    type: "news",
    summary: "Udyam portal registrations have crossed the 4 crore milestone, reflecting wide MSME formalisation.",
    body: `## Milestone update\nUdyam registrations have crossed the 4 crore mark, showing continued adoption of the MSME registration system across India. The portal provides a simple online path for businesses to register as MSMEs.\n\n## What it signals\nThe milestone reflects growing formalisation among micro, small, and medium enterprises. Registration can help businesses access government schemes, credit support, and other MSME benefits.\n\n## For business owners\nIf you run an eligible business and have not registered, you can check the process on the official Udyam portal. Keep Aadhaar, PAN, and business details ready.\n\n## Source\nSee official updates and releases on pib.gov.in and confirm registration details on udyamregistration.gov.in.`,
    source: "Press Information Bureau",
    source_url: "https://pib.gov.in",
    tags: ["Udyam", "MSME", "Milestone"],
    category: "business",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
  {
    slug: "pm-mudra-yojana-disbursements-reach-27-lakh-crore",
    title: "PM Mudra Yojana Disbursements Reach Rs. 27 Lakh Crore",
    type: "news",
    summary: "PM Mudra Yojana has reached a cumulative disbursement milestone of Rs. 27 lakh crore.",
    body: `## Key figure\nCumulative disbursements under Pradhan Mantri Mudra Yojana (PMMY) have reached Rs. 27 lakh crore. The scheme provides collateral-free micro credit to non-corporate, non-farm small and micro enterprises.\n\n## How the scheme supports businesses\nPM Mudra loans are offered through banks, NBFCs, and MFIs under categories such as Shishu, Kishor, and Tarun. The funds are used for business setup, working capital, and expansion needs.\n\n## What to check before applying\nLoan eligibility, amount, and terms depend on the lender and scheme guidelines. Applicants should review official PMMY information and confirm details with participating institutions.\n\n## Source\nRefer to official government releases on pib.gov.in and scheme information on mudra.org.in for current details.`,
    source: "Press Information Bureau",
    source_url: "https://pib.gov.in",
    tags: ["PM Mudra", "Loans", "MSME"],
    category: "financial-assistance",
    published_at: publishedAt,
    last_verified_at: publishedAt,
    generated_by: "human",
    status: "published",
  },
];

const supabase = createClient(url, key, { auth: { persistSession: false } });

let inserted = 0;
for (const row of articles) {
  const { error } = await supabase.from("articles").upsert(row, { onConflict: "slug" });
  if (error) {
    console.error(`Failed ${row.slug}: ${error.message}`);
    process.exit(1);
  }
  inserted += 1;
  console.log(`upserted: ${row.slug}`);
}

const { count, error: countErr } = await supabase
  .from("articles")
  .select("slug", { count: "exact", head: true })
  .in("slug", articles.map((a) => a.slug));
if (countErr) {
  console.error(`Count check failed: ${countErr.message}`);
  process.exit(1);
}
console.log(`Inserted/updated ${inserted} rows. Verified present: ${count}.`);
