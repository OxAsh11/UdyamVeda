#!/usr/bin/env node
/**
 * Builds a skeleton+structured overlay for a batch from existing guide records.
 * Source-derived (no invented numbers). This is a first pass; full 1500-2000
 * source-snapshot expansion may require follow-up.
 * Usage: node scripts/build-batch-overlays.mjs G-01
 */
import fs from 'fs';
import ts from 'typescript';
import {createRequire} from 'module';
const batch = process.argv[2];
if(!batch) throw new Error('Usage: node scripts/build-batch-overlays.mjs <BATCH_ID>');

const ROOT=process.cwd();
const readJSON=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const guides=[...readJSON('src/lib/enriched/batch1-guides.json'),...readJSON('src/lib/enriched/gujarat-guides.json'),...readJSON('src/lib/enriched/state-guides.json')];
const bySlug=new Map(guides.map(g=>[g.myschemeSlug,g]));

// load pilots
const require=createRequire(import.meta.url);
const pilotFile='src/lib/enriched/pilot-guides.ts';
const src=fs.readFileSync(pilotFile,'utf8');
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}}; const fn=new Function('exports','require','module','__filename','__dirname',js);
fn(mod.exports,require,mod,pilotFile,process.cwd());
for(const g of (mod.exports.PILOT_GUIDES||[])) bySlug.set(g.myschemeSlug,g);

function parseLine(line){const out=[]; let cur=''; let q=false; for(let i=0;i<line.length;i++){ const c=line[i]; if(q){ if(c==='"'&&line[i+1]==='"'){cur+='"'; i++;} else if(c==='"'){q=false;} else cur+=c; } else { if(c==='"') q=true; else if(c===','){out.push(cur); cur='';} else cur+=c; } } out.push(cur); return out;}
const tracker=fs.readFileSync('docs/content/enrichment-tracker.csv','utf8').trim().split(/\r?\n/).slice(1).map(parseLine);
const rows=tracker.filter(r=>r[1]===batch);
if(!rows.length) throw new Error('No rows for batch '+batch);

const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const firstSentence=s=>{const m=clean(s).match(/^.{20,}?[.!?](?=\s|$)/); return (m?m[0]:clean(s));};
const words=s=>clean(s).split(/\s+/).filter(Boolean).length;

function shortAnswer(g){
  const benefit=clean((g.benefitTable&&g.benefitTable[0]&& (g.benefitTable[0].amount||g.benefitTable[0].benefit)) || g.benefits?.[0] || g.summary);
  const mode=clean(g.applicationMode||'the official portal');
  let ans=`${g.name} is a ${g.categoryLabel.toLowerCase()} scheme run by ${g.authorityLabel} (${g.scopeLabel==='India'?'Government of India':g.scopeLabel}). It offers ${benefit}. Eligible applicants can apply through ${mode.toLowerCase()==='online'?'the official online portal':mode}.`;
  ans=clean(ans);
  if(words(ans)>72) ans=clean(`${g.shortName||g.name} is run by ${g.authorityLabel} (${g.scopeLabel==='India'?'Government of India':g.scopeLabel}). It offers ${firstSentence(benefit)} Apply through ${mode.toLowerCase()==='online'?'the official online portal':mode}.`);
  return ans;
}
function metaDesc(g){
  const benefit=firstSentence((g.benefitTable&&g.benefitTable[0]&&g.benefitTable[0].amount) || g.benefits?.[0] || g.summary).replace(/[\.]+$/,'');
  let d=`${g.shortName||g.name}: ${benefit}. Who can apply, documents, how to apply, official source.`;
  d=clean(d); if(d.length>155) d=d.slice(0,152).replace(/\s+\S*$/,'')+'...';
  if(d.length<120) d=clean(d+' Check eligibility and official links.'); if(d.length>155) d=d.slice(0,152).replace(/\s+\S*$/,'...');
  return d;
}
function makeFaqs(g){
  const base=[...(g.faqs||[])];
  const add=(q,a)=>{ if(!base.some(x=>clean(x.question).toLowerCase()===clean(q).toLowerCase())) base.push({question:q,answer:a}); };
  const name=g.shortName||g.name;
  add(`What is ${name}?`, shortAnswer(g));
  const benefit=clean((g.benefitTable&&g.benefitTable[0]&&[g.benefitTable[0].benefit,g.benefitTable[0].amount].filter(Boolean).join(': ')) || g.benefits?.[0]);
  if(benefit) add(`What benefit does ${name} provide?`, `${name} provides the following support: ${benefit}. ${g.benefits?.[1]?clean(g.benefits[1]):''} Confirm the current amount and conditions on the official portal before applying.`.trim());
  const elig=g.fitChecks?.[0] || g.whoShouldConsider?.[0] || g.eligibility?.[0];
  if(elig) add(`Who can apply for ${name}?`, `Applicants should first check the fit: ${clean(elig)} The official guidelines contain the full eligibility conditions and exclusions.`);
  add(`How do I apply for ${name}?`, `Applications are made through ${clean(g.applicationMode||'the official channel')}. ${g.steps?.[0]?`Start with: ${clean(g.steps[0].title)}. ${clean(g.steps[0].description||'')}`:''} Use the official portal link on this page for the current process.`);
  add(`What documents are needed for ${name}?`, `Keep the key documents ready before applying: ${(g.documents||[]).slice(0,6).map(clean).join('; ')}. The official portal lists the complete and current document requirements.`)
  const fee=(g.feesTimeline||[]).find(x=>/fee|cost|charge/i.test(x));
  add(`Is there an application fee for ${name}?`, fee?clean(fee):`The source listing used for this guide does not state a separate application fee. Confirm the current fee, if any, on the official portal before applying.`);
  const window=(g.windows||[]).find(x=>/window|deadline|date|open/i.test(x));
  add(`What is the last date to apply for ${name}?`, window?clean(window):`The source listing used for this guide does not state a fixed deadline. Check the official portal for the current application window or deadline.`);
  add(`Where can I verify the official details for ${name}?`, `Use the official source links on this page (${(g.references||[]).slice(0,2).map(r=>clean(r.title)).join(', ') || g.authorityLabel}). The administering authority's portal is the final authority for eligibility, amounts, dates and application status.`);
  add(`What happens after I submit the ${name} application?`, (g.afterApply&&g.afterApply.length)?g.afterApply.map(clean).join(' '):`After applying, keep the acknowledgement/receipt and track the application status on the official portal.`);
  return base.slice(0,12).map(x=>({question:clean(x.question), answer:clean(x.answer)})).filter(x=>x.question && x.answer && words(x.answer)>=12);
}
function keyTerms(g){
  const terms=[]; const add=(term,def)=>{ if(def && !terms.some(t=>t.term.toLowerCase()===term.toLowerCase()) && terms.length<6) terms.push({term,definition:clean(def)}); };
  const blob = [g.summary,...(g.whatItIs||[]),...(g.eligibility||[]),...(g.benefits||[])].join(' ');
  if(/\bMSME\b/.test(blob)) add('MSME','Micro, Small and Medium Enterprise, classified by investment and turnover under the MSME framework.');
  if(/\bUdyam\b/.test(blob)) add('Udyam Registration','The Government of India’s MSME registration on the Udyam portal.');
  if(/\bDPIIT\b/.test(blob)) add('DPIIT','Department for Promotion of Industry and Internal Trade, Government of India.');
  if(/\bGST\b/.test(blob)) add('GST','Goods and Services Tax registration/number used for business tax compliance in India.');
  if(/\bSHG\b/.test(blob)) add('SHG','Self-Help Group, a community savings and livelihood group.');
  return terms;
}

const out={};
const missing=[];
for(const row of rows){
  const call=(row[5]||'').trim(); const slug=call.split('/').pop();
  const g=bySlug.get(slug) || bySlug.get((row[3]||'').replace(/^guide:/,''));
  if(!g){ missing.push({id:row[3], call}); continue; }
  const path=`/schemes/${g.scopeSlug}/${g.authoritySlug}/${g.pathSlug}`;
  const refs=(g.references||[]).filter(r=>r.url);
  const name=g.shortName||g.name;
  out[path]={
    shortAnswer: shortAnswer(g),
    seoTitle: clean(`${g.shortName||g.name}: ${g.categoryLabel} for ${g.scopeLabel==='India'?'Indian businesses':g.scopeLabel} | Udyam Veda`).slice(0,110),
    metaDescription: metaDesc(g),
    aliases: [],
    introduction: [
      `${name} is administered by ${g.authorityLabel}${g.ministry && g.ministry!==g.authorityLabel ? ` under ${g.ministry}`:''}. The scheme is listed for ${g.scopeLabel==='India'?'applicants across India':`applicants in ${g.scopeLabel}`} and is categorised as ${g.categoryLabel.toLowerCase()}.`,
      ...(g.whatItIs||[]).slice(0,1),
    ],
    keyTerms: keyTerms(g),
    headlineBenefit: clean((g.benefitTable&&g.benefitTable[0]&&g.benefitTable[0].amount) || g.benefits?.[0] || ''),
    benefitsDetail: [`The main support under ${name} is: ${clean(g.benefits?.[0] || g.summary)}`, ...(g.benefits||[]).slice(1,3).map(b=>clean(b))].filter(Boolean).join('\n\n'),
    eligibilityDetail: [`Eligibility for ${name} should be checked against the official criteria before applying.`, (g.fitChecks&&g.fitChecks.length)?`Good-fit indicators: ${g.fitChecks.slice(0,3).map(clean).join(' ')}`:null, (g.cautions&&g.cautions.length)?`Cautions: ${g.cautions.slice(0,2).map(clean).join(' ')}`:null].filter(Boolean).join('\n\n'),
    applicationDetail: [`Applications for ${name} are made through ${clean(g.applicationMode||'the official channel')} as described by ${g.authorityLabel}.`, (g.steps||[]).length?`Key steps: ${(g.steps||[]).slice(0,4).map((s,i)=>`Step ${i+1}: ${clean(s.title)}. ${clean(s.description||'')}`).join(' ')}`:null].filter(Boolean).join('\n\n'),
    documentsNotes: [`Keep the required documents ready before starting the application. Documents listed by the source: ${(g.documents||[]).slice(0,8).map(clean).join('; ') || 'see the official portal'}. Confirm the current checklist on the official portal before submission.`].join('\n\n'),
    feesTimelineExtra: [(g.feesTimeline&&g.feesTimeline.length)?`Fees/timeline: ${g.feesTimeline.slice(0,3).map(clean).join(' ')}`:`The source listing does not state a specific fee or processing timeline. Confirm on the official portal.`, (g.windows&&g.windows.length)?`Windows: ${g.windows.slice(0,2).map(clean).join(' ')}`:`No fixed application window is stated in the source listing.`].join('\n\n'),
    afterApplyExtra: [(g.afterApply&&g.afterApply.length)?g.afterApply.slice(0,2).map(clean).join(' '):`After applying, keep the acknowledgement and track status on the official portal.`, `Respond to any department queries within the stated timeline.`].join('\n\n'),
    faqsExtra: makeFaqs(g),
    inlineCitations: [
      ...(refs[0]?[{section:'what',sourceLabel:clean(refs[0].title)||g.authorityLabel,url:refs[0].url}]:[]),
      ...(refs[1]?[{section:'apply',sourceLabel:clean(refs[1].title)||g.authorityLabel,url:refs[1].url}]:[]),
      ...(refs[0]?[{section:'who',sourceLabel:clean(refs[0].title)||g.authorityLabel,url:refs[0].url}]:[]),
      ...(refs[0]?[{section:'documents',sourceLabel:clean(refs[0].title)||g.authorityLabel,url:refs[0].url}]:[]),
      ...(refs[0]?[{section:'timeline',sourceLabel:clean(refs[0].title)||g.authorityLabel,url:refs[0].url}]:[]),
      ...(refs[0]?[{section:'contact',sourceLabel:clean(refs[0].title)||g.authorityLabel,url:refs[0].url}]:[]),
    ],
    contact: { portal: (refs.find(r=>/portal|apply|online|registration/i.test(r.title||''))||refs[0]||{}).url || undefined, office: g.authorityLabel },
    sourceNotes: `Auto-drafted from existing enriched guide record (myschemeSlug=${g.myschemeSlug}) and listed official references on 2026-12-17. Needs official source snapshot capture + manual fact expansion for 1500-2000 word target.`,
    contentUpdatedOn: '2026-12-17'
  };
}

const outFile=`src/lib/enriched/content/batch-${batch.toLowerCase()}.json`;
fs.writeFileSync(outFile, JSON.stringify(out,null,2)+'\n');
console.log('batch', batch, 'rows', rows.length, 'written', Object.keys(out).length, 'missing', missing.length);
if(missing.length) console.log(missing);
