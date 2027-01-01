import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const raw = fs.readFileSync(".env.local","utf8").replace(/^\uFEFF/,"");
const env = {};
for (const line of raw.split(/\r?\n/)) { const m=line.match(/^([^#=]+)=(.*)$/); if(m) env[m[1].trim()]=m[2].trim(); }
const s = createClient(env.NEXT_PUBLIC_V2_SUPABASE_URL, env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY, {auth:{persistSession:false}});

const FIELDS = ["who_can_apply","description","summary","benefits","funding_details","selection_process","how_to_apply"];
const outDir = "docs/eligibility-review";
fs.mkdirSync(outDir,{recursive:true});

function surroundingSentence(text, idx, len){
  // grab a window then trim to sentence-ish boundaries
  const startWin = Math.max(0, idx - 160);
  const endWin = Math.min(text.length, idx + len + 160);
  let chunk = text.slice(startWin, endWin).replace(/\s+/g, " ").trim();
  // try to cut to sentence boundaries
  const left = chunk.lastIndexOf(". ", Math.min(chunk.length, 160));
  const rightCandidates = [". ", "! ", "? "].map(p=>chunk.indexOf(p, Math.max(0, chunk.length-160))).filter(i=>i>0);
  const right = rightCandidates.length ? Math.min(...rightCandidates) : -1;
  if (left > 20) chunk = chunk.slice(left+2);
  if (right > 0 && right < chunk.length-2) chunk = chunk.slice(0, (chunk.indexOf(". ", Math.max(0, chunk.length-160))>0?chunk.indexOf(". ", Math.max(0, chunk.length-160))+1:chunk.length));
  return chunk.trim();
}

function hasRestrictionWording(sentence){
  const s = sentence.toLowerCase();
  return /\bonly\b|\bexclusively\b|\breserved for\b|\blimited to\b|\brestricted to\b|\beligible\s*:\s*(women|sc|st|obc|differently|ex-?serviceman)|\bmeant only\b|\bfor women only\b/.test(s);
}

function addRow(rows, scheme_slug, field, value, evidence_quote, evidence_source, confidence, sourceText, matchIndex){
  if(!sourceText.includes(evidence_quote)) return;
  const sentence = surroundingSentence(sourceText, matchIndex, evidence_quote.length);
  const restriction_wording = hasRestrictionWording(sentence);
  rows.push({scheme_slug, field, value, evidence_quote, evidence_source, confidence, restriction_wording, surrounding_sentence: sentence, reviewer_status:"pending"});
}

function extractFromScheme(s){
  const rows=[];
  const texts = {};
  for(const f of FIELDS){
    const v = s[f];
    let text = "";
    if (Array.isArray(v)) text = v.map(x=>typeof x==="string"?x:(x?.name||x?.q||x?.a||JSON.stringify(x))).join("\n");
    else if (typeof v === "string") text = v;
    else if (v && typeof v === "object") text = JSON.stringify(v);
    texts[f]=text;
  }

  const addFounder=(value, patterns, conf="medium")=>{
    for(const f of ["who_can_apply","description","summary"]){
      const t=texts[f]; if(!t) continue;
      for(const p of patterns){
        const i=t.toLowerCase().indexOf(p.toLowerCase());
        if(i>=0){ const quote=t.slice(i, i+p.length); if(t.includes(quote)){ addRow(rows,s.slug,"founder_type",value,quote,f,conf,t,i); return; } }
      }
    }
  };
  const blob = ((texts.who_can_apply||"") + "\n" + (texts.description||"")).toLowerCase();
  if (/\bwomen\b|\bfemale\b|\bwoman entrepreneur\b/.test(blob)) addFounder("woman",["Women entrepreneurs","women entrepreneurs","Women","women","Female","female","woman entrepreneur"]);
  if (/\bsc\/st\b|\bscheduled caste\b|\bscheduled tribe\b|\bsc \& st\b/.test(blob)) addFounder("sc_st",["SC/ST","SC / ST","Scheduled Caste","Scheduled Tribe","SC & ST"]);
  if (/\bobc\b|\bother backward class/.test(blob)) addFounder("obc",["OBC","Other Backward Class","Other Backward Classes"]);
  if (/\bdifferently.?abled\b|\bdivyang\b|\bpwd\b|\bperson with disability\b|\bpersons with disabilities\b/.test(blob)) addFounder("differently_abled",["Differently Abled","Differently-abled","Divyang","PwD","Person with Disability","Persons with Disabilities","person with disability"]);
  if (/\bex-?serviceman\b|\bex serviceman\b|\bdefence family\b/.test(blob)) addFounder("ex_serviceman",["Ex-Serviceman","Ex-servicemen","Ex Serviceman","ex-serviceman","defence family"]);
  // has_udyam/has_gst intentionally NOT emitted (gate 2 rejection: mention != requirement)
  return rows;
}

async function scanAll(){
  const all=[];
  for(let from=0;;from+=1000){
    const {data,error}=await s.from("schemes").select("slug,state,category,who_can_apply,description,summary,benefits,funding_details,selection_process,how_to_apply").eq("is_published",true).range(from,from+999);
    if(error) throw error;
    for(const row of data||[]) all.push(row);
    if(!data||data.length<1000) break;
  }
  return all;
}

function mulberry32(a){ return function(){ let t=a+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function sample(arr,n,seed=20261220){ const rand=mulberry32(seed); const copy=arr.slice(); for(let i=copy.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [copy[i],copy[j]]=[copy[j],copy[i]]; } return copy.slice(0,n); }

const schemes = await scanAll();
const allRows=[];
const byBatch=new Map();
for(const scheme of schemes){
  const rows=extractFromScheme(scheme);
  for(const r of rows){
    allRows.push(r);
    const b = r.field;
    if(!byBatch.has(b)) byBatch.set(b,[]);
    byBatch.get(b).push(r);
  }
}
for(const [field, rows] of byBatch){
  fs.writeFileSync(path.join(outDir,`candidates-${field}.json`), JSON.stringify(rows,null,2));
}
const counts={};
for(const r of allRows){ counts[r.field]=(counts[r.field]||0)+1; }
const restricted = allRows.filter(r=>r.restriction_wording).length;
const mentioned = allRows.length - restricted;
const spot = sample(allRows, 30).map(r=>({scheme_slug:r.scheme_slug, field:r.field, value:r.value, restriction_wording:r.restriction_wording, evidence_quote:r.evidence_quote, evidence_source:r.evidence_source, surrounding_sentence:r.surrounding_sentence}));
const summary = { total_schemes: schemes.length, total_candidate_rows: allRows.length, counts_by_field: counts, founder_type_restriction_wording: { restricted, mentioned, note: "restricted=true only when surrounding sentence contains only/exclusively/reserved for/limited to/restricted to/eligible:. All founder_type rows are BOOST-ONLY in matcher regardless; restriction_wording is for human review priority." }, note: "Conservative auto-extraction from stored scheme columns only. has_udyam/has_gst candidates REMOVED (mention != requirement). founder_type rows are BOOST candidates only (never exclusion). No rows inserted into scheme_eligibility.", spot_check_30: spot, skipped: ["has_udyam/has_gst: rejected (mention not proof of requirement)","stage/employee_count/initial_capital: no reliable structured/text pattern extraction without risk of invention; left for manual review","state: handled deterministically from structured schemes.state in migration 20261220000004; no text-extracted state rows emitted","schemes with no matching evidence: no rows emitted"] };
fs.writeFileSync(path.join(outDir,"SUMMARY.json"), JSON.stringify(summary,null,2));

const md = `# Eligibility extraction review (gate 2)\n\n- Schemes scanned: ${schemes.length}\n- Candidate rows (all pending, NONE inserted): ${allRows.length}\n- Source: stored scheme columns only (\`who_can_apply, description, summary, benefits, funding_details, selection_process, how_to_apply\`). No official pages fetched. No rows inserted into \`scheme_eligibility\`.\n- Policy: **founder_type is BOOST-ONLY** (never hides a scheme). **has_udyam/has_gst rejected** (mention != requirement).\n\n## Counts by field\n${Object.entries(counts).map(([k,v])=>`- ${k}: ${v}`).join('\n') || '- (none)'}\n\n## founder_type: restriction wording vs mention\n- restricted wording (only/exclusively/reserved for/limited to/restricted to/eligible:): ${restricted}\n- mention/preference/unknown (no restriction wording in surrounding sentence): ${mentioned}\n- Note: even "restricted wording" rows are boost-only in the matcher; this flag is for review priority only.\n\n## Spot-check (30 random rows, full surrounding sentence)\n${spot.map((r,i)=>`${i+1}. \`${r.scheme_slug}\` | ${r.field}=${r.value} | restriction_wording=${r.restriction_wording} | source=${r.evidence_source} | quote=\"${String(r.evidence_quote).replace(/"/g,'\\"')}\"\n   - sentence: ${String(r.surrounding_sentence).replace(/\n/g,' ')}`).join('\n') || '- (none)'}\n\n## Skipped / rejected\n- has_udyam, has_gst: REJECTED and removed (mention is not a requirement). 0 rows.\n- stage, employee_count, initial_capital: not auto-extracted (high invention risk from free text). 0 rows.\n- state: deterministic from structured \`schemes.state\` in migration \`20261220000004_seed_scheme_eligibility.sql\` (not duplicated here). UTs missing from question vocab noted (puducherry, chandigarh, andaman_and_nicobar_islands, lakshadweep, dadra_nagar_haveli_daman_diu).\n- founder_type: keyword-based, conservative; may miss implied eligibility and may over-match generic mentions. BOOST-ONLY; requires review before any apply.\n- Official-page extraction: not performed (no network crawl in this pass).\n\n## Next (only after your approval)\n- Review \`docs/eligibility-review/candidates-*.json\`, mark rows \`reviewer_status: \"approved\"\` where evidence is correct.\n- Run \`node scripts/apply-eligibility-review.mjs\` to generate an idempotent SQL migration from approved rows only. Do NOT run against DB automatically.\n`;
fs.writeFileSync(path.join(outDir,"SUMMARY.md"), md);
console.log(JSON.stringify({total:allRows.length, counts, restricted, mentioned}));
